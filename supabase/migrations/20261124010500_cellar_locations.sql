alter table public.wines
  add column if not exists cellar_locations jsonb not null default '[]'::jsonb,
  add column if not exists catalog_review boolean not null default false;

alter table public.wines
  add constraint wines_cellar_locations_array check (jsonb_typeof(cellar_locations) = 'array'),
  drop constraint wines_category_check,
  add constraint wines_category_check check (category in
    ('tinto','branco','rose','espumante','sobremesa','por_confirmar'));

comment on column public.wines.cellar_locations is
  'Prateleiras e quantidades observadas no levantamento. O stock operacional está em storage_qty e fridge_qty.';

CREATE OR REPLACE FUNCTION private.do_save_wine(p_id text, p_name text, p_category text, p_region text, p_price_cents integer, p_menu boolean, p_volume_ml integer, p_note text, p_archived boolean)
 RETURNS wines
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare w public.wines%rowtype; v_id text;
begin
  if not private.is_admin() then raise exception 'Apenas administradores podem alterar a carta.'; end if;
  if length(trim(coalesce(p_name,''))) < 2 or length(p_name) > 180 then raise exception 'Nome inválido.'; end if;
  if p_category not in ('tinto','branco','rose','espumante','sobremesa','por_confirmar') then raise exception 'Categoria inválida.'; end if;
  if p_volume_ml is null or p_volume_ml <= 0 then raise exception 'Volume inválido.'; end if;
  if p_price_cents < 0 then raise exception 'Preço inválido.'; end if;
  v_id := coalesce(nullif(trim(p_id),''), 'novo-' || pg_catalog.gen_random_uuid()::text);
  insert into public.wines(id,name,category,region,price_cents,menu,volume_ml,note,archived,sort_order)
  values (v_id,trim(p_name),p_category,coalesce(nullif(trim(p_region),''),'Sem região'),
          p_price_cents,coalesce(p_menu,false),p_volume_ml,nullif(trim(coalesce(p_note,'')),''),
          coalesce(p_archived,false),coalesce((select max(sort_order)+1 from public.wines),1))
  on conflict (id) do update set
    name = excluded.name,category = excluded.category,region=excluded.region,
    price_cents=excluded.price_cents,menu=excluded.menu,volume_ml=excluded.volume_ml,
    note=excluded.note,archived=excluded.archived,updated_at=now()
  returning * into w;
  return w;
end;
$function$;
