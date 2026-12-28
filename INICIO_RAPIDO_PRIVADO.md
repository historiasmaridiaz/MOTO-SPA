# Publicación directa y privada de GMS CONTROL V5.5

Este paquete incluye el `.env` de la instalación anterior, con Supabase, CA SSL y YCloud. **No subas el ZIP privado ni `.env` a GitHub, ni siquiera a un repositorio privado.**

1. Extrae todo en una carpeta nueva, fuera de `proinsalud-trd`.
2. Abre la carpeta en VS Code. Ejecuta `npm.cmd run check:config` para verificar los datos locales sin mostrarlos.
3. Ejecuta `npm.cmd run deploy:vercel` o haz doble clic en `PUBLICAR_VERCEL.cmd`.
4. Autoriza el acceso de Vercel en tu navegador si lo solicita. Vincula el proyecto **existente** cuyo dominio es `moto-spa-sigma.vercel.app`. Verifica el nombre antes de confirmar `SI`.
5. El script registra las variables de producción mediante la CLI oficial y después publica desde la carpeta local. No necesitas copiar una variable a la vez ni realizar otro commit.

El comando requiere Internet, Node.js 22+ y permisos en el proyecto Vercel. Si falla, no vuelve a desplegar automáticamente. La importación puede haber aplicado algunas variables antes de un fallo de la red; se puede ejecutar de nuevo. Los valores no se pasan como argumentos ni se imprimen. `.env` y `.vercel/` están excluidos de Git y del despliegue de archivos.

La URL de producción se configura automáticamente, sin cambiar la URL localhost de tu `.env`. Los secretos opcionales vacíos no sobrescriben valores que ya existan en Vercel. La clave de YCloud y la contraseña de Supabase son las del archivo original y deben renovarse si quedaron expuestas. El script deja envíos masivos, respuestas automáticas y Cron desactivados. No configura servicios externos ni altera Supabase. Debes completar el webhook, Cron y aprobación de plantillas en las respectivas cuentas para automatización real; el inicio de sesión puede requerir revisar Logs si la API de producción sigue fallando.

Para GitHub utiliza solamente el ZIP sin `.env`, en el repositorio `historiasmayor-creator/moto-spa`. Para uso comercial verifica que el plan Vercel permita este uso.
