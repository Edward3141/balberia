# Menol Barber Pro

Aplicación de reservas y administración para **El Menol Barber Shop**, con React, Vite y Supabase.

**Desarrollo y firma:** Ing. Edward Tejada

## Funciones actuales

- Reservas públicas de clientes sin crear una cuenta.
- Agenda privada para barberos aprobados.
- Administración de servicios, precios, duración y horarios.
- Acceso con Supabase Auth; las cuentas nuevas quedan pendientes hasta aprobación.
- Base de datos PostgreSQL con Row Level Security (RLS).
- Vista pública de disponibilidad sin exponer nombres ni teléfonos de clientes.
- Asistente FAQ local para precios, servicios y horarios.

## Tecnologías

- React 18 + Vite 5
- Supabase JS 2
- PostgreSQL 17
- Node.js 20+

## Preparar en Windows

1. Instala Node.js 20 o superior.
2. Copia `.env.example` como `.env`.
3. Ejecuta `npm ci`.
4. Ejecuta `npm test`.
5. Ejecuta `npm run build`.
6. El sitio de producción queda en `dist/`.

## Variables públicas

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Solo se usa la clave publishable en el navegador. **Nunca agregues una clave `service_role` o `sb_secret` al frontend.**

## Propietario inicial

1. Crea la cuenta desde Acceso Barbero usando el correo del propietario.
2. Confirma el correo si Supabase lo solicita.
3. Abre `supabase/bootstrap_owner.sql` y sustituye el correo de ejemplo por el correo real.
4. Ejecuta ese SQL en Supabase SQL Editor.
5. Inicia sesión en la aplicación.

## Estado de integraciones

- WhatsApp: la interfaz heredada todavía es un simulador; no envía mensajes reales.
- Recordatorios automáticos: requieren integración oficial de Meta WhatsApp Cloud API, consentimiento del cliente, plantillas aprobadas y secretos configurados en backend.
- Asistente de voz Android manos libres: requiere una aplicación Android nativa y permisos/servicio foreground; el navegador web no puede garantizar escucha permanente con pantalla apagada.
- La aplicación no debe considerarse lista para producción hasta completar pruebas reales de login, reservas, publicación y mensajería.

## Compilación y artefactos

El workflow de GitHub Actions ejecuta `npm ci`, `npm test` y `npm run build`. Si termina correctamente, publica dos artefactos descargables:
- `Menol-Barber-Pro-web-dist`: sitio web listo para hosting estático.
- `Menol-Barber-Pro-source`: archivo ZIP con el código fuente completo.

## Base de datos

El esquema y las migraciones originales se encuentran en `supabase/`. El proyecto Supabase conectado es `el-menol-barber-shop`. Revisa `TEST_STATUS.md` para el estado documentado de las pruebas anteriores.

---
**Ing. Edward Tejada**
