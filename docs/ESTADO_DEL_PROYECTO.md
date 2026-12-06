# Menol Barber Pro — Estado técnico

La web original React + Vite + Supabase se conserva en este repositorio.

## Incorporado en esta entrega
- Migración SQL para consentimiento WhatsApp, activación segura y registro idempotente de recordatorios.
- Edge Function de envío mediante Meta WhatsApp Cloud API, con secretos exclusivamente del lado servidor.
- Guía de configuración de Meta y plantilla.
- Manifiesto PWA para instalar la web desde un navegador compatible.
- Firma de autoría: Ing. Edward Tejada.

## No declarar como activo hasta completar configuración
- El envío de WhatsApp requiere credenciales Meta, plantilla aprobada, consentimiento y cron de Supabase.
- Confirmar/cancelar desde respuestas de WhatsApp requiere webhook entrante de Meta.
- La app web no ofrece escucha permanente manos libres: los navegadores móviles restringen el micrófono en segundo plano. Un asistente local siempre activo necesitaría una app Android nativa separada.

## Compilar
```bash
npm ci
npm run build
npm test
```

Salida de producción: `dist/`. Para Cloudflare Pages usar build command `npm run build` y output directory `dist`.
