create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  role text not null default 'barber' check (role in ('owner','barber')),
  status text not null default 'pending' check (status in ('pending','active','disabled')),
  created_at timestamptz not null default now()
);
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  price integer not null check (price >= 0 and price <= 1000000),
  duration integer not null check (duration between 5 and 480),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.shop_settings (
  id integer primary key default 1 check (id = 1),
  is_open_today boolean not null default true,
  closed_message text not null default 'Hoy estamos cerrados. ¡Agenda tu turno para otro día!',
  open_hour integer not null default 9 check (open_hour between 0 and 23),
  close_hour integer not null default 19 check (close_hour between 0 and 23),
  has_lunch_break boolean not null default true,
  lunch_hour integer not null default 13 check (lunch_hour between 0 and 23),
  barber_whatsapp text not null default '',
  bot_enabled boolean not null default true,
  reminder_minutes_before integer not null default 30 check (reminder_minutes_before between 5 and 1440),
  updated_at timestamptz not null default now()
);
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  time text not null check (time in ('08:00 AM','09:00 AM','10:00 AM','11:00 AM','12:00 PM','01:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM','07:00 PM','08:00 PM','09:00 PM')),
  client_name text not null check (char_length(client_name) between 2 and 80),
  client_phone text not null check (char_length(client_phone) between 7 and 25),
  services jsonb not null check (jsonb_typeof(services) = 'array' and jsonb_array_length(services) between 1 and 10),
  total_price integer not null check (total_price >= 0 and total_price <= 1000000),
  total_duration integer not null check (total_duration between 5 and 1440),
  status text not null default 'pendiente' check (status in ('pendiente','completada','cancelada')),
  bot_status text not null default 'pendiente' check (bot_status in ('pendiente','recordatorio_enviado','confirmado_whatsapp','cancelado_whatsapp')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists appointments_date_status_idx on public.appointments(date, status);
create unique index if not exists appointments_unique_active_slot on public.appointments(date, time) where status <> 'cancelada';

create or replace function private.is_active_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.status = 'active');
$$;
create or replace function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.status = 'active' and p.role = 'owner');
$$;
revoke all on function private.is_active_staff() from public;
revoke all on function private.is_owner() from public;
grant execute on function private.is_active_staff() to authenticated;
grant execute on function private.is_owner() to authenticated;

create or replace function private.handle_new_barber() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id,email,display_name,role,status)
  values (new.id, coalesce(new.email,''), coalesce(new.raw_user_meta_data ->> 'display_name',''), 'barber','pending')
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_barber() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_barber on auth.users;
create trigger on_auth_user_created_barber after insert on auth.users
for each row execute procedure private.handle_new_barber();

create or replace function private.validate_public_booking() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  settings_row public.shop_settings%rowtype;
  booked_hour integer;
  service_count integer;
  computed_price integer;
  computed_duration integer;
begin
  if (select auth.uid()) is not null then return new; end if;
  if new.date < (now() at time zone 'America/Santo_Domingo')::date
     or new.date > (now() at time zone 'America/Santo_Domingo')::date + 90 then
    raise exception 'La fecha de la reserva no es válida';
  end if;
  select * into settings_row from public.shop_settings where id = 1;
  if not found or (not settings_row.is_open_today and new.date = (now() at time zone 'America/Santo_Domingo')::date) then
    raise exception 'La barbería no está abierta para esa fecha';
  end if;
  booked_hour := case new.time
    when '08:00 AM' then 8 when '09:00 AM' then 9 when '10:00 AM' then 10
    when '11:00 AM' then 11 when '12:00 PM' then 12 when '01:00 PM' then 13
    when '02:00 PM' then 14 when '03:00 PM' then 15 when '04:00 PM' then 16
    when '05:00 PM' then 17 when '06:00 PM' then 18 when '07:00 PM' then 19
    when '08:00 PM' then 20 when '09:00 PM' then 21 else null end;
  if booked_hour is null or booked_hour < settings_row.open_hour or booked_hour > settings_row.close_hour
     or (settings_row.has_lunch_break and booked_hour = settings_row.lunch_hour) then
    raise exception 'La hora seleccionada no está disponible';
  end if;
  if new.date = (now() at time zone 'America/Santo_Domingo')::date
     and booked_hour <= extract(hour from (now() at time zone 'America/Santo_Domingo')) then
    raise exception 'La hora seleccionada ya pasó';
  end if;
  select count(*), coalesce(sum(s.price),0), coalesce(sum(s.duration),0)
    into service_count, computed_price, computed_duration
  from jsonb_array_elements(new.services) as x(item)
  join public.services s on s.id = (x.item->>'id')::uuid and s.active = true
  where (x.item->>'price')::integer = s.price and (x.item->>'duration')::integer = s.duration;
  if service_count <> jsonb_array_length(new.services) or service_count < 1 or service_count > 10
     or computed_price <> new.total_price or computed_duration <> new.total_duration then
    raise exception 'Los servicios o importes de la reserva no son válidos';
  end if;
  return new;
end;
$$;
revoke all on function private.validate_public_booking() from public, anon, authenticated;
drop trigger if exists validate_public_booking_before_insert on public.appointments;
create trigger validate_public_booking_before_insert before insert on public.appointments
for each row execute procedure private.validate_public_booking();

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.shop_settings enable row level security;
alter table public.appointments enable row level security;
create policy "profile self or owner read" on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select private.is_owner()));
create policy "owner manages profiles" on public.profiles for update to authenticated
using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "public reads active services" on public.services for select to anon, authenticated using (active = true);
create policy "staff reads all services" on public.services for select to authenticated using ((select private.is_active_staff()));
create policy "staff manages services" on public.services for all to authenticated
using ((select private.is_active_staff())) with check ((select private.is_active_staff()));
create policy "public reads shop settings" on public.shop_settings for select to anon, authenticated using (true);
create policy "owner manages shop settings" on public.shop_settings for all to authenticated
using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "public sees only occupied time slots" on public.appointments for select to anon using (status <> 'cancelada');
create policy "staff reads all appointments" on public.appointments for select to authenticated using ((select private.is_active_staff()));
create policy "public creates booking" on public.appointments for insert to anon with check (
  status = 'pendiente' and created_by is null
  and char_length(trim(client_name)) between 2 and 80
  and char_length(trim(client_phone)) between 7 and 25
  and date >= (now() at time zone 'America/Santo_Domingo')::date
  and date <= (now() at time zone 'America/Santo_Domingo')::date + 90
);
create policy "staff creates walkins" on public.appointments for insert to authenticated
with check ((select private.is_active_staff()));
create policy "staff updates appointments" on public.appointments for update to authenticated
using ((select private.is_active_staff())) with check ((select private.is_active_staff()));
create policy "owner deletes appointments" on public.appointments for delete to authenticated
using ((select private.is_owner()));

revoke all on public.profiles,public.services,public.shop_settings,public.appointments from anon,authenticated;
grant usage on schema public to anon,authenticated;
grant select on public.profiles to authenticated;
grant update(status,role,display_name) on public.profiles to authenticated;
grant select,insert,update,delete on public.services to authenticated;
grant select on public.services to anon;
grant select,update on public.shop_settings to authenticated;
grant select on public.shop_settings to anon;
grant select on public.appointments to authenticated;
grant insert,update,delete on public.appointments to authenticated;
grant select(date,time,status) on public.appointments to anon;
grant insert(date,time,client_name,client_phone,services,total_price,total_duration,status) on public.appointments to anon;

insert into public.services(name,price,duration,active)
select v.name,v.price,v.duration,v.active from (values
 ('Corte Clásico',350,30,true),('Fade / Degradado',450,40,true),
 ('Arreglo de Barba',250,20,true),('Cerquillo / Limpieza',150,15,true),
 ('Cejas',100,10,true),('Tinte / Diseño Especial',700,50,false)
) as v(name,price,duration,active) where not exists(select 1 from public.services);
insert into public.shop_settings(id) values(1) on conflict(id) do nothing;

-- Ajustes finales de mínimo privilegio aplicados tras la primera revisión de seguridad.
drop policy if exists "public reads active services" on public.services;
drop policy if exists "staff reads all services" on public.services;
drop policy if exists "staff manages services" on public.services;
create policy "public reads active services" on public.services for select to anon using (active = true);
create policy "staff reads all services" on public.services for select to authenticated using ((select private.is_active_staff()));
create policy "staff inserts services" on public.services for insert to authenticated with check ((select private.is_active_staff()));
create policy "staff updates services" on public.services for update to authenticated using ((select private.is_active_staff())) with check ((select private.is_active_staff()));
create policy "staff deletes services" on public.services for delete to authenticated using ((select private.is_active_staff()));

drop policy if exists "public reads shop settings" on public.shop_settings;
drop policy if exists "owner manages shop settings" on public.shop_settings;
create policy "public reads shop settings" on public.shop_settings for select to anon using (true);
create policy "staff reads shop settings" on public.shop_settings for select to authenticated using ((select private.is_active_staff()));
create policy "owner updates shop settings" on public.shop_settings for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));
create policy "owner inserts shop settings" on public.shop_settings for insert to authenticated with check ((select private.is_owner()));

drop function if exists public.handle_new_barber();

drop policy if exists "public creates booking" on public.appointments;
create policy "public creates booking" on public.appointments for insert to anon with check (
  status = 'pendiente' and created_by is null
  and char_length(trim(client_name)) between 2 and 80
  and char_length(trim(client_phone)) between 7 and 25
  and date >= (now() at time zone 'America/Santo_Domingo')::date
  and date <= (now() at time zone 'America/Santo_Domingo')::date + 90
);
update public.shop_settings set barber_whatsapp = '849-580-4709' where id = 1 and coalesce(barber_whatsapp,'') = '';

-- Endurecimiento final aplicado al proyecto Supabase de produccion.
-- Mantiene las mismas reglas que la base ya desplegada.
drop policy if exists "public reads active services" on public.services;
drop policy if exists "staff reads all services" on public.services;
drop policy if exists "staff manages services" on public.services;
create policy "public reads active services" on public.services
for select to anon using (active = true);
create policy "staff reads all services" on public.services
for select to authenticated using ((select private.is_active_staff()));
create policy "staff inserts services" on public.services
for insert to authenticated with check ((select private.is_active_staff()));
create policy "staff updates services" on public.services
for update to authenticated using ((select private.is_active_staff()))
with check ((select private.is_active_staff()));
create policy "staff deletes services" on public.services
for delete to authenticated using ((select private.is_active_staff()));

drop policy if exists "public reads shop settings" on public.shop_settings;
drop policy if exists "owner manages shop settings" on public.shop_settings;
create policy "public reads shop settings" on public.shop_settings
for select to anon using (true);
create policy "staff reads shop settings" on public.shop_settings
for select to authenticated using ((select private.is_active_staff()));
create policy "owner updates shop settings" on public.shop_settings
for update to authenticated using ((select private.is_owner()))
with check ((select private.is_owner()));
create policy "owner inserts shop settings" on public.shop_settings
for insert to authenticated with check ((select private.is_owner()));

drop policy if exists "public creates booking" on public.appointments;
create policy "public creates booking" on public.appointments
for insert to anon with check (
  status = 'pendiente' and created_by is null
  and char_length(trim(client_name)) between 2 and 80
  and char_length(trim(client_phone)) between 7 and 25
  and date >= (now() at time zone 'America/Santo_Domingo')::date
  and date <= (now() at time zone 'America/Santo_Domingo')::date + 90
);
