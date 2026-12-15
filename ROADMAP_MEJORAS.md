# Cancionero — hoja de ruta maestra

**Documento vivo y fuente de referencia del proyecto.** Actualizarlo al cerrar cada mejora, prueba o decisión. No volver a proponer como pendiente una función marcada como implementada y validada. No borrar elementos históricos: cambiar su estado y anotar el motivo.

**Última actualización:** 15 de diciembre de 2026  
**Fecha objetivo:** preparación para el evento del 20 de diciembre de 2026  
**Laboratorio:** `alda-creator/cancionero-pruebas`  
**Producción:** `alda-creator/cancionero`  
**Última versión validada manualmente en laboratorio:** v1.6.69; el usuario confirmó la página pública, el icono oficial y la guía de instalación en iPhone. **Última versión integrada y publicada en laboratorio:** v1.6.69 (PR #268; CI post-merge #49293978197 y GitHub Pages #49293975416 completados correctamente). Caché: `cancionero-lab-cache-v168`. **Últimas mejoras integradas en laboratorio:** lector clásico independiente para iPad iOS 10.3.3, PR #269, merge `144606743976073d2f63d8f8a60801cd8d5be389`; CI post-merge #49304375979 y GitHub Pages #49304372555 completados correctamente. Corrección de controles tipográficos del lector, PR #270, merge `dc5f40e0b7d17285410d70f4378714ecdaaf7b5c`; CI #49304670978 completada correctamente. El usuario confirmó conexión real del iPad a Firebase; la prueba offline reveló que la copia local no quedó disponible. Se abrió una corrección para persistencia IndexedDB. El lector no modifica la versión ni las vistas de la PWA principal. **Producción:** v1.7.0 publicada y validada por el usuario en iPhone y Android. Esta rama de laboratorio no modifica producción; cualquier nueva promoción requiere autorización expresa. Identidad Google verificada habilitada en Director y menú de Cuenta, confirmada por el usuario. Las reglas Firestore restrictivas para `liveRooms/livePresence` fueron publicadas manualmente por el usuario. No se modificó el catálogo ni se migraron/escribieron datos en producción. La caché PWA productiva es `cancionero-cache-v17`.

## 1. Reglas permanentes de trabajo

1. Desarrollar exclusivamente en el repositorio de pruebas y sobre la rama activa `seguridad-firestore-catalogo-oficial`, mediante ramas de trabajo y PR dirigidos a esa rama. No trabajar sobre `main` ni sobre ramas antiguas divergentes.
2. Hacer cambios pequeños y enfocados, con pruebas automatizadas, revisión de diff y validación real en iPhone/dispositivos cuando corresponda.
3. No anunciar una versión para probar hasta que esté integrada en la rama activa del laboratorio y GitHub Pages haya publicado esa versión.
4. No modificar el repositorio de producción, Firebase de producción ni sus reglas sin autorización explícita.
5. No alterar canciones ni posiciones musicales guardadas como efecto secundario de cambios del editor o del renderizador.
6. Antes de cada promoción a producción: respaldo verificable, pruebas de regresión, revisión de Firebase/permisos, comprobación offline/sincronización y plan de reversión.
7. Actualizar esta hoja de ruta al terminar cada PR relevante. Marcar con claridad: implementado, probado por usuario, pendiente de validar, pendiente de desarrollar, aplazado o descartado.
8. No reconstruir funciones ya existentes. Si hay duda, auditar primero el código y la función real.

## 2. Funciones implementadas y confirmadas

| Función | Estado actual | Evidencia / alcance |
|---|---|---|
| PWA instalable y funcionamiento offline | Implementada y probada | El usuario confirmó uso offline. |
| Persistencia local de Mi Set | Implementada y probada | Tonos y secuencias sobreviven al cierre y al uso offline. |
| Mi Set: canciones, orden y repertorio personalizado | Implementado y probado | No volver a planificarlo como función nueva. |
| Mi Set: transposición individual por canción | Implementada y probada | No altera la tonalidad original de la biblioteca. |
| Mi Set: secuencia personalizada de bloques | Implementada y probada | Agregar, repetir, quitar y reordenar bloques. |
| Separación Mi Set / biblioteca Todas | Implementada y probada | Las personalizaciones de Mi Set no modifican la canción original. |
| Director/Músico: compartir canción, tono, orden y secuencia | Implementado y probado por el usuario | El músico recibe la organización del Director sin necesitar tenerla guardada en su propio Mi Set. |
| Notación independiente por dispositivo | Implementada y probada | Director y músico pueden usar CDE o Do-Re-Mi sin cambiar la secuencia compartida. |
| Sincronización de desplazamiento y Auto-Scroll | Implementada y probada | El músico sigue la lectura del Director. |
| GO_TO_BLOCK | Corregido y validado por el usuario | PR #69; el segundo bloque repetido ahora lleva a su instancia correcta. |
| Modo Director, animaciones y controles de seguimiento | Implementados y probados | El usuario confirmó funcionamiento correcto en v1.3.0, salvo la incidencia de instancia repetida indicada arriba. |
| Navegación entre canciones y gestos | Implementados y probados | PR #71 corrigió el reinicio de lectura al cambiar de canción en En Vivo. Validado por el usuario en iPhone; no modificar salvo regresión. |
| Notación anglosajona/latina | Implementada | Preferencia local por dispositivo: C-D-E / Do-Re-Mi. |
| Motor de reconocimiento y transposición de acordes | Implementado y probado | Incluye acordes básicos, extendidos, alterados e inversiones dentro de los casos ya validados. |
| Selector manual de tonalidad original | Implementado y probado | El usuario puede elegir la tonalidad original sin depender del primer acorde. La sugerencia automática queda como trabajo explícito de cierre del editor. |
| Editor unificado — edición contextual de letra, acordes y bloques | Implementado por etapas y validado en laboratorio hasta v1.3.8 | Edición por fila, preservación de offsets instrumentales/cola musical, arrastre táctil, renombrado y creación de secciones. Se conserva el respaldo heredado. |
| Distribución visual y ajuste de línea | Implementados y probados en v1.3.0 | Se recuperó el ajuste natural por palabras; sin desplazamiento horizontal global ni espacio lateral sobrante. |
| Visualización móvil y modo Director | Corregidos y probados en v1.3.0 | El usuario confirmó que el tamaño y encuadre regresaron a lo esperado. |
| Compatibilidad con posiciones después de la última palabra | Implementada y probada a nivel de modelo | Mantener pruebas de regresión para acordes al final de la frase. |
| Importación de secuencias de acordes separadas por guion | Implementada y validada manualmente en v1.3.26 (PR #110) | Reconoce cada acorde, conserva su columna original y protege `C-` como Do menor. |
| Rediseño visual de Inicio, Cuenta y navegación adaptable | Implementado, validado en laboratorio y promovido a producción v1.6.33 | Cabecera, estados reales, navegación lateral/escritorio y barra inferior móvil; conserva las acciones existentes. |
| Tarjetas Director/Músico/Proyección e ilustraciones originales | Implementadas, validadas en laboratorio y promovidas a producción v1.6.33 | Tres roles independientes, ilustraciones aprobadas y navegación de regreso; Proyección no se cuenta como músico. |
| Búsqueda de catálogo por número y título | Implementada y promovida a producción v1.6.33 | Búsqueda numérica directa, filtros de colección y acceso contextual al buscador en teléfonos. |
| Proyección sincronizada por bloques | Implementada y validada en laboratorio; publicada en producción v1.6.33 | Receptor independiente por PeerJS, letra sin acordes y seguimiento de las órdenes del Director. Prueba de humo productiva pendiente. |
| Wake Lock automático | Implementado, validado en iPhone 14 y 11 y promovido a producción v1.6.33 | Mantiene pantalla activa durante lectura y En Vivo, con liberación y reintentos seguros. |

| Catálogo completo disponible sin conexión | Implementado y validado por el usuario | Catálogo y módulos locales precargados; las pruebas offline recientes confirmaron acceso al catálogo completo. PR #148 (ver historial). |
| Respaldo, restauración y recuperación de pendientes | Implementados, validados y promovidos a producción v1.6.33 | Respaldo ligado al proyecto correcto; restauración aditiva que agrega solo elementos ausentes y conserva canciones, cola pendiente y preferencias locales. PR #153–#158 y promoción PR #11. |
| Persistencia offline y sincronización mediante IndexedDB | Implementadas y validadas por el usuario | Cola y catálogo local conservados; pruebas de sincronización y recuperación pendientes de red superadas. PR #147–#149 (ver historial). |
| Reconexión Director–Músico | Corregida y validada por el usuario | Recuperación de canales al reconectar Director y músico; pruebas en dos iPhone satisfactorias. PR #161–#162 (ver historial). |
| Identidad privada de músicos Google | Implementada y validada por el usuario | Nombre/perfil recuperados desde el proveedor vinculado sin exponer correo; sesión persistente en PWA. PR #163–#168 (ver historial). |
| Mantener pantalla encendida al leer | Implementado y validado por el usuario en iPhone 14 y 11 | v1.6.5, PR #170; activación automática en lectura y En Vivo, liberación al salir y recuperación al volver a primer plano. |

## 3. Incidencias y mejoras activas

### 3.1 GO_TO_BLOCK con bloques repetidos

**Estado:** corregido, desplegado y validado manualmente por el usuario en iPhone (PR #69, v1.3.1).

Caso reproducido por el usuario:
- Secuencia del Director: Estrofa 1 → Coro → Puente → Coro.
- El Director toca la etiqueta del segundo Coro.
- La pantalla del músico saltaba al primer Coro, no al segundo.

**Causa identificada:** el código principal enviaba y recibía `instanceId`, pero el wrapper de `director-fix.js` redefinía `goToRemoteBlock` aceptando solo `blockId`; descartaba la identidad de la aparición. El manejador original entonces elegía el primer bloque con ese mismo ID.

**Corrección aplicada:** el wrapper ahora acepta y reenvía `instanceId`. Se agregó una prueba de regresión para el recorrido emisor → wrapper → manejador. PR #69 también actualiza la versión de laboratorio a v1.3.1 y la caché PWA a v38.

**Validación manual:** el usuario confirmó que la navegación al segundo Coro funciona como debería y que las pruebas propuestas fueron satisfactorias. Incidencia cerrada.

**Pruebas automatizadas:** prueba de navegación repetida, modelo de acordes, diagnósticos, adaptador, documento y sintaxis inline; todas pasaron en CI para PR #69.

### 3.2 P1 — Separación visual de acordes en notación latina

**Estado:** aplazada intencionalmente; no modificar el motor estable ahora.

Observación del usuario: símbolos como `Mib/Sol` y `Fam` no se empalman, pero se ven más juntos que `Eb/G` y `Fm`. La lectura es posible para músicos experimentados, pero puede resultar menos clara para principiantes.

**Decisión:** conservar v1.3.0 como referencia estable. Más adelante investigar un ajuste visual específico y proporcional al ancho real de los símbolos latinos, sin cambiar posiciones musicales guardadas, reflujo, editor ni modo Director. Debe poder revertirse y pasar pruebas comparativas con ambas nomenclaturas.

### 3.3 P2 — Zoom automático al enfocar campos de texto en iPhone

**Estado:** implementada, integrada, desplegada y validada manualmente por el usuario en los campos de texto auditados en iPhone (v1.6.9, PR #181). CI post-merge 37/37 y GitHub Pages exitosos.

**Comportamiento observado:** Safari amplía la vista al enfocar campos de texto con fuente inferior a 16 px. El usuario reportó el zoom al escribir el código de sala como Músico. La auditoría completa encontró además 15 px en el editor de letras (`.editor-layer`); nombre de invitado y campos `.search-bar` ya estaban corregidos a 16 px en esta rama.

**Causa confirmada en el código:** inicialmente `#join-room-input` y `#musician-display-name` tenían `font-size:13px` en estilos inline y `.search-bar` tenía `15px`. La auditoría ampliada encontró `.editor-layer` en `15px`, compartido por el textarea de letras y su vista superpuesta.

**Corrección implementada en v1.6.9:** los campos `.search-bar`, código de sala y nombre de invitado usan 16px; se añadió una regla preventiva de 16px para controles textuales (`input`, `textarea` y `select`, excluyendo controles no textuales y archivos). `.editor-layer` sube de 15px a 16px en el textarea y la capa de vista previa a la vez, para conservar su alineación. Proyección conserva 24px. Se mantiene el viewport y el zoom general de Safari.

**Validación manual completada:** el usuario probó los campos de texto localizados en las pestañas y confirmó que el teclado aparece sin ampliación automática. También confirmó que el funcionamiento general es correcto. Se conserva el zoom manual de accesibilidad; incidencia cerrada.

### 3.4 — Importación de acordes unidos por guion

**Estado:** completada, integrada en laboratorio y validada manualmente por el usuario en iPhone (PR #110, v1.3.26; caché SW v64). CI de la rama y de `main` aprobados; GitHub Pages publicó la versión. El usuario confirmó que todos los casos probados funcionan y, especialmente, que los acordes conservan sus posiciones originales. Producción y Firebase de producción permanecen intactas.

Se amplía el reconocimiento de líneas heredadas para interpretar secuencias compactas como `F-G`, `F-C`, `G-C`, `Am-G`, `Dm-G-C`, `C#m-F#-G#` y combinaciones con inversiones como `C/E-G/B`. Cada símbolo se convierte en un acorde estructurado independiente y conserva su columna de origen; el renderizador existente se encarga de evitar empalmes visuales.

La regla es conservadora: primero se valida el token completo y solo si falla se intenta dividir por guiones, con todos los fragmentos validados como acordes. Esto preserva la notación heredada `C-` para Do menor. También se cubren líneas instrumentales sin letra, como `G-C`, y el himno «Santo, Santo, Santo» como regresión real. No se modifican el editor visual, el motor de transposición ni la estructura de acordes guardados.

### 3.5 — P0: auditoría integral de compatibilidad de canciones heredadas y nuevas

**Estado: completada.** Validación manual confirmada por el usuario el 27 de noviembre de 2026, sobre la versión estable v1.3.27.

Se revisaron canciones antiguas, canciones pegadas desde Internet y canciones creadas en el editor. El usuario confirmó que las pruebas propuestas funcionan correctamente, incluyendo:
- Formatos mixtos, encabezados, acordes sobre la letra y al final de frase.
- Filas instrumentales, espacios/tabulaciones, inversiones, acordes menores, sostenidos y bemoles.
- Secuencias separadas por guion y conservación de sus posiciones originales.
- Apertura, edición, guardado, cierre y reapertura sin pérdida de letra, bloques, acordes ni offsets.
- Conservación del respaldo heredado y compatibilidad entre canciones antiguas y nuevas.

**Resultado:** auditoría cerrada sin incidencias pendientes. No se requirió migración masiva ni modificación automática de registros existentes. Se conserva la política de corregir solo regresiones demostradas.

**Límites respetados:** las pruebas se realizaron en laboratorio. Producción, Firebase de producción y sus reglas permanecen intactas hasta la promoción controlada.

### 3.6 — P1: Centro de actualizaciones manual de PWA (mejora futura)

**Solicitud registrada:** 28 de noviembre de 2026. El usuario propone un apartado donde pueda consultar la versión instalada (por ejemplo, v1.3.34) y pulsar un botón para buscar si hay una versión nueva publicada.

**Estado:** pendiente de diseño e implementación. No forma parte de v1.3.34 ni debe agregarse durante esta promoción.

**Comportamiento deseado:**
- Mostrar la versión instalada y, cuando exista, la versión disponible.
- Botón «Buscar actualizaciones» que consulte el manifiesto de versión y el estado del Service Worker.
- Si hay una versión nueva, informar cuál es y solicitar confirmación antes de descargar/aplicar.
- Activar el nuevo Service Worker, verificar que tomó el control y recargar la PWA.
- Si no hay actualización o no hay conexión, comunicarlo sin bloquear el uso offline.
- No aplicar una actualización mientras haya un borrador del editor o cambios locales/sincronización pendientes; ofrecer terminar o guardar primero.

**Criterios técnicos:** evitar duplicar la lógica actual del Service Worker; diseñar un mecanismo pequeño y confiable de versionado; conservar cachés aisladas entre laboratorio y producción; no borrar almacenamiento local ni datos de canciones.

### 3.7 — Importador experimental de Himnoteca (histórico, cerrado)

**Estado:** CERRADO por decisión expresa del usuario. La etapa de importación/migración de Himnoteca se considera terminada; no mantenerla como pendiente ni volver a proponer su implementación o validación.

Se conserva el texto histórico de la investigación y sus límites técnicos como referencia. Himnoteca podrá consultarse únicamente como fuente de ideas cuando aporte valor a otra mejora, sin reabrir el importador ni el flujo de migración.

## 4. Editor unificado — cierre de etapa

**Estado:** completado y validado manualmente en laboratorio hasta v1.3.27. Incluye edición estructurada, importación de canciones completas y fragmentos, panel contextual adaptable al teclado, pulido visual, selector mayor/menor, sugerencia automática de tonalidad, corrección de secuencias de acordes separadas por guion y cancelación mediante gesto de regreso. La auditoría integral de compatibilidad quedó cerrada con validación manual del usuario el 27 de noviembre de 2026. No queda pendiente ninguna función del editor acordada.

Objetivo: integrar las superficies superior e inferior actuales en una sola experiencia coherente. La letra, los acordes y los bloques deben sentirse como elementos del mismo editor, sin obligar al usuario a cambiar de panel para completar operaciones relacionadas.

Alcance acordado:
- Un solo flujo de edición para letra y acordes.
- Insertar un acorde tocando la posición musical deseada, incluso entre palabras o después de la última palabra.
- Seleccionar, mover, reemplazar y eliminar acordes individualmente.
- Agregar y editar filas instrumentales sin letra (intro, interludio, solo, puente instrumental, final).
- Crear, renombrar, ordenar y editar bloques musicales.
- Mantener una experiencia táctil práctica en iPhone.
- Conservar conversión conservadora y compatibilidad con canciones heredadas.
- Compartir el mismo modelo musical entre editor, vista normal, En Vivo y Director.

**Primera iteración — edición de letra por línea (candidata v1.3.3):**
- Cada fila estructurada ofrece un control contextual para editar su letra sin acudir al campo de texto global.
- La edición usa `ChordModel.updateRowLyric`, que trabaja sobre una copia y conserva IDs/acordes; ajusta offsets según los cambios y valida antes de aceptar.
- Si la estructura puede serializarse sin pérdida, se actualiza también `rawText`; si no, se conserva el respaldo heredado original y `structuredContent` sigue siendo la fuente principal.
- Se mantiene el editor de texto anterior como respaldo durante esta fase; no se elimina ni se oculta hasta validar importación, edición y guardado.
- Prueba añadida: editar letra de una canción pegada de internet, serializar y volver a importar, comparando letra, símbolos y offsets de acordes.
- **Validado por el usuario:** edición de letra por fila y corrección del ciclo agregar/borrar/volver a agregar letra en filas instrumentales; las posiciones originales de los acordes se conservan. PR #74 y PR #75 integrados en laboratorio.

**Criterios de seguridad:**
- No modificar automáticamente canciones existentes por abrirlas.
- Preservar texto original y posiciones musicales durante conversiones.
- Si una conversión es ambigua, conservar el original y ofrecer edición manual.
- No guardar si la reconciliación entre letra y acordes falla.
- Añadir pruebas de regresión antes de cambiar el renderizador compartido.

## 5. Plan para el evento del 20 de diciembre

| Prioridad | Trabajo | Estado | Criterio de aceptación |
|---|---|---|---|
| P0 | Corregir GO_TO_BLOCK para instancias repetidas | Completado y validado | PR #69; el segundo Coro lleva al músico a su segunda instancia. |
| P0 | Editor unificado: entrada inteligente y edición musical | Implementado y validado en laboratorio (v1.3.16–v1.3.27); incluido en la promoción v1.6.33 | Pegado directo, conversión segura, respaldo literal, edición de filas y acordes, bloques, offsets y panel contextual; compatibilidad conservada. |
| P2 | Evitar zoom automático en campos al abrir teclado en iPhone | Completado y validado manualmente en laboratorio (v1.6.9, PR #181) | Los campos de texto auditados ya no provocan ampliación automática; zoom de accesibilidad conservado. Véase sección 3.3. |
| P0 | Compatibilidad de canciones antiguas y nuevas | Completada y validada manualmente en laboratorio (v1.3.27, sección 3.5) | Formatos antiguos, pegados y nuevos; letra, acordes, offsets, filas instrumentales y guardado/reapertura sin pérdida. Mantener como regresión obligatoria. |
| P0 | Director/Músico y modo offline | Implementado y probado; mejoras visuales promovidas a producción v1.6.33; identidad Google confirmada en producción v1.6.34 | Catálogo offline, canales PeerJS, reconexión, tono/orden/secuencia y seguimiento. La identidad visible muestra nombre/foto sin exponer correo; no reabrir salvo regresión. |
| P1 | Modo proyección/pantalla externa | Implementado y validado en laboratorio; publicado en producción v1.6.33 | Tercer rol independiente, pantalla de letra por bloques, seguimiento del Director y conexión separada de Músico. Único pendiente: prueba de humo en el equipo real de salida (AirPlay o PC/HDMI) antes del evento. |
| P1 | Estado de músicos conectados | Implementado; identidad Google con nombre/foto habilitada en producción v1.6.34 | El contador usa conexiones PeerJS, Proyección no cuenta como músico y la identidad visible no expone el correo. No reabrir salvo regresión. |
| P1 | Indicador de conexión/offline | Implementado en el panel de inicio v1.6.24 y promovido en v1.6.33 | Distinguir conectividad, sincronización pendiente y estado de sala; conservar la lectura offline y no mostrar estados engañosos. |
| P1 | Centro de actualizaciones manual de PWA | Pendiente de diseño e implementación futura | Mostrar versión instalada, buscar una versión publicada, permitir confirmar su descarga/aplicación y proteger borradores y sincronización pendiente. Véase sección 3.6. |
| P1 | Búsqueda por número y título en el catálogo | Implementada en laboratorio y promovida a producción v1.6.33 | Búsqueda numérica directa y por título; filtros por colección y buscador móvil contextual. Mantener pruebas de regresión. |
| P1 | Exportación/importación de respaldo | Implementada, validada y promovida a producción v1.6.33 | Respaldo vinculado al proyecto productivo; validación previa y restauración aditiva, sin sobrescribir canciones, cola pendiente ni preferencias existentes. Pruebas CI en Chromium y WebKit. |
| P1 | Mantener pantalla encendida | Implementado, validado en iPhone 14 y 11 y promovido a producción v1.6.33 | Wake Lock automático durante lectura y En Vivo; liberación al salir y reintentos seguros al recuperar actividad. No reabrir salvo regresión. |
| P1 | Acción «Iniciar servicio» desde Mi Set | Auditoría parcial del código actual; decisión funcional pendiente | Ya existe el flujo de abrir una canción de Mi Set y entrar a «En Vivo» desde el visor. No se encontró una acción directa «Iniciar servicio» en la pantalla/lista de Mi Set. Antes de programar, definir si se desea iniciar En Vivo directamente desde la primera canción o si el flujo actual es suficiente; no duplicar `openLiveView()`. |
| P1 | Rediseño de inicio, navegación adaptable y tarjetas de roles | Implementado, validado en laboratorio y promovido a producción v1.6.33 | Cabecera, estados, tarjetas Director/Músico/Proyección, ilustraciones originales, navegación lateral y barra inferior; conservar como referencia visual del mockup maestro. |
| P1 | Editor enriquecido de bloques | Implementado dentro del editor unificado y validado en laboratorio; incluido en la promoción v1.6.33 | Creación, edición, renombrado, eliminación y reordenamiento de secciones; conservar secuencias y contenido musical. No planificar una integración duplicada. |
| P1 | Biblioteca/diccionario de acordes | Cobertura del repertorio oficial completada y validada manualmente en v1.6.62 | 164 símbolos de acordes de los 686 cantos auditados cuentan con diagramas; no quedan símbolos pendientes en ese repertorio. Los cantos nuevos requerirán auditoría incremental. |

## 6. Mejoras para versiones posteriores

| Mejora | Estado / siguiente paso |
|---|---|
| Separación visual de acordes largos en notación latina | Aplazada; anotada en sección 3.2. |
| Rediseño de pantalla de inicio | Completado y promovido a producción v1.6.33 (v1.6.24–v1.6.33). |
| Navegación adaptable en teléfonos, tabletas y escritorio | Completada y promovida a producción v1.6.33. La distribución de contenido en dos columnas puede evaluarse como mejora separada. |
| Búsqueda por número/título y filtros principales | Implementada y promovida a producción v1.6.33; filtros avanzados adicionales siguen pendientes. |
| Canciones favoritas | Pendiente. |
| Estadísticas básicas de repertorio/uso | Pendiente; definir valor y privacidad. |
| Auditoría de canciones duplicadas | Pendiente; detectar y reportar, nunca fusionar/borrar automáticamente. |
| Selección directa de tono y visualización de tono original/actual | Selector manual y visualización de tono actual implementados; conservarlos. La sugerencia automática de tonalidad forma parte del cierre del editor; solo revisar ante un caso musical reproducible. |
| Preferencias de nomenclatura | Implementadas localmente; solo ampliar si hay necesidad real. |
| Mejoras adicionales de gestos/navegación | Solo si pruebas identifican fricción real. |
| Centro de actualizaciones manual de PWA | Pendiente para una versión futura; no incluido en la promoción v1.6.33; planificar como mejora independiente. Mostrar versión instalada y disponible, botón de búsqueda, confirmación del usuario, descarga y activación controlada del Service Worker, recarga verificada y protección de borradores/cambios offline. |
| Ajustes visuales de Mi Set | Primera iteración completada en v1.6.33 y promovida a producción; futuras variaciones solo si las pruebas las justifican. |
| Detección/sugerencia automática de tonalidad | Incluida en el cierre del editor | Auditar el código existente; analizar acordes con criterio musical, estimar confianza, sugerir solo cuando haya evidencia suficiente y permitir aceptar o elegir manualmente. Nunca imponer cambios ni alterar la tonalidad guardada sin confirmación. |

## 7. Seguridad, datos y estrategia de publicación

### 7.1 Política de producción

**Decisión:** publicar mejoras por versiones estables y acotadas; no esperar a terminar toda la hoja de ruta. Tampoco usar producción como entorno de pruebas.

Flujo obligatorio:
1. Desarrollo en rama del laboratorio.
2. Pruebas automatizadas y revisión del diff.
3. Integración en laboratorio y despliegue Pages verificado.
4. Pruebas manuales del usuario en iPhone y dispositivos pertinentes.
5. Aprobación explícita de la versión candidata.
6. Respaldo verificable de código y datos; documentar cómo restaurar.
7. Auditoría de Firebase, reglas, permisos, offline, sincronización y canciones heredadas.
8. Promoción controlada a producción con versión identificable.
9. Prueba de humo en producción y vigilancia de errores.
10. Si hay regresión, detener cambios y ejecutar el plan de reversión previamente probado.

La promoción a producción no implica migrar masivamente canciones ni cambiar reglas de Firebase. Esas acciones requieren revisión y autorización separadas.

### 7.2 Riesgos que bloquean una publicación

| Tema | Estado | Condición |
|---|---|---|
| Reglas de Firebase y permisos por rol | Pendiente crítico de auditoría | Verificar Director, músico y administrador; no asumir que autenticación anónima equivale a autorización. |
| Acceso de edición compartida en Firebase de pruebas | Riesgo conocido | No copiar reglas permisivas a producción. |
| Costos/cuotas Firebase | Revisar antes de ampliar uso | Revisar lecturas, escrituras, tráfico y límites. |
| Respaldo y restauración | Pendiente | Demostrar restauración en entorno de pruebas antes de depender del respaldo. |
| Cola offline y conflictos | Auditoría final | Probar cambios concurrentes, reconexión y recuperación sin pérdida. |
| Canciones heredadas | Auditoría final | Probar muestras históricas, formatos mixtos y estructuras incompletas. |
| Service worker | Mejoras de arranque y actualización desplegadas en v1.3.34; validación manual de producción pendiente | Caché productiva v11, timeout de navegación, validación del App Shell y recarga ante cambio de controlador. Vigilar la demora observada en iPhone 14 al actualizar de v1.3.33 a v1.3.34; el dispositivo finalmente recibió v1.3.34 tras varios cierres/aperturas. |

## 8. Lista de verificación antes del evento

- [x] GO_TO_BLOCK lleva a la instancia exacta cuando hay bloques repetidos.
- [x] Cambiar canción en En Vivo reinicia la lectura al inicio, incluso después de desplazarse hasta el final (v1.3.2, PR #71).
- [x] Validar en iPhone la corrección del zoom automático al enfocar código de sala, nombre de invitado y búsqueda (v1.6.9); el usuario confirmó que el teclado abre sin ampliación automática.
- [x] Director/Músico comparte canción, tono, orden y secuencia personalizados; pruebas recientes de dos dispositivos satisfactorias.
- [x] Cada dispositivo conserva su notación CDE/Do-Re-Mi.
- [x] Desplazamiento manual y Auto-Scroll siguen correctamente al Director.
- [x] Catálogo completo y lectura disponibles offline; reconexión y recuperación de canales validadas.
- [x] Identidad privada de músicos Google y sesión persistente validadas.
- [x] Mantener pantalla encendida durante lectura/En Vivo validado en iPhone 14 y 11 (v1.6.5).
- [x] Pruebas con conexión, offline y reconexión; la pérdida de conexión del Director y la recuperación de canales se validaron en dos iPhone.
- [x] Cerrar y reabrir la PWA sin perder sesión Google; tonos, secuencias y catálogo offline conservados en las pruebas recientes.
- [x] Auditoría integral de canciones nuevas y antiguas (sección 3.5), incluyendo formatos mixtos, edición, guardado y reapertura.
- [x] Probar transposición con acordes extendidos e inversiones, junto con la regresión del diccionario; validación manual de v1.6.62 confirmada por el usuario.
- [x] Probar el editor unificado y las filas instrumentales; etapa de compatibilidad y edición validada en laboratorio (v1.3.27 y cierre documentado).
- [ ] Probar modo proyección en el equipo real que se utilizará.
- [x] Crear y restaurar un respaldo de prueba en laboratorio; prueba registrada con respaldo válido de 718 canciones (v1.5.4).
- [x] Revisar reglas y permisos de Firebase antes de publicar; reglas restrictivas de producción y autorización de identidad Google verificadas en la publicación v1.6.34.
- [ ] Congelar cambios no esenciales y preparar una versión estable para el evento.

## 9. Registro de versiones y decisiones

- **v1.1.18:** Mi Set por tono y secuencia personalizada de bloques; persistencia offline confirmada por el usuario.
- **v1.1.19:** motor unificado de reconocimiento/transposición; pruebas funcionales confirmadas.
- **v1.1.20:** selector manual de tonalidad original independiente del primer acorde; pruebas confirmadas.
- **v1.1.21:** biblioteca consultiva de acordes, fórmulas y notas; implementación inicial.
- **v1.1.22 / v1.1.23:** iteraciones del editor estructurado y preservación/reflujo de acordes.
- **v1.2.8 (PR #64):** distribución visual compartida de acordes; generó regresiones de desplazamiento horizontal y ancho de página que luego se corrigieron.
- **v1.2.9 (PR #66):** recuperación de posiciones musicales extendidas después de la última palabra.
- **v1.3.0 (PR #67):** ajuste natural por palabras, eliminación del desbordamiento horizontal global/espacio lateral y corrección de presentación en modo Director.
- **v1.3.1 (PR #69):** preservación de `instanceId` en GO_TO_BLOCK para navegar a la instancia correcta de bloques repetidos; validada manualmente por el usuario.
- **v1.3.2 (PR #71):** reinicio de `#live-screen` al cambiar canciones y al abrir En Vivo; pruebas automatizadas aprobadas y validación manual satisfactoria del usuario en iPhone.
- **v1.3.13 (PR #89):** auto-desplazamiento vertical progresivo durante el arrastre de secciones; CI, GitHub Pages y validación manual en iPhone exitosos. Reordenamiento de secciones cerrado.
- **v1.3.25 (PR #107–#109):** detector automático de tonalidad integrado y validado; selector y sugerencias distinguen mayor/menor mediante `originalMode`, sin alterar el uso de `originalKey` para transposición.
- **v1.3.26 (PR #110):** importación de acordes separados por guion validada en iPhone; conserva offsets originales y protege la notación `C-` de Do menor. CI y GitHub Pages exitosos.
- **28-nov-2026:** v1.3.34 validada manualmente en laboratorio por el usuario; PR #122 corregido e integrado, CI y GitHub Pages exitosos. El usuario confirmó que la división contextual ahora funciona como se esperaba. Se promovió a producción mediante PR #3 (commit `22804ac33b12257660f4ac01d1a4be06097724eb`); CI y despliegue de GitHub Pages finalizaron correctamente. Producción conserva Firebase `cancionero-iglesia-7560f`, claves `church_*` y caché aislada `cancionero-cache-v11`; pendiente de pruebas manuales finales en la PWA instalada. Durante la actualización de laboratorio, el iPhone 14 tardó varios cierres/aperturas en reflejar v1.3.34 desde v1.3.33, aunque finalmente se actualizó; vigilar este comportamiento en la próxima versión. Se registra la futura mejora «Centro de actualizaciones manual de PWA» en la sección 3.6; no implementarla ahora.
- **24-nov-2026:** usuario confirmó Director + Mi Set: el músico recibe tono, orden y secuencia personalizados, y mantiene su propia notación. Se detectó la incidencia GO_TO_BLOCK con segundo bloque repetido.
- **24-nov-2026:** decisión de mantener v1.3.0 como referencia estable y aplazar la separación visual adicional para acordes latinos largos.
- **24-nov-2026:** GO_TO_BLOCK con bloques repetidos validado por el usuario; incidencia cerrada.
- **24-nov-2026:** usuario validó v1.3.2 en iPhone: al cambiar de canción en En Vivo, la lectura inicia desde arriba.
- **24-nov-2026:** se registra observación de zoom automático al enfocar búsqueda y clave del Director en iPhone; se investigará como mejora móvil posterior, sin bloquear el editor unificado.
- **24-nov-2026:** siguiente proyecto principal acordado: editor unificado.
- **24-nov-2026:** PR #77 integrada en el laboratorio como v1.3.6; protección contra click sintético residual después de un arrastre rechazado. CI aprobada y GitHub Pages desplegada.
- **25-nov-2026:** el usuario validó v1.3.7: renombrar secciones conserva contenido, IDs y secuencias de Mi Set; Director/Músico sigue funcionando.
- **25-nov-2026:** el usuario validó v1.3.8: agregar secciones desde el editor unificado funciona en canciones existentes y nuevas; se conserva el contenido previo. Se registra como mejora futura unificar también la representación/gestión de etiquetas heredadas como `[Estrofa 1]`, `[Coro]` y `[Puente]`, sin cambiar ahora la compatibilidad de importación.
- **24-nov-2026:** el usuario completó las pruebas manuales de v1.3.6 en iPhone: destino ocupado rechazado sin desplazar la letra, destino libre aceptado, inserción normal por toque y desplazamiento horizontal de fila. Se cierra esta etapa; producción y Firebase de producción permanecen intactas.

## 10. Arquitectura y migración al formato estructurado

- **Dirección:** el formato estructurado es el estándar objetivo; el texto heredado se conserva como respaldo seguro mientras haya canciones que no puedan convertirse inequívocamente.
- **Política:** migración bajo demanda, reversible y validada; no realizar conversiones masivas automáticas.
- **Casos críticos:** acordes sin letra (intro/interludios), formatos mixtos, tabulaciones, acordes desplazados, acordes después de la última palabra, canciones recién agregadas que no convierten y muestras históricas.
- **Regla:** ningún caso ambiguo debe provocar pérdida o sobrescritura silenciosa.
- **Documentos relacionados:** `docs/ESTRATEGIA_MIGRACION_FORMATO.md`, `docs/EDITOR_ACORDES_ESTRUCTURADOS.md`, `docs/ADAPTADOR_CANCIONES.md`, `docs/DIAGNOSTICO_FORMATOS.md`.
- **No autorizado sin aprobación explícita:** cambios a producción, Firebase de producción, reglas o migración masiva de la biblioteca.


## 11. Corrección de edición de letra instrumental y cola musical (candidata v1.3.4)

- Al añadir la primera letra a una fila instrumental, conservar los offsets absolutos de todos sus acordes.
- Al vaciar una fila, conservar sus offsets para que no se compriman ni se agrupen en la posición cero.
- En ediciones normales, no recortar los acordes que permanecen después de la última palabra.
- La interfaz permite crear y desplazar acordes hasta 20 posiciones después del final de la letra, en concordancia con el validador estructurado.
- La superficie visual reserva 20 columnas editables después de la letra.
- Pruebas añadidas para agregar/quitar letra en una fila instrumental y para validar un acorde nuevo al final de la cola musical.
- **Completado y validado por el usuario:** PR #75, v1.3.4. CI y GitHub Pages exitosos; el usuario confirmó que los problemas de posiciones instrumentales y acordes al final de la letra quedaron corregidos. Producción intacta.


## 12. Movimiento táctil directo de acordes (candidata v1.3.5)

**Estado:** completado y validado manualmente por el usuario en v1.3.6 (PR #76 y #77).

- Se puede arrastrar un símbolo de acorde directamente sobre el renglón para cambiar su posición musical.
- El mapeo de posición visual a offset de origen conserva la ubicación musical real incluso cuando el render añade espacios para evitar colisiones.
- En filas instrumentales, el desplazamiento horizontal representa posiciones musicales absolutas.
- Un destino ocupado por otro acorde o fuera del límite permitido se rechaza sin mover el acorde.
- Se mantienen los controles actuales de desplazamiento fino y edición del símbolo.
- El gesto de arrastre solo se activa al comenzar sobre un acorde; la superficie restante mantiene su desplazamiento horizontal.
- Se agregó una prueba para verificar el mapeo visual/original de los offsets.

**Validación manual:** el usuario confirmó que el arrastre normal funciona en iPhone y que la superficie restante permite el desplazamiento horizontal independiente. La protección de destinos ocupados se validó en v1.3.6. No retirar el editor heredado ni modificar producción.


## 13. Protección de la letra ante arrastres rechazados (candidata v1.3.6)

- Al terminar un arrastre, el navegador puede emitir un click sintético después de que la vista se vuelve a dibujar.
- Si el nodo del acorde fue reemplazado, ese click puede aterrizar sobre el renglón de letra y colocar un acorde en la posición del toque, haciendo que los espacios visuales cambien (por ejemplo, desplazando la última letra de una palabra).
- Se añade una protección de captura en el contenedor estable del editor para descartar ese click residual únicamente si cae sobre la letra durante el breve intervalo posterior al arrastre.
- No cambia el texto, los offsets ni el algoritmo de distribución; los destinos ocupados siguen rechazándose y el gesto normal de tocar la letra sigue disponible.
- **Validado por el usuario en iPhone:** al arrastrar un acorde a una posición ocupada, el movimiento se rechaza y la última letra de la línea permanece intacta; el arrastre a una posición libre funciona; el toque normal sobre la letra sigue permitiendo insertar acordes. El desplazamiento horizontal de la fila también funciona sin iniciar sobre un acorde.


## 14. Edición de bloques — renombrar secciones (v1.3.7)

**Estado:** completado y validado por el usuario en iPhone, incluyendo Mi Set y Director/Músico.

**Alcance de esta iteración:** permitir cambiar el nombre de una sección desde su encabezado en el editor estructurado.

- La operación trabaja sobre una copia validada del documento.
- Conserva el ID del bloque, el orden, las filas, los IDs de fila y todos los acordes/offsets.
- Rechaza nombres vacíos, mayores de 60 caracteres, con corchetes o saltos de línea para evitar etiquetas heredadas malformadas.
- Cuando la estructura puede serializarse sin pérdida, actualiza también la vista de texto heredado; si no puede, conserva ese respaldo y guarda la estructura válida como fuente principal.
- No agrega, elimina ni reordena bloques en esta iteración.
- Mi Set consume los IDs del documento normalizado para que renombrar una etiqueta no invalide las secuencias guardadas.
- No altera la composición de las secuencias personalizadas de Mi Set ni la navegación Director/Músico.
- Pruebas de modelo: renombrado, no mutación del original, preservación de IDs/contenido, serialización y validación de entradas inválidas.

**Estado:** completado y validado manualmente por el usuario en iPhone en v1.3.7 (PR #79 y corrección de IDs en PR #81).


## 15. Edición de bloques — agregar secciones (candidata v1.3.8)

**Alcance de esta iteración:** agregar una sección nueva desde el editor unificado, sin recurrir al editor de texto heredado.

- Acción contextual «＋ Sección» en el encabezado del editor.
- Crea al final un bloque con nombre inicial «NUEVA SECCIÓN» y una fila instrumental vacía para que el usuario pueda renombrarlo y agregar letra/acordes. También permite iniciar el documento estructurado cuando se crea una canción completamente nueva y aún no tiene texto.
- El nuevo bloque y su fila reciben IDs únicos; los bloques y filas existentes conservan sus IDs y contenido.
- La operación valida el documento, trabaja sobre una copia y no modifica el original si falla.
- El texto heredado se actualiza únicamente si la estructura puede serializarse; la estructura validada permanece como fuente principal.
- No elimina ni reordena bloques. La eliminación queda para una etapa separada con confirmación.
- No altera la lógica de Mi Set ni Director/Músico; los nuevos IDs se integran al mismo documento estructurado.
- Pruebas cubren orden al final, fila vacía inicial, IDs únicos, no mutación y rechazo de etiquetas inválidas.

**Estado:** completado y validado manualmente por el usuario en iPhone en v1.3.8 (PR #82).


## 16. Mi Set — sincronización de contenido fuente y personalización

**Estado:** resuelto y validado por el usuario en v1.3.9 (PR #84).

El usuario comprobó en iPhone que los cambios editoriales de la canción original se reflejan en Mi Set sin quitar y volver a agregar la canción:
- Al corregir un acorde en la biblioteca, Mi Set recibe el acorde corregido y aplica la transposición individual que ya estaba configurada.
- Al eliminar una sección de la canción fuente, desaparece la referencia correspondiente de Mi Set.
- Al agregar una sección nueva, no se inserta automáticamente en la secuencia personalizada; queda disponible para que el usuario decida si la agrega y dónde la coloca.
- Se conserva la personalización de tono y la secuencia de Mi Set.

**Decisión de arquitectura validada:** la biblioteca es la fuente del contenido editorial; Mi Set conserva su organización y transposición personal. No reconstruir la secuencia personalizada a partir del orden de la canción fuente.

## 17. Edición de bloques — eliminar secciones (candidata v1.3.9)

**Alcance:** eliminar una sección desde su encabezado en el editor unificado.

- La acción se muestra dentro del modo de edición del encabezado, separada de renombrar.
- Antes de eliminar, se solicita confirmación indicando que se borrarán la letra y los acordes de esa sección al guardar.
- La operación se identifica por el ID estable del bloque; no depende de su posición ni etiqueta.
- Los demás bloques, filas, acordes, offsets e IDs permanecen intactos.
- Se conserva al menos una sección para que la canción no quede sin un punto de edición; si solo existe una, se debe vaciar su contenido en vez de eliminarla.
- Si la sección participa en una secuencia personalizada de Mi Set, su referencia dejará de corresponder a un bloque existente. La normalización de secuencias descarta referencias inexistentes; el usuario debe revisar la secuencia después de eliminar bloques.
- La operación trabaja sobre una copia validada y no muta el documento original si falla.
- La serialización heredada se actualiza solo si no pierde información; de lo contrario se conserva el respaldo y la estructura validada sigue siendo la fuente principal.

**Estado:** completado y validado por el usuario en iPhone en v1.3.9 (PR #84). El usuario confirmó eliminación, persistencia y comportamiento esperado en Mi Set. Producción y Firebase de producción permanecen intactas.


## 18. Edición de bloques — reordenar secciones en la canción original (v1.3.10)

**Objetivo:** permitir que el usuario cambie el orden de las secciones de la canción fuente desde el editor unificado, sin confundirlo con la secuencia personalizada de Mi Set.

- Arrastrar una sección desde un asa visible en su encabezado para colocarla antes o después de las demás.
- Ofrecer controles de subir/bajar como alternativa precisa y accesible al gesto táctil.
- Reordenar por ID estable y posición final; no reconstruir los bloques a partir de sus etiquetas ni índices.
- Conservar íntegros los IDs, etiquetas, filas, letras, acordes, offsets y contenido de cada sección; solo cambia el arreglo de bloques.
- Serializar el nuevo orden al texto heredado cuando sea posible y mantener la estructura validada como fuente principal si no lo es.
- Mi Set recibe el nuevo orden de la canción fuente, pero conserva su propia secuencia personalizada y transposición.
- Pruebas de modelo para movimientos al inicio, al final y posiciones intermedias, IDs inexistentes, índices inválidos, no mutación y preservación de contenido.

**Estado:** completado y validado por el usuario en iPhone en v1.3.10. El usuario confirmó que el arrastre y el orden resultante funcionan correctamente. Producción y Firebase de producción permanecen intactas.


## 19. Arrastre libre y auto-desplazamiento de secciones (v1.3.11–v1.3.13)

**Observación validada por el usuario en v1.3.10:** el arrastre funciona, pero se percibe como movimiento de una posición por gesto.

**Ajuste:** el asa de arrastre permitirá colocar una sección directamente en cualquier posición, aunque implique saltar varias secciones. Las flechas ↑/↓ seguirán moviendo exactamente una posición por pulsación.

- Calcular el índice final a partir de los puntos medios de todas las secciones restantes.
- Escuchar el ciclo de puntero en la ventana para mantener seguimiento durante todo el gesto táctil.
- Mantener indicador visual de destino y cancelar sin cambios al recibir `pointercancel`.
- Conservar el movimiento por ID estable y todo el contenido interno del bloque.
- Pruebas del cálculo de inserción en el inicio, posiciones intermedias y final.

**Estado:** completado y validado por el usuario en iPhone en v1.3.13 (PR #89). El usuario confirmó que el auto-desplazamiento funciona con fluidez en ambas direcciones, incluso al pasar secciones largas. Las flechas conservan el movimiento de una posición por pulsación; el arrastre libre permite saltar varias posiciones y el auto-scroll facilita continuar el gesto sin soltar. CI y GitHub Pages exitosos. Producción y Firebase de producción permanecen intactas.

- **25-nov-2026:** el usuario validó v1.3.13 en iPhone y confirmó que el auto-desplazamiento durante el arrastre es fluido; se cierra la etapa de reordenamiento de secciones. Siguiente fase acordada: auditoría y unificación de etiquetas heredadas en el editor, preservando la compatibilidad con texto pegado desde Internet.


- **25-nov-2026:** PR #91 integró v1.3.14; CI y GitHub Pages finalizaron correctamente. El usuario validó en iPhone etiquetas habituales, `[Coro Especial]` como sección independiente y `[con gozo]` como texto dentro de la letra. La fase de reconocimiento/importación queda validada. Siguiente paso: probar edición y renombrado de etiquetas desde el editor unificado, guardado/reapertura y coherencia con Mi Set. Producción y Firebase de producción permanecen intactas.


## 20. Entrada inteligente y unificación del pegado (v1.3.16)

**Auditoría del 26 de noviembre de 2026:** la conversión heredada ya estaba implementada en `ChordModel.convertLegacy()`, pero la superficie estructurada no la invocaba al pegar dentro de una fila. Además, `applyStructuredRowLyric()` convertía los saltos de línea en espacios, por lo que varios renglones se aplanaban antes de guardarse. El modelo estructurado sí admite múltiples filas por sección; no es necesario cambiar el formato de datos.

**Alcance de la primera iteración:**
- Añadir una opción de importación dentro del editor estructurado para pegar una canción completa, reconocer encabezados, acordes y letra, y reemplazar el borrador únicamente después de confirmar cuando ya existe contenido.
- Permitir pegar o escribir varias líneas en el editor de letra de una fila; si el fragmento se puede convertir de forma segura, reemplazar esa fila por varias filas estructuradas dentro de la misma sección.
- Reutilizar `ChordModel.convertLegacy()` y conservar la identidad de la fila inicial, IDs únicos, acordes, offsets y texto original de respaldo.
- Si el fragmento contiene varias secciones, dirigir al importador de canción completa en lugar de aplanar o interpretar parcialmente el contenido.
- Si la conversión es ambigua, conservar intacto el borrador actual y explicar el motivo.
- Mantener el editor de texto heredado como respaldo hasta que el usuario valide todos los escenarios.

**Criterios de aceptación manual:**
1. Crear una canción y pegar una canción completa desde la opción del editor unificado; deben reconocerse secciones, acordes, letra y filas instrumentales.
2. Crear una sección, pegar una estrofa multilínea con acordes dentro del editor de letra y comprobar que se distribuye en filas separadas.
3. Pegar varias líneas de letra sin acordes; no deben aplanarse y los acordes ya existentes de la primera fila deben conservarse.
4. Probar inversiones como `D/F#`, acordes al final de línea y espacios amplios.
5. Guardar, salir y reabrir; comparar texto, acordes, offsets, filas y etiquetas.
6. Confirmar que las importaciones ambiguas no sustituyen el contenido existente y que las canciones heredadas siguen abriéndose con el respaldo.

**Estado:** implementación inicial en rama `feat/entrada-inteligente-editor-unificado`; CI automatizado completado correctamente (incluidos modelo de acordes, navegación, diagnósticos, adaptador, documento y sintaxis inline); revisión del diff completada. PR #95 integrado en main mediante squash (commit 16c7a03827e4d3c6612e886170b92dd7a7bf88cf); CI de main y GitHub Pages completados correctamente. Pendiente de validación manual del usuario en iPhone. Producción y Firebase de producción permanecen intactas.


### 4.1 — Rediseño visual y unificación real del editor (fase iniciada después de v1.3.16)

**Objetivo acordado con el usuario:** una sola superficie de edición, sencilla para personas con poca experiencia tecnológica, que reúna el ingreso manual, el pegado desde Internet y las herramientas estructuradas.

**Dirección de diseño acordada:**
- Tomar como referencia visual la sencillez del editor de texto original, sin conservar dos editores visibles o dos apartados separados.
- Permitir pegar la canción completa directamente en la superficie principal; el reconocimiento y la conversión estructurada deben ocurrir sin abrir un panel de importación independiente.
- Mantener en esa misma experiencia la acción «＋ Sección», la creación/renombrado de secciones, el reordenamiento y la edición de letra y acordes.
- Retirar de la interfaz los encabezados técnicos «Editor unificado» y «Editor de texto original (alternativo)», así como las etiquetas rápidas fijas de Estrofa 1, Estrofa 2, Coro y Puente. La acción genérica «＋ Sección» permitirá elegir o escribir el nombre de cualquier sección.
- Simplificar la ayuda de tonalidad a una frase breve. Incorporar o verificar la sugerencia automática de tonalidad; el usuario debe poder confirmarla o cambiarla. No presentar una tonalidad como segura cuando el análisis sea ambiguo.
- Convertir el panel de edición de acordes en un control flotante/contextual que aparezca al seleccionar un acorde o un punto de la letra y se oculte al aceptar o cancelar. Debe reposicionarse para no tapar el contenido ni quedar detrás del teclado del iPhone.
- Eliminar textos técnicos de estado de la vista normal. Si una conversión no es segura, comunicarlo de forma breve y comprensible, conservar el texto original intacto y permitir seguir trabajando sin pérdida.

**Orden de implementación propuesto:**
1. Auditar y unificar primero la superficie de entrada/edición, incluyendo pegado directo y transición segura a la estructura editable.
2. Implementar el panel flotante de acordes como una etapa independiente.
3. Pulir jerarquía visual, espacios, controles y accesibilidad móvil.
4. Validar en iPhone pegado, edición manual, canciones antiguas/ambiguas, acordes, offsets, secciones, guardado y reapertura.

**Protecciones obligatorias:** conservar `rawText` como respaldo; no descartar ni reordenar acordes, offsets, IDs o filas instrumentales; no alterar canciones existentes al abrirlas; no quitar el camino de recuperación para canciones no convertibles; no modificar producción ni Firebase de producción.

**Avance técnico inicial (PR #96, aún en revisión):** menú de secciones implementado; el área de texto original acepta pegado directo y, cuando `convertLegacy()` produce una estructura válida, importa al borrador estructurado. La superficie de texto se oculta mientras existe una estructura editable, evitando mostrar dos representaciones simultáneas; vuelve a mostrarse cuando no hay conversión segura, para conservar el respaldo literal. Se retiraron de la vista los encabezados «Editor unificado» y «Editor de texto original (alternativo)», el panel independiente de pegado y los botones rápidos de bloques. La importación se refactorizó en una función compartida para conservar validación y confirmación.

**Verificación automatizada:** workflow «Chord model tests» #141 (run `45914937943`) completado con éxito: modelo de acordes, navegación repetida, scroll de lectura, diagnósticos, adaptador, documento y sintaxis JavaScript inline.

**Estado de esta fase:** PR #96 integrado en laboratorio y validado manualmente por el usuario en iPhone. El usuario confirmó que el pegado directo, el reconocimiento, la edición y el respaldo de formatos antiguos funcionan correctamente. Se cierra esta etapa.


### 4.3 — Cierre del editor: pulido visual superior y sugerencia automática de tonalidad

**Estado:** completado y validado manualmente por el usuario en iPhone en v1.3.25 (PR #107–#109). El detector, su integración en el editor y la representación de tonalidades mayores/menores quedaron cerrados en laboratorio.

**Núcleo de análisis (PR #107):** implementado en un módulo independiente (`js/key-detector.js`). Analiza todos los acordes de una estructura válida, considera raíz/calidad/inversiones, ajuste diatónico, perfiles de tonalidad y resolución; devuelve modo mayor/menor y confianza o se abstiene ante datos insuficientes/ambiguos. Pruebas automatizadas cubren Sol mayor, La menor, inversiones, cromatismos, ambigüedad relativa, calidades extendidas y contenido inválido. CI completa correctamente. Este módulo no cambia `originalKey`, no transpone ni reescribe canciones, offsets o secuencias.

**Integración en el editor (PR #108):** se añadió una tarjeta contextual debajo del selector manual. La propuesta se puede aceptar o esconder; aceptar solo cambia el valor del selector, y el guardado existente sigue siendo el único que persiste `originalKey`. El análisis se actualiza al cambiar los acordes, se abstiene si el formato no se puede convertir o la tonalidad resulta ambigua, y no toca letra, acordes, offsets ni secuencias. La integración quedó aprobada por CI, desplegada y validada manualmente por el usuario en iPhone. PR #109 completó la representación mayor/menor, manteniendo `originalKey` como raíz y guardando el modo por separado en `originalMode`.

**Base ya cerrada:** la edición estructurada, el pegado directo, la conversión conservadora, el respaldo literal, la edición de acordes/letras/bloques, la preservación de offsets y el panel contextual adaptable al teclado fueron validados por el usuario. El pulido visual completo (v1.3.21–v1.3.23, PR #103–#105) también fue validado en iPhone; el selector técnico heredado quedó oculto sin eliminar su lógica de recuperación.

**Orden de cierre acordado:**
1. **Actualizar esta hoja de ruta:** completado; se registra el cierre visual validado en v1.3.23.
2. **Pulido visual — iteración 2 (v1.3.21–v1.3.23):** completado y validado manualmente por el usuario en iPhone. Incluye la jerarquía visual de título, autor, selector de tonalidad y área de pegado; el texto de ayuda se simplificó a «Ajusta la tonalidad aquí». Como último ajuste, se ocultó de la interfaz normal el recuadro técnico «Datos encontrados en la base de datos / Cargar rawText», conservando su lógica interna de recuperación para compatibilidad con registros heredados. No se alteran IDs, eventos, conversión, guardado, lógica musical, posiciones, offsets, métricas tipográficas ni geometría de la vista previa.
3. **Sugerencia automática de tonalidad:** auditar primero el analizador y las capacidades existentes. No duplicar lógica ni asumir que el primer acorde determina la tonalidad. Diseñar una propuesta basada en el conjunto de acordes y contexto armónico disponible, contemplando inversiones, acordes de paso, tonalidades relativas y casos ambiguos. Mostrar una sugerencia solo cuando la confianza sea suficiente; explicar cuando no haya evidencia concluyente. La decisión final siempre corresponde al usuario.
4. **Validación manual final en iPhone:** probar canciones nuevas, pegadas completas y por fragmentos, formatos antiguos/no convertibles, tonalidades claras y ambiguas, aceptación/rechazo/cambio manual de sugerencia, guardado y reapertura.

**Criterios de aceptación de la sugerencia de tonalidad:**
- No cambiar silenciosamente la tonalidad original ni transponer la canción.
- No tratar el primer acorde como tonalidad definitiva.
- La sugerencia debe poder aceptarse, ignorarse o sustituirse manualmente.
- Si el análisis es ambiguo o insuficiente, no presentar una respuesta como segura.
- El análisis no debe reescribir canciones, acordes, offsets, secuencias ni datos existentes.
- Añadir pruebas automatizadas con progresiones representativas, inversiones, acordes cromáticos/de paso, tonalidades relativas y casos ambiguos.
- Mantener compatibilidad con canciones pegadas de Internet y formatos heredados.

**Regla de cierre:** cumplida en laboratorio con v1.3.25; la validación de v1.3.26 añade una comprobación adicional de compatibilidad de importación. No se modificará producción ni Firebase de producción.

### Etapa siguiente: panel flotante contextual de acordes

**PR #97 integrado en laboratorio:** los controles de acorde aparecen ahora en un panel flotante fijo, centrado y adaptable al ancho de pantalla, con margen para el área segura inferior de iOS. El panel solo se muestra al seleccionar una línea o un acorde. Se añadió una acción explícita para cancelar/cerrar sin modificar el borrador; aceptar guarda y oculta el panel, mientras que eliminar conserva su acción independiente. Se mantienen las validaciones y los controles de desplazamiento existentes.

**Verificación automatizada:** workflow «Chord model tests» #149 (run `45917136269`) completado con éxito, incluidas pruebas de modelo, navegación, adaptador, documento y sintaxis JavaScript inline.

**Versión preparada para laboratorio:** v1.3.18, caché SW v56. **Pendiente:** confirmar despliegue de Pages y validar manualmente en iPhone la inserción, edición, movimiento, aceptación, cancelación y eliminación de acordes en distintas partes de canciones largas.


### Iteración de teclado — panel contextual adaptable (v1.3.19)

**Decisión confirmada por el usuario:** probar el comportamiento tipo AssistiveTouch solo como referencia de interacción, sin dejar un botón flotante permanente. El panel debe seguir cerrado cuando no hay selección y desaparecer al aceptar o cancelar, igual que en la versión anterior.

**Alcance de esta iteración:**
- Mantener el panel contextual actual y todos sus controles.
- Dejar de reservar espacio inferior en el editor cuando aparece el panel, para que no empuje el contenido de canciones largas.
- Escuchar los cambios del viewport visual de iOS (visualViewport) y elevar el panel por encima del teclado cuando este aparece.
- Restablecer su posición normal al cerrar el teclado o la selección.
- No introducir burbuja persistente ni arrastre manual en esta primera prueba.

**Protecciones:** no cambiar modelo de acordes, offsets, selección, validación, guardado, movimiento, eliminación ni importación. No tocar producción ni Firebase.

**Estado:** completado, integrado en laboratorio y validado manualmente por el usuario en iPhone (PR #98, v1.3.19; commit 8758d9c24a4f56f5003f9d8026ed795b0f7dae84). CI de PR y pruebas posteriores a la integración completadas correctamente; GitHub Pages publicó la versión. El usuario confirmó que el panel se mantiene por encima del teclado y permite seguir editando canciones largas sin quedar oculto. Observó desplazamientos ocasionales de pantalla, considerados compatibles con el reajuste de viewport de iOS y no bloqueantes mientras no afecten la edición. Se cierra esta iteración sin añadir burbuja permanente ni arrastre manual.

**Siguiente etapa acordada:** pulido visual del editor. Se limita a jerarquía visual, espaciado, alineación, consistencia de controles, estados y accesibilidad táctil. No modificar el modelo musical, offsets, conversión/importación, selección, validación, guardado, movimiento, eliminación, ni el comportamiento del panel contextual ya validado. Antes de tocar código, auditar la interfaz actual y definir cambios visuales pequeños y verificables; mantener compatibilidad con canciones pegadas desde Internet y formatos heredados.

### 4.2 — Pulido visual del editor (iteración 1, v1.3.20)

**Objetivo:** mejorar la legibilidad y la comodidad táctil de la superficie estructurada, manteniendo una interfaz minimalista, sencilla y práctica.

**Alcance de esta iteración (solo CSS):**
- Dar más jerarquía visual a los encabezados de sección.
- Aumentar el tamaño y la claridad de los controles para agregar, reordenar y editar secciones.
- Separar ligeramente las filas y hacer más legibles sus etiquetas.
- Mejorar los estados de foco visibles y las áreas táctiles, sin añadir complejidad visual.
- Mantener compatibilidad con tema claro y oscuro.

**Límites de seguridad:** no cambiar HTML funcional, JavaScript, modelo musical, offsets, conversión/importación, selección, validación, guardado, movimiento, eliminación ni secuencias de Mi Set. No modificar las métricas tipográficas, el ancho, el espaciado horizontal ni la geometría de la vista previa de acordes/letra, porque participan en la correspondencia entre posición visual y posición musical. No alterar el panel contextual adaptable al teclado ya validado.

**Estado:** completado, integrado en laboratorio (PR #100, commit `90461369b8bfb23e97b5a67a75325091665480b1`) y validado manualmente por el usuario en iPhone. El usuario confirmó que la presentación se ve muy bien y que las pruebas fueron correctas. Se cierra la primera iteración visual. No se reportaron regresiones en edición o geometría musical. Producción y Firebase de producción permanecen intactas.

**Siguiente revisión visual propuesta:** auditar la zona superior del editor (selector de tonalidad, indicaciones de ayuda y entrada de edición/pegado) y la consistencia visual entre editor estructurado y respaldo de texto antiguo. La siguiente iteración debe limitarse a la presentación y claridad de esos controles, conservando el pegado directo de canciones completas, la conversión automática segura y el respaldo literal cuando no se pueda convertir. Antes de implementarla, identificar selectores/estilos reales y evitar cambios funcionales o en la geometría de letra/acordes.

- **v1.3.19 (PR #98):** panel contextual adaptable al teclado; validación manual satisfactoria en iPhone. PR #99 registra el cierre y delimita el pulido visual.


### 4.1 — Tonalidades mayores y menores en el editor

**Estado:** integrada en `main` del laboratorio mediante PR #109; CI aprobado y validada manualmente por el usuario en iPhone en v1.3.25.

- El detector ya analiza y distingue modos mayor/menor. La interfaz ahora representa ambos modos de forma explícita.
- El selector ofrece las 17 grafías de raíz que ya existían, cada una en mayor y menor (34 opciones; 12 clases de altura con equivalentes enarmónicos conservados).
- Se conserva `originalKey` como raíz para la transposición y se añade `originalMode` (`major`/`minor`) para mostrar y guardar el modo.
- Los registros antiguos sin `originalMode` se interpretan como mayores; no se migran ni modifican al abrirlos.
- La sugerencia automática aplica tanto la raíz como el modo. El modo no altera el cálculo de transposición.
- Se mantiene la compatibilidad de letras, acordes, offsets, estructuras y texto heredado.



### Registro de avance — 9 de diciembre de 2026

- **v1.4.7–v1.4.9:** IndexedDB para catálogo y cola de sincronización, guardados sin duplicados y retorno contextual del editor; PR #147–#149. **v1.5.4–v1.5.7:** respaldo/restauración segura, validación no destructiva y estados claros de sincronización/restauración; PR #153–#158. **v1.5.6–v1.5.7:** precarga de módulos y conservación del catálogo completo offline, PR #159–#160; el usuario confirmó acceso al catálogo completo sin conexión.
- **v1.5.9:** recuperación de canales del músico al reconectar el Director; validada en pruebas de dos iPhone. PR #161–#162.
- **v1.6.0–v1.6.3:** identificación privada del músico mediante Google, persistencia/renovación de sesión y recuperación del perfil desde el proveedor vinculado; pruebas manuales satisfactorias. PR #163–#168.
- **v1.6.4:** primera iteración de Wake Lock opcional, sustituida por la activación automática de v1.6.5. PR #169.
- **v1.6.5:** Wake Lock automático durante lectura y En Vivo; el usuario realizó todas las pruebas en iPhone 14 y iPhone 11 y confirmó que funcionan correctamente. PR #170, merge commit `23ab9d55331fb70874e2c1661fbfd263c5641931`; CI, pruebas posteriores a la integración y GitHub Pages exitosos.
- **Estado de producción:** no se modificó el repositorio ni Firebase productivos.
- **Siguiente trabajo:** auditar el alcance real del modo proyección/pantalla externa (P1) y verificar qué partes ya existen antes de diseñar o implementar. Mantener como prioridades transversales la seguridad, el funcionamiento offline y las pruebas de regresión.

## 21. Modo de proyección sincronizada — diseño acordado (9 de diciembre de 2026)

**Estado:** proyección por bloques y transición al último bloque implementadas, desplegadas y validadas manualmente por el usuario en laboratorio (v1.6.7). En desarrollo: acceso como tercer rol independiente en el selector (v1.6.8).

**Objetivo:** permitir que una pantalla externa siga al Director en tiempo real y muestre exclusivamente la letra de la canción, con una experiencia de diapositivas por bloques similar a Holyrics.

**Comportamiento acordado con el usuario:**
- El Director conserva el control: al seleccionar una canción, cambiar de bloque o avanzar/retroceder, la pantalla de proyección recibe la orden y presenta el mismo bloque.
- La letra se muestra por bloques, no como una página completa con desplazamiento continuo.
- La salida de proyección es limpia: solo letra; sin acordes, controles, menús, datos de músicos, edición ni catálogo visible.
- Debe poder usarse desde un iPhone en modo Proyección mediante AirPlay y desde una PC conectada por HDMI (navegador en pantalla extendida). En AirPlay, el iPhone refleja la pantalla activa: si ese mismo dispositivo controla al Director, sus controles también se reflejarían. Para mantener la salida limpia, el iPhone que transmite por AirPlay debe ser un receptor independiente del dispositivo Director (o el Director debe estar en otro equipo).
- La modalidad PC/HDMI debe permitir abrir el receptor en una ventana/pantalla extendida, dejando el control del Director en otro dispositivo.
- El receptor de proyección no debe contarse como músico ni aparecer en la lista de músicos conectados.

**Arquitectura a investigar/implementar:**
- Añadir un rol/canal independiente de proyección, separado de Director y Músico.
- Mantener una colección de conexiones de proyección separada de las conexiones de músicos.
- Reutilizar el modelo de sala/código y el transporte en tiempo real existente solo después de verificar su aislamiento y seguridad.
- Enviar al receptor únicamente el contenido textual del bloque y el estado de presentación necesario; no exigir que descargue el catálogo ni que tenga acceso a la identidad/cuenta del Director.
- Mantener intactos el protocolo y la interfaz actuales de Músico, En Vivo, Mi Set, catálogo offline y autenticación.
- Diseñar una ruta/vista de receptor de pantalla completa, legible a distancia y sin controles interactivos.
- Evaluar estados de conexión, reconexión, cambio de canción, bloques repetidos, pantalla en blanco y cierre de proyección.

**Auditoría inicial del código:** el protocolo actual contempla roles Director y Músico; el manejador de órdenes remotas está condicionado al rol Músico y la difusión usa conexiones de músicos. Por tanto, no se debe reutilizar el rol Músico ni sumar proyección a su contador. La nueva ruta deberá aislarse para evitar regresiones. El modelo de lectura ya identifica el bloque bajo el punto de lectura (`blockId`) y las vistas renderizadas distinguen cada aparición mediante `blockInstanceId`; el emisor de proyección deberá conservar ambos para que los bloques repetidos se sigan correctamente. El receptor no debe depender de `songId`/catálogo: debe recibir una instantánea textual sanitizada (solo letra) y el estado de bloque.

**Criterios de aceptación:**
1. El receptor se une a la sala mediante el mecanismo de conexión previsto y queda identificado como Proyección.
2. Al abrir una canción, recibe y muestra el bloque correcto sin necesitar el catálogo local.
3. Cada orden de navegación del Director actualiza la proyección al bloque correspondiente, incluso cuando hay bloques repetidos.
4. La pantalla muestra únicamente letra y conserva saltos de línea legibles; nunca muestra acordes ni controles.
5. La proyección no aparece en la lista/contador de músicos y no altera el seguimiento del Músico.
6. Si se interrumpe la conexión, el receptor informa el estado y recupera la presentación actual al reconectar.
7. AirPlay desde iPhone y HDMI desde PC se validan en dispositivos reales antes de cerrar la mejora.
8. Todas las pruebas existentes de offline, canciones, Mi Set, Director/Músico, identidad y Wake Lock continúan aprobadas.

**Secuencia de trabajo:** (1) completar auditoría de transporte, estructura de bloques y ciclo de conexión; (2) documentar el protocolo mínimo de proyección; (3) implementar receptor y rol aislados; (4) conectar órdenes del Director; (5) pruebas automatizadas y de regresión; (6) validación manual AirPlay/HDMI. No tocar producción, Firebase productivo, reglas, importador ni datos de canciones.

**Avance de implementación (9 de diciembre de 2026):** PR #175 integró la página independiente `projection.html`, la conexión por código de sala, la reconexión automática y la diapositiva de letra por bloque. El canal PeerJS de proyección está separado del canal y contador de músicos; el Director transmite una instantánea textual sanitizada, sin acordes ni ID de canción, y sigue las apariciones mediante `blockInstanceId`. La página quedó precargada en `cancionero-lab-cache-v104`. CI y Pages finalizaron correctamente (runs #48380069328, #48380125159 y despliegue #48380529778). El usuario probó la proyección y confirmó que funciona correctamente. No se modificaron Worker, Firebase ni producción.


### 21.1 — Transición al último bloque durante Auto-Scroll

**Estado:** implementada, integrada, desplegada y validada manualmente por el usuario en laboratorio (v1.6.7, PR #177). El usuario informó que la proyección ahora sigue mucho mejor el avance del Director.

**Incidencia observada por el usuario:** la proyección sigue los cambios manuales de bloque, pero durante Auto-Scroll puede no avanzar al bloque final (por ejemplo, el coro final) cuando el Director llega al límite inferior del contenido.

**Causa técnica identificada:** el punto guía de lectura del Director puede permanecer dentro del bloque anterior cuando ya se alcanzó el máximo desplazamiento físico. Además, el throttle de sincronización de músicos podía descartar el último aviso. La proyección ya funciona como diapositivas por bloque; no necesita un motor de desplazamiento independiente.

**Corrección aplicada:** al alcanzar el final real del documento con contenido desplazable, se selecciona para proyección la última aparición de bloque que contiene letra, sin alterar el ancla ni la corrección de lectura del músico. La selección de diapositiva se procesa antes del throttle de posiciones de músicos. Se conserva el protocolo actual de proyección y el motor de Auto-Scroll del Director. PR #177, merge commit `b6693093229c1e6ba9a27cda4af7537a5b874607`.

**Pruebas de regresión:** selección de la última aparición al alcanzar el final; envío de esa selección aunque el throttle de músicos esté activo; conservación de las pruebas de reconexión, aislamiento del canal y sanitización de letra. Suite completa aprobada: run #48394604219 (37/37 pasos). Caché del laboratorio v105; etiqueta de aplicación v1.6.7. Pages desplegado correctamente: run #48394880745.

**Validación manual:** el usuario completó las pruebas de proyección y confirmó que el comportamiento ahora es mucho mejor. Se cierra esta incidencia en v1.6.7. Las pruebas de regresión de Director/Músico, offline, Mi Set y reconexión permanecen como salvaguardas para las siguientes mejoras.

**Siguiente mejora acordada:** incorporar Proyección como tercer rol independiente en el selector de sincronización, conservando una sola sala/código compartido y sin sumarla al roster de músicos. Trabajo en v1.6.8.



### 21.2 — Proyección como tercer rol independiente en el acceso

**Estado:** implementada, integrada, desplegada y validada manualmente por el usuario en laboratorio mediante PR #179. El usuario confirmó conexión correcta con la misma sala y funcionamiento sin interferir con el Director ni el contador de músicos. CI completo aprobado (run #48407134640, 37/37 pasos) y GitHub Pages exitoso (run #48407132573). Versión v1.6.8; validación manual cerrada.

**Diseño acordado:**
- El selector de Sincronización ofrece tres roles: Director, Músico y Proyección.
- Al elegir Proyección, se abre projection.html, una vista ligera que solo solicita el código de la sala y se conecta como role: 'projection'.
- El Director crea una sola sala/código; Músicos y Proyección se conectan a esa misma sala mediante canales separados.
- El enlace rápido «Abrir proyección» del Director se conserva para abrir el receptor en otra pestaña/ventana, especialmente en PC con pantalla HDMI extendida.
- La proyección no descarga el catálogo, no requiere autenticación y no aparece en el contador/lista de músicos.
- Si se cambia de rol en el mismo dispositivo, se cierra limpiamente la sesión del rol anterior antes de abrir el receptor. Para operar simultáneamente como Director y Proyección se usan dispositivos o ventanas independientes, según el escenario.

**Criterios de aceptación:**
1. El selector presenta los tres roles y la opción Proyección abre el receptor independiente.
2. El receptor permite ingresar el código creado por el Director y conectarse a esa misma sala.
3. El Director puede mantener su pestaña/sala y abrir la proyección en otra ventana con el enlace rápido.
4. Proyección se identifica por metadata propia y permanece fuera del roster/contador de Músicos.
5. Se conserva reconexión, sanitización de letra y navegación por bloques, incluido el último bloque.
6. La página de proyección sigue disponible offline como recurso de la PWA; el acceso requiere conectividad PeerJS para establecer la sala, pero no catálogo ni Firebase.
7. No hay regresiones en Director–Músico, Mi Set, IndexedDB/offline, Wake Lock ni identidad privada.

**Implementación y pruebas automatizadas:** PR #179, merge commit 7c5193218d994a22a4a1c587228c90ff3b3d7325. Se verificó el contrato del selector/redirect, el canal separado de Proyección y los contratos de versión/caché. Suite completa CI aprobada: 37/37 pasos (run #48407134640). GitHub Pages desplegado correctamente (run #48407132573). Versión v1.6.8; caché de laboratorio v106.

**Validación manual:** completada por el usuario en dos dispositivos iPhone; seleccionó Proyección, conectó con el código de la misma sala y confirmó que el funcionamiento existente se conserva. Android/PC se validarán con dispositivos reales antes de declarar compatibilidad probada.


### 21.3 — Evitar zoom automático al enfocar campos en iPhone

**Estado:** implementada, integrada, desplegada y validada manualmente por el usuario en laboratorio mediante PR #181 (merge commit `2ecd75b156e959204da8d32d21e73a2d5bfcccc4`); CI post-merge 37/37 y Pages exitosos. El usuario probó los campos de texto auditados en las pestañas y confirmó que el zoom automático desapareció. Incidencia cerrada.

- Auditoría de todos los HTML y controles estáticos/dinámicos: se detectó `.editor-layer` en 15px; los campos de pegar/editar letra, renombrar secciones y acordes estructurados ya usaban 16px. El campo de conexión de Proyección usa 24px. El selector de archivo no abre teclado y se excluye de la regla.
- Se añadió una regla preventiva de 16px para entradas textuales, `textarea` y `select`, excluyendo archivos, controles ocultos y controles no textuales.
- `.editor-layer` se ajustó a 16px tanto en textarea como en la capa de vista previa para conservar la alineación de letra/acordes.
- No se modificó la meta viewport ni se desactivó el zoom general; se preserva la accesibilidad.
- No se modificaron el protocolo Director/Músico/Proyección, PeerJS, Firebase, IndexedDB, catálogo ni producción.
- La prueba automatizada verifica el umbral general, editor superpuesto, campo de Proyección y que el zoom general siga habilitado.

**Validación manual:** completada por el usuario en los campos de texto de las pestañas; confirmó que ya no se produce zoom automático y que todo funciona correctamente. No se declara compatibilidad Android/PC a partir de estas pruebas.


## 22. Rediseño UX/UI adaptable y búsqueda del catálogo (10 de diciembre de 2026)

**Estado:** iniciativa aprobada por el usuario; implementación visual iniciada en laboratorio sobre la base v1.6.10. Desarrollo técnico por etapas, exclusivamente en laboratorio. Producción permanece intacta.

**Dirección visual acordada:** interfaz limpia y minimalista, con acabado moderno y elegante y capas visuales discretas. La prioridad es legibilidad, facilidad de aprendizaje, accesibilidad y consistencia; evitar efectos decorativos que resten claridad. El diseño debe sentirse como una sola aplicación coherente en todos los roles.

**Diseño adaptable obligatorio:**
- Teléfonos iOS y Android: navegación compacta, controles táctiles cómodos, catálogo visible y accesible sin quedar escondido en menús.
- Tablets iPad y Android/Samsung: reorganización de paneles según orientación vertical u horizontal y aprovechamiento del espacio adicional.
- Computadoras Windows, macOS y Linux: distribución de escritorio con paneles y herramientas accesibles.
- Proyección: receptor independiente, letras grandes, alto contraste y ausencia de controles de administración en la pantalla de la congregación.
- No declarar compatibilidad manualmente probada en plataformas/dispositivos que no se hayan validado físicamente.

**Alcance visual por pantallas:** inicio/roles, catálogo y búsqueda, Mi Set, visor de canción, editor, herramientas del Director (respaldos, diccionario y gestión de acordes), estados de conexión/sincronización y Proyección. Las herramientas existentes deben organizarse mejor sin desaparecer ni perder capacidades.

**v1.6.10 — Búsqueda por número:** integrada, desplegada y validada manualmente por el usuario en laboratorio. La búsqueda numérica complementa título, autor y letra; acepta formatos habituales y evita coincidencias parciales (por ejemplo, 12 no devuelve 120). Caché PWA v109.

**Primera mejora funcional priorizada — búsqueda por número de catálogo:**
- Permitir encontrar himnos y estribillos por su número oficial, además de conservar búsqueda por título, autor y letra.
- Aceptar número simple y formatos habituales como #12, n.º 12 y número 12.
- Comparar el número exacto de catálogo para evitar que una búsqueda de 12 devuelva por error el número 120.
- Respetar el filtro actual (Todos/Himnos/Estribillos) y el contexto Todas/Mi Set.
- No modificar documentos, IDs, numeración, orden, datos offline ni sincronización.
- Añadir pruebas automatizadas para números con ceros iniciales, formatos alternativos, coincidencias exactas y separación de canciones comunitarias.

**Salvaguardas:** cada etapa tendrá auditoría previa, rama desde `seguridad-firestore-catalogo-oficial`, PR, pruebas automatizadas, revisión de cambios y verificación de CI/Pages. No se modifica producción, Firebase, reglas, datos de canciones ni funciones de respaldo/offline como parte del rediseño sin una necesidad demostrada y autorización correspondiente. La implementación visual masiva queda prohibida: avanzar por componentes pequeños y reversibles.


### 22.1 — Primera etapa del rediseño: estructura adaptable del catálogo (v1.6.11)

**Estado:** implementada, integrada y desplegada en laboratorio mediante PR #185 (merge commit `c2988614a1ab7d754bd58f6dce18fae7162bc0e7`). CI post-merge exitoso (run #48630800733); GitHub Pages exitoso (run #48630799872). Validación manual pendiente. Producción y Firebase productivos permanecen intactos.

**Objetivo de esta etapa:** convertir el catálogo en la pantalla principal y reorganizar la distribución para que aproveche el ancho disponible sin cambiar la lógica de canciones.

**Cambios de interfaz implementados:**
- Biblioteca como área principal, con buscador destacado por número, título, autor y letra.
- Acceso visible a Todas y Mi Set; filtros Todos, Himnos y Estribillos claramente agrupados.
- Acciones Nueva canción y Acordes junto al buscador, con áreas táctiles cómodas.
- Panel secundario para cuenta, respaldo/restauración y conexión de sala; en escritorio se presenta a un costado y en teléfono pasa debajo del catálogo.
- Distribución de una columna en teléfono y dos áreas en pantallas amplias, con puntos de adaptación para tabletas y escritorio.
- Conservación de los identificadores y manejadores existentes para no alterar autenticación, respaldos, Director, Músico, Proyección ni el filtrado de canciones.

**Criterios de aceptación:** la búsqueda y los filtros mantienen su comportamiento; Mi Set continúa accesible; las herramientas no desaparecen; el catálogo es la primera área útil en móvil; en pantallas amplias el catálogo y las herramientas se organizan en columnas; la vista de canción/editor y la proyección no reciben cambios visuales colaterales. Pruebas automatizadas y despliegue de Pages aprobados. La validación manual debe comprobar la distribución en iPhone; Android, tabletas y escritorio se declararán probados solo después de validación real en esos dispositivos.

**Fuera de alcance de esta etapa:** rediseño del visor, editor, Director/Músico y receptor de Proyección; cambios en datos, IndexedDB, reglas, autenticación, sincronización, importador, Worker o producción. Estas pantallas se abordarán en iteraciones independientes.


### 22.2 — Corrección de pantalla negra al abrir canciones o editor (v1.6.12)

**Estado:** corregida, integrada, desplegada y validada manualmente por el usuario en laboratorio mediante PR #187 (merge commit `1a952fa5d218ad150271bb3541fb0f4eb3c54a1a`). El usuario confirmó que la incidencia ya está corregida.

**Causa raíz:** durante la reorganización de v1.6.11, el contenedor `#list-view` quedó abierto alrededor de `#song-viewer` y `#song-editor`. Al ocultar la lista para mostrar cualquiera de esas pantallas, el ancestro oculto impedía que se vieran, produciendo una pantalla negra.

**Corrección:** cerrar `#list-view` inmediatamente después del catálogo, dejando diccionario, visor y editor fuera del contenedor ocultable. No se cambió la lógica de `openSong`, `openEditor`, `showList`, `cancelEditor`, guardado, canciones, IndexedDB ni sincronización. Se añadió una prueba estructural de regresión para garantizar que visor y editor permanezcan fuera de `#list-view`. Versión v1.6.12; caché PWA de laboratorio v111.

**Validación manual completada:** el usuario confirmó que la incidencia ya está corregida. No se pidió limpiar caché ni borrar datos.

**Salvaguardas:** producción y Firebase productivo intactos; sin cambios en reglas, datos, Worker o sincronización.


### 22.3 — Pulido adaptable del visor de canciones (v1.6.13)

**Estado:** implementada, integrada y desplegada en laboratorio mediante PR #189; validada manualmente por el usuario el 10 de diciembre de 2026. El usuario informó una mejora visual importante y confirmó que las funciones existentes siguen funcionando correctamente. Queda abierta la posibilidad de pulidos adicionales posteriores, sin bloquear el avance a otras pantallas.

**Objetivo:** dar al visor una jerarquía visual clara y una distribución cómoda en teléfono, tablet y escritorio, sin cambiar el contenido musical ni su comportamiento.

**Alcance visual implementado:** encabezado de lectura con título, tono y autor agrupados; navegación adaptable; controles de transposición y lectura organizados; áreas táctiles cómodas; contenido centrado en pantallas amplias y redistribución en móviles. Se conservaron los controles originales, tema claro/oscuro y geometría de acordes.

**Salvaguardas:** no se modificaron bloques, posiciones de acordes, canciones guardadas, transposición, Auto-Scroll, Wake Lock, Mi Set, sincronización Director–Músico–Proyección, IndexedDB, respaldos, autenticación, Firebase ni producción.

### 22.4 — Primera iteración visual del editor adaptable (v1.6.14)

**Estado:** implementada, integrada y desplegada en laboratorio mediante PR #190; el usuario confirmó que la presentación se ve bien y autorizó continuar. La validación funcional detallada del editor queda pendiente y no se declara cerrada. Producción permanece intacta.

**Objetivo:** mejorar la jerarquía y comodidad de la pantalla de edición, sin rediseñar todavía las interacciones musicales internas.

**Alcance de presentación:**
- Limitar y centrar el ancho del editor en pantallas grandes, conservando el aprovechamiento del espacio en móviles.
- Dar jerarquía clara al encabezado y a los campos de título y autor, con estados de foco visibles.
- Presentar la asignación de catálogo y la tonalidad como paneles coherentes.
- Dar mayor separación visual a la edición estructurada y a cada bloque musical, sin cambiar su contenido ni orden.
- Mantener las áreas de importación como secciones secundarias desplegables.
- Mantener accesible el botón Guardar durante el desplazamiento mediante una posición adhesiva, respetando el área segura inferior del dispositivo.
- Conservar campos textuales en 16px o más para evitar el zoom automático de Safari iPhone.

**Salvaguardas técnicas:** cambios de CSS y etiquetas accesibles de título/autor únicamente. No modificar `renderStructuredEditor`, `handleEditorInput`, `ChordModel`, conversión de canciones heredadas, offsets, selección/arrastre de acordes, bloques, guardado, sincronización, IndexedDB, Firebase, autenticación ni importador. Añadir contratos estructurales y actualizar la caché PWA. Validar en iPhone apertura, edición estructurada, texto heredado, teclado, selección de acordes, guardado y cancelación antes de cerrar la etapa.


### 22.5 — Mi Set como espacio de preparación de repertorio (v1.6.15)

**Estado:** implementada, integrada y desplegada en laboratorio mediante PR #191; el usuario validó el 10 de diciembre de 2026 que el encabezado, el contador, la incorporación de canciones y el reordenamiento funcionan correctamente. Ajuste editorial posterior en PR de pulido: se adopta lenguaje congregacional («Prepara el repertorio de alabanzas para el próximo culto»). Exclusivamente laboratorio; producción permanece intacta.

**Objetivo:** diferenciar visualmente Mi Set de la biblioteca general. No debe sentirse como otra lista de canciones, sino como el espacio donde el músico prepara y ordena el repertorio que utilizará.

**Primera iteración visual:**
- Encabezado contextual propio con título, explicación de organización en lenguaje congregacional («Prepara el repertorio de alabanzas para el próximo culto») y total de canciones.
- Indicador numérico de posición por canción para hacer visible el orden del repertorio.
- Control de arrastre más reconocible y con área táctil cómoda.
- Jerarquía de tarjetas y controles ajustada para lectura rápida en móvil.
- La biblioteca Todas conserva su presentación y filtros actuales.

**Salvaguardas:** conservar el orden persistido, búsqueda dentro de Mi Set, tonos individuales, secuencias de bloques, navegación anterior/siguiente, modo En Vivo y sincronización Director/Músico. No cambiar el formato de almacenamiento local, IDs, canciones ni datos remotos. El contador del encabezado refleja el total guardado, no solo los resultados filtrados. No eliminar preferencias al cambiar de pestaña ni al reordenar resultados filtrados.


### 22.6 — Centro de Herramientas del Director (v1.6.16)

**Estado:** implementada e integrada en laboratorio mediante PR #193 (merge commit `be77ed8442d081d4665ff169b1b537af21f18345`); CI y GitHub Pages posteriores al merge completados con éxito. El usuario confirmó que las herramientas funcionan. En la revisión de uso detectó que su ubicación en el panel lateral, al final del contenido en móvil, no corresponde al mockup; se registra la navegación «Guía» como siguiente iteración en 22.7. Producción permanece intacta.

**Objetivo:** agrupar las herramientas administrativas en un espacio reconocible, sin reconstruir funciones que ya existen ni esconderlas en menús poco claros.

**Primera iteración de organización visual:**
- Crear una sección «Herramientas del Director» en el panel lateral.
- Dar acceso claro al diccionario de acordes con descripción de consulta de variantes, fórmulas y notas.
- Mantener respaldo y restauración dentro del mismo grupo, conservando sus controles, advertencias, permisos y comportamiento no destructivo.
- Retirar el acceso duplicado al diccionario junto al buscador; el catálogo conserva su espacio para búsqueda y creación de canciones.
- Mejorar jerarquía, áreas táctiles y semántica accesible del diálogo del diccionario.
- No presentar todavía como «gestión de acordes» una capacidad que el código actual no ofrece: el diccionario existente es de consulta. Una herramienta de gestión/edición de acordes personalizados requiere auditoría y diseño separado antes de implementarse.

**Salvaguardas:** no cambiar el formato ni contenido de respaldos, permisos Google, restauración, IndexedDB, Firebase, reglas, canciones, Mi Set, editor, motor de acordes, Director/Músico/Proyección ni producción. Actualizar caché PWA y contratos estructurales. Validar en iPhone acceso al diccionario, búsqueda/notación, abrir/cerrar respaldo, exportación y vista previa de restauración sin confirmar cambios sobre datos reales. Android/tablet/desktop solo se declararán validados después de pruebas físicas.


### 22.7 — Apartado principal «Guía» para recursos y herramientas (v1.6.17)

**Estado:** implementada, integrada y desplegada en laboratorio mediante PR #194 (merge commit `4bbb194aaa52f1e3083f3c19dfeb57517d80265f`); CI y GitHub Pages posteriores al merge exitosos. El usuario validó manualmente en iPhone el acceso a Guía, el diccionario, el panel de respaldo y el regreso a Canciones conservando búsqueda y Mi Set. Producción y Firebase productivos permanecen intactos.

**Motivo:** la primera iteración de Herramientas del Director (v1.6.16) agrupó correctamente el diccionario y el respaldo, pero dejó el acceso en el panel lateral, debajo del catálogo en teléfonos. El usuario indicó que esta ubicación no coincide con el mockup acordado, donde «Guía» tiene un apartado propio dentro de la navegación principal.

**Objetivo:** establecer dos espacios principales claramente diferenciados: «Canciones» y «Guía». El catálogo y Mi Set permanecen dentro de Canciones; Guía presenta en una pantalla propia los recursos y herramientas de apoyo para preparar el servicio.

**Primera iteración de navegación:**
- Incorporar navegación principal accesible entre «Canciones» y «Guía», con estado visual y atributos ARIA actualizados.
- Mantener la biblioteca, la búsqueda, los filtros y las pestañas Todas/Mi Set dentro de Canciones.
- Mover el panel existente de Herramientas del Director a la pantalla Guía, no duplicarlo ni recrear sus funciones.
- Conservar dentro de Guía el diccionario de acordes y el respaldo/restauración con sus IDs, manejadores, advertencias y comportamiento actual.
- Dar a Guía una jerarquía visual y una distribución adaptable propias; en teléfono debe abrirse directamente desde la navegación principal, sin desplazarse hasta el final del catálogo.
- Mantener Cuenta y Conexión de sala en su ubicación actual durante esta etapa; su reorganización se evaluará como parte del rediseño global, sin ocultar ni eliminar controles.

**Salvaguardas y aceptación:** no modificar canciones, Mi Set, editor, modelo/transposición de acordes, IndexedDB, formato de respaldos, autenticación, Firebase, reglas, sincronización Director/Músico/Proyección ni producción. La navegación debe permitir entrar y salir de Guía sin perder búsqueda, filtro o pestaña de catálogo. El diálogo del diccionario debe abrir/cerrar desde Guía. Los controles de respaldo deben conservar sus IDs y funciones. Actualizar caché PWA y pruebas estructurales. Validar en iPhone antes de declarar cerrada la etapa; otras plataformas solo se declaran probadas tras validación física.

**Siguiente etapa musical ya acordada:** auditar e implementar un módulo independiente de diagramas visuales de acordes de guitarra, con digitaciones verificadas; no alterar el motor actual de acordes ni la transposición.


### 22.8 — Navegación global, Cuenta y selector de roles (v1.6.18)

**Estado:** implementada, integrada, publicada y validada manualmente por el usuario en laboratorio mediante PR #195 (merge commit `c3c946cd62f635ef4e5ae0974267b7b2b4cf88e8`). El usuario confirmó que v1.6.18 está publicada y probó la interfaz. Producción y Firebase productivos permanecen intactos.

**Motivo:** tras validar Guía, el usuario pidió acercar la interfaz al mockup original: Cuenta y opciones generales no deben competir con el catálogo ni permanecer al final de la página. También solicitó que «Modo Director» abra una pantalla propia con tres accesos claros para Director, Músico y Proyección.

**Arquitectura de navegación propuesta e implementada en esta iteración:**
- Mantener «Canciones» y «Guía» como secciones principales; el catálogo conserva protagonismo y acceso directo.
- Incorporar un menú lateral tipo hamburguesa para Cuenta, apariencia y acceso rápido a Modo Director. Los diagnósticos técnicos de autenticación quedan dentro de un desplegable secundario.
- Mantener dentro de Guía los recursos musicales y el diccionario/respaldo, e incluir un acceso destacado a Modo Director.
- Abrir Modo Director como vista independiente con tres tarjetas grandes: Director (crear sala), Músico (unirse a sala) y Proyección (pantalla limpia). El panel existente de conexión, código, roster y alias aparece debajo según el rol elegido.
- Reutilizar `changeSyncRole`, PeerJS, controles y canales actuales; no crear una segunda implementación de sincronización. Proyección continúa abriendo `projection.html` y no se cuenta como Músico.
- La Cuenta muestra el nombre de perfil de Google, no el correo electrónico.

**Salvaguardas:** conservar los IDs y manejadores de autenticación, conexión, código de sala, alias, roster y sincronización; no cambiar protocolo PeerJS, roles, datos, canciones, Mi Set, editor, motor de acordes, IndexedDB, respaldos, Firebase, reglas ni producción. Mantener controles táctiles, foco visible, Escape para cerrar el menú y áreas seguras de iPhone. Actualizar caché PWA y pruebas estructurales; validar navegación, apertura/cierre del menú, tres roles y regreso a Guía/Canciones en iPhone antes de cerrar la etapa.


### 22.9 — Menú único de recursos y pulido de Modo Director (v1.6.19)

**Estado:** implementada, integrada, desplegada y validada manualmente por el usuario en laboratorio mediante PR #196. El usuario confirmó que, tras probar la versión publicada, la navegación y la presentación de Modo Director están mucho mejor. Se cierra la iteración visual y funcional de v1.6.19.

**Alcance entregado:**
- Se retiró Guía de la navegación principal y se trasladaron sus recursos/herramientas al menú hamburguesa, conservando sus funciones.
- Se pulieron las tres tarjetas independientes de acceso: Director, Músico y Proyección.
- Se eliminó el enlace redundante «Abrir proyección» de los controles del Director; la tarjeta Proyección sigue siendo el acceso previsto.
- La cuenta Google presenta nombre y foto cuando están disponibles, con el rol como información secundaria y sin mostrar el correo. La presentación de visitante se conserva.

**Validación del usuario:** completada en la PWA de laboratorio después del despliegue de Pages. El usuario confirmó que el resultado es mucho mejor. La validación manual de v1.6.19 queda cerrada.

**Salvaguardas:** no se modificaron producción, Firebase productivo, reglas, catálogo, canciones, Mi Set, editor, sincronización ni los datos locales. No se solicitó limpiar caché ni almacenamiento.


### 22.10 — Rediseño visual de las tarjetas de participación (v1.6.20)

**Estado:** completada e integrada en laboratorio mediante PR #198 (v1.6.20); la presentación inicial de roles quedó refinada en v1.6.23 con las ilustraciones originales aprobadas. Promovida a producción en v1.6.33.

**Motivo:** después de validar el menú y los tres roles en v1.6.19, el usuario pidió que las tarjetas Director, Músico y Proyección se acerquen más al lenguaje visual del mockup acordado. La iteración anterior mejoró proporciones y jerarquía, pero aún conservaba una apariencia demasiado uniforme.

**Objetivo:** hacer que las tres opciones se perciban como accesos principales, claros y atractivos, con identidad visual propia y una presentación coherente en iPhone, tablet y escritorio.

**Alcance visual de v1.6.20:**
- Tarjetas con mayor jerarquía, superficies limpias, esquinas amplias, sombra discreta y franja superior de acento.
- Identidad cromática sutil por rol: Director en dorado, Músico en azul y Proyección en violeta; compatible con tema claro y oscuro.
- Iconografía más visible, nombre con mayor peso, descripción breve y acción inferior amplia, fácil de reconocer y tocar.
- Tres columnas en escritorio y tarjetas apiladas en móvil, con áreas táctiles cómodas.
- Estados de foco, selección y respuesta al puntero; respetar la preferencia de movimiento reducido.
- Ajustar el texto para explicar claramente la función de cada rol en el servicio.

**Salvaguardas:** cambio limitado a presentación CSS, textos descriptivos y contrato estructural de las tarjetas. Conservar los tres IDs/data attributes, `chooseSyncRole`, `changeSyncRole`, controles de sala, PeerJS, `projection.html`, roles y sincronización. No cambiar catálogo, canciones, Mi Set, editor, acordes, IndexedDB, respaldos, autenticación, Firebase, reglas ni producción. Incrementar caché del Service Worker y mantener la prueba genérica de versión. Validar en iPhone los tres accesos y estados, además del diseño adaptable; no declarar la mejora cerrada hasta recibir confirmación del usuario.


### 22.11 — Gesto de regreso en selección de participación (v1.6.21)

**Estado:** integrada y desplegada en laboratorio mediante PR #199 (v1.6.21); gesto de regreso y selección de roles conservados en la navegación final v1.6.27. Promovida a producción en v1.6.33.

**Motivo:** tras probar v1.6.20, el usuario confirmó que las tarjetas conservan su funcionalidad y se ven mejor, pero señaló que aún no alcanzan el diseño del mockup. También pidió habilitar un gesto de regreso en esta pantalla, además del botón visible «Volver a Canciones».

**Alcance:**
- Habilitar el gesto de deslizar desde el borde izquierdo hacia la derecha para regresar desde la pantalla de selección Director/Músico/Proyección a Canciones.
- Conservar el botón «Volver a Canciones» como alternativa visible y accesible.
- Reutilizar el manejador global de gestos existente y la navegación `switchMainView('songs')`; no crear una ruta paralela ni alterar el estado de sala.
- Limitar el gesto a un deslizamiento horizontal iniciado en el borde izquierdo, con umbrales ya usados por la aplicación, para evitar interferir con botones, tarjetas y desplazamiento vertical.

**Salvaguardas y aceptación:** conservar selección de roles, estado de sala, PeerJS, Director/Músico/Proyección, catálogo, Mi Set, editor, acordes, IndexedDB, respaldos, autenticación, Firebase, reglas y producción. No limpiar ni migrar almacenamiento local. Actualizar caché PWA y mantener pruebas genéricas de versión. Añadir contrato automatizado para verificar que el gesto solo actúa en la vista de participación y conserva el botón existente. La validación manual en iPhone queda pendiente del despliegue.

**Pendiente visual independiente:** el usuario reiteró que las tarjetas todavía no se asemejan al mockup aprobado. El rediseño visual no se considera concluido; se debe continuar comparando la composición real con la referencia del mockup y no cerrar esa tarea por el solo hecho de añadir color, sombra o mejoras cosméticas.


### 22.12 — Primera aproximación visual al mockup maestro (v1.6.22)

**Estado:** iteración visual integrada en la secuencia de rediseño v1.6.22–v1.6.24; reemplazada por las tarjetas e ilustraciones finales de v1.6.23–v1.6.24. Promovida a producción en v1.6.33.

**Referencia visual:** el usuario confirmó que el collage de dos composiciones es la guía visual maestra de Cancionero. Se conserva como archivo de referencia en la Biblioteca de ChatGPT: /Cancionero/Referencias/mockup-maestro-cancionero.jpg. La imagen reúne la vista principal y ejemplos adaptables para teléfono, tableta y computadora; se utilizará para orientar las siguientes iteraciones, no como sustituto de pruebas reales.

**Primera fase implementada:** acercar las tarjetas Director, Músico y Proyección a la composición que aparece en el mockup:
- Director azul, Músico verde y Proyección violeta, con superficies de color y contraste blanco.
- En escritorio/tableta, tarjetas verticales con icono destacado, título, descripción centrada y acción tipo píldora blanca.
- En teléfono, tarjetas compactas horizontales con icono a la izquierda, texto legible y flecha de acceso a la derecha.
- Se conservan data-sync-role, chooseSyncRole, aria-pressed, las etiquetas accesibles, la selección y los controles de sala.
- Se conserva soporte de foco visible, interacción de escritorio y movimiento reducido.

**Siguientes fases del rediseño global:** cabecera/identidad visual; navegación y composición de catálogo; Mi Set; panel de Director y editor; diccionario visual de acordes; panel de estado/conexión; proyección. Se abordarán por módulos, comparando cada resultado con el mockup y preservando el comportamiento existente.

**Salvaguardas:** no cambiar lógica de roles, PeerJS, proyección, catálogo, canciones, Mi Set, editor, acordes, IndexedDB, respaldos, autenticación, Firebase, reglas ni producción. Incrementar la caché PWA y mantener contratos de versión genéricos. No solicitar limpieza de caché o almacenamiento. La fase no se considera terminada hasta CI, despliegue y validación manual del usuario.


### 22.13 — Ilustraciones originales en las tarjetas de participación (v1.6.23)

**Estado:** completada e integrada en laboratorio (v1.6.23); se conservaron las ilustraciones originales de Director con batuta, Músico con guitarra y Proyección. Promovida a producción en v1.6.33.

**Cambios:**
- Sustituir los emojis por tres ilustraciones vectoriales locales, derivadas visualmente del mockup aprobado: director musical con brazos elevados y batuta, músico tocando guitarra y pantalla de proyección con símbolo de reproducción.
- SVG blancos con fondo transparente, trazados y optimizados; ubicados en assets/role-director.svg, assets/role-musician.svg y assets/role-projection.svg.
- En escritorio/tableta se muestran con mayor tamaño y centrados; en móvil se reducen y quedan junto al texto, manteniendo las tarjetas horizontales compactas.
- Los SVG son locales, no dependen de red externa, no requieren fuentes ni librerías adicionales y conservan accesibilidad decorativa (alt vacío y aria-hidden).
- Mantener sin cambios los handlers chooseSyncRole, data-sync-role, aria-pressed, controles de sala, Director/Músico/Proyección y estilos responsivos.

**Salvaguardas:** solo laboratorio. Sin cambios a Firebase, reglas, catálogo, canciones, Mi Set, editor, transposición, PeerJS, proyección, almacenamiento ni producción. Actualizar caché PWA a v123 y agregar pruebas que verifiquen referencias y estructura de los SVG. No borrar caché ni almacenamiento. La validación visual manual queda pendiente después de CI y despliegue.


### 22.14 — Cabecera, fondo y estados reales del inicio (v1.6.24)

**Estado:** integrada y desplegada en laboratorio mediante PR #202 (v1.6.24); el usuario continuó validando el panel de inicio y su estado visual en las iteraciones posteriores. Promovida a producción en v1.6.33.

**Referencia:** el usuario confirmó que el mockup maestro también debe guiar la cabecera, el fondo, la cuenta y los indicadores de conexión/sincronización/sala; no limitar el rediseño a las tres tarjetas.

**Alcance:**
- Cabecera azul marino con marca musical, nombre Cancionero, lema «Canta · Comparte · Adora», acceso a cuenta y menú.
- Franja de estado con conexión a nube, sincronización y sala. Los indicadores se alimentan de los estados reales del navegador, Firebase, cola local de operaciones pendientes y conexiones PeerJS; no se muestran estados simulados.
- La sincronización distingue cambios pendientes, disponibilidad de Firebase y funcionamiento local/offline.
- El Director ve el código de sala y el total de conexiones PeerJS abiertas; el Músico ve si está conectado o esperando al Director. No se inventa una sala ni un número de participantes.
- Fondo claro azulado con ondas y degradados suaves para la pantalla de selección, con adaptación al tema oscuro y móvil.
- Acceso de cuenta en cabecera reutiliza nombre/foto de Google cuando están disponibles, sin exponer correo; visitantes conservan avatar neutro.
- Las tres ilustraciones SVG locales quedan incluidas explícitamente en la precarga del Service Worker para su disponibilidad offline.
- Se conserva el catálogo, el menú, Cuenta, roles y controles existentes. La navegación lateral completa y la reorganización de herramientas se abordarán en fases posteriores, comparando el mockup.

**Salvaguardas:** solo presentación y lectura de estados existentes. No crear escrituras nuevas ni modificar la cola IndexedDB, Firestore, autenticación, reglas, protocolo PeerJS, catálogo, canciones, Mi Set, editor, acordes, respaldos ni producción. Incrementar caché PWA a v124. No limpiar caché ni datos locales. Añadir pruebas estructurales para cabecera, indicadores, estado basado en datos reales, avatar y precarga offline.


### 22.15 — Adaptabilidad de inicio y tarjetas en tabletas y móviles compactos (v1.6.25)

**Estado:** integrada en laboratorio mediante PR #203 (v1.6.25); los breakpoints y el acomodo adaptable se conservaron y refinaron en v1.6.26–v1.6.27. Promovida a producción en v1.6.33.

**Alcance:**
- Tabletas de 681–900 px: tarjetas de participación en dos columnas, tercera tarjeta a ancho completo; indicadores de estado en dos columnas con el tercero a ancho completo.
- Móviles compactos de hasta 380 px: ajuste de márgenes, cabecera, avatar, menú, tipografía, franja de estado y tarjetas para evitar compresión y desbordamiento.
- Respeto de safe areas de iOS en los márgenes de dispositivos compactos.
- Conserva el diseño de tres tarjetas en escritorio y las tarjetas apiladas en teléfonos mayores; no altera la lógica de roles.
- Pruebas de contrato para comprobar ambos rangos y reglas responsive.

**Salvaguardas:** cambios de presentación exclusivamente. Sin cambios a Firebase, Firestore, IndexedDB, catálogo, canciones, Mi Set, editor, transposición, PeerJS, autenticación, reglas ni producción. Actualizar caché PWA a v125. No borrar caché ni datos locales. La validación real en iPhone, Android, iPad y escritorio queda pendiente después del despliegue.


### 22.16 — Cabecera compacta, estados resumidos y ajuste de ancho en iPhone SE (v1.6.26)

**Estado:** integrada y validada manualmente por el usuario en iPhone mediante PR #204 (v1.6.26); el usuario confirmó que la cabecera compacta y el panel se ven mucho mejor. Promovida a producción en v1.6.33.

**Motivo:** tras probar v1.6.25, el usuario confirmó una mejora visual general, pero observó que el panel de los tres modos se desplaza hacia la derecha en la vista vertical del iPhone SE. También identificó redundancia entre los tres estados del panel superior y la barra independiente «En línea».

**Alcance:**
- Corregir el modelo de caja del panel de participación, las tarjetas y su rejilla para que respeten el ancho disponible y no desborden en iPhone SE.
- Conservar los tres indicadores de nube, sincronización y sala en la pantalla principal, pero resumirlos visualmente en teléfonos: títulos cortos, puntos de estado y ocultación visual de la explicación secundaria. La explicación completa permanece disponible mediante etiquetas accesibles y atributo title.
- Mover los elementos existentes `connection-status` y `pending-sync` a la cabecera azul, debajo de la versión, sin duplicar su lógica ni crear un estado nuevo.
- Eliminar la barra independiente redundante; el estado «En línea/Offline/Firebase sin sesión» y los cambios pendientes se muestran ahora dentro de la cabecera.
- Actualizar etiqueta de versión y caché PWA a v126.

**Salvaguardas:** cambios de presentación y reubicación de elementos DOM existentes. Conservar IDs, actualizaciones de estado, lógica Firebase, cola IndexedDB, Firestore, catálogo, canciones, Mi Set, editor, transposición, PeerJS, autenticación, reglas, respaldos y producción. No borrar caché ni datos locales. Agregar pruebas estructurales para asegurar que los indicadores se mantienen, la barra duplicada desaparece, el estado de conexión permanece en cabecera y el panel usa box-sizing seguro.


### 22.17 — Navegación adaptable del mockup maestro (v1.6.27)

**Estado:** completada, integrada y validada manualmente en iPhone (PR #205, v1.6.27); promovida a producción en v1.6.33. El usuario confirmó que la barra de navegación se ve como esperaba.

**Referencia:** mockup maestro aprobado por el usuario, con navegación lateral para escritorio/tableta y barra inferior para teléfono.

**Alcance:**
- Navegación lateral persistente en tabletas y escritorio: Inicio, Mi Set, Catálogo, Respaldos, Acordes y Configuración.
- En tabletas, barra lateral compacta con iconos y rótulos breves; en escritorio, navegación lateral ampliada con texto.
- Navegación inferior fija en teléfonos con Inicio, Mi Set, Buscar y Ajustes, respetando safe area de iOS.
- Reutiliza acciones existentes: selección de modo, pestaña Mi Set/Todas, foco del buscador, apertura del menú/respaldos y diccionario de acordes. No crea pantallas ficticias ni rutas de datos nuevas.
- Destino activo con estado visual y atributos accesibles.
- Corrige el grid del catálogo para que no reserve una columna lateral vacía en escritorio.
- Actualiza versión y caché PWA a v127.

**Salvaguardas:** solo navegación y presentación. Sin cambios a datos, Firebase, Firestore, IndexedDB, autenticación, reglas, sincronización, PeerJS, catálogo, canciones, Mi Set, editor, transposición ni respaldos. No borrar caché ni datos locales. Verificar que visor/editor siguen siendo pantallas hermanas y que las acciones llaman funciones existentes.


### 22.18 — Acceso único y contextual a Buscar en teléfonos (v1.6.28)

**Estado:** integrado y desplegado en laboratorio (PR #206, v1.6.28); la validación del flujo Buscar quedó cerrada por el ajuste v1.6.29 y la confirmación del usuario en iPhone. Promovido a producción en v1.6.33.

**Motivo:** la barra inferior ya ofrece el acceso principal «Buscar». Mantener el campo de búsqueda visible de forma permanente en la vista móvil añade ruido visual y compite con la navegación.

**Alcance:**
- En teléfonos, ocultar el campo de búsqueda del catálogo mientras no se solicite.
- Al tocar «Buscar» en la barra inferior, abrir la biblioteca, seleccionar «Todas», mostrar el campo y llevar el foco al buscador.
- Al volver a Inicio o entrar a Mi Set, cerrar el estado visual de búsqueda.
- En tabletas y escritorio, conservar el buscador visible dentro del catálogo y la navegación lateral existente.
- Mantener intactos el filtro por número, título, autor y letra, los resultados, Mi Set y el botón de nueva canción.
- Actualizar la versión a v1.6.28 y la caché del Service Worker a v128.

**Validación:** CI y GitHub Pages completados para PR #206; la validación final en iPhone fue confirmada por el usuario después de la corrección de especificidad en v1.6.29.

**Salvaguardas:** solo presentación y navegación. Sin cambios a datos, canciones, catálogo, IndexedDB, Firestore, Firebase, autenticación, reglas, sincronización, editor, transposición, respaldos, PeerJS ni producción. No limpiar cachés ni datos locales.


### 22.19 — Corrección de visibilidad del buscador móvil (v1.6.29)

**Estado:** integrado en laboratorio mediante PR #208; CI post-merge y GitHub Pages completados. El usuario validó en iPhone que el buscador se oculta y aparece correctamente en v1.6.29. Promovido a producción en v1.6.33.

**Causa raíz:** el selector móvil `.catalog-search-row { display:none; }` tenía menor especificidad que la regla base posterior `.catalog-search-row { display:grid; ... }`, por lo que el campo permanecía visible.

**Corrección:** usar `.catalog-layout .catalog-search-row { display:none; }` en el breakpoint móvil. El selector de apertura `.catalog-layout.search-mode .catalog-search-row { display:grid; }` mantiene mayor especificidad y permite mostrarlo al tocar Buscar. Tableta/escritorio permanecen sin cambios.

**Salvaguardas:** solo CSS, pruebas, versión y documentación. Sin cambios a datos, canciones, catálogo, IndexedDB, Firestore, Firebase, autenticación, reglas, sincronización, editor, respaldos, PeerJS ni producción. Caché PWA incrementada a v129; no limpiar datos ni cachés manualmente.


### 22.20 — Jerarquía visual de las tarjetas del catálogo (v1.6.30)

**Estado:** implementada e integrada en laboratorio mediante PR #210 (v1.6.30), validada por el usuario; el primer ajuste dejó el número y título demasiado pequeños en iPhone. Se corrigió en v1.6.31 y quedó promovida a producción en v1.6.33.

**Motivo:** el usuario validó la corrección de la búsqueda móvil en v1.6.29. La siguiente etapa del mockup maestro es hacer más fácil recorrer la biblioteca y distinguir cada canto sin reconstruir el catálogo.

**Alcance de v1.6.30:**
- Diferenciar visualmente el número oficial mediante una etiqueta compacta, conservando el número como dato independiente del título y sin alterar el orden.
- Dar mayor jerarquía al título y presentar Himno/Estribillo como distintivo de colección; el autor permanece como dato secundario.
- Unificar el área de tonalidad y el control de Mi Set en una zona de acciones compacta.
- Dar al filtro activo Todos/Himnos/Estribillos un estado visual inequívoco y conservar sus manejadores y atributos accesibles.
- Limitar estos estilos a la biblioteca; Mi Set mantiene su presentación y controles de orden actuales. Adaptar espaciado y tamaños a teléfonos.

**Salvaguardas:** solo CSS, etiqueta de versión, caché y pruebas estructurales. No modificar renderizado/datos, búsqueda, orden oficial, filtros, apertura por clic/teclado, tonalidades, Mi Set/Sortable, editor, IndexedDB, sincronización, Firebase, autenticación, reglas, PeerJS, Proyección ni producción. Caché PWA incrementada a v130. No borrar cachés ni almacenamiento.


### 22.21 — Legibilidad móvil y fondo suave de tarjetas del catálogo (v1.6.31)

**Estado:** v1.6.31 publicada y validada por el usuario en iPhone. El aumento de legibilidad quedó aprobado; el tratamiento de fondo se continuó en v1.6.32 y v1.6.33.

**Motivo:** el usuario confirmó que v1.6.30 mejora la organización visual y funciona bien en tablet, pero en iPhone el número y el título quedaron demasiado pequeños para una lectura cómoda, especialmente considerando sus dificultades de visión.

**Ajuste propuesto:**
- En pantallas de hasta 520 px, subir el título de 14 px a 16 px y el número de 11 px a 13 px; aumentar ligeramente el alto y el espaciado de las tarjetas.
- Recuperar una jerarquía legible sin cambiar tamaños de tablet/escritorio.
- Probar un fondo muy suave con tinte del color de acento, inspirado en el tratamiento visual de las tarjetas de participación (Director/Músico/Proyección). Mantener texto y controles con sus colores de contraste actuales; evitar fondos saturados que compitan con la letra.
- Mantener el alcance limitado a las tarjetas de la biblioteca; no cambiar el diseño ni las interacciones de Mi Set, ni la búsqueda, filtros, tonalidades, apertura de canciones o agregado al repertorio.

**Validación:** CI y Pages completados; el usuario validó v1.6.31 en iPhone y confirmó que la tipografía mejoró. El fondo quedó imperceptible y se ajustó en v1.6.32.


### 22.22 — Reforzar el fondo suave de las tarjetas del catálogo (v1.6.32)

**Estado:** v1.6.32 integrada y publicada en laboratorio; el usuario confirmó que funciona correctamente, pero solicitó extender el mismo fondo a Mi Set. El resultado de catálogo se conserva como base visual.

**Motivo:** el usuario confirmó que el tamaño de títulos y números ahora es mucho más legible, pero no percibe el fondo suave previsto en v1.6.31.

**Ajuste:** aumentar el tinte del color de acento del 8% al 16% en el inicio del degradado, con transiciones intermedias de 7% y 9%. Conservar el tamaño tipográfico de v1.6.31, contraste del texto, controles e interacciones. El cambio se limita a las tarjetas del catálogo en móvil; Mi Set, tablet, escritorio, datos y Firebase no se modifican. Caché PWA incrementada a v132.

**Validación:** CI y publicación de laboratorio completados. El usuario confirmó que la versión funciona muy bien, pero indicó que el resultado visual no era el esperado. Se acordó probar el mismo tratamiento en Mi Set, manteniendo su funcionalidad intacta.

 
### 22.23 — Fondo suave de tarjetas en Mi Set (v1.6.33)

**Estado:** completada, integrada y publicada en laboratorio (PR #213); el usuario validó en iPhone que Mi Set funciona y se ve mucho mejor. Posteriormente promovida a producción como v1.6.33 mediante PR #11.

**Motivo:** tras probar el fondo suave del catálogo, el usuario pidió extender el mismo tratamiento visual a Mi Set para mantener coherencia entre ambas vistas.

**Alcance:**
- Aplicar a las tarjetas de Mi Set el mismo degradado de acento utilizado en el catálogo: 16%, 7% y 9%.
- Mantener tipografía, contraste, tonalidades, controles, espaciado y distribución existentes.
- No cambiar el DOM de las tarjetas ni el identificador de canción.
- Conservar el control de arrastre de SortableJS, la persistencia de orden en localStorage, el contador y la posición de cada canción.
- No modificar el comportamiento de agregar/quitar canciones, abrir el visor, búsqueda, sincronización ni almacenamiento.

**Salvaguardas durante el desarrollo en laboratorio:** cambio exclusivamente visual en CSS, versión, caché y pruebas. No tocar IndexedDB, Firestore, Firebase, autenticación, reglas, PeerJS, Proyección ni datos de canciones. La promoción controlada posterior se documenta en la sección 22.24. Caché del laboratorio v133. No borrar cachés ni datos locales.

**Pruebas:** PR #213 completó las pruebas automatizadas (39 pasos de CI); las pruebas estructurales cubren degradado, control de arrastre y persistencia del orden. El usuario validó manualmente Mi Set en iPhone después de la publicación.

### 22.24 — Promoción controlada de v1.6.33 a producción (11 de diciembre de 2026)

**Estado:** completada. PR de producción #11 integrado mediante squash; commit productivo `08c88ab8c0f4de8a421a8de3910325cd02f89e8d`. GitHub Pages publicó correctamente (run #48898069904) y CI post-merge terminó con éxito (run #48898071654, 29/29 pasos). El usuario ya había validado v1.6.33 en iPhone dentro del laboratorio antes de autorizar la promoción.

**Alcance publicado:** rediseño de Inicio y navegación adaptable; tarjetas Director/Músico/Proyección con las ilustraciones originales aprobadas; búsqueda por número y título; jerarquía y fondo suave de las tarjetas del catálogo y Mi Set; pantalla de Proyección; Wake Lock automático; respaldo/restauración segura y recursos offline. Versión visible: `v1.6.33 · Fondo suave en Mi Set`; Service Worker productivo: `cancionero-cache-v16`.

**Protecciones verificadas:**
- La configuración cliente de Firebase coincide byte por byte con la configuración productiva previa (`cancionero-iglesia-7560f`).
- `firestore.rules` no cambió (mismo SHA antes y después); no se desplegaron reglas ni se ejecutaron migraciones/escrituras de datos.
- Se conservó IndexedDB `cancionero_offline` versión 2, el almacén metadata, el marcador de migración y las claves locales `church_*` de Mi Set/notación/cola.
- La restauración de respaldos es aditiva; no sustituye canciones ni operaciones locales. `removePending` admite el contrato anterior por UID y el nuevo por `operationId`.
- Las herramientas de auditoría/migración permanecen bajo `.github/dev-tools`; el importador experimental de Himnoteca y sus Workers no se copiaron a producción.
- Se creó la rama de reversión de código `backup/pre-v1.6.33-production-2026-12-11` antes de integrar.

**Límite deliberado:** la verificación adicional de identidad de músicos por las colecciones Firestore `liveRooms` y `livePresence` se dejó desactivada en producción porque las reglas productivas actuales no las autorizan. No se debilitó la seguridad ni se alteró la conexión PeerJS/sincronización musical. Su habilitación requiere revisión y autorización separada de reglas.

**Criterio pendiente tras publicación:** prueba de humo en la PWA productiva, sin borrar caché ni almacenamiento: comprobar inicio de sesión, catálogo, Mi Set y orden, apertura de canción/editor, conexión Director/Músico, Proyección y modo offline. La restauración de un respaldo no debe probarse sobre datos reales sin una copia de seguridad verificada.

**Siguiente etapa acordada:** actualizar y priorizar la hoja de ruta y continuar el rediseño por iteraciones pequeñas, usando el mockup maestro aprobado; no abrir una nueva función antes de auditar el código existente y definir sus criterios de aceptación.


### 22.25 — Identidad Google verificada en Director para producción (v1.6.34, 12 de diciembre de 2026)

**Estado:** integrada y publicada en producción mediante PR #12. El usuario confirmó que las nuevas reglas Firestore ya están publicadas manualmente en Firebase Console. CI post-merge #48902408643 y GitHub Pages #48902406936 completados con éxito.

**Motivo:** después de promover v1.6.33, el menú de Cuenta ya mostraba correctamente el nombre y la foto de Google, pero el modo Director no mostraba la identidad de los músicos conectados. El flujo de identidad existía en el código productivo, pero estaba desactivado y las reglas no permitían las colecciones privadas necesarias.

**Cambios publicados:**
- Activar `FIRESTORE_LIVE_IDENTITY_ENABLED` en producción.
- Publicar versión visible `v1.6.34 · Identidad Google en Director` y actualizar Service Worker a `cancionero-cache-v17`.
- Habilitar las reglas específicas de `liveRooms` y `livePresence`, con validación de UID, sala, Peer ID, identidad y marca de tiempo.
- Solo usuarios Google con correo verificado y proveedor Google vinculado pueden publicar identidad Google; visitantes anónimos publican alias sin foto.
- La lectura de presencias queda limitada al propietario autenticado de la sala o al propio usuario; las consultas de listado están denegadas.
- Mantener el correo fuera de los documentos de presencia y de la interfaz; la identidad visible usa nombre y foto del perfil.
- Mantener intactas las reglas de canciones oficiales/comunitarias y el cierre por defecto para colecciones no autorizadas.

**Pruebas y salvaguardas:**
- CI de PR #12 aprobado antes de integrar; CI post-merge #48902408643 completado correctamente.
- GitHub Pages #48902406936 completado correctamente.
- Se añadieron contratos automatizados para el flujo de identidad y las reglas, más pruebas de emulador Firestore para permisos y privacidad.
- Las reglas fueron publicadas por el usuario en Firebase Console; el asistente no desplegó reglas ni ejecutó migraciones o escrituras de datos.
- No se modificaron canciones, catálogo, Mi Set, editor, transposición, respaldos ni protocolo PeerJS.
- Caché PWA productiva actualizada a v17; no borrar almacenamiento local ni cachés manualmente.

**Validación manual pendiente:** comprobar en la PWA productiva que el Director muestra nombre y foto de músicos Google verificados y que los invitados aparecen con alias/avatar neutro; verificar también conexión y reconexión, privacidad de la sala, Cuenta, catálogo, Mi Set y lectura offline. La publicación está confirmada, pero no declarar la identidad en Director validada por el usuario hasta completar esta prueba en dispositivo.


### 22.26 — Refinamiento visual y accesible del catálogo (v1.6.35, 11 de diciembre de 2026)

**Estado:** completada, integrada en laboratorio mediante PR #216 y validada manualmente por el usuario en iPhone. El usuario confirmó que el contador, búsqueda, filtros, estados vacíos y controles de Mi Set funcionan correctamente. No promovida a producción.

**Alcance de esta iteración:**
- Añadir un contador dinámico de canciones/resultados junto al encabezado de la biblioteca; respeta los filtros, la búsqueda y oculta el contador cuando se consulta Mi Set.
- Reemplazar el mensaje vacío genérico por un estado visual claro que distingue Mi Set vacío, búsqueda sin coincidencias y biblioteca sin canciones.
- Reforzar el foco visible al abrir una canción con teclado y añadir etiquetas accesibles con estado `aria-pressed` a los controles para agregar/quitar canciones de Mi Set.
- Mantener intactos búsqueda por número/título/autor/letra, orden numérico oficial, filtros Todos/Himnos/Estribillos, apertura de canciones, tonalidades, Mi Set, arrastre y persistencia.

**Salvaguardas:** solo cambios de interfaz y presentación; no se alteraron documentos de canciones, IDs oficiales, Firestore, IndexedDB, localStorage ni reglas. Caché exclusiva del laboratorio `cancionero-lab-cache-v134`; producción permanece en v1.6.34 y `cancionero-cache-v17`.

**Pruebas:** CI post-merge #48904608836 y GitHub Pages #48904606996 completados correctamente. El usuario confirmó manualmente el funcionamiento de la versión.


### 22.27 — Jerarquía visual de pestañas y filtros del catálogo (v1.6.36)

**Estado:** completada, integrada y publicada en laboratorio mediante PR #217; el usuario confirmó que las pruebas en iPhone fueron satisfactorias. No promovida a producción.

**Motivo:** después de validar el contador, los estados vacíos y la accesibilidad del catálogo, el siguiente ajuste pequeño es hacer más clara la diferencia entre el espacio principal (Todas / Mi Set) y los filtros de colección (Todos / Himnos / Estribillos).

**Alcance:**
- Presentar Todas y Mi Set como un selector segmentado único, con el estado activo claramente distinguible y sin competir visualmente con los filtros.
- Presentar Todos, Himnos y Estribillos como filtros secundarios tipo cápsula, manteniendo la misma distribución y legibilidad en teléfonos.
- Reforzar el foco visible de teclado en ambos grupos.
- Conservar los textos, IDs, atributos accesibles, eventos y funciones existentes; no reordenar ni filtrar datos de manera nueva.
- Mantener Mi Set y su contexto visual separados de los filtros de colección.

**Salvaguardas:** cambio limitado a CSS, etiqueta de versión, caché PWA y documentación. No modificar canciones, búsqueda, orden numérico, filtros funcionales, tonalidades, Mi Set, arrastre, persistencia, editor, Firestore, IndexedDB, localStorage, autenticación, reglas ni producción. Caché exclusiva del laboratorio incrementada a `cancionero-lab-cache-v135`; producción permanece en v1.6.34 y `cancionero-cache-v17`. No borrar cachés ni datos locales.

**Validación pendiente:** comprobar en iPhone la selección Todas/Mi Set, los filtros Todos/Himnos/Estribillos, el estado activo, el foco visible y la adaptación del control; verificar que Mi Set, la búsqueda y el orden del repertorio siguen intactos.

### 22.28 — Legibilidad de metadatos y controles de las tarjetas del catálogo (v1.6.37)

**Estado:** completada, integrada y publicada en laboratorio mediante PR #218; el usuario confirmó que las pruebas en iPhone fueron satisfactorias. No promovida a producción.

**Motivo:** con la jerarquía de pestañas y filtros validada, el siguiente ajuste fino es facilitar la lectura de los datos secundarios de cada canto y hacer más cómodo el control para agregarlo a Mi Set.

**Alcance:**
- Aumentar la lectura del autor a 13 px y del distintivo Himno/Estribillo a 12 px, conservando el título de 16 px y el número oficial de 13 px en móvil.
- Dar un poco más de separación entre autor y distintivo para que no se perciban como una sola cadena.
- Ampliar el botón de Mi Set a 40 × 40 px en el catálogo y añadir un foco visible al usar teclado.
- Mejorar ligeramente el tamaño del distintivo de tonalidad en móvil.
- Mantener intactos Mi Set, el arrastre, el orden, la búsqueda, los filtros, la apertura de canciones y la estructura de datos.

**Salvaguardas:** cambios CSS acotados a las tarjetas de la biblioteca, etiqueta de versión, caché y pruebas de contrato. No modificar el renderizado JavaScript, canciones, IDs, Firestore, IndexedDB, localStorage, autenticación, reglas, PeerJS, Proyección ni producción. Caché exclusiva del laboratorio incrementada a `cancionero-lab-cache-v136`; producción permanece en v1.6.34 y `cancionero-cache-v17`. No borrar cachés ni datos locales.

**Validación:** pendiente de CI, despliegue y prueba manual en iPhone.


### 22.29 — Estados de interacción y foco en tarjetas del catálogo (v1.6.38)

**Estado:** integrada y publicada en laboratorio; usuario confirmó pruebas satisfactorias en iPhone. Pendiente únicamente la comprobación de hover y foco de teclado en computadora. No promovida a producción.

**Motivo:** después de mejorar la lectura de los metadatos, hacer más evidente qué tarjeta y qué control están bajo interacción, especialmente al navegar con teclado o usar un equipo con puntero.

**Alcance:**
- En equipos con puntero, resaltar suavemente la tarjeta al pasar el cursor, sin cambiar su tamaño ni desplazar el contenido de forma perceptible.
- Dar realce al título cuando el puntero está sobre el área que abre la canción.
- Hacer más visible el foco de teclado del área de apertura y resaltar el contorno de la tarjeta que lo contiene.
- Añadir una respuesta táctil breve al botón Mi Set.
- Respetar la preferencia del sistema por movimiento reducido.

**Salvaguardas:** CSS únicamente; no cambiar eventos, renderizado JavaScript, accesibilidad semántica existente, canciones, IDs, búsqueda, filtros, orden, Mi Set, arrastre, almacenamiento, Firestore, autenticación, reglas, PeerJS, Proyección ni producción. Caché exclusiva de laboratorio incrementada a `cancionero-lab-cache-v137`; producción permanece en v1.6.34 y `cancionero-cache-v17`. No borrar cachés ni datos locales.

**Validación:** CI y despliegue aprobados; prueba manual móvil satisfactoria. La comprobación de foco de teclado y hover en escritorio queda pendiente hasta disponer de una computadora.

### 22.30 — Buscador y acceso de creación más claros en el catálogo (v1.6.39)

**Estado:** completada en laboratorio; CI, GitHub Pages y prueba manual en iPhone aprobados. El usuario confirmó que buscador, búsqueda por número y texto, botón Nueva canción y editor funcionan correctamente. No promovida a producción.

**Motivo:** mejorar la identificación visual del buscador para que se reconozca rápidamente como el punto de entrada para localizar cantos por número, título, autor o letra.

**Alcance:**
- Incorporar un icono de búsqueda decorativo dentro del campo, sin alterar su etiqueta accesible.
- Unificar visualmente el icono y el campo en una sola superficie, con mejor alineación y espacio interior.
- Mostrar un contorno y realce sutil cuando el campo recibe el foco, tanto al tocarlo como al navegar con teclado.
- Dar al botón Nueva canción una jerarquía propia, con símbolo + integrado, mejor alineación y estados hover/foco visibles.
- Conservar el acceso móvil desde Buscar y la disposición adaptable del botón Nueva canción.

**Salvaguardas:** ajuste de presentación del buscador y del botón de creación; se conserva el mismo evento `openEditor()` y la función `filterSongs()`, el ID `search-input`, los criterios de búsqueda, el catálogo, los filtros, el orden, Mi Set, canciones, almacenamiento, Firestore, autenticación, reglas, PeerJS, Proyección ni producción. Caché exclusiva de laboratorio incrementada a `cancionero-lab-cache-v138`; producción permanece en v1.6.34 y `cancionero-cache-v17`. No borrar cachés ni datos locales.

**Validación:** pendiente de CI, despliegue y prueba en iPhone; comprobar búsqueda por número, título, autor y letra, apertura desde la navegación inferior y botón Nueva canción.


### 22.31 — Identidad visual del encabezado (v1.6.40)

**Estado:** completada en laboratorio mediante PR #222 (v1.6.40); el usuario confirmó pruebas satisfactorias en iPhone. No promovida a producción.

**Motivo:** acercar la cabecera de la PWA al mockup maestro, reforzando la identidad de Cancionero sin cambiar la navegación ni los controles de cuenta.

**Alcance:**
- Refinar el bloque de marca con un tratamiento más cuidado del símbolo musical, el nombre y el lema.
- Mejorar profundidad, contraste y respuesta táctil de los controles de cuenta y menú.
- Mantener la etiqueta de versión y el estado breve de conexión existentes.
- Conservar la adaptación del encabezado a teléfonos y pantallas amplias.

### 22.32 — Panel de estado general más claro (v1.6.40)

**Estado:** completada en laboratorio mediante PR #222 (v1.6.40); el usuario confirmó pruebas satisfactorias en iPhone. No promovida a producción.

**Motivo:** hacer más fácil distinguir el estado de conexión a la nube, sincronización y sala, como en el mockup maestro.

**Alcance:**
- Dar una superficie visual diferenciada a cada indicador según sus estados reales: correcto, advertencia o desconectado.
- Mejorar jerarquía, legibilidad y separación de los tres indicadores.
- Mantener la actualización automática y los textos/detalles que produce la lógica actual.
- Adaptar el panel a móvil y modo oscuro, respetando movimiento reducido.

**Salvaguardas v1.6.40:** presentación CSS y pruebas de contrato; no modificar funciones de conexión, autenticación, Firestore, sincronización, sala, canciones, Mi Set, editor, Proyección, PeerJS, Wake Lock ni reglas. Caché exclusiva de laboratorio incrementada a `cancionero-lab-cache-v139`; producción permanece en v1.6.34 y `cancionero-cache-v17`. No borrar cachés ni datos locales.


### 22.33 — Símbolo musical de marca inspirado en el mockup (v1.6.41)

**Estado:** integrada y publicada en laboratorio mediante PR #223; el usuario confirmó que libro, colores y resto de la cabecera están bien. Se abrió un refinamiento exclusivo de la nota musical en v1.6.42. No promovida a producción.

**Motivo:** sustituir el carácter musical genérico del encabezado por un símbolo propio de Cancionero, fiel al mockup maestro.

**Alcance:**
- Dibujar un libro abierto mediante dos páginas en forma de V, una azul y otra dorada.
- Integrar una nota musical azul que nace sobre el libro, manteniendo el símbolo legible en el tamaño compacto del encabezado.
- Usar SVG inline para conservar nitidez, accesibilidad decorativa y disponibilidad offline, sin añadir imágenes externas ni dependencias.
- Mantener las dimensiones, alineación y adaptación del encabezado a móvil y escritorio.

### 22.34 — Información de versión dentro del menú principal (v1.6.41)

**Estado:** integrada y publicada en laboratorio mediante PR #223. El usuario confirmó que la ubicación de la versión y el resto de la interfaz funcionan correctamente. No promovida a producción.

**Motivo:** liberar espacio en el encabezado sin perder la referencia de versión que el usuario utiliza para validar las pruebas.

**Alcance:**
- Retirar la etiqueta de versión del encabezado.
- Añadir al final del menú hamburguesa una sección «Información de la aplicación» con versión, descripción breve y marca de entorno «PRUEBAS».
- Dar formato legible a la versión en móvil y modo claro/oscuro.
- Reservar esta sección para incorporar en una iteración futura la acción «Buscar actualizaciones», sin mostrar un botón inactivo ni simular una comprobación.

**Salvaguardas v1.6.41:** SVG local inline y cambios limitados a presentación, ubicación de información, pruebas de contrato, etiqueta de versión, caché PWA y documentación. No modificar lógica de cuenta, menú, autenticación, Firestore, sincronización, canciones, catálogo, Mi Set, editor, acordes, respaldos, PeerJS, Proyección, Wake Lock ni reglas. Caché exclusiva del laboratorio incrementada a `cancionero-lab-cache-v140`; producción permanece en v1.6.34 y `cancionero-cache-v17`. No borrar cachés ni datos locales.

**Validación pendiente:** revisar en iPhone el símbolo, la lectura de la versión dentro del menú, apertura/cierre del menú, cuenta, tema claro/oscuro y estados de conexión; confirmar que el encabezado conserva su alineación y que la versión permite identificar inequívocamente el entorno de pruebas.


### 22.35 — Proporciones de la nota musical del logotipo (v1.6.42)

**Estado:** en desarrollo en laboratorio; pendiente de CI, despliegue y validación manual. No promovida a producción.

**Motivo:** el usuario aprobó el libro abierto, los colores y el resto de la identidad de v1.6.41, pero señaló que la nota musical se percibe comprimida. Corregir únicamente su construcción SVG.

**Alcance:**
- Redibujar la cabeza de la nota con una proporción más amplia y ovalada, evitando que se vea estrecha.
- Dar al asta una forma vertical clara y a la bandera una curva más natural, con grosor visual equilibrado.
- Mantener intactos el libro abierto en V, las páginas azul y dorada, el contenedor, las dimensiones y la alineación del encabezado.
- Comprobar proporciones del SVG en el tamaño móvil y en pantallas amplias; mantener nitidez y disponibilidad offline.

**Salvaguardas:** cambio limitado al SVG de la nota, etiqueta de versión, pruebas de contrato, caché y documentación. No modificar menú, cuenta, navegación, estados, autenticación, Firestore, canciones, catálogo, Mi Set, editor, acordes, respaldos, PeerJS, Proyección, Wake Lock, reglas ni producción. Caché exclusiva del laboratorio incrementada a `cancionero-lab-cache-v141`; producción permanece en v1.6.34 y `cancionero-cache-v17`. No borrar cachés ni datos locales.

**Validación pendiente:** CI, publicación en GitHub Pages y prueba manual en iPhone; comprobar que la nota se vea proporcionada, que el libro y colores no cambien y que el encabezado, menú y cuenta sigan funcionando.


### 22.36 — Símbolo musical fiel al mockup maestro (v1.6.43)

**Estado:** en desarrollo en laboratorio; pendiente de CI, publicación y validación manual en iPhone. No promovida a producción.

**Motivo:** tras probar v1.6.42, el usuario confirmó que la nota mejoró, pero no correspondía a la figura musical elegida en el mockup. Se inspeccionó la referencia visual original y se identificó el símbolo como un par de notas enlazadas mediante una barra superior geométrica, sobre el libro abierto.

**Alcance:**
- Sustituir la nota convencional por el par de notas enlazadas del mockup: dos cabezas ovaladas azules y dos astas unidas por una barra superior inclinada.
- Reproducir el libro abierto con la V central, páginas azules y azul marino, y acentos dorados superiores de la referencia.
- Mantener el SVG inline, nítido y disponible sin conexión.
- Conservar el tamaño del contenedor, alineación del encabezado, nombre, lema, menú, cuenta y resto de la interfaz.

**Salvaguardas:** cambio visual acotado al SVG, versión, pruebas de contrato, caché y documentación. Sin cambios a lógica, datos, autenticación, Firestore, catálogo, Mi Set, editor, acordes, respaldos, PeerJS, Proyección, Wake Lock, reglas ni producción. Caché exclusiva de laboratorio cancionero-lab-cache-v142; producción permanece en v1.6.34 y cancionero-cache-v17. No borrar cachés ni datos locales.

**Validación pendiente:** CI y Pages; en iPhone revisar que el símbolo ahora corresponda al par de notas enlazadas del mockup, que el libro conserve la V y los acentos azul/dorado, y que encabezado, menú, cuenta y navegación sigan intactos.


### 22.37 — Jerarquía del encabezado del catálogo (v1.6.44)

**Estado:** completada, integrada mediante PR #227, CI y GitHub Pages exitosos; validada manualmente por el usuario en iPhone el 12 de diciembre de 2026. No promovida a producción.

**Motivo:** acercar el inicio de la biblioteca al mockup con una jerarquía más clara, sin volver a implementar ni duplicar el buscador, el contador de resultados, los filtros, las pestañas o las tarjetas que ya fueron trabajados y validados.

**Alcance:**
- Dar al encabezado una etiqueta contextual discreta «BIBLIOTECA ID7» y un título directo «Catálogo de canciones».
- Ajustar la relación tipográfica entre etiqueta, título y descripción para móvil y pantallas amplias.
- Conservar el contador dinámico actual en su posición y con su semántica accesible.
- Mantener el buscador, el botón Nueva canción, las pestañas Todas/Mi Set, filtros y renderizado de tarjetas existentes sin cambios funcionales.

**Salvaguardas:** ajuste visual y dos textos del encabezado únicamente; no duplicar controles ni estados ya existentes. No modificar búsqueda, filtro, orden oficial, IDs, renderizado de canciones, Mi Set, arrastre, persistencia, tonalidades, editor, Firestore, IndexedDB, localStorage, autenticación, reglas, PeerJS, Proyección, Wake Lock ni producción. Caché exclusiva del laboratorio incrementada a `cancionero-lab-cache-v143`; producción permanece sin cambios. No borrar cachés ni datos locales.

**Validación manual completada:** el usuario confirmó que el encabezado, el contador, la búsqueda por número/texto, los filtros, las pestañas y Nueva canción funcionan correctamente.


### 22.38 — Lectura del orden y controles de Mi Set (v1.6.44)

**Estado:** completada, integrada mediante PR #227, CI y GitHub Pages exitosos; validada manualmente por el usuario en iPhone el 12 de diciembre de 2026. No promovida a producción.

**Motivo:** reforzar la lectura del orden de las canciones y hacer más reconocible el asa de arrastre dentro de Mi Set, sin reconstruir el encabezado, el contador ni las tarjetas existentes.

**Alcance:**
- Dar mayor presencia visual al número de posición de cada canción, manteniéndolo separado del asa de arrastre.
- Mejorar el contraste del asa para que se identifique como control de reordenamiento.
- Diferenciar discretamente el botón de quitar de Mi Set, conservando su acción y estado accesible.
- Ajustar las proporciones de estos elementos en móvil sin reducir el área táctil.

**Salvaguardas:** solo CSS y texto de ayuda; conservar el mismo `songSetIds`, Sortable, selector `.drag-handle`, función `toggleSetItem`, persistencia local, tonos, secuencias y orden parcial durante búsquedas. No introducir un segundo contador, controles nuevos ni lógica de reordenamiento. Sin cambios a canciones, Firestore, IndexedDB, autenticación, reglas, editor, PeerJS, Proyección, Wake Lock ni producción.

**Validación manual completada:** el usuario confirmó que agregar/quitar canciones, arrastrar y reordenar, conservar el orden y buscar parcialmente dentro de Mi Set funcionan correctamente.


### 22.39 — Panel musical del Director y jerarquía de herramientas (v1.6.45)

**Estado:** completada, integrada mediante PR #228, CI y GitHub Pages exitosos; validada manualmente por el usuario en iPhone. El usuario confirmó panel musical, transposición, Mi Set, secuencia, edición y sincronización correctos.

**Auditoría previa:** se contrastó el visor actual con el mockup maestro. El título, tonalidad y transposición estaban separados; la navegación de Mi Set y los accesos de secuencia/edición también requerían una jerarquía más clara.

**Cambios de presentación:**
- Se agruparon título, autor, tonalidad dinámica y controles de transposición en un panel musical del Director.
- Se mejoró la jerarquía del control de tonalidad, manteniendo los cinco comandos existentes y sus funciones.
- Se dio más claridad a Anterior/Siguiente en el contexto de Mi Set, al acceso a secuencia y a Opciones de Edición.
- Se adaptó el panel a móvil y escritorio, respetando áreas táctiles y las preferencias de movimiento reducido.
- No se añadieron acciones nuevas ni se modificaron los flujos de canción, Mi Set, secuencia, editor, sincronización o proyección.

**Protecciones y pruebas:**
- Contrato visual ampliado en `tests/director-role-cards.test.js` para comprobar estructura, IDs dinámicos, controles y acciones preexistentes.
- Caché PWA incrementada a `cancionero-lab-cache-v144`.
- PR #228 integrado; CI post-merge #48949128421 y GitHub Pages #48949127031 completados correctamente.
- Validación manual del usuario completada en iPhone. Producción permanece intacta.


## 22.40 — v1.6.46: navegación Anterior/Siguiente en En Vivo

**Estado:** completada, integrada mediante PR #229, CI y GitHub Pages exitosos; validada manualmente por el usuario el 12 de diciembre de 2026.
- **Origen:** validación manual de v1.6.45; el usuario confirmó que todo funciona, pero observó que los controles Anterior/Siguiente dentro de la vista En Vivo conservaban el diseño anterior.
- **Causa:** las reglas CSS de navegación estaban limitadas a `#song-viewer`, aunque la vista En Vivo reutiliza la clase `.nav-setlist-btns`.
- **Alcance:** extender la jerarquía visual, dimensiones, botón de avance y adaptación móvil a `#live-screen`. Mantener los mismos manejadores `navigateSetlist(-1)` y `navigateSetlist(1)`.
- **No modificar:** lógica de Mi Set, navegación, Auto-Scroll, velocidad, sincronización Director/Músico/Proyección ni datos.
- **Versión/caché:** v1.6.46 / `cancionero-lab-cache-v145`.
- **Validación manual:** el usuario confirmó publicación, integración, pruebas y funcionamiento correcto. Producción permanece intacta.

## 22.41 — Auditoría de ilustraciones de las tarjetas de participación

**Estado:** AUDITORÍA COMPLETADA; funcionalidad implementada y conservada. No existe una tarea abierta para reconstruir la pantalla, reinsertar ilustraciones o rehacer los tres roles.

- **Implementación:** navegación y tres accesos Director/Músico/Proyección en PR #195–#199; diseño de tarjetas en PR #198; ilustraciones originales aprobadas dentro de las tarjetas en PR #201 (v1.6.23); gesto de regreso en PR #199 y refinamientos posteriores.
- **Código existente:** `assets/role-director.svg`, `assets/role-musician.svg` y `assets/role-projection.svg`; cada tarjeta las muestra mediante `.role-card-icon`.
- **Offline:** los tres SVG están incluidos en `ASSETS_TO_CACHE` de `sw.js`.
- **Contrato funcional:** se conservan `chooseSyncRole('director')`, `chooseSyncRole('musician')`, `chooseSyncRole('projection')`, `aria-pressed` y el flujo de conexión existente.
- **Promoción:** la experiencia de tarjetas/roles forma parte de la versión promovida a producción v1.6.33.
- **Regla de mantenimiento:** no volver a implementar ni modificar este módulo por rutina. Solo reabrirlo ante un defecto reproducible o una diferencia concreta del mockup que el usuario quiera corregir. La comparación de escala/posición queda como observación condicional, no como tarea activa.


## 22.42 — Estado general adaptable en teléfonos (v1.6.47)

**Estado:** implementado en rama de trabajo; pendiente de CI, integración en laboratorio y validación manual.
- **Auditoría:** los tres indicadores de nube, sincronización y sala ya muestran estados reales, con semántica accesible, estados visuales y compatibilidad claro/oscuro. No se encontró motivo para reconstruirlos ni modificar sus actualizadores.
- **Hallazgo visual:** en teléfonos de hasta 680 px los tres indicadores se comprimían en una sola fila de tres columnas, haciendo demasiado estrechos los textos.
- **Cambio acotado:** presentar nube y sincronización en dos columnas y dar a sala una fila completa. Se conservan los mismos tres indicadores, textos dinámicos, estados, atributos accesibles, actualizadores y ubicación global.
- **No modificar:** lógica de Firebase, cola de sincronización, PeerJS, conexiones de sala, roles, navegación, herramientas del menú ni datos.
- **Versión/caché:** v1.6.47 / `cancionero-lab-cache-v146`.
- **Validación manual pendiente:** comprobar en iPhone que los tres estados se lean cómodamente, que cambien correctamente al desconectar/reconectar internet y al crear/unirse/cerrar una sala, y que el diseño siga correcto en tema claro y oscuro. Producción permanece intacta.


## 22.43 — Estado general compacto en una fila para teléfonos (v1.6.48)

**Estado:** implementado en rama de trabajo; pendiente de CI, integración en laboratorio y validación manual.
- **Motivo:** tras probar v1.6.47, el usuario confirmó que el indicador de sala es especialmente útil porque muestra el código activo del Director, pero pidió reducir el espacio vertical ocupado por los tres indicadores.
- **Cambio acotado:** volver a una sola fila de tres columnas en teléfonos; reducir tamaño del punto de estado, separaciones y rellenos; conservar una tipografía principal legible y el código dinámico de sala.
- **Salvaguardas:** no cambiar HTML estructural, IDs, textos dinámicos, atributos accesibles ni la función `renderDashboardStatus()`. Se mantienen los detalles secundarios ocultos visualmente en móvil, disponibles en el nombre accesible y tooltip.
- **Versión/caché:** v1.6.48 / `cancionero-lab-cache-v147`. Producción permanece intacta.
- **Validación manual pendiente:** comprobar en iPhone que los tres estados caben en una fila, que el código de sala se lee completo, y que los cambios de conexión, sincronización y sala continúan reflejándose en claro/oscuro.


## 22.44 — Panel de controles del Modo Director (v1.6.49)

**Estado:** completado, integrado y publicado en laboratorio; validación manual del usuario confirmada.
- **Objetivo:** unificar la presentación de la barra superior, panel musical, transposición, controles de lectura, secuencia de Mi Set y opciones de edición.
- **Cambios:** jerarquía y espaciado coherentes; agrupación visual de Auto-Scroll/nomenclatura/velocidad; controles táctiles consistentes; paneles de secuencia y edición con lectura más clara; adaptación móvil específica.
- **Salvaguardas:** CSS únicamente para la interfaz; se conservan IDs, HTML funcional, manejadores existentes, navegación, transposición, Auto-Scroll, nomenclatura, velocidad, Mi Set, editor y acciones administrativas. No se modifica el contenido ni la geometría de letra/acordes ni la sincronización Director/Músico/Proyección.
- **Versión/caché:** v1.6.49 / `cancionero-lab-cache-v148`. Producción permanece intacta.
- **Validación manual:** el usuario confirmó que la actualización quedó muy bien tras probarla en laboratorio. Se da por validada esta etapa visual del panel y sus controles.


## 22.45 — v1.6.50: diccionario visual y visor flotante de acordes

- **Alcance:** módulo independiente de diagramas de guitarra y visor compartido al tocar acordes en la lectura de canciones o las notas del diccionario.
- **Experiencia:** visor superpuesto a la pantalla actual; cierre con X, toque en el fondo exterior o Escape. Se conserva la posición de lectura y el foco previo. El diccionario permanece abierto detrás cuando el visor se invoca desde allí.
- **Digitaciones iniciales:** afinación estándar E–A–D–G–B–E; posiciones abiertas y formas móviles para acordes mayores, menores, séptima, maj7, m7, sus2 y sus4. Las variantes sin digitación validada se identifican explícitamente, sin mostrar posiciones inventadas.
- **Salvaguardas:** módulo separado; no se modifica ChordModel, transposición, contenido de canciones, offsets, secuencias, sincronización Director/Músico/Proyección, Firebase ni producción. Caché PWA del laboratorio incrementada y pruebas específicas añadidas.
- **Estado:** PR #235 integrado en la rama de laboratorio (commit 15905aa99daee5227b6e0ba35d5769450d2f023e); CI del PR y CI posterior a la integración completados correctamente; GitHub Pages desplegado correctamente. Pendiente únicamente la validación manual del usuario en iPhone.


## 22.46 — v1.6.51: activar diagramas desde acordes de canciones

- **Incidencia reproducida:** el visor abría correctamente desde el diccionario, pero los acordes renderizados por el documento estructurado de una canción no tenían el atributo `data-chord-symbol`; el listener compartido no podía identificarlos.
- **Corrección:** cada acorde estructurado ahora publica el símbolo transpuesto, rol de botón, acceso por teclado y etiqueta accesible. El listener delegado existente abre el mismo visor ya probado desde el diccionario.
- **Alcance:** corrige canciones normalizadas y mantiene la ruta heredada que ya generaba acordes interactivos. No altera modelo, transposición, letras, posiciones, sincronización ni diccionario.
- **Versión/caché:** v1.6.51; `cancionero-lab-cache-v150`.
- **Estado:** completada. PR #237 integrado; CI posterior a la integración y GitHub Pages exitosos. El usuario confirmó en iPhone que los diagramas abren correctamente desde acordes de canciones. Producción permanece intacta.


## 22.47 — v1.6.52: digitaciones alternativas para acordes extendidos

**Estado:** implementada, integrada en la rama activa del laboratorio mediante PR #238 y publicada en GitHub Pages. CI post-merge #49023327811 y Pages #49023326024 completados correctamente. Pendiente únicamente la validación manual del usuario en iPhone.

**Motivo:** después de validar el visor desde canciones y diccionario, el usuario observó que acordes extendidos como G9 y Dadd9 no tenían interpretación y solicitó disponer de dos o tres posiciones diferentes por acorde.

**Alcance de esta iteración:**
- Incorporar tres digitaciones explícitas para G9 y tres para Dadd9, con cuerdas al aire/silenciadas, trastes y dedos definidos.
- Añadir selector accesible de posición dentro del mismo visor flotante, sin cerrar ni abandonar la canción o el diccionario.
- Mantener `getVoicing()` compatible con las llamadas actuales y agregar `getVoicings()` para consultar variantes; el renderizador recibe el índice de posición.
- Reconocer las calidades `9` y `add9`, pero no extrapolar digitaciones a otras raíces ni inversiones sin verificar. Los acordes no cubiertos seguirán mostrando el aviso de variante sin digitación verificada.
- Conservar afinación estándar E–A–D–G–B–E y funcionamiento offline.

**Salvaguardas:** no modificar `ChordModel`, canciones, transposición, offsets, sincronización, Firestore, autenticación, reglas ni producción. La actualización del visor debe conservar X, toque fuera, Escape, foco y posición de lectura. Auditar referencias de versión/caché y pruebas antes del PR; no limpiar cachés ni almacenamiento local.

**Versión/caché:** v1.6.52; `cancionero-lab-cache-v151`. Commit integrado: `828e6a304529015fe2b415c82962a6c0f71c0359`.

**Validación manual pendiente:** probar G9 y Dadd9 desde una canción y desde el diccionario; recorrer las tres posiciones de cada uno; confirmar que el diagrama, los botones de posición y las indicaciones de traste/dedos se leen bien en iPhone; cerrar con X y tocando fuera, y confirmar que se conserva la pantalla/posición de lectura. Revisar también un acorde no cubierto para verificar que siga apareciendo el aviso en vez de una digitación aproximada. Producción permanece intacta.


## 22.48 — v1.6.53: deslizar para cambiar entre posiciones del diagrama

**Estado:** integrada en la rama de laboratorio, publicada en GitHub Pages y validada manualmente por el usuario en iPhone. CI #49026982541 y Pages #49026981774 finalizaron correctamente. El usuario confirmó que el deslizamiento cambia correctamente entre digitaciones; se cierra esta etapa.

**Motivo:** el usuario solicitó que el cambio entre posiciones alternativas de un acorde también pueda hacerse deslizando el dedo, además de tocar los botones de posición.

**Alcance:**
- Deslizar a la izquierda avanza a la siguiente digitación; deslizar a la derecha vuelve a la anterior.
- Se conserva el selector visible de botones como alternativa accesible y precisa.
- El gesto requiere un desplazamiento horizontal mínimo de 45 px y una dirección claramente horizontal; los movimientos verticales no cambian la digitación.
- El gesto solo se reconoce dentro del área del diagrama y en interacción táctil/lápiz; no interfiere con los botones ni con el ratón.
- No hay ciclo automático: la primera y última posición son límites.
- touch-action: pan-y conserva el desplazamiento vertical nativo mientras se interpreta el gesto horizontal.
- Los cambios de posición actualizan el mismo SVG, la descripción accesible y el estado aria-pressed, sin cerrar el modal.

**Salvaguardas:** conservar X, toque fuera, Escape, foco, posición de lectura y selección por botones. Sin cambios al modelo musical, digitaciones, canciones, transposición, Firebase, reglas ni producción. Auditar versión/caché y pruebas antes del PR; no pedir limpieza de caché o almacenamiento.

**Versión/caché:** v1.6.53; cancionero-lab-cache-v152.

**Validación manual:** completada. El usuario confirmó que la función opera correctamente en iPhone. Producción permanece intacta.


## 22.49 — Inventario del repertorio y ampliación progresiva del diccionario visual

**Objetivo:** ampliar la cobertura del diccionario a partir de los símbolos de acordes que realmente aparecen en las canciones del repertorio, priorizando los más frecuentes y manteniendo digitaciones musicales verificadas.

**Auditoría inicial del módulo actual (js/chord-diagrams.js):**
- Formas móviles implementadas: mayores, menores, 7, maj7, m7, sus2 y sus4.
- Posiciones abiertas explícitas para C, D, G, Dm, G7, Cmaj7, C7 y D7.
- Inversiones explícitas: D/F#, C/G, G/B y A/C#.
- Tres digitaciones para G9 y tres para Dadd9.
- Las demás calidades, raíces extendidas e inversiones sin forma registrada muestran un aviso; no se debe generar una digitación aproximada por extrapolación.
- La prueba actual confirma, entre otros casos, que Bdim y C9 permanecen sin soporte hasta contar con digitaciones verificadas.

**Auditoría del respaldo JSON recibido (13 de diciembre de 2026):**
- El archivo se leyó como respaldo válido del proyecto cancionero-pruebas (formato cancionero-backup, versión 1); no se restauró, importó ni modificó.
- Incluye 719 canciones: 712 con contenido estructurado y 7 con texto sin estructura; 688 aparecen marcadas como oficiales y 31 como comunitarias.
- Las 686 entradas oficiales base están presentes. Además hay dos asignaciones manuales (Dulces Alabanzas 322 y Himnario ID7 367); se detectó un registro comunitario con metadatos officialCatalog residuales, pendiente de revisar sin corregirlo automáticamente.
- Mi Set contiene 6 IDs y los seis existen en el respaldo. También están presentes las claves de transposición y secuencias; no hay operaciones pendientes.
- En las canciones estructuradas se encontraron 33,677 apariciones de acordes y 170 combinaciones exactas de raíz/calidad/bajo. Al contrastarlas con el módulo actual, 97 combinaciones (33,181 apariciones) ya tienen una digitación admitida y 73 combinaciones (496 apariciones) siguen sin cobertura verificada.
- Los faltantes más frecuentes son Cadd9 (152), Aadd9 (67), Eb/G (19), Gadd9 (18), E/G# (17), Am/C (16), Ab/C (15), Emadd9 (12), B/D# (12) y Bbadd9 (11). Esto orienta el siguiente lote: primero revisar add9 frecuentes y después inversiones reales, sin inventar posiciones.
- El respaldo contiene canciones de prueba comunitarias; los recuentos son una fotografía del laboratorio y no se deben interpretar como un catálogo limpio ni trasladar a producción.

**Trabajo inicial completado en v1.6.59:** se agregan dos posiciones verificadas para Cadd9, Aadd9 y Gadd9. La cobertura se prueba nota por nota con la afinación E–A–D–G–B–E; el símbolo original de cada canción no se modifica. El resto de las combinaciones faltantes permanece pendiente y sigue mostrando el aviso de digitación no verificada.
 
**Siguiente lote recomendado:** abordar inversiones de bajo más frecuentes (Eb/G, E/G#, Am/C y Ab/C), una por una, solo después de validar sus notas y digitaciones; después continuar con Emadd9, B/D# y Bbadd9.

**Límite de la auditoría:** los recuentos proceden del respaldo real del laboratorio, no del manifiesto de títulos. No se infiere la frecuencia a partir de nombres ni se modifican documentos de Firestore.

**Salvaguardas:** no modificar canciones, catálogo, ChordModel, transposición, offsets, editor, Mi Set, sincronización, Firestore, autenticación, reglas ni producción. Mantener la afinación estándar E–A–D–G–B–E, funcionamiento offline y avisos claros para digitaciones no verificadas. Producción permanece intacta.

## 22.50 — v1.6.55: pantalla Ajustes unificada y retiro del menú hamburguesa

**Estado:** publicada en laboratorio como v1.6.55; el usuario confirmó que las pruebas manuales fueron satisfactorias.

**Motivo:** el menú hamburguesa duplicaba el acceso inferior Ajustes y ocultaba cuenta, apariencia, herramientas y respaldo detrás de un panel lateral. El usuario pidió consolidar todo en una pantalla completa con el lenguaje visual del nuevo Cancionero.

**Cambios:**
- Retirar el botón hamburguesa y el panel lateral; el avatar del encabezado conserva un acceso directo a Ajustes.
- Convertir Ajustes en una pantalla propia dentro del espacio de trabajo, accesible desde la navegación inferior y la navegación de escritorio.
- Reubicar en una sola instancia los controles existentes de Cuenta, acceso Google y diagnóstico, Apariencia, Diccionario de acordes, Respaldo/Restauración e información de versión.
- Mantener la lógica existente de autenticación, exportación/importación JSON, validación de proyecto, restauración no destructiva y diccionario; solo cambia su ubicación y presentación.
- Mantener los indicadores de nube, sincronización y sala visibles en la parte superior; la pantalla Ajustes explica dónde consultar esos estados.
- Retirar accesos de escritorio independientes a Acordes y Respaldos: ahora viven dentro de Ajustes, sin duplicar IDs ni manejadores.
- Aplicar tarjetas, iconografía SVG, superficies por capas, jerarquía tipográfica y adaptación móvil; conservar tema claro/oscuro y atributos accesibles.
- Añadir pruebas estructurales de navegación y conservación de controles.

**Versión/caché:** v1.6.55 / `cancionero-lab-cache-v153`.

**Salvaguardas:** sin cambios a canciones, Mi Set, catálogo oficial, editor, transposición, acordes/modelo musical, sincronización, Firebase, autenticación, reglas, PeerJS, Proyección ni almacenamiento local. No borrar datos ni pedir limpieza de caché. Producción permanece intacta.

**Validación manual:** el usuario confirmó que las pruebas fueron satisfactorias. Se verificaron Ajustes desde navegación y avatar, cuenta, apariencia, herramientas y descarga del respaldo JSON; el acceso directo del avatar a Ajustes se conserva por ser una mejora de navegación apreciada.

## 22.51 — Investigación futura: persistencia de Mi Set bajo presión de almacenamiento en iOS

**Estado:** anotado para investigación separada; no es un defecto atribuido a v1.6.54.

**Antecedente:** el usuario reportó que Mi Set desapareció en iPhone 14 después de quedarse sin espacio, mientras que en iPhone 11 se conservó. Un episodio similar ya había ocurrido en una versión mucho más antigua del laboratorio.

**Trabajo futuro:** auditar qué claves de Mi Set y preferencias residen en localStorage y cuáles se respaldan en otros almacenes; revisar el comportamiento de almacenamiento de Safari/PWA en escenarios de cuota o presión de espacio; evaluar mecanismos de recuperación que no dependan exclusivamente de almacenamiento local evictable. Probar primero en laboratorio y no cambiar producción hasta contar con una solución y pruebas reproducibles.

**Salvaguardas:** no declarar causa definitiva sin evidencia, no atribuir el incidente a v1.6.54, no borrar ni solicitar borrar datos locales del usuario, y mantener intacto el funcionamiento productivo mientras se investiga.


## 22.52 — v1.6.56: gesto de regreso desde Ajustes

**Estado:** publicada en laboratorio como v1.6.56; el usuario confirmó que el gesto no funcionó en iPhone. La validación manual detectó un defecto que no cubrían las pruebas estructurales; se corrige en v1.6.57.

**Cambio:** añadir navegación táctil contextual en la pantalla Ajustes. Un deslizamiento horizontal desde el borde izquierdo hacia la derecha (inicio a 35 px o menos, recorrido mínimo de 70 px, gesto claramente horizontal y de hasta 700 ms) vuelve a la vista anterior de canciones, conservando si el usuario estaba en Mi Set o Catálogo. El detector registra el gesto únicamente si Ajustes está visible al iniciar y el toque comienza dentro de una franja de 80 px desde el borde izquierdo; no depende de que el elemento tocado pertenezca al contenido de Ajustes.

**Compatibilidad:** se integra con el manejador de gestos existente; no cambia los gestos de listas, visor de canciones, editor, Modo En Vivo ni selección de participación. Se limpia el seguimiento ante multitáctil y cancelación táctil. El scroll vertical y los controles siguen funcionando.

**Versión/caché:** v1.6.56 / cancionero-lab-cache-v154.

**Salvaguardas:** cambio limitado a navegación visual; sin cambios a canciones, Mi Set, almacenamiento, catálogo, acordes, sincronización, Firebase, autenticación, reglas, PeerJS o Proyección. Producción permanece intacta.


## 22.53 — v1.6.57: corrección del gesto de regreso desde Ajustes

**Estado:** corrección implementada en rama de laboratorio; pendiente de CI, publicación y nueva validación manual en iPhone.

**Causa identificada:** el detector anterior exigía simultáneamente iniciar a 35 px o menos del borde y que el elemento inicial perteneciera a `#settings-view`. El documento aplica 16 px de padding al `body` y el contenedor añade otros 14 px; por tanto, el contenido de Ajustes comienza aproximadamente a 30 px del borde y la zona válida para iniciar dentro de Ajustes quedaba reducida a unos 5 px. Los toques que comenzaban en el margen físico izquierdo se descartaban.

**Corrección:** al iniciar el toque, comprobar que Ajustes esté visible y aceptar el inicio dentro de una franja de 80 px desde el borde izquierdo, aunque el primer contacto caiga en el margen exterior del contenido. El final conserva los requisitos de recorrido mínimo de 70 px, dirección horizontal clara y duración máxima de 700 ms. Se usa un umbral independiente para Ajustes; los demás gestos conservan intacto su límite original de 35 px.

**Versión/caché:** v1.6.57 / `cancionero-lab-cache-v155`.

**Pruebas:** ampliar `tests/settings-screen.test.js` para verificar que el estado visible de Ajustes se captura al inicio, que la franja de 80 px se aplica solo al gesto de Ajustes, que los demás gestos conservan 35 px y que el regreso se procesa antes de los demás gestos.

**Salvaguardas:** cambio limitado a navegación táctil y pruebas; no modifica datos, canciones, Mi Set, catálogo, almacenamiento, acordes, sincronización, Firebase, autenticación, reglas, PeerJS ni Proyección. Producción permanece intacta. No solicitar limpieza de caché ni borrado de datos.


## 22.54 — v1.6.58: navegación por gestos y botón para limpiar el buscador

**Estado:** implementado en rama de laboratorio; pendiente de CI, publicación y validación manual en iPhone.

**Comportamiento propuesto e implementado:** en la vista de lista, el primer gesto desde el borde izquierdo hacia la derecha limpia una consulta activa y actualiza los resultados; si la consulta ya está vacía y el modo de búsqueda sigue abierto, un segundo gesto igual cierra el modo de búsqueda y oculta la barra. El cierre no cambia la pestaña ni modifica el catálogo o Mi Set. El botón × dentro del campo aparece solo cuando hay texto; al tocarlo limpia la consulta, actualiza la lista y conserva el buscador abierto con el foco en el campo.

**Protecciones:** el orden de evaluación distingue primero la limpieza y después el cierre; los demás gestos de navegación se conservan. No se cambia la búsqueda en escritorio ni el comportamiento de Ajustes, filtros, Mi Set, canciones o En Vivo.

**Versión/caché:** v1.6.58 / `cancionero-lab-cache-v156`.

**Pruebas:** ampliar las pruebas de navegación para comprobar la presencia y accesibilidad del botón ×, su visibilidad condicionada al texto, el vaciado y actualización de resultados, y la secuencia de dos gestos.

**Salvaguardas:** cambio limitado a interacción del buscador, versión, caché y pruebas. Sin cambios en datos, canciones, Mi Set, catálogo oficial, almacenamiento, diccionario de acordes, sincronización, Firebase, autenticación, reglas, PeerJS o Proyección. Producción permanece intacta. No solicitar limpieza de caché ni borrado de datos.


## 22.55 — v1.6.59: ampliar el diccionario visual con acordes add9

**Objetivo:** cubrir los tres acordes add9 más frecuentes detectados en el respaldo del laboratorio, sin modificar símbolos ni posiciones musicales almacenadas.

**Cambios:**
- Cadd9: dos posiciones abiertas (x32033 y x32030).
- Aadd9: una posición abierta (x02420) y una posición móvil (577600).
- Gadd9: dos posiciones abiertas (300003 y 320203).
- El visor existente reutiliza su selector y gesto horizontal para alternar entre ambas posiciones.
- Se mantiene la respuesta de «digitación todavía no verificada» para acordes no cubiertos.

**Verificación automatizada:** cada digitación comprueba las seis cuerdas en afinación estándar E–A–D–G–B–E; el conjunto de notas debe coincidir exactamente con las notas del acorde, sin notas ajenas. También se comprueban dedos asignados únicamente a cuerdas pisadas y renderizado de cada posición.

**Salvaguardas:** cambio limitado al módulo visual, pruebas, etiqueta de versión, caché y hoja de ruta. No modifica ChordModel, transposición, letras, offsets, canciones, Mi Set, Firestore, autenticación, reglas, sincronización, PeerJS, Proyección ni producción.

**Validación manual en iPhone:** COMPLETADA por el usuario, 9/9. Se confirmó la etiqueta v1.6.59 en Ajustes; apertura y alternancia de dos posiciones de Cadd9, Aadd9 y Gadd9; representación correcta de cuerdas al aire, silenciadas y dedos; apertura desde acordes dentro de canciones; funcionamiento de acordes anteriores, transposición y navegación; y persistencia del aviso en acordes aún no verificados. La validación funcional de v1.6.59 queda cerrada. Producción permanece intacta.

**Siguiente trabajo recomendado (v1.6.60):** auditar y añadir digitaciones verificadas para las inversiones de bajo más frecuentes detectadas en el respaldo: Eb/G, E/G#, Am/C y Ab/C. Antes de implementar, comprobar las notas reales de cada voicing en afinación estándar E–A–D–G–B–E, revisar ergonomía y dedos, y confirmar que la inversión contiene la tercera o quinta correcta en el bajo. Incorporar pruebas por nota y por inversión; conservar el aviso en toda forma que no haya sido validada. Después de ese lote, evaluar Emadd9, B/D# y Bbadd9.

**Salvaguardas:** mantener el alcance limitado al diccionario visual, sus pruebas, versión/caché y hoja de ruta. No modificar ChordModel, transposición, letras, offsets, canciones, Mi Set, Firestore, autenticación, reglas, sincronización, PeerJS, Proyección ni producción.

## 22.56 — v1.6.61: búsqueda directa y ampliación del diccionario de guitarra

**Estado:** implementación en rama de laboratorio; pendiente de revisión, CI, publicación y validación manual en iPhone.

**Hallazgos que motivan el lote:**
- En v1.6.60, el buscador del diccionario solo filtraba por nombre de familia, alias y fórmula; no buscaba símbolos concretos como `Eb/G` o `Am/C`.
- El modelo de inversiones devolvía una sola digitación por símbolo aunque el visor ya soportaba varias posiciones. Por eso el selector no aparecía en las cuatro inversiones nuevas.
- La auditoría histórica del repertorio ya había mostrado símbolos como `C#m/G#` y `Dadd2`, además de las familias menores y séptimas que el modelo general ya resuelve. La lista se trata como candidatos identificados, no como un conteo exhaustivo de todo el catálogo actual.

**Cambios incluidos:**
- Búsqueda directa por símbolo exacto, incluyendo inversiones slash; muestra cuántas digitaciones están verificadas o informa claramente que aún no existe una forma verificada.
- Añadir `Emadd9` y `Bbadd9`, con dos digitaciones cada uno.
- Reconocer `add2` como alias de la familia add9 para cubrir `Dadd2` con las posiciones ya verificadas de Dadd9.
- Añadir `B/D#` y `C#m/G#`, con dos posiciones verificadas cada uno.
- Añadir una segunda posición a `Eb/G`, `E/G#`, `Am/C` y `Ab/C`; el selector del visor existente debe activarse automáticamente.
- Calcular el traste inicial de las posiciones móviles para que los diagramas no oculten puntos por encima del quinto traste.

**Verificación automatizada:** notas exactas por cuerda en afinación estándar E–A–D–G–B–E; nota más grave igual al bajo solicitado en cada inversión; dedos válidos solo en cuerdas pisadas; renderizado de cada posición; conservación de avisos para inversiones no registradas; y búsqueda directa del símbolo.

**Salvaguardas:** cambio limitado a diccionario visual, pruebas, versión/caché y roadmap. No modifica canciones, Mi Set, editor, offsets, transposición, almacenamiento, Firestore, autenticación, reglas, sincronización, PeerJS, Proyección ni producción. No borrar datos ni pedir limpieza de caché.

**Validación manual pendiente:** comprobar búsqueda directa de `Eb/G`, `Am/C`, `B/D#`, `C#m/G#`, `Emadd9`, `Bbadd9` y `Dadd2`; alternancia entre las dos posiciones de las seis inversiones con alternativas; acceso desde canciones; y regresión de acordes anteriores y transposición.


## 22.57 — v1.6.62: cobertura integral de acordes del repertorio oficial

**Estado:** integrada en laboratorio mediante PR #251; CI post-merge aprobado (run #49220176718); GitHub Pages desplegado correctamente (run #49220175394). Validación manual en iPhone pendiente.

**Auditoría de fuente real:** se analizó el respaldo `respaldo-laboratorio-686-oficiales.json` de 686 documentos. Se encontraron 32,637 apariciones de acordes y 164 símbolos distintos en 678 canciones con acordes estructurados. Ocho documentos no contienen acordes estructurados ni líneas de acordes detectables en `rawText`.

**Brecha identificada:** 61 símbolos distintos no tenían diagrama en v1.6.61. Se registran individualmente en `docs/AUDITORIA-DICCIONARIO-686.md`, con apariciones y número de canciones.

**Cambios v1.6.62:**
- Dos posiciones candidatas para cada uno de los 61 símbolos faltantes.
- Cobertura de inversiones slash de tríadas, séptimas y extensiones, incluyendo bajos que no son nota de la tríada escrita.
- Nuevas calidades: 6, m6, 9, m9, disminuido y semidisminuido.
- Alias `2` como add2/add9; se conservan los símbolos originales en las canciones.
- Búsqueda directa ya existente en el diccionario ahora puede abrir todos los símbolos auditados.
- Pruebas para cada posición: notas exactas, bajo real, dedos, seis cuerdas y renderizado.

**Salvaguardas:** solo módulo de diagramas, pruebas, etiqueta/cache y documentación. No se modifica el contenido de las 686 canciones ni datos de Firebase, autenticación, reglas, Mi Set, transposición, sincronización, Director, Músico o Proyección. Producción intacta.

**Validación manual pendiente:** recorrer los símbolos nuevos desde el diccionario y desde canciones, alternar posiciones, comprobar comodidad física de las digitaciones y confirmar regresiones de acordes anteriores.


## 22.58 — v1.6.62: cierre de cobertura del diccionario de acordes

**Estado:** VALIDACIÓN MANUAL COMPLETADA por el usuario en iPhone; todas las pruebas pasaron. Se cierra la etapa de cobertura del repertorio oficial.

**Resultado:** la auditoría de los 686 cantos oficiales encontró 164 símbolos distintos de acordes; los 164 cuentan ahora con diagramas en el diccionario. Los 61 símbolos que faltaban se añadieron en v1.6.62, con dos posiciones por símbolo. No quedan acordes del catálogo oficial auditado pendientes de diagrama. Las canciones nuevas o símbolos futuros deberán incorporarse mediante una nueva auditoría, sin asumir que esta cobertura es permanente.

**Siguiente mejora acotada:** v1.6.63 añade el gesto de regreso desde el diccionario de acordes: deslizamiento desde el borde izquierdo hacia la derecha (inicio dentro de 80 px, recorrido mínimo 70 px, gesto horizontal y máximo 700 ms). Cierra el diccionario y devuelve a Ajustes. El gesto no se dispara si hay un diagrama individual abierto, y no altera los gestos de Ajustes, listas, canciones, editor ni Modo En Vivo.

**Salvaguardas:** cambio limitado al detector de gesto, pruebas, versión y caché. Sin cambios a digitaciones, canciones, Mi Set, transposición, almacenamiento, Firestore, autenticación, reglas, sincronización, PeerJS, Director, Músico, Proyección ni producción. No borrar datos ni solicitar limpieza de caché.

**Integración y publicación:** PR #253 integrada en `ef1e3dccfed42d880c5f51c1b0fd11bbef6f3931`. CI post-merge #49221969111: SUCCESS. GitHub Pages build/deploy #49221967525: SUCCESS. Versión `v1.6.63`, caché `cancionero-lab-cache-v161`. Producción intacta.

**Validación manual en iPhone:** COMPLETADA por el usuario; confirmó que el gesto funciona correctamente. Se cierra v1.6.63 sin incidencias reportadas. No fue necesario borrar caché ni datos.


## 22.59 — Cierre manual de v1.6.63 y corrección de alcance del siguiente trabajo

**Estado de v1.6.63:** VALIDACIÓN MANUAL COMPLETADA por el usuario. El gesto de regreso desde el Diccionario funciona correctamente en iPhone. Se cierra la mejora. La versión continúa publicada en laboratorio (`v1.6.63`, caché `cancionero-lab-cache-v161`); producción permanece intacta.

**Rectificación importante:** la propuesta anterior de volver a trabajar la pantalla de selección de roles fue incorrecta y queda anulada. Esa pantalla, los tres modos y sus ilustraciones ya están implementados, probados y registrados en las secciones 22.8–22.13, PR #195–#201, y forman parte de la promoción a producción v1.6.33 (sección 22.24). No se deben planificar como trabajo nuevo ni duplicar sus recursos.

**Criterio para continuar:** no se asigna una nueva tarea de interfaz hasta revisar los pendientes reales de las secciones 3, 5, 6 y 8, contrastarlos con el código y los PR posteriores, y descartar los que ya se completaron. Solo se abrirá trabajo cuando exista una necesidad concreta, reproducible y no resuelta.


## 11. Experiencia inicial Lectura / Músico — en desarrollo (14-dic-2026)

- Rama de trabajo: `feat/experiencia-lectura-musico`.
- Se añadió una primera pantalla de bienvenida integrada con la identidad visual actual de Cancionero, con dos opciones: **Consultar letras** y **Acompañar con música**.
- La elección se guarda localmente como preferencia de presentación; no crea cuentas, no cambia roles de sala y no modifica permisos.
- Se añadió acceso para cambiar la experiencia desde Ajustes.
- En experiencia Lectura se ocultan inicialmente los renglones de acordes, la transposición, la notación y el acceso al diccionario; Mi Set y las funciones de Director permanecen disponibles.
- Las instalaciones con preferencias locales heredadas de Mi Set o notación se migran silenciosamente a Músico para no interrumpir a usuarios existentes al actualizar.
- La primera pantalla no sustituye aún la futura página pública de presentación e instalación PWA ni el paso opcional de autenticación. Esas etapas siguen pendientes.
- Estado: PR #259 integrado en `seguridad-firestore-catalogo-oficial` mediante el commit `0bba76c` el 14-dic-2026. CI del PR completada correctamente. Versión de interfaz `v1.6.64`, caché `v162`. La publicación de GitHub Pages y la validación manual multidispositivo aún deben confirmarse. Producción no modificada.


## 11. Bienvenida Lectura / Músico — pulido visual final

**Estado:** integrado y publicado en laboratorio v1.6.66; validado manualmente por el usuario.

- Refinamiento de la identidad de marca con el emblema maestro ya presente en la cabecera.
- Fondo con profundidad, formas suaves y variantes específicas para tema claro y oscuro, inspirado en la identidad visual de Director.
- Tarjetas Lectura y Músico con jerarquía visual, ilustraciones, estados de selección, superficies y microinteracciones más cuidadas.
- Diseño móvil compacto y adaptable, con soporte para pantallas de poca altura y respeto a la preferencia de movimiento reducido.
- No se modifica la lógica de perfiles, el almacenamiento de preferencias, los roles de sala ni los datos del catálogo.


## 12. Transición al entrar al catálogo desde la bienvenida

**Estado:** integrado y publicado en laboratorio v1.6.67; probado por el usuario. Se acepta el efecto actual sin más pulido visual por ahora.

- Al elegir Lectura o Músico, la tarjeta seleccionada recibe un realce breve y la bienvenida se desvanece antes de mostrar el catálogo.
- La transición es corta, evita dobles selecciones y respeta `prefers-reduced-motion`; en ese caso el acceso es inmediato.
- No modifica perfiles, preferencias, navegación, roles de sala ni catálogo.
- Versión propuesta: `v1.6.67`, caché `cancionero-lab-cache-v165`. Producción no modificada.


## 13. Página pública de presentación e instalación PWA

**Estado:** integrada y publicada en laboratorio v1.6.69; validada manualmente por el usuario en iPhone.

- Presentación pública para navegadores móviles, con identidad visual coherente con Cancionero y acceso directo a la aplicación.
- Explica el catálogo oficial de 686 cantos, Mi Set, herramientas musicales y conexión de Director, Músicos y Proyección.
- Incluye guía de instalación diferenciada para iPhone/iPad y Android, y aprovecha el aviso nativo de instalación cuando el navegador lo ofrece.
- En escritorio y en instalaciones abiertas en modo independiente, la presentación no aparece: se conserva la entrada directa a la aplicación.
- La página se integra en el App Shell existente; no cambia el start_url, los perfiles Lectura/Músico, los roles de sala, la autenticación ni los datos.
- Los archivos visuales y de comportamiento de la presentación se mantienen separados de index.html; se incluyen en la caché del laboratorio para conservar disponibilidad tras la primera carga.
- La instalación utiliza el PNG oficial de producción como icono principal; el SVG se conserva como recurso complementario y offline.
- La guía visual para iPhone/iPad y Android muestra ejemplos ilustrativos de los menús de instalación.
- Versión publicada: v1.6.69, caché cancionero-lab-cache-v168. Producción no modificada.


## 14. Icono oficial de instalación y guía visual de PWA

**Estado:** integrado y publicado en laboratorio v1.6.69; CI y GitHub Pages aprobados; validado manualmente por el usuario.

- Recupera el PNG original `icon.png` del repositorio de producción (1024×1024) sin redibujarlo ni sustituirlo por el icono conceptual del mockup.
- El PNG original pasa a ser el icono principal del manifiesto PWA y el `apple-touch-icon` para iPhone/iPad.
- Conserva el SVG del laboratorio como recurso complementario y lo mantiene precargado por el Service Worker; el PNG original también se precarga para disponibilidad offline.
- La guía de instalación incorpora ejemplos visuales ilustrativos de Safari/iOS y Chrome/Android, con la acción correcta resaltada y texto que aclara que los menús pueden variar por versión.
- Versión publicada: v1.6.69, caché cancionero-lab-cache-v168. Producción no modificada.


## 15. Lector clásico para iPad con iOS 10.3.3

**Estado:** integrado y validado físicamente por el usuario en Safari 10.3.3. PR #269 creó el lector independiente; PR #270 corrigió los controles A−/A+; PR #271 reforzó la persistencia offline con IndexedDB y respaldo local. El usuario confirmó conexión a Firebase y, posteriormente, lectura del catálogo sin conexión después de guardarlo en el iPad.

**Objetivo:** permitir consulta de solo lectura del repertorio oficial con letras y acordes en Safari 10.3.3, sin intentar reproducir toda la experiencia PWA actual.

**Implementación:**
- Página independiente `lector-ipad.html`, con CSS y JavaScript ES5, sin módulos ni SDK Firebase moderno.
- Consulta de solo lectura a la API REST de Firestore del proyecto de laboratorio `cancionero-pruebas`; no inicia sesión ni escribe documentos.
- Filtro de documentos oficiales y orden por colección/número.
- Búsqueda, filtros de Estribillero/Himnario, lectura de letra/acordes, navegación y tamaño de texto.
- Catálogo completo guardado primero en IndexedDB; lectura de esa copia para uso offline y compatibilidad con copias previas de `localStorage`.
- Estado explícito si Firebase descarga el catálogo, pero el navegador no permite guardar la copia offline.

**Salvaguardas:** no modifica `index.html`, `sw.js`, Firebase, reglas, catálogo, vistas Director/Músico/Proyección, datos locales de la aplicación principal ni producción. La página permanece independiente y no está enlazada desde la aplicación principal.

**Validación física:** conexión a Firebase y lectura offline confirmadas por el usuario en el iPad. Etapa cerrada.

## 16. Herramientas de lectura del lector clásico para iPad

**Estado:** PR #272 integrado y publicado en laboratorio; CI #49310627402 y despliegue de GitHub Pages #49310919275 completados correctamente. El usuario probó en el iPad y confirmó que todo funciona correctamente.

**Alcance implementado y validado:**
- Tema oscuro con preferencia local persistente.
- Auto-scroll con inicio/pausa y cuatro velocidades.
- Detención automática al cambiar de canción, regresar al catálogo o salir de la página.
- Compatibilidad ES5 con Safari 10.3.

**Salvaguardas:** no modifica catálogo, Firebase, PWA principal ni producción. Etapa cerrada tras validación física del usuario.

## 17. Transposición de tonos en el lector clásico para iPad

**Estado:** PR #273 integrado mediante squash (`6dfc67e2dc54865755ad94bfc3c66cdf2b8f7353`). CI post-merge #49434008937 y GitHub Pages #49434006842 completados correctamente. Validado físicamente por el usuario en iPad; etapa cerrada.

**Objetivo:** permitir que el músico ajuste la tonalidad de lectura en el iPad antiguo sin modificar la canción original ni los datos guardados.

**Alcance propuesto en PR #273:**
- Bajar o subir medio tono y un tono, con opción para volver a la tonalidad original.
- Transponer acordes estructurados, conservando calidades, extensiones e inversiones.
- En canciones heredadas de texto, modificar únicamente líneas cuyos elementos se reconocen íntegramente como acordes; no alterar líneas de letra.
- Actualizar la tonalidad visible y conservar la posición de lectura al cambiar el tono.
- Restablecer el tono al abrir otra canción; el ajuste es temporal y no se guarda en Firestore ni en la copia offline.
- Mantener JavaScript ES5 para Safari 10.3.

**Salvaguardas:** no modificar documentos, biblioteca, acordes originales, offsets, catálogo, Firebase, PWA principal ni producción. No incorporar cambios a la aplicación principal en esta etapa.

**Validación física:** COMPLETADA. El usuario confirmó que la transposición funciona correctamente en el iPad. Etapa cerrada.


## 18. Selección remota de canciones en el lector clásico para iPad — implementación aislada en laboratorio

**Estado:** PR #275, ajustes PR #276 y #277, y diagnóstico/estabilización PR #278 integrados en laboratorio. Último merge: `0ee1466a432511871bf3327b561f1d81444ce0d2`. CI del PR #278 #49447952214 correcto; CI post-merge #49448088023 y build/despliegue de GitHub Pages #49448086478 completados correctamente. El usuario publicó las reglas iniciales y comprobó que el iPad llegó a abrir una canción, pero el sondeo perdió conexión después; por tanto, la validación física completa sigue pendiente. PR #278 agrega diagnóstico visible del HTTP/mensaje de Firestore, amplía el intervalo de sondeo de 3 a 5 segundos, y permite `get` de una sala válida cuyo documento todavía no existe (`resource == null`). La versión actualizada de `firestore.rules` debe publicarse manualmente solo en Firebase Console del proyecto `cancionero-pruebas`; GitHub Pages no publica reglas de Firestore.

**Objetivo:** permitir que el iPhone, desde el modo Director, seleccione una canción y que el iPad clásico abra esa misma canción sin depender de WebRTC/PeerJS, que no es compatible con Safari 10.3.3.

**Arquitectura aislada:**
- El iPhone Director conserva PeerJS y sus conexiones actuales con Músico y Proyección; no se cambia el transporte general.
- El lector clásico ya no carga PeerJS ni intenta abrir una conexión WebRTC.
- El Director publica el identificador de la canción en `ipadReaderSelections/{roomCode}`, un documento temporal separado. El lector hace una consulta HTTP puntual cada 5 segundos al documento de su código.
- Solo el Director autenticado propietario de la sala puede crear, actualizar o borrar ese documento. El lector sin sesión puede leer únicamente el documento exacto del código; no puede listar la colección ni escribir.
- Al cerrar/cambiar la sala se elimina primero la selección temporal y después el registro de sala.
- El documento no contiene letras, acordes, perfil ni datos del usuario; solo código, ID de canción y marca de tiempo.
- El lector resuelve la selección contra el catálogo oficial local. Mantiene independientes transposición, tamaño de letra, tema oscuro y auto-scroll.

**Salvaguardas:** no modifica el protocolo PeerJS de músicos ni proyección, la autenticación, los documentos de canciones, el catálogo ni producción. La nueva regla se limita a `ipadReaderSelections`; las reglas de canciones y presencia existente se conservan.

**Pruebas:** cobertura unitaria de lectura/validación de selección; reglas Firestore Emulator para lectura puntual pública, escritura exclusiva del propietario, rechazo de listados y datos inválidos; regresión completa de Director, Músico y Proyección; verificación ES5/Safari 10.3.

**Validación física:** pendiente de CI, publicación de laboratorio y prueba del usuario en iPhone+iPad.



## 19. Mejoras de lectura y presentación — PR #279–#285 (15-dic-2026)

**Estado:** integradas en `seguridad-firestore-catalogo-oficial` y validadas por el usuario en laboratorio. Producción permanece intacta.

- **PR #279–#282 — Consultar letras:** tipografía grande y de alta legibilidad, mejor aprovechamiento del espacio en En Vivo y presentación directa al abrir una canción. Se conserva la separación entre la experiencia de lectura y el modelo musical con acordes.
- **PR #283 — Lectura directa:** al seleccionar una canción en Consultar letras se abre la vista legible aprobada, con título y bloques de sección visibles; se elimina el paso intermedio innecesario.
- **PR #284 — Número junto al título:** Director, Músico y Consultar letras muestran el número oficial y el título al abrir una canción. Catálogo y Mi Set no se modifican; cantos comunitarios sin número oficial no reciben numeración inventada.
- **PR #285 — Legibilidad en Músico:** tipografía monoespaciada adaptable de 18–22 px compartida por letra y acordes. No se modifican el renderer, los offsets ni el cálculo horizontal de acordes. El usuario confirmó que la lectura mejora y que se conserva el espacio/alineación de acordes.
- CI del PR #285: SUCCESS (todas las etapas, incluidas pruebas de acordes, diagramas, Firestore Emulator y compatibilidad iPad).
- Último merge: `64067379c4d70c32ad5089cf36498b596e2704ce`.

**Estado de versión y caché tras PR #285:** la etiqueta visible continúa en `v1.6.69` y `sw.js` conserva `cancionero-lab-cache-v168`. PR #285 modificó `index.html` y pruebas, pero no incrementó la versión visible ni el identificador del Service Worker/caché. Por ello, el cambio está integrado en la rama de laboratorio, pero el versionado no refleja aún esta nueva entrega y algunos dispositivos pueden seguir mostrando contenido previo si la navegación no logra actualizar desde red.

**Siguiente trabajo inmediato — mantenimiento de versión/caché (propuesto v1.7.1):**
- Incrementar la etiqueta visible de laboratorio a `v1.7.1`.
- Incrementar el nombre de caché del Service Worker a `cancionero-lab-cache-v169` para forzar una instalación nueva del worker y separar los recursos de esta entrega.
- Revisar la activación/actualización del Service Worker y la recuperación de la versión nueva sin pedir al usuario borrar datos ni desinstalar la PWA.
- Mantener intactos el almacenamiento de canciones, Firestore, autenticación, reglas y datos locales.
- Validar actualización en iPhone y Android antes de dar por cerrada la entrega. No promover a producción sin autorización expresa.

**Siguiente pendiente funcional ya registrado:** completar la validación física de la selección remota de canciones del lector clásico iPad (PR #275–#278, sección 18). La primera prueba consiguió abrir una canción desde Director, pero la conexión de sondeo se perdió posteriormente. Antes de cerrarla se debe confirmar la estabilidad de la selección remota y que las reglas actualizadas de `ipadReaderSelections` estén publicadas únicamente en Firebase de laboratorio.


## 20. Primer inicio: elegir experiencia y conectar cuenta — v1.7.1 (PR #286)

**Estado:** PR #286 abierto como borrador en laboratorio; CI #49625691337 SUCCESS (47/47 pasos). Pendiente de validación manual del usuario. Producción permanece en v1.7.0 y no se modifica.

**Flujo acordado:**
1. En una instalación nueva, la persona elige primero entre **Consultar letras** y **Acompañar con música**.
2. Después se presenta una invitación opcional para **Continuar con Google** o **Omitir por ahora y continuar como invitado**.
3. Si Google autentica correctamente, se registra esa elección y se entra al catálogo. Se reutiliza el flujo actual de autenticación/vinculación para conservar la sesión anónima y su UID cuando corresponda.
4. Si se omite, se registra la decisión y se entra como invitado. La invitación no vuelve a aparecer en los siguientes inicios.
5. Si Google no completa el acceso, la pantalla permite volver a intentarlo o continuar como invitado.
6. La invitación no se muestra a usuarios que ya tenían una experiencia guardada o preferencias de instalaciones anteriores. Cambiar la experiencia desde Ajustes sigue mostrando únicamente el selector de experiencia; no vuelve a abrir la invitación de cuenta.
7. Si ya existe una sesión Google verificada, no se muestra la invitación.

**Alcance y salvaguardas:** no se cambia la autenticación existente, el acceso anónimo, las reglas Firestore, los permisos, los datos de canciones, el catálogo, Mi Set ni las vistas Director/Músico/Proyección/Lectura. La pantalla de cuenta es opcional y se presenta solo durante la configuración inicial de una instalación nueva.

**Versión de laboratorio:** v1.7.1; caché PWA cancionero-lab-cache-v169. Se renueva la caché para que la nueva entrega active un Service Worker distinto, sin borrar almacenamiento ni datos locales.

**Validación manual pendiente:** instalación nueva en iPhone/Android para probar ambos caminos (Google y omitir); reinicio de la PWA para confirmar que no reaparece la invitación; prueba de usuario existente para confirmar que no se interrumpe con una pantalla nueva; cambio de experiencia desde Ajustes sin invitación adicional. CI #49625691337 validó Firestore Emulator, autenticación Google, selector de experiencia, pantalla de bienvenida, catálogo, ajustes, aislamiento de almacenamiento y sintaxis de JavaScript.


## 14. Sitio público independiente y posicionamiento orgánico

**Estado:** primera versión implementada en la rama `feature/public-site-seo-lab`; pendiente CI, integración y validación visual en laboratorio.

- Se crea `/presentacion/` como sitio público estático independiente de la PWA, servido bajo GitHub Pages gratuito en el laboratorio.
- Identidad principal: **Cancionero**. Descriptor SEO: **Himnario y Estribillero de la Iglesia de Dios Séptimo Día**.
- Presenta los 365 himnos del Himnario ID7 y los 321 estribillos de Dulces Alabanzas (686 cantos en total), junto con búsqueda, lectura, acordes, tonos, Mi Set y funciones de Director, Músicos y Proyección.
- Incluye metadatos SEO en español, canonical, Open Graph, datos estructurados `SoftwareApplication` y sitemap XML.
- Los CTA conducen exclusivamente a la PWA estable de producción: `https://alda-creator.github.io/cancionero/`.
- No registra otro Service Worker, no declara un manifest PWA y no cambia archivos de la aplicación, Firebase, Firestore, autenticación, catálogo ni producción.
- Publicación de laboratorio prevista en: `https://alda-creator.github.io/cancionero-pruebas/presentacion/`.
- CI dedicada: `tests/public-site-seo.test.js` y `.github/workflows/public-site-seo.yml`.
- Pendiente: revisión visual móvil/escritorio, verificar rutas de imagen y sitemap publicados, y configurar Google Search Console con propiedad URL-prefix cuando la página esté validada.
- La presentación móvil ya existente dentro de la PWA (PR #264) se conserva; es distinta de este sitio público SEO.
