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
- Solo la cuenta administrativa configurada explícitamente puede modificar o eliminar documentos oficiales y eliminar canciones comunitarias.
- No se usa un campo editable desde el navegador para conceder permisos administrativos.
- La aplicación y las reglas deben mantener sincronizada la configuración del administrador. No publicar esta documentación con correos de cuentas de prueba.

## Autenticación Google en laboratorio

El flujo actual utiliza inicio de sesión mediante popup. Si la cuenta Google ya está vinculada a otro usuario de Firebase y el intento de vinculación devuelve una credencial existente, la aplicación recupera esa credencial y usa `signInWithCredential()` para completar la sesión sin abrir un segundo popup.

Las pruebas reales en Safari confirmaron:
- Inicio de sesión con una cuenta Google normal verificada.
- Inicio de sesión con la cuenta administradora verificada.
- La interfaz reportó sesión no anónima, proveedor Google y correo verificado.
- El administrador pudo editar y eliminar canciones oficiales.
- La cuenta Google normal pudo crear y editar canciones comunitarias, pero no eliminarlas.
- El visitante sin sesión pudo consultar el catálogo, pero no crear ni editar canciones.

## Alcance de datos: confirmado por auditoría y manifiesto

La futura migración hacia el entorno definitivo **no copiará el catálogo completo de la base de pruebas**.

El alcance autorizado se limita a documentos oficiales que correspondan exactamente a estos dos catálogos:

| Catálogo | Slug | Cantidad esperada |
|---|---|---:|
| Himnario ID7 | `himnario-id7` | 365 |
| Dulces Alabanzas (2025) | `1745249736-dulces-alabanzas-2025` | 321 |
| **Total** | | **686** |

El filtro del manifiesto deberá validar, como mínimo:
- `isOfficial === true`.
- `officialCatalog.slug` coincide exactamente con uno de los dos slugs autorizados.
- `officialCatalog.number` está dentro del rango esperado y no se repite dentro de su catálogo.
- La identidad del documento se conserva; no se regeneran IDs.
- Se comparan letra, acordes, estructura, tono y metadatos, sin asumir que el conteo acredita la validación musical de cada canción.

## Exclusiones expresas

No migrar:
- Canciones comunitarias.
- Borradores y canciones de prueba creadas durante el desarrollo.
- Incorporaciones manuales asignadas desde el editor (marcadas con `officialCatalog.manualAssignment === true` y creadas con ID `song_`), aunque utilicen uno de los slugs de catálogo. Se conservan en Cancionero, pero quedan fuera del lote histórico de Himnoteca. La exclusión aplica independientemente del número asignado, incluso si cae dentro del rango 1–365 o 1–321; una marca incompleta (solo metadata o solo prefijo `song_`) se clasifica como adicional no resuelto y bloquea el manifiesto.
- Duplicados de prueba con IDs distintos al documento oficial del catálogo.

Una auditoría anterior llegó a mostrar 716 documentos y 688 marcados como oficiales. Esa cifra **no** es el criterio de selección. El alcance autorizado es exactamente la unión de los 365 documentos del Himnario ID7 y los 321 de Dulces Alabanzas (2025), identificados por sus slugs y números. Las asignaciones manuales válidas se reportan por separado y no invalidan esos 686 registros; cualquier adicional no clasificado o slug desconocido sí detiene la auditoría. Si la extracción no produce exactamente 686 registros únicos y completos, se detiene; no se completa con otros documentos.

El conteo de registros no equivale a validar musicalmente sus letras y acordes. La autorización de validación musical sigue limitada al piloto previamente acordado; no se amplía automáticamente a los 686 cantos.

### Resultado de auditoría y manifiesto — 5 de diciembre de 2026

La auditoría de solo lectura del laboratorio terminó limpia. Se generó el manifiesto local SHA-256 de los 686 documentos elegibles y se verificó seleccionando el archivo descargado; una nueva lectura directa del servidor Firestore de `cancionero-pruebas` produjo **COINCIDENCIA TOTAL** para las 686 entradas y sus hashes.

- Dulces Alabanzas (2025): 321 entradas.
- Himnario ID7: 365 entradas.
- Total: 686 entradas, con hashes SHA-256 coincidentes.
- La comparación no subió el manifiesto ni escribió o modificó documentos en Firebase.
- Este resultado confirma que el estado actual del laboratorio coincide con el manifiesto descargado. No demuestra por sí solo que el proceso original de importación de Himnoteca no haya producido advertencias ni equivale a una validación musical individual de los 686 cantos.

La auditoría de origen y la comparación del manifiesto quedan completadas. Falta auditar el destino de producción, preparar el respaldo de origen y destino y ejecutar un dry-run de transferencia antes de solicitar autorización para escribir.

## Respaldo y migración

Antes de cualquier migración:
1. Hacer una exportación de respaldo de la base de origen y destino.
2. Generar un manifiesto de los 686 documentos elegibles y verificar los conteos por catálogo.
3. Comparar IDs, números, slugs y hashes/contenido.
4. Excluir del manifiesto las asignaciones manuales (`manualAssignment: true`, ID `song_`) y conservarlas en origen; revisar cualquier adicional no clasificado, duplicado o documento fuera de alcance. Nunca incluirlos para completar el total.
5. Presentar el manifiesto y el resultado del dry-run para revisión.
6. Importar únicamente después de una autorización expresa adicional.
7. Verificar el catálogo en el destino antes de abrir el acceso de escritura.

Este documento no ejecuta ninguna operación sobre Firebase ni modifica documentos. No se ha autorizado aún la migración a producción.

## Estado de auditoría y pruebas

Los cambios permanecen en la rama de laboratorio y en el PR #150, todavía abierto, en borrador y sin fusionar.

### Pruebas automatizadas

La ejecución de CI asociada al commit de laboratorio `1fdda91b360c8c51ea822f72c48bc6cac19aa59e` terminó correctamente. Incluyó:
- Comprobaciones estructurales del contrato de reglas.
- Pruebas de reglas con Firestore Emulator: lectura pública, creación y edición comunitaria entre cuentas Google verificadas, prohibición de borrado para usuarios normales, protección del catálogo oficial y permisos administrativos.
- Pruebas de cola offline e IndexedDB: operaciones vinculadas al UID de origen, validación de identidad, transacciones de guardado/eliminación y protección frente a conflictos entre cuentas.
- Prueba de regresión de carrera offline: al completarse una operación antigua, no se elimina una operación nueva que la reemplazó para el mismo canto.
- Casos límite de reglas: un token con el correo administrativo pero sin identidad Google no obtiene privilegios; una cuenta Google no verificada tampoco; ni siquiera el administrador puede escribir en colecciones distintas de `songs`.
- Suites existentes de editor, navegación, modelo de acordes, detección de tono, importador, catálogos y Worker.

### Prueba real en iPhone/Safari — 4 de diciembre de 2026

Se completó en la URL de laboratorio, usando una cuenta Google normal verificada para crear la canción temporal y la cuenta administradora para eliminarla:

1. Antes de la prueba, la cola no mostraba cambios pendientes.
2. Con modo avión activado, se guardó una canción comunitaria temporal. La canción apareció en el catálogo local y la interfaz mostró `Modo Offline · 1 cambio(s) pendiente(s) de sincronizar`.
3. Se recuperó la conexión sin cerrar Safari ni cambiar la cuenta. Desapareció el aviso de pendiente y la canción siguió visible.
4. Se verificó desde un segundo iPhone que la canción había llegado al catálogo remoto; esto confirma que la operación se sincronizó con Firestore y no permaneció únicamente en el almacenamiento local del primer dispositivo.
5. Ya con la cuenta administradora, se eliminó la canción temporal.
6. Se confirmó que también desapareció del catálogo del segundo iPhone y que no quedaron cambios pendientes.

Resultado: prueba funcional de guardado local offline, cola pendiente, sincronización entre dispositivos y eliminación administrativa completada. No se borraron datos ni cachés del navegador y no se reinstaló la PWA.

### Alcance de estas pruebas

Las pruebas manuales se realizaron exclusivamente en el laboratorio y verifican el comportamiento descrito para visitante, usuario Google verificado y administrador. No demuestran todavía la migración del catálogo ni la integridad musical de los 686 documentos.

## Estado de publicación de reglas

- Se respaldó el contenido previo de las reglas de Firestore del proyecto de laboratorio.
- El usuario confirmó que el proyecto seleccionado era `cancionero-pruebas`.
- Las reglas de este PR se publicaron manualmente en Firebase Console, exclusivamente en `cancionero-pruebas`, el 4 de diciembre de 2026.
- El editor de Firebase aceptó las reglas sin errores de sintaxis.
- Las pruebas manuales posteriores confirmaron los permisos esperados para administrador, usuario Google verificado y visitante.

## Pendientes antes de cerrar el PR

1. Mantener el PR #150 abierto y sin fusionar hasta una autorización expresa posterior.
2. La auditoría y comparación SHA-256 del laboratorio ya están completadas; auditar producción y ejecutar el dry-run de destino antes de solicitar autorización de migración.
3. Mantener producción intacta. Cualquier publicación de reglas o migración en producción requiere respaldo, revisión y autorización independientes.

**No se han modificado documentos oficiales ni migrado datos. No se ha tocado Firebase de producción.** El proyecto debe permanecer en Firebase Spark, sin servicios que requieran Blaze.
