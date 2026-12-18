# Redirección privada de contacto WhatsApp

Este Worker permite que Cancionero use enlaces de ayuda sin incluir el número telefónico en el HTML, JavaScript ni en el repositorio.

## Rutas permitidas

- `/duda`
- `/reporte`
- `/idea`
- `/instalacion`

No acepta números ni destinos proporcionados por el visitante. Las rutas se resuelven contra una lista fija para evitar que el Worker se convierta en un redireccionador abierto.

## Despliegue desde GitHub

El Worker se despliega desde la integración Git de Cloudflare usando esta carpeta como directorio raíz (`workers/whatsapp-contact`). El archivo `wrangler.toml` define el nombre `cancionero-contacto`; no se debe reutilizar ni cambiar la configuración del Worker independiente de Himnoteca.

## Configuración segura en Cloudflare

1. Crear un Worker llamado `cancionero-contacto` desde el panel de Cloudflare.
2. Pegar el contenido de `worker.js` y desplegarlo.
3. En Settings → Variables and Secrets, añadir el secreto `WHATSAPP_NUMBER`.
4. Como valor, introducir el número en formato internacional, solo dígitos (código de país + número; sin `+`, espacios ni guiones).
5. No guardar el valor en GitHub, archivos de configuración, capturas ni mensajes.
6. Mantener habilitado el subdominio `workers.dev` y probar las cuatro rutas.

El código solo lee el secreto en tiempo de ejecución. Las respuestas de redirección llevan `Cache-Control: no-store` y `Referrer-Policy: no-referrer`.

## Límite de privacidad

El número no aparece en el código público ni en el enlace que se comparte desde Cancionero. Sin embargo, para abrir WhatsApp el Worker debe devolver el destino en la cabecera HTTP `Location`; una persona con conocimientos técnicos todavía podría inspeccionar esa respuesta. No es anonimato ni ocultamiento absoluto.

## Límite de uso

Workers Free incluye 100,000 solicitudes diarias y 10 ms de CPU por solicitud, suficiente para una redirección ligera dentro de esos límites. Revisar el plan y los límites de la cuenta antes de desplegar.
