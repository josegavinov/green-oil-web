-- ============================================================
-- GreenOil · Reto Ciudadano
-- Ejecutar completo en el SQL Editor de Supabase (una sola vez).
--
-- Modelo de seguridad: la clave "anon" viaja en el navegador y es
-- pública, así que cualquiera puede leer el ranking e inscribirse,
-- pero las ENTREGAS sólo se insertan a través de la función
-- record_reto_delivery, que valida un PIN del lado del servidor.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- Tablas
-- ------------------------------------------------------------

create table if not exists public.reto_participants (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(trim(name)) >= 3),
  -- Cédula o teléfono, sólo dígitos (lo normaliza la app).
  contact    text not null,
  constraint reto_participants_contact_unique unique (contact)
);

create table if not exists public.reto_deliveries (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  participant_id uuid not null references public.reto_participants (id) on delete cascade,
  liters         numeric(6, 2) not null check (liters > 0 and liters <= 50),
  points         integer not null check (points >= 0)
);

-- Avisos de entrega: el ciudadano declara cuántos litros llevará.
-- No otorgan puntos; el stand los confirma con el peso real.
create table if not exists public.reto_pledges (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  participant_id uuid not null references public.reto_participants (id) on delete cascade,
  liters         numeric(6, 2) not null check (liters > 0 and liters <= 50),
  status         text not null default 'anunciada'
                 check (status in ('anunciada', 'entregada')),
  delivery_id    uuid references public.reto_deliveries (id)
);

-- Configuración del programa: una sola fila con el PIN del stand.
create table if not exists public.reto_config (
  id        boolean primary key default true check (id),
  admin_pin text not null
);

-- PIN inicial. CÁMBIALO antes de la feria:
--   update public.reto_config set admin_pin = 'TU_PIN';
insert into public.reto_config (admin_pin)
values ('2468')
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------

alter table public.reto_participants enable row level security;
alter table public.reto_deliveries  enable row level security;
alter table public.reto_pledges     enable row level security;
alter table public.reto_config      enable row level security;

-- Ranking público: cualquiera puede leer participantes y entregas.
create policy "reto_participants_select_publico"
  on public.reto_participants for select
  to anon, authenticated
  using (true);

create policy "reto_deliveries_select_publico"
  on public.reto_deliveries for select
  to anon, authenticated
  using (true);

-- Inscripción abierta: cualquiera puede registrarse.
create policy "reto_participants_insert_publico"
  on public.reto_participants for insert
  to anon, authenticated
  with check (true);

-- Avisos: lectura pública y creación abierta, pero siempre nacen
-- "anunciada" (nadie puede insertarse un aviso ya entregado) y sólo
-- record_reto_delivery los marca como entregados.
create policy "reto_pledges_select_publico"
  on public.reto_pledges for select
  to anon, authenticated
  using (true);

create policy "reto_pledges_insert_publico"
  on public.reto_pledges for insert
  to anon, authenticated
  with check (status = 'anunciada' and delivery_id is null);

-- Sin política de INSERT sobre reto_deliveries: las entregas sólo
-- entran por record_reto_delivery (con PIN). Sin políticas sobre
-- reto_config: el PIN nunca es legible desde el cliente.

-- ------------------------------------------------------------
-- Registrar una entrega pesada en el stand (requiere PIN)
-- ------------------------------------------------------------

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
