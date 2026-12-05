-- Every mapped cold reference has already been counted from the inventory.
-- References with no recorded cold location or quantity start with zero registered bottles.
update public.wines as w
set fridge_verified_at = now(), updated_at = now()
where not w.archived and w.fridge_verified_at is null and w.fridge_qty = 0
  and coalesce(w.legacy_qty, 0) = 0
  and not exists (
    select from jsonb_array_elements(w.cellar_locations) as shelf
    where shelf->>'area' = 'fridge'
  );

create function private.receive_at_shelf(
  p_wine_id text, p_amount integer, p_zone text, p_position text, p_note text
) returns public.wines
language plpgsql security definer set search_path = '' as $$
declare
  w public.wines%rowtype;
  v_location text;
  v_area text;
  v_locations jsonb;
  v_index integer;
  v_note text;
begin
  if not private.is_admin() then
    raise exception 'Só administradores podem registar novas entradas.' using errcode = '42501';
  end if;
  if p_amount is null or p_amount not between 1 and 10000 then
    raise exception 'Indica uma quantidade entre 1 e 10 000 garrafas.';
  end if;

  if p_zone in ('Arca 1', 'Arca 2') and p_position ~ '^Prateleira [1-8]$' then
    v_location := 'fridge';
    v_area := 'fridge';
  elsif (p_zone in ('Esquerda', 'Direita') and p_position ~ '^[A-D][1-5]$')
     or (p_zone = 'Frente' and p_position ~ '^[A-B][1-5]$') then
    v_location := 'storage';
    v_area := 'cellar';
  else
    raise exception 'Escolhe uma prateleira válida para o local indicado.';
  end if;

  select * into w from public.wines where id = p_wine_id and not archived for update;
  if not found then raise exception 'Vinho inexistente ou arquivado.'; end if;
  v_locations := w.cellar_locations;

  if v_location = 'fridge' then
    -- Materialize the same shelf distribution as the map before adding at a specific position.
    with locations as (
      select shelf, ord, case when shelf->>'area' = 'fridge'
          and (shelf->>'quantity') ~ '^[0-9]+$' then (shelf->>'quantity')::integer else 0 end as quantity
      from jsonb_array_elements(v_locations) with ordinality as items(shelf, ord)
    ), balances as (
      select *,
        greatest(0, sum(quantity) over () - w.fridge_qty) as removed,
        coalesce(sum(quantity) over (order by (shelf->>'shelf') collate "C", (shelf->>'position') collate "C", ord
          rows between unbounded preceding and 1 preceding), 0) as previous
      from locations
    )
    select coalesce(jsonb_agg(case when shelf->>'area' = 'fridge' then
      jsonb_set(shelf, '{quantity}', to_jsonb(greatest(0, quantity - greatest(0, removed - previous))))
      else shelf end order by ord), '[]'::jsonb)
    into v_locations from balances;
  end if;

  select (ord - 1)::integer into v_index
  from jsonb_array_elements(v_locations) with ordinality as items(shelf, ord)
  where coalesce(shelf->>'area', 'cellar') = v_area and shelf->>'shelf' = p_zone and shelf->>'position' = p_position
  order by ord limit 1;

  if v_index is null then
    v_locations := v_locations || jsonb_build_array(jsonb_build_object(
      'area', v_area, 'shelf', p_zone, 'position', p_position, 'quantity', p_amount));
  else
    v_locations := jsonb_set(v_locations, array[v_index::text, 'quantity'],
      to_jsonb(coalesce((v_locations->v_index->>'quantity')::integer, 0) + p_amount));
  end if;

  update public.wines
  set cellar_locations = v_locations,
      fridge_verified_at = case when v_location = 'fridge' then coalesce(fridge_verified_at, now()) else fridge_verified_at end,
      storage_verified_at = case when v_location = 'storage' then coalesce(storage_verified_at, now()) else storage_verified_at end
  where id = w.id;

  v_note := concat_ws(' · ', p_zone || ' ' || p_position, nullif(trim(p_note), ''));
  return private.do_movement(w.id, 'receive', p_amount, v_location, null, v_note);
end;
$$;

create function public.receive_at_shelf(
  p_wine_id text, p_amount integer, p_zone text, p_position text, p_note text default null
) returns public.wines
language sql security invoker set search_path = '' as $$
  select private.receive_at_shelf(p_wine_id, p_amount, p_zone, p_position, p_note);
$$;

create function private.add_wine_at_shelf(
  p_name text, p_category text, p_region text, p_price_cents integer, p_menu boolean,
  p_volume_ml integer, p_note text, p_amount integer, p_zone text, p_position text
) returns public.wines
language plpgsql security definer set search_path = '' as $$
declare
  w public.wines%rowtype;
begin
  w := private.do_save_wine(null, p_name, p_category, p_region, p_price_cents, p_menu, p_volume_ml, p_note, false);
  update public.wines set fridge_verified_at = now(), storage_verified_at = now() where id = w.id;
  return private.receive_at_shelf(w.id, p_amount, p_zone, p_position, null);
end;
$$;

create function public.add_wine_at_shelf(
  p_name text, p_category text, p_region text, p_price_cents integer, p_menu boolean,
  p_volume_ml integer, p_note text, p_amount integer, p_zone text, p_position text
) returns public.wines
language sql security invoker set search_path = '' as $$
  select private.add_wine_at_shelf(p_name, p_category, p_region, p_price_cents, p_menu,
    p_volume_ml, p_note, p_amount, p_zone, p_position);
$$;

revoke all on function private.receive_at_shelf(text,integer,text,text,text) from public, anon, authenticated;
revoke all on function public.receive_at_shelf(text,integer,text,text,text) from public, anon, authenticated;
revoke all on function private.add_wine_at_shelf(text,text,text,integer,boolean,integer,text,integer,text,text) from public, anon, authenticated;
revoke all on function public.add_wine_at_shelf(text,text,text,integer,boolean,integer,text,integer,text,text) from public, anon, authenticated;
grant execute on function private.receive_at_shelf(text,integer,text,text,text) to authenticated;
grant execute on function public.receive_at_shelf(text,integer,text,text,text) to authenticated;
grant execute on function private.add_wine_at_shelf(text,text,text,integer,boolean,integer,text,integer,text,text) to authenticated;
grant execute on function public.add_wine_at_shelf(text,text,text,integer,boolean,integer,text,integer,text,text) to authenticated;
notify pgrst, 'reload schema';
