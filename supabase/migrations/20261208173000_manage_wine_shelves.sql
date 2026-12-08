alter table public.stock_movements
  drop constraint stock_movements_movement_type_check,
  add constraint stock_movements_movement_type_check
    check (movement_type in ('sale','refill','return','receive','loss','count','move','remove'));

create function private.inventory_shelf_area(p_shelf text, p_position text)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_shelf in ('Arca 1', 'Arca 2') and p_position ~ '^Prateleira [1-8]$' then 'fridge'
    when (p_shelf in ('Esquerda', 'Direita') and p_position ~ '^[A-D][1-5]$')
      or (p_shelf = 'Frente' and p_position ~ '^[A-B][1-5]$') then 'cellar'
  end;
$$;

-- Reconcile the shelf map with the operational total before a shelf-specific operation.
create function private.reconcile_inventory_shelves(p_shelves jsonb, p_area text, p_stock integer)
returns jsonb language sql immutable set search_path = '' as $$
  with locations as (
    select shelf, ord,
      coalesce(shelf->>'area', 'cellar') = p_area as in_area,
      case when coalesce(shelf->>'area', 'cellar') = p_area and (shelf->>'quantity') ~ '^[0-9]+$'
        then (shelf->>'quantity')::integer else 0 end as quantity
    from jsonb_array_elements(p_shelves) with ordinality as items(shelf, ord)
  ), balances as (
    select *, greatest(0, sum(quantity) over () - p_stock) as removed,
      coalesce(sum(quantity) over (
        order by (shelf->>'shelf') collate "C", (shelf->>'position') collate "C", ord
        rows between unbounded preceding and 1 preceding), 0) as previous
    from locations
  )
  select coalesce(jsonb_agg(case when in_area and jsonb_typeof(shelf->'quantity') = 'number' then
    jsonb_set(shelf, '{quantity}', to_jsonb(greatest(0, quantity - greatest(0, removed - previous))))
    else shelf end order by ord), '[]'::jsonb)
  from balances;
$$;

create function private.change_inventory_shelf(
  p_wine_id text, p_source_index integer, p_expected_at timestamptz, p_amount integer,
  p_destination_shelf text, p_destination_position text, p_note text
) returns public.wines
language plpgsql security definer set search_path = '' as $$
declare
  w public.wines%rowtype;
  v_shelves jsonb;
  v_source jsonb;
  v_source_area text;
  v_source_stock integer;
  v_destination_area text;
  v_destination_index integer;
  v_available integer;
  v_delta_fridge integer;
  v_delta_storage integer;
  v_before_fridge integer;
  v_before_storage integer;
  v_actor uuid := auth.uid();
  v_name text;
  v_note text := nullif(btrim(p_note), '');
  v_remove boolean := p_destination_shelf is null and p_destination_position is null;
begin
  if v_actor is null or not private.can_manage_stock() then
    raise exception 'Conta não autorizada para gerir o stock.' using errcode = '42501';
  end if;
  if p_amount is null or p_amount not between 1 and 10000 then
    raise exception 'Indica uma quantidade entre 1 e 10 000 garrafas.';
  end if;
  if (v_remove and v_note is null) or length(v_note) > 400 then
    raise exception 'Indica um motivo válido para a retirada (até 400 caracteres).';
  end if;
  if not v_remove then
    v_destination_area := private.inventory_shelf_area(p_destination_shelf, p_destination_position);
    if v_destination_area is null then raise exception 'Escolhe uma prateleira de destino válida.'; end if;
  end if;

  select * into w from public.wines where id = p_wine_id and not archived for update;
  if not found then raise exception 'Vinho inexistente ou arquivado.'; end if;
  if p_expected_at is null or w.updated_at is distinct from p_expected_at then
    raise exception 'O stock mudou. Volta a abrir a ficha do vinho.';
  end if;
  if p_source_index is null or p_source_index < 0 or p_source_index >= jsonb_array_length(w.cellar_locations) then
    raise exception 'Prateleira de origem inválida.';
  end if;

  v_before_fridge := w.fridge_qty;
  v_before_storage := w.storage_qty;
  v_source := w.cellar_locations->p_source_index;
  v_source_area := private.inventory_shelf_area(v_source->>'shelf', v_source->>'position');
  if v_source_area is null or v_source_area <> coalesce(v_source->>'area', 'cellar') then
    raise exception 'Prateleira de origem inválida.';
  end if;
  if (v_source_area = 'fridge' and w.fridge_verified_at is null)
    or (v_source_area = 'cellar' and w.storage_verified_at is null) then
    raise exception 'Confere o stock da origem antes de continuar.';
  end if;
  if not v_remove and v_source->>'shelf' = p_destination_shelf and v_source->>'position' = p_destination_position then
    raise exception 'Escolhe uma prateleira diferente da origem.';
  end if;

  v_source_stock := case when v_source_area = 'fridge' then w.fridge_qty else w.storage_qty end;
  v_shelves := private.reconcile_inventory_shelves(w.cellar_locations, v_source_area, v_source_stock);
  v_available := coalesce((v_shelves->p_source_index->>'quantity')::integer, 0);
  if p_amount > v_available then raise exception 'Quantidade insuficiente na prateleira de origem.'; end if;

  if p_amount = v_available then
    v_shelves := v_shelves - p_source_index;
  else
    v_shelves := jsonb_set(v_shelves, array[p_source_index::text, 'quantity'], to_jsonb(v_available - p_amount));
  end if;

  if not v_remove then
    if v_destination_area <> v_source_area then
      v_shelves := private.reconcile_inventory_shelves(v_shelves, v_destination_area,
        case when v_destination_area = 'fridge' then w.fridge_qty else w.storage_qty end);
    end if;
    select (ord - 1)::integer into v_destination_index
    from jsonb_array_elements(v_shelves) with ordinality as items(shelf, ord)
    where shelf->>'shelf' = p_destination_shelf and shelf->>'position' = p_destination_position
      and coalesce(shelf->>'area', 'cellar') = v_destination_area
      and shelf->>'vintage' is not distinct from v_source->>'vintage'
    order by ord limit 1;

    if v_destination_index is null then
      v_shelves := v_shelves || jsonb_build_array(
        (v_source - 'boxes' - 'note') || jsonb_build_object('area', v_destination_area,
          'shelf', p_destination_shelf, 'position', p_destination_position, 'quantity', p_amount));
    else
      v_shelves := jsonb_set(v_shelves, array[v_destination_index::text, 'quantity'],
        to_jsonb(coalesce((v_shelves->v_destination_index->>'quantity')::integer, 0) + p_amount));
    end if;
  end if;

  v_delta_fridge := p_amount * ((v_destination_area is not distinct from 'fridge')::integer - (v_source_area = 'fridge')::integer);
  v_delta_storage := p_amount * ((v_destination_area is not distinct from 'cellar')::integer - (v_source_area = 'cellar')::integer);
  update public.wines
  set cellar_locations = v_shelves, fridge_qty = fridge_qty + v_delta_fridge, storage_qty = storage_qty + v_delta_storage,
      fridge_verified_at = case when v_destination_area = 'fridge' then coalesce(fridge_verified_at, now()) else fridge_verified_at end,
      storage_verified_at = case when v_destination_area = 'cellar' then coalesce(storage_verified_at, now()) else storage_verified_at end,
      updated_at = clock_timestamp()
  where id = w.id returning * into w;

  select display_name into v_name from public.profiles where id = v_actor;
  insert into public.stock_movements (
    wine_id, movement_type, quantity, location, delta_fridge, delta_storage,
    before_fridge_qty, after_fridge_qty, before_storage_qty, after_storage_qty, actor_id, actor_name, note
  ) values (
    w.id, case when v_remove then 'remove' else 'move' end, p_amount,
    case when v_source_area = 'fridge' then 'fridge' else 'storage' end, v_delta_fridge, v_delta_storage,
    v_before_fridge, w.fridge_qty, v_before_storage, w.storage_qty, v_actor, coalesce(v_name, 'Colaborador'),
    concat_ws(' · ', concat_ws(' ', v_source->>'shelf', v_source->>'position'),
      case when not v_remove then 'Destino: ' || p_destination_shelf || ' ' || p_destination_position end, v_note)
  );
  return w;
end;
$$;

create function public.change_inventory_shelf(
  p_wine_id text, p_source_index integer, p_expected_at timestamptz, p_amount integer,
  p_destination_shelf text default null, p_destination_position text default null, p_note text default null
) returns public.wines language sql security invoker set search_path = '' as $$
  select private.change_inventory_shelf(p_wine_id, p_source_index, p_expected_at, p_amount,
    p_destination_shelf, p_destination_position, p_note);
$$;

revoke all on function private.inventory_shelf_area(text,text) from public, anon, authenticated;
revoke all on function private.reconcile_inventory_shelves(jsonb,text,integer) from public, anon, authenticated;
revoke all on function private.change_inventory_shelf(text,integer,timestamptz,integer,text,text,text) from public, anon, authenticated;
revoke all on function public.change_inventory_shelf(text,integer,timestamptz,integer,text,text,text) from public, anon, authenticated;
grant execute on function private.change_inventory_shelf(text,integer,timestamptz,integer,text,text,text) to authenticated;
grant execute on function public.change_inventory_shelf(text,integer,timestamptz,integer,text,text,text) to authenticated;

create or replace function private.receive_at_shelf(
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

  v_area := private.inventory_shelf_area(p_zone, p_position);
  if v_area is null then raise exception 'Escolhe uma prateleira válida para o local indicado.'; end if;
  v_location := case when v_area = 'fridge' then 'fridge' else 'storage' end;

  select * into w from public.wines where id = p_wine_id and not archived for update;
  if not found then raise exception 'Vinho inexistente ou arquivado.'; end if;
  v_locations := private.reconcile_inventory_shelves(w.cellar_locations, v_area,
    case when v_area = 'fridge' then w.fridge_qty else w.storage_qty end);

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

notify pgrst, 'reload schema';
