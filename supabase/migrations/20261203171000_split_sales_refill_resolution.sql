alter table public.refill_requests
  add column resolution text,
  add column resolved_by uuid references auth.users (id) on delete set null,
  add column resolved_by_name text,
  add column reason text,
  add constraint refill_resolution_check check (
    resolution is null or (
      completed_at is not null and resolved_by_name is not null and (
        (resolution = 'restocked' and reason is null)
        or (resolution = 'not_restocked' and reason is not null and length(trim(reason)) between 1 and 500)
      )
    )
  );

-- Use the recorded shelf quantities as the initial downstairs stock.
-- Preserve any newer physical counts, including confirmed zeros.
with mapped_stock as (
  select w.id, sum((shelf->>'quantity')::integer)::integer as amount
  from public.wines as w
  cross join lateral jsonb_array_elements(w.cellar_locations) as shelf
  where not w.archived and w.fridge_verified_at is null
    and shelf->>'area' = 'fridge' and shelf->>'shelf' in ('Arca 1', 'Arca 2')
    and (shelf->>'quantity') ~ '^[0-9]+$'
  group by w.id
)
update public.wines as w
set fridge_qty = mapped_stock.amount, fridge_verified_at = now(), updated_at = now()
from mapped_stock
where w.id = mapped_stock.id and w.fridge_verified_at is null;

CREATE OR REPLACE FUNCTION private.do_movement(p_wine_id text, p_type text, p_amount integer DEFAULT 1, p_location text DEFAULT 'fridge'::text, p_count integer DEFAULT NULL::integer, p_note text DEFAULT NULL::text)
 RETURNS wines
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  w public.wines%rowtype;
  v_df integer := 0;
  v_ds integer := 0;
  v_name text;
  v_before_f integer;
  v_before_s integer;
  v_qty integer;
begin
  if not private.can_manage_stock() then
    raise exception 'Conta não autorizada. Aguarde aprovação do administrador.';
  end if;
  if p_location not in ('fridge','storage') then
    raise exception 'Localização inválida.';
  end if;
  if p_type not in ('sale','refill','return','receive','loss','count') then
    raise exception 'Operação inválida.';
  end if;
  if p_type <> 'count' and (p_amount is null or p_amount < 1 or p_amount > 10000) then
    raise exception 'A quantidade deve ser positiva.';
  end if;
  if p_type = 'count' and (p_count is null or p_count < 0 or p_count > 100000) then
    raise exception 'Contagem inválida.';
  end if;
  if p_type = 'receive' and not private.is_admin() then
    raise exception 'Só administradores podem registar novas entradas.';
  end if;
  if p_type = 'loss' and length(trim(coalesce(p_note,''))) < 3 then
    raise exception 'Indique o motivo da quebra ou perda.';
  end if;

  select * into w from public.wines where id = p_wine_id and archived = false for update;
  if not found then raise exception 'Vinho inexistente ou arquivado.'; end if;
  v_before_f := w.fridge_qty;
  v_before_s := w.storage_qty;

  if p_type = 'sale' then
    if p_location = 'fridge' and w.fridge_verified_at is not null then
      v_df := -least(w.fridge_qty, p_amount);
    end if;
    v_ds := -p_amount - v_df;
    if v_ds < 0 and (w.storage_verified_at is null or w.storage_qty < -v_ds) then
      raise exception 'Stock confirmado insuficiente para esta venda. Atualiza o inventário e verifica as quantidades.';
    end if;
    p_location := case when v_df < 0 then 'fridge' else 'storage' end;
  elsif p_type = 'refill' then
    if w.fridge_verified_at is null or w.storage_verified_at is null then
      raise exception 'Confirme primeiro o frigorífico e o armazém.';
    end if;
    if w.storage_qty < p_amount then raise exception 'Stock insuficiente no armazém.'; end if;
    v_df := p_amount; v_ds := -p_amount;
  elsif p_type = 'return' then
    if w.fridge_verified_at is null or w.storage_verified_at is null then
      raise exception 'Confirme primeiro o frigorífico e o armazém.';
    end if;
    if w.fridge_qty < p_amount then raise exception 'Stock insuficiente no frigorífico.'; end if;
    v_df := -p_amount; v_ds := p_amount;
  elsif p_type = 'receive' then
    if p_location = 'fridge' then
      if w.fridge_verified_at is null then raise exception 'Confirme primeiro a contagem do frigorífico.'; end if;
      v_df := p_amount;
    else
      if w.storage_verified_at is null then raise exception 'Confirme primeiro a contagem do armazém.'; end if;
      v_ds := p_amount;
    end if;
  elsif p_type = 'loss' then
    if p_location = 'fridge' then
      if w.fridge_verified_at is null then raise exception 'Confirme primeiro a contagem do frigorífico.'; end if;
      if w.fridge_qty < p_amount then raise exception 'Stock insuficiente no frigorífico.'; end if;
      v_df := -p_amount;
    else
      if w.storage_verified_at is null then raise exception 'Confirme primeiro a contagem do armazém.'; end if;
      if w.storage_qty < p_amount then raise exception 'Stock insuficiente no armazém.'; end if;
      v_ds := -p_amount;
    end if;
  else -- count
    if p_location = 'fridge' then
      v_df := p_count - w.fridge_qty;
      w.fridge_verified_at := now();
    else
      v_ds := p_count - w.storage_qty;
      w.storage_verified_at := now();
    end if;
  end if;

  update public.wines
  set fridge_qty = fridge_qty + v_df,
      storage_qty = storage_qty + v_ds,
      fridge_verified_at = w.fridge_verified_at,
      storage_verified_at = w.storage_verified_at,
      updated_at = now()
  where id = w.id
  returning * into w;

  select display_name into v_name from public.profiles where id = (select auth.uid());
  v_qty := case when p_type = 'count' then abs(v_df + v_ds) else p_amount end;
  insert into public.stock_movements(
    wine_id, movement_type, quantity, location,
    delta_fridge, delta_storage,
    before_fridge_qty, after_fridge_qty, before_storage_qty, after_storage_qty,
    actor_id, actor_name, note
  ) values (
    p_wine_id, p_type, v_qty, p_location,
    v_df, v_ds, v_before_f, w.fridge_qty, v_before_s, w.storage_qty,
    (select auth.uid()), coalesce(v_name,'Colaborador'), nullif(left(trim(coalesce(p_note,'')), 500), '')
  );
  return w;
end;
$function$;

create function private.record_sale(p_wine_id text, p_amount integer, p_location text,
  p_expected_fridge integer, p_note text)
returns public.wines language plpgsql security definer set search_path = '' as $$
declare
  v_from_fridge integer;
begin
  if not private.can_manage_stock() then
    raise exception 'Conta não autorizada.' using errcode = '42501';
  end if;
  select case when p_location = 'fridge' and fridge_verified_at is not null
    then least(fridge_qty, p_amount) else 0 end
  into v_from_fridge
  from public.wines where id = p_wine_id and not archived for update;
  if not found then raise exception 'Vinho inexistente ou arquivado.'; end if;
  if v_from_fridge is distinct from p_expected_fridge then
    raise exception 'O stock nas arcas mudou. Confirma a origem e tenta novamente.';
  end if;
  return private.do_movement(p_wine_id, 'sale', p_amount, p_location, null, p_note);
end;
$$;

create function public.record_sale(p_wine_id text, p_amount integer, p_location text,
  p_expected_fridge integer, p_note text default null)
returns public.wines language sql security invoker set search_path = '' as $$
  select private.record_sale(p_wine_id, p_amount, p_location, p_expected_fridge, p_note);
$$;

revoke all on function private.record_sale(text, integer, text, integer, text) from public, anon, authenticated;
revoke all on function public.record_sale(text, integer, text, integer, text) from public, anon, authenticated;
grant execute on function private.record_sale(text, integer, text, integer, text) to authenticated;
grant execute on function public.record_sale(text, integer, text, integer, text) to authenticated;

create or replace function private.queue_sale_refill()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.delta_fridge < 0 then
    insert into public.refill_requests (sale_id) values (new.id);
  end if;
  return new;
end;
$$;

create function private.resolve_sale_refill(p_sale_id bigint, p_restocked boolean, p_reason text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_completed_at timestamptz;
  v_wine_id text;
  v_quantity integer;
  v_actor uuid := auth.uid();
  v_name text;
  v_reason text := nullif(trim(p_reason), '');
begin
  if v_actor is null or not private.can_manage_stock() then
    raise exception 'Conta não autorizada.' using errcode = '42501';
  end if;
  if p_restocked is null then
    raise exception 'Indica se a reposição foi feita.';
  end if;
  if not p_restocked and (v_reason is null or length(v_reason) > 500) then
    raise exception 'Indica o motivo da não reposição (até 500 caracteres).';
  end if;

  select request.completed_at, sale.wine_id, -sale.delta_fridge
    into v_completed_at, v_wine_id, v_quantity
  from public.refill_requests as request
  join public.stock_movements as sale on sale.id = request.sale_id
  where request.sale_id = p_sale_id
  for update of request;

  if not found then raise exception 'Pedido de reposição não encontrado.'; end if;
  if v_completed_at is not null then return false; end if;

  if p_restocked then
    perform private.do_movement(v_wine_id, 'refill', v_quantity, 'fridge', null,
      format('Reposição da venda #%s', p_sale_id));
  end if;

  select display_name into v_name from public.profiles where id = v_actor;
  update public.refill_requests
  set completed_at = now(),
      resolution = case when p_restocked then 'restocked' else 'not_restocked' end,
      resolved_by = v_actor,
      resolved_by_name = coalesce(v_name, 'Colaborador'),
      reason = case when not p_restocked then v_reason end
  where sale_id = p_sale_id;
  return true;
end;
$$;

create or replace function private.complete_sale_refill(p_sale_id bigint)
returns boolean language sql security definer set search_path = '' as $$
  select private.resolve_sale_refill(p_sale_id, true, null);
$$;

create function public.resolve_refill(p_sale_id bigint, p_restocked boolean, p_reason text default null)
returns boolean language sql security invoker set search_path = '' as $$
  select private.resolve_sale_refill(p_sale_id, p_restocked, p_reason);
$$;

revoke all on function private.resolve_sale_refill(bigint, boolean, text) from public, anon, authenticated;
revoke all on function public.resolve_refill(bigint, boolean, text) from public, anon, authenticated;
grant execute on function private.resolve_sale_refill(bigint, boolean, text) to authenticated;
grant execute on function public.resolve_refill(bigint, boolean, text) to authenticated;
notify pgrst, 'reload schema';
