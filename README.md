# El Menol Barber Shop

<<<<<<< HEAD
Aplicación web React + Vite que conserva el diseño negro/dorado original y añade reservas públicas, panel privado con Supabase Auth y un asistente de preguntas frecuentes.

## Lo que incluye

- Los clientes consultan servicios, precios, horarios y reservan **sin crear cuenta**.
- Los barberos se registran con correo y contraseña mediante Supabase Auth.
- Las cuentas nuevas quedan `pending`; no pueden entrar al panel hasta que el propietario las apruebe.
- El propietario se configura una sola vez con `supabase/bootstrap_owner.sql`.
- Servicios, citas y configuración se guardan en Supabase.
- RLS en todas las tablas expuestas. La vista pública de citas solo puede consultar fecha, hora y estado; no puede leer nombres ni teléfonos.
- La base de datos valida fecha, horario, pausa de almuerzo, servicios activos, precios y duración; también impide reservar dos veces el mismo espacio.
- El chatbot integrado responde preguntas frecuentes usando los datos actuales de servicios y horarios. No requiere cuenta de cliente ni proveedor externo.

## Requisitos

- Node.js 20 o superior.
- npm.
- Proyecto Supabase activo.

## Preparar localmente

1. Copia `.env.example` como `.env`.
2. Instala dependencias: `npm install`.
3. Inicia: `npm run dev`.
4. Abre la URL que muestre Vite.

Variables públicas necesarias:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

La clave `sb_publishable_...` está diseñada para el navegador y se protege con RLS. **Nunca agregues una `service_role` ni una clave `sb_secret_...` al frontend ni a Netlify.**

## Configurar el primer propietario

1. Abre la aplicación y pulsa **Acceso Barbero**.
2. Cambia a **Crear cuenta con correo**, registra tu correo y una contraseña fuerte.
3. Si Supabase solicita confirmar el correo, confirma el mensaje recibido.
4. En Supabase Dashboard abre **SQL Editor**.
5. Abre `supabase/bootstrap_owner.sql`, reemplaza `REEMPLAZA_POR_TU_CORREO@ejemplo.com` por el correo que registraste y ejecuta el SQL.
6. Inicia sesión. Ya tendrás rol `owner`.

Las demás cuentas se crean como `barber/pending`. Para aprobar una, el propietario ejecuta en SQL Editor el UPDATE comentado al final de `bootstrap_owner.sql`, sustituyendo el correo del barbero. Nunca se permite que un usuario se asigne a sí mismo el rol owner desde la aplicación.

## Publicar en Netlify (plan gratuito)

1. En Netlify selecciona **Add new site → Deploy manually** para subir el contenido de `dist/`, o conecta GitHub más adelante si deseas despliegue automático.
2. Para generar `dist/`, ejecuta `npm install` y `npm run build`.
3. En Site configuration → Environment variables agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Si cambias variables después de compilar, vuelve a generar y subir `dist/`.
5. En Supabase → Authentication → URL Configuration agrega tu dominio de Netlify a Site URL / Redirect URLs para los flujos de correo.

## Seguridad y límites conocidos

- Las reservas públicas no requieren login, pero el navegador solo puede insertar una reserva y consultar fecha/hora/estado. Los datos de clientes permanecen ocultos a visitantes.
- La base de datos vuelve a validar las reglas críticas; no confía en el precio enviado por el navegador.
- El panel privado usa sesiones de Supabase Auth. No hay contraseñas predeterminadas ni contraseñas guardadas en `localStorage`.
- El chatbot es un asistente FAQ basado en reglas, no un modelo generativo con IA externa.
- El monitor de WhatsApp que se conserva del diseño original es una simulación. No manda WhatsApp ni recordatorios automáticos. Para eso hace falta una cuenta/proveedor oficial y sus credenciales secretas en un backend/Edge Function.
- Para reducir spam en reservas públicas antes de abrir al público, se recomienda activar CAPTCHA/Turnstile y aplicar rate limits en una Edge Function. No se incluye una clave CAPTCHA porque requiere una cuenta y secreto propios.

## Pruebas

Antes de publicar, ejecutar `npm install`, `npm run build`, probar una reserva real, verificar que la cita aparezca en el panel con una cuenta aprobada y comprobar que un visitante anónimo no pueda leer nombres/teléfonos ni entrar al panel.

## Preparación rápida en Windows sin repositorio

1. Descomprime la carpeta.
2. Haz doble clic en `preparar-netlify.bat` (o ejecútalo desde CMD).
3. El script instala dependencias, ejecuta pruebas y compila la web.
4. Si termina con **LISTO**, arrastra la carpeta `dist` a <https://app.netlify.com/drop>.
5. En Netlify configura también las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` para futuras compilaciones.

No subas la carpeta fuente como si fuera el sitio compilado: Netlify Drop necesita el contenido de `dist`.

## Conexión verificada con el Supabase correcto

Este paquete está configurado para el proyecto exclusivo `el-menol-barber-shop`:

- Project ref: `vfjyybsxvbybnqspejnp`
- API URL: `https://vfjyybsxvbybnqspejnp.supabase.co`
- Clave: `sb_publishable_...` (pública, apta para el frontend)

El archivo `.env` de esta carpeta ya contiene esos valores para compilar localmente. El archivo `SUPABASE_NETLIFY_VERIFICACION.txt` contiene los mismos valores y los pasos para introducirlos en cualquier cuenta de Netlify. La cuenta de Netlify puede ser distinta de la cuenta de Supabase: lo que determina la conexión es que la URL y la clave sean las de este mismo proyecto.

## Funciones originales conservadas

Se conserva el flujo visual negro/dorado y las secciones originales de Agenda, Bot/Avisos (simulador), Precios y Ajustes, además del flujo público de reservas. Se sustituyó únicamente el acceso local inseguro de usuario/contraseña por Supabase Auth y se retiraron los datos de citas ficticias y los mensajes que aparentaban ser notificaciones reales de WhatsApp. El monitor y las respuestas de prueba del bot siguen siendo una simulación identificada como tal.

Para el resumen de comprobaciones reales de Supabase y las limitaciones de compilación, consulta `TEST_STATUS.md`.
=======
Proyecto de reservas y administración para barbería, desarrollado con React, Vite y Supabase.

Propietario: Edward Tejada.

## Estado de publicación

Este repositorio todavía no contiene el código completo de la aplicación. No está listo para conectarlo a Netlify ni para recibir reservas reales. El paquete fuente completo se encuentra preparado por separado; falta incorporarlo a este repositorio y ejecutar una compilación de producción antes de publicar.

## Tecnologías previstas

- React 18 y Vite
- Supabase Auth y PostgreSQL con Row Level Security
- Netlify para alojamiento estático

No publiques claves privadas de Supabase. La aplicación web solo debe utilizar la clave publishable.

## Próximos pasos técnicos

1. Incorporar el contenido del paquete fuente a la raíz del repositorio.
2. Instalar dependencias y ejecutar `npm test` y `npm run build`.
3. Conectar el repositorio a Netlify con el comando `npm run build` y directorio `dist`.
4. Configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en Netlify.
5. Configurar las URL de redirección de Supabase Auth con el dominio final de Netlify.
6. Probar reservas públicas y acceso de propietario antes de anunciar el sitio.
>>>>>>> origin/main
