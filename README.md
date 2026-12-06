# El Menol Barber Shop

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
