# GMS CONTROL V5.5 — Actualización del 28 de diciembre de 2026

Usar el Supabase ORIGINAL, con la configuración privada recuperada de la publicación anterior. No crear otro proyecto, ni ejecutar init:new-db, import, reset-password o migraciones para esta actualización si V5 ya está aplicada.

1. Realizar respaldo de la base original, detener procesos locales y pausar tareas Cron de escritura/envío si están activas. Envíos generales quedan desactivados en el .env entregado.
2. Supabase original → SQL Editor → New query. Abrir private/ACTUALIZAR_GMS_28_DIC_2026.sql en VS Code, copiar TODO y pegar; Run una vez. El SQL contiene datos personales: no publicarlo ni compartirlo. La sesión debe ser de administrador de base de datos.
3. Resultado: INSERTAR (hasta 340), ACTUALIZAR (hasta 44), YA_ACTUALIZADO o REVISAR_CONFLICTO/REVISAR_AUSENTE; USUARIO_CONSERVADO (1). No se eliminan filas. Se preservan cambios locales que no coinciden con la versión previa del Excel, las credenciales de usuarios, estados de WhatsApp ya modificados y configuraciones existentes. Los registros viejos ausentes no se recrean en este delta. El total del Excel es 6913; el total real puede ser distinto por registros locales.
4. Si Vercel ya tiene las variables correctas, no se requiere desplegar otra vez solo por los datos. Si persiste el error del servidor, ejecutar npm.cmd run deploy:vercel en esta carpeta privada (Node 22+), elegir el proyecto EXISTENTE del dominio moto-spa-sigma.vercel.app y autorizar. El script transfiere las variables y despliega; necesita tu sesión de Vercel. No modifica datos de negocio. No publicar .env ni private/ en GitHub.
5. Para probar local: npm.cmd ci; npm.cmd run dev; ingresar con el usuario existente. No se restablece contraseña en el SQL.

La configuración recuperada es la anterior, no una nueva cuenta. Las claves deben renovarse si se expusieron o cambiaron; webhook y Cron siguen pendientes si no se han configurado. SQL generado a partir de los dos Excel, sin ejecutar sobre una base real.
