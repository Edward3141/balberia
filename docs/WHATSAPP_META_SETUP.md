# WhatsApp Business — Menol Barber Pro

El envío real usa Meta WhatsApp Cloud API. No se debe simular como envío real.

## Requisitos
1. Cuenta Meta Business verificada y una aplicación Meta con WhatsApp habilitado.
2. Número conectado a WhatsApp Business Platform y un nombre de plantilla aprobado.
3. Consentimiento explícito del cliente para recibir recordatorios. La columna `appointments.whatsapp_opt_in` inicia en `false`.
4. Desplegar la Edge Function `whatsapp-reminders` y programarla cada minuto.

## Secretos (solo Supabase Edge Functions)
Configurar `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_NAME` y opcionalmente `WHATSAPP_TEMPLATE_LANGUAGE=es`. Nunca ponerlos en `.env` de Vite ni en el navegador.

## Plantilla sugerida
Nombre: `recordatorio_cita`, idioma: español.
Texto de cuerpo con tres variables:
"Hola {{1}}, te recordamos tu cita en El Menol Barber Shop a las {{2}}. Servicio: {{3}}. Responde a este mensaje si necesitas cambiarla."

El worker usa la plantilla aprobada y envía únicamente a citas pendientes con consentimiento. La tabla `whatsapp_reminder_logs` evita duplicados por cita. La respuesta entrante de confirmar/cancelar requiere configurar también un webhook de Meta; no se debe marcar una cita confirmada hasta recibir el webhook firmado.

## Activación
La migración deja `whatsapp_enabled=false`. Activarlo solo después de verificar el número, plantilla, consentimiento, secretos y ejecución de prueba en Meta.
