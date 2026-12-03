alter table public.profiles
  drop constraint profiles_role_check,
  add constraint profiles_role_check check (role in ('admin', 'staff', 'viewer'));

create function private.can_manage_stock()
returns boolean language sql stable security invoker set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and approved and role in ('admin', 'staff')
  );
$$;

revoke all on function private.can_manage_stock() from public, anon, authenticated;

CREATE OR REPLACE FUNCTION private.complete_sale_refill(p_sale_id bigint)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_completed_at timestamptz;
  v_wine_id text;
  v_quantity integer;
  v_seller text;
begin
  if (select auth.uid()) is null or not private.can_manage_stock() then
    raise exception 'Conta não autorizada.' using errcode = '42501';
  end if;

  select request.completed_at, sale.wine_id, sale.quantity, sale.actor_name
    into v_completed_at, v_wine_id, v_quantity, v_seller
  from public.refill_requests as request
  join public.stock_movements as sale on sale.id = request.sale_id
  where request.sale_id = p_sale_id
  for update of request;

  if not found then raise exception 'Pedido de reposição não encontrado.'; end if;
  if v_completed_at is not null then return false; end if;

  -- A validação, transferência de stock e auditoria seguem a operação existente.
  perform private.do_movement(
    v_wine_id, 'refill', v_quantity, 'fridge', null,
    pg_catalog.format('Venda de %s · movimento #%s', v_seller, p_sale_id)
  );

  update public.refill_requests set completed_at = now() where sale_id = p_sale_id;
  return true;
end;
$function$;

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
    if w.fridge_verified_at is null then raise exception 'Confirme primeiro a contagem do frigorífico.'; end if;
    if w.fridge_qty < p_amount then raise exception 'Stock insuficiente no frigorífico.'; end if;
    v_df := -p_amount;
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

CREATE OR REPLACE FUNCTION private.do_set_profile(p_id uuid, p_role text, p_approved boolean)
 RETURNS profiles
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.profiles%rowtype;
begin
  if not private.is_admin() then raise exception 'Apenas administradores podem gerir acessos.'; end if;
  if p_role not in ('admin','staff','viewer') then raise exception 'Papel inválido.'; end if;
  if p_id = (select auth.uid()) and (p_role <> 'admin' or not p_approved) then
    raise exception 'Não pode remover o seu próprio acesso de administrador.';
  end if;
  update public.profiles set role = p_role, approved = p_approved where id = p_id returning * into p;
  if not found then raise exception 'Conta não encontrada.'; end if;
  return p;
end;
$function$;
