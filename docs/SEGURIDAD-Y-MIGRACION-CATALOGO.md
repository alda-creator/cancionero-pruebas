# Migración de seguridad y catálogo oficial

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

## Reglas de seguridad propuestas en este branch

- Lectura pública del catálogo.
- Las cuentas comunes y anónimas no pueden escribir.
- Un colaborador solo puede crear canciones comunitarias con `ownerUid` igual a su UID autenticado y editar/eliminar únicamente sus propias canciones comunitarias.
- Las canciones oficiales no se pueden crear, reclasificar, editar ni borrar desde el cliente colaborador.
- Las canciones antiguas sin `ownerUid` permanecen legibles, pero no editables por colaboradores.
- El administrador se identifica mediante un custom claim emitido por un proceso confiable del servidor, nunca mediante un campo enviado por el navegador.

## Estado y precauciones

Estas reglas son una propuesta de código en laboratorio. **No publicarlas todavía en Firebase**: la aplicación aún inicia sesión anónimamente y el flujo de colaboradores, los claims y el importador privilegiado del servidor todavía deben implementarse y probarse.

Antes de migrar datos:
1. Hacer una exportación de respaldo de la base de origen y destino.
2. Generar un manifiesto de los 686 documentos elegibles y verificar los conteos por catálogo.
3. Comparar IDs, números, slugs y contenido.
4. Importar solo ese manifiesto, sin copiar borradores ni canciones comunitarias.
5. Verificar el catálogo en el destino antes de abrir el acceso de escritura.

Este documento no ejecuta ninguna operación sobre Firebase ni modifica documentos.
