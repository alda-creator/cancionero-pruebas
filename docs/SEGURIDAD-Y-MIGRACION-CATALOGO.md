# Seguridad y migración del catálogo oficial

## Política comunitaria acordada

La aplicación tendrá lectura pública y edición comunitaria abierta a cualquier usuario con una sesión Google verificada.

| Acción | Visitante | Usuario Google | Administrador |
|---|---:|---:|---:|
| Consultar canciones | Sí | Sí | Sí |
| Crear canciones comunitarias | No | Sí | Sí |
| Editar canciones comunitarias de cualquier autor | No | Sí | Sí |
| Eliminar canciones comunitarias | No | No | Sí |
| Editar canciones oficiales | No | No | Sí |
| Eliminar canciones oficiales | No | No | Sí |

No existe eliminación para usuarios normales, ni siquiera de canciones que ellos mismos hayan creado.

## Límites de seguridad

- Las reglas se aplican en Firestore; ocultar botones en la interfaz no es una medida de autorización.
- Las cuentas Google deben tener el correo verificado.
- Una cuenta normal puede crear y corregir cualquier canción comunitaria.
- La condición de canción comunitaria se valida tanto en el documento existente como en el documento resultante de una edición.
- Un usuario normal no puede añadir metadata de catálogo ni marcar una canción como oficial.
- Solo el correo administrativo configurado explícitamente puede modificar o eliminar documentos oficiales y eliminar canciones comunitarias.
- No se usa un campo editable desde el navegador para conceder permisos administrativos.

## Configuración administrativa pendiente

El correo Google del administrador ya está configurado en `firestore.rules` y en `ADMIN_EMAILS` dentro de la aplicación de laboratorio. La comprobación estructural verifica que ambos valores coincidan. Antes de publicar reglas, el administrador debe iniciar sesión con esa cuenta y confirmar que Google la reporta como verificada.

La aplicación de laboratorio ya incorpora el botón de inicio/cierre de sesión Google, el intento de vincular la cuenta anónima con Google mediante redirección y bloqueos de interfaz para escrituras, edición oficial, eliminación e importación. La autenticación anónima se conserva para lectura pública. El proveedor Google y los dominios autorizados todavía deben habilitarse/verificarse en Firebase Console; la autenticación real en iPhone/PWA aún está pendiente de prueba.

## Alcance de datos: confirmado

La migración de contenido hacia el entorno definitivo **no copiará el catálogo completo de la base de pruebas**.

Solo se trasladarán los documentos oficiales que correspondan exactamente a estas dos colecciones de Himnoteca:

| Catálogo | Slug | Cantidad esperada |
|---|---|---:|
| Himnario ID7 | `himnario-id7` | 365 |
| Dulces Alabanzas (2025) | `1745249736-dulces-alabanzas-2025` | 321 |
| **Total** | | **686** |

El filtro de migración deberá validar, como mínimo:
- `isOfficial === true`
- `officialCatalog.slug` coincide exactamente con uno de los dos slugs autorizados.
- `officialCatalog.number` está dentro del rango esperado y no se repite dentro de su catálogo.
- La identidad del documento se conserva; no se regeneran IDs.
- Se conservan letra, acordes, estructura, tono y metadatos originales tal como fueron importados y verificados en pruebas.

## Exclusiones expresas

No migrar:
- Canciones comunitarias.
- Borradores y canciones de prueba creadas durante el desarrollo.
- Canciones adicionales agregadas manualmente que no pertenezcan a los dos slugs autorizados.
- Duplicados de prueba con IDs distintos al documento oficial del catálogo.

La auditoría de pruebas llegó a mostrar 716 documentos y 688 marcados como oficiales. Esa cifra **no** es el criterio de selección. La lista autorizada es exactamente la unión de los 365 documentos del Himnario ID7 y los 321 de Dulces Alabanzas (2025), identificados por sus slugs y números. Si la extracción no produce exactamente 686 registros únicos y completos, se detiene; no se completa con otros documentos.

## Respaldo y migración

Antes de migrar datos:
1. Hacer una exportación de respaldo de la base de origen y destino.
2. Generar un manifiesto de los 686 documentos elegibles y verificar los conteos por catálogo.
3. Comparar IDs, números, slugs y contenido.
4. Importar solo ese manifiesto, sin copiar borradores ni canciones comunitarias.
5. Verificar el catálogo en el destino antes de abrir el acceso de escritura.

Este documento no ejecuta ninguna operación sobre Firebase ni modifica documentos.

## Estado

Los cambios permanecen en la rama de laboratorio y en el PR #150, todavía en borrador y sin fusionar.

Las ejecuciones de GitHub Actions **#350, #351, #352 y #357** terminaron correctamente. La ejecución #357 validó la configuración administrativa ya sincronizada entre reglas, aplicación y emulador. La última corrección de la cola offline quedó en los commits `74002501dcd30d4667ef4edb5a9c9e16c87e1baf` y `aff2bc7d687492e9924bfe05f213240eb1170d7c`. Pasaron:
- Las comprobaciones estructurales de reglas y del contrato de autenticación/permisos de interfaz.
- Las pruebas de reglas con Firestore Emulator: lectura pública, creación y edición comunitaria entre cuentas Google verificadas, prohibición de borrado para usuarios normales, protección del catálogo oficial y permisos administrativos.
- Las pruebas de la cola offline: operaciones vinculadas al UID que las originó, captura y revalidación de identidad antes de persistir, rechazo de operaciones sin UID, y bloqueo para impedir que una cuenta sobrescriba una operación pendiente de otra cuenta sobre el mismo canto.
- La protección dentro de las transacciones IndexedDB de guardado y eliminación, y también en la escritura auxiliar `putPending()`: comprueba la identidad de cualquier operación que ya ocupe la clave y aborta si pertenece a otra cuenta o es una operación antigua sin UID.
- Las suites existentes de editor, navegación, almacenamiento offline, importador, catálogos y Worker.

Estas pruebas validan el código en un emulador y en CI; **no sustituyen** la prueba real de inicio de sesión Google en iPhone/PWA ni la configuración en Firebase Console.

Antes de publicar reglas o desplegar la aplicación todavía falta:
1. Habilitar/verificar el proveedor Google y los dominios autorizados en Firebase Console del proyecto de laboratorio.
2. Confirmar en la prueba real que el administrador inicia sesión con la cuenta Google verificada cuyo correo ya está configurado de forma idéntica en `firestore.rules` y `ADMIN_EMAILS`.
3. Completar la revisión y recibir autorización expresa antes de fusionar el PR.
4. Desplegar únicamente al entorno de laboratorio y probar en iPhone el acceso público, inicio/cierre de sesión, colaboración, permisos administrativos y comportamiento offline.

No se han publicado reglas, modificado documentos, migrado datos ni tocado producción. El proyecto se mantiene en Firebase Spark, sin habilitar servicios que requieran Blaze.
