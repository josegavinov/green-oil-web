-- ============================================================
-- Migración 01 · Avisos de entrega (reto_pledges)
-- Para bases que ya ejecutaron schema.sql ANTES de esta función.
-- Ejecutar completo en el SQL Editor de Supabase. Es seguro
-- correrlo una sola vez; si es una base nueva, usa schema.sql.
-- ============================================================

create table if not exists public.reto_pledges (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  participant_id uuid not null references public.reto_participants (id) on delete cascade,
  liters         numeric(6, 2) not null check (liters > 0 and liters <= 50),
  status         text not null default 'anunciada'
                 check (status in ('anunciada', 'entregada')),
  delivery_id    uuid references public.reto_deliveries (id)
);

alter table public.reto_pledges enable row level security;

create policy "reto_pledges_select_publico"
  on public.reto_pledges for select
  to anon, authenticated
  using (true);

create policy "reto_pledges_insert_publico"
  on public.reto_pledges for insert
  to anon, authenticated
  with check (status = 'anunciada' and delivery_id is null);

-- Reemplaza la función anterior (3 argumentos) por la nueva (4):
-- si quedaran las dos, la API no sabría cuál invocar.
drop function if exists public.record_reto_delivery(uuid, numeric, text);

create or replace function public.record_reto_delivery(
  p_participant uuid,
  p_liters      numeric,
  p_pin         text,
  p_pledge      uuid default null
)
returns public.reto_deliveries
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_row public.reto_deliveries;
begin
  select admin_pin into v_pin from public.reto_config;

  if v_pin is null or v_pin is distinct from p_pin then
    raise exception 'PIN_INVALIDO';
  end if;

  if p_liters is null or p_liters <= 0 or p_liters > 50 then
    raise exception 'LITROS_INVALIDOS';
  end if;

  insert into public.reto_deliveries (participant_id, liters, points)
  values (p_participant, p_liters, round(p_liters * 10))
  returning * into v_row;

  -- Si la entrega confirma un aviso del ciudadano, lo cierra.
  if p_pledge is not null then
    update public.reto_pledges
    set status = 'entregada', delivery_id = v_row.id
    where id = p_pledge
      and participant_id = p_participant
      and status = 'anunciada';
  end if;

  return v_row;
end;
$$;

revoke all on function public.record_reto_delivery(uuid, numeric, text, uuid) from public;
grant execute on function public.record_reto_delivery(uuid, numeric, text, uuid) to anon, authenticated;
