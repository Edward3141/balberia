# Estado de verificación — El Menol Barber Shop

## Supabase: comprobaciones realizadas

- Proyecto exclusivo `el-menol-barber-shop`, ref `vfjyybsxvbybnqspejnp`, estado `ACTIVE_HEALTHY`, región `us-east-1`.
- URL verificada: `https://vfjyybsxvbybnqspejnp.supabase.co`.
- La clave `sb_publishable_...` del `.env` fue recuperada del mismo proyecto Supabase.
- Tablas `profiles`, `services`, `shop_settings` y `appointments` creadas; RLS habilitado en las cuatro.
- Servicios iniciales y configuración base cargados.
- Prueba transaccional de reserva anónima válida: INSERT aceptado por RLS y trigger; transacción revertida al terminar.
- Prueba transaccional del trigger de registro: al crear un usuario de prueba en `auth.users`, se creó el perfil `barber/pending`; transacción revertida.
- Privilegios anónimos comprobados: puede consultar fecha/hora/estado e insertar datos de reserva; no puede leer `client_name` ni `client_phone`.
- Prueba de seguridad confirmó RLS habilitado y que el visitante no tiene permiso SELECT para los datos personales del cliente.
- Supabase Security Advisor: cero hallazgos de seguridad en la última revisión.

## Aplicación: comprobaciones realizadas

- Chatbot FAQ: 5 pruebas automáticas aprobadas (`npm test`).
- JSX de `src/App.jsx`: revisión sintáctica y transpilación previa sin diagnósticos.
- Se conserva la estructura visual negra/dorada y las pestañas de Agenda, Bot/Avisos, Precios y Ajustes.
- El panel público de clientes no exige registro.
- El registro de barberos crea perfiles pendientes; el propietario debe aprobarlos.

## Pendiente antes de producción

- La instalación de dependencias no terminó en este entorno; `npm install` expiró por problemas de conexión al registro de paquetes. Por tanto `npm run build` no pudo ejecutarse aquí y no hay un `dist/` certificado. Ejecuta `preparar-netlify.bat` en tu PC con Internet.
- No se ha probado el registro/login con un correo humano real, porque necesita la cuenta del propietario y la confirmación de correo.
- No se ha hecho una reserva de cliente en el sitio público ya desplegado.
- No se ha hecho prueba visual en Netlify porque el despliegue debe realizarse desde tu cuenta.
- Añade el dominio Netlify a Supabase Authentication > URL Configuration después de publicar.
- Antes de abrir reservas al público, activa CAPTCHA/Turnstile y límites anti-spam; no se inventaron credenciales de proveedor.

## Integraciones que siguen siendo simulación

- El chatbot integrado es un asistente FAQ local basado en servicios y horarios actuales; no es un modelo generativo remoto.
- El monitor de WhatsApp conserva su interfaz y simulador de respuestas. No envía mensajes ni recordatorios reales. Para ello se requiere proveedor oficial y backend seguro.

No considerar producción verificada hasta completar las pruebas pendientes anteriores.
