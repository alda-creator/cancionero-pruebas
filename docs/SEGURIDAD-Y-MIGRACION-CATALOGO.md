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

## Configuración administrativa

El correo administrativo está configurado en `firestore.rules` y en `ADMIN_EMAILS` dentro de la aplicación de laboratorio. La comprobación estructural verifica que ambos valores coincidan. La cuenta administrativa y una cuenta normal iniciaron sesión correctamente en Safari mediante Google; ambas mostraron correo verificado y proveedor `google.com`.

## Autenticación Google en laboratorio

El flujo actual utiliza inicio de sesión mediante popup. Si la cuenta Google ya está vinculada a otro usuario de Firebase y el intento de vinculación devuelve una credencial existente, la aplicación recupera esa credencial y usa `signInWithCredential()` para completar la sesión sin abrir un segundo popup.

La prueba real en Safari confirmó el acceso de:
- Cuenta normal: `minimundostore23@gmail.com`.
- Cuenta administradora: `aldairmireles11@gmail.com`.

En ambas sesiones, la interfaz reportó `Anónima: false`, `Google verificado: true` y proveedor `google.com`. La cuenta administradora mostró el rol de administrador. La cuenta normal pudo editar canciones comunitarias, no pudo editar canciones oficiales y no tuvo permisos de eliminación. La cuenta administradora pudo abrir las opciones administrativas; durante esta prueba no se modificó ni eliminó ninguna canción oficial.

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

## Estado de auditoría y pruebas

Los cambios permanecen en la rama de laboratorio y en el PR #150, todavía en borrador y sin fusionar.

### Pruebas automatizadas

GitHub Actions **#376** terminó correctamente en el commit `518ff3df2ef9468a39326030c01595775f901427`. Incluyó:
- Comprobaciones estructurales del contrato de reglas.
- Pruebas de reglas con Firestore Emulator: lectura pública, creación y edición comunitaria entre cuentas Google verificadas, prohibición de borrado para usuarios normales, protección del catálogo oficial y permisos administrativos.
- Pruebas de cola offline e IndexedDB: operaciones vinculadas al UID de origen, validación de identidad, transacciones de guardado/eliminación y protección frente a conflictos entre cuentas.
- **Prueba de regresión de la carrera offline:** se guardó una operación v1, se reemplazó por v2 para el mismo canto y se simuló la finalización de v1; la prueba confirmó que v2 permanece pendiente y que solo se elimina cuando se confirma su propio identificador.
- Casos límite de reglas: un token con el correo del administrador pero sin identidad Google no obtiene privilegios; una cuenta Google no verificada tampoco; ni siquiera el administrador puede escribir en colecciones distintas de `songs`.
- Suites existentes de editor, navegación, modelo de acordes, detección de tono, importador, catálogos y Worker.

### Prueba real en iPhone/Safari

Se completaron además estas comprobaciones manuales en el laboratorio:
- Inicio de sesión Google exitoso con la cuenta normal y con la cuenta administradora.
- Verificación de los permisos visibles para ambas cuentas, sin modificar ni eliminar canciones oficiales.
- Guardado de una canción comunitaria de prueba sin conexión; la aplicación mostró `Modo Offline · 1 cambio(s) pendiente(s) de sincronizar`.
- Al recuperar conexión desapareció el aviso de pendientes. Tras recargar, el cambio seguía presente.
- Se retiró el texto temporal de prueba y la aplicación confirmó `En línea · Guardado y sincronizado`. El usuario confirmó que la canción quedó limpia.

Estas pruebas manuales verifican el comportamiento de la PWA en el dispositivo probado. Las pruebas del emulador y de CI no sustituyen la validación contra las reglas publicadas en Firebase.

## Pendientes antes de publicar

1. Realizar respaldo y obtener autorización expresa antes de publicar reglas o fusionar el PR.
2. Publicar primero únicamente en el proyecto Firebase de laboratorio y comprobar permisos reales contra Firestore.
3. Mantener producción intacta hasta una aprobación posterior e independiente.

**No se han publicado reglas en Firebase, modificado documentos oficiales, migrado datos ni tocado producción.** El proyecto debe permanecer en Firebase Spark, sin servicios que requieran Blaze.
