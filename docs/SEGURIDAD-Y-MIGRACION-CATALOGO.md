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

En `firestore.rules`, el marcador `ADMIN_EMAIL_PENDING_CONFIGURATION` debe sustituirse por el correo Google verificado del administrador antes de publicar reglas. Hasta entonces, las operaciones administrativas quedan cerradas por diseño.

La aplicación de laboratorio ya incorpora el botón de inicio/cierre de sesión Google, el intento de vincular la cuenta anónima con Google mediante redirección y bloqueos de interfaz para escrituras, edición oficial, eliminación e importación. La autenticación anónima se conserva para lectura pública. El proveedor Google y los dominios autorizados todavía deben habilitarse/verificarse en Firebase Console; el correo administrativo sigue pendiente de confirmación.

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

Estas reglas y el flujo de autenticación son cambios de laboratorio. **No publicarlos todavía en Firebase**: falta habilitar/verificar el proveedor Google y los dominios autorizados, configurar el correo del administrador en reglas y cliente, y ejecutar y revisar la nueva batería de pruebas reales con Firebase Emulator Suite. Se agregó una batería con `@firebase/rules-unit-testing` y Firestore Emulator para verificar lectura pública, creación y edición comunitaria entre usuarios, bloqueos de eliminación, protección del catálogo oficial y permisos administrativos. La ejecución de CI debe terminar correctamente antes de considerar validada la propuesta. El proyecto se mantiene en Firebase Spark, sin habilitar servicios que requieran Blaze.
