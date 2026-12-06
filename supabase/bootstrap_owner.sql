-- PASO ÚNICO: primero crea tu cuenta desde la app usando tu propio correo.
-- Luego reemplaza el correo de ejemplo por el mismo correo y ejecuta este SQL
-- en Supabase > SQL Editor. Esto convierte SOLO esa cuenta en propietaria.
update public.profiles
set role = 'owner', status = 'active'
where lower(email) = lower('REEMPLAZA_POR_TU_CORREO@ejemplo.com');

-- Para aprobar a otro barbero después:
-- update public.profiles set status = 'active'
-- where lower(email) = lower('CORREO_DEL_BARBERO@ejemplo.com') and role = 'barber';
