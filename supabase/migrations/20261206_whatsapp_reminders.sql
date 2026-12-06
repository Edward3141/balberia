-- Menol Barber Pro: infraestructura segura para recordatorios WhatsApp.
-- Ejecutar en Supabase SQL Editor. La integración permanece desactivada hasta configurar Meta.
alter table public.appointments
  add column if not exists whatsapp_opt_in boolean not null default false;

alter table public.shop_settings
  add column if not exists whatsapp_enabled boolean not null default false;

alter table public.shop_settings
  alter column reminder_minutes_before set default 15;
update public.shop_settings set reminder_minutes_before = 15 where id = 1;

create table if not exists public.whatsapp_reminder_logs (
  id bigint generated always as identity primary key,
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued','sent','failed')),
  recipient text,
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.whatsapp_reminder_logs enable row level security;
-- Sin políticas para anon/authenticated: solo service_role desde Edge Function.
create index if not exists appointments_whatsapp_due_idx
  on public.appointments (date, time, status)
  where status = 'pendiente' and whatsapp_opt_in = true;
