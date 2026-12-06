EL MENOL BARBER SHOP - PREPARACION PARA NETLIFY

IMPORTANTE: Este ZIP contiene el PROYECTO FUENTE. Netlify Drop NO acepta el ZIP
ni la carpeta src. Para publicar por arrastrar y soltar se necesita la carpeta
/dist generada por Vite.

PASOS:
1. Instala Node.js 20 LTS o superior desde https://nodejs.org/.
2. Reinicia Windows despues de instalar Node.js.
3. Abre esta carpeta y haz doble clic en preparar-netlify.bat.
4. Espera a que instale dependencias, ejecute pruebas y compile.
5. Solo si dice PREPARACION COMPLETADA y existe dist/index.html:
   abre https://app.netlify.com/drop y arrastra la carpeta dist.
6. Si falla, envia preparar-netlify-log.txt para revisar el error.

CONFIGURACION:
- El archivo .env ya contiene la URL y la clave publica de Supabase de este
  proyecto. La clave publishable es para frontend; nunca pongas una service_role.
- No cambies el proyecto Supabase por el de OTRA o EVO IA.
- Despues de publicar, configura en Supabase Authentication > URL Configuration
  la URL de tu sitio Netlify como Site URL y Redirect URL.

No se puede prometer una publicacion sin errores hasta que la compilacion y
las pruebas terminen correctamente en un equipo con acceso al registro npm.
