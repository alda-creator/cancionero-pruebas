# Firebase · entorno de pruebas

## Proyecto y límites

- Proyecto de Firebase: **cancionero-pruebas**.
- Repositorio: `alda-creator/cancionero-pruebas`.
- Rama publicada de laboratorio: `seguridad-firestore-catalogo-oficial`.
- Reglas versionadas: `firestore.rules`.
- Este documento describe exclusivamente el entorno de laboratorio. **No aplicar estas instrucciones al proyecto productivo** ni copiar reglas entre proyectos sin una revisión y autorización separadas.

## Autenticación

La aplicación puede iniciar con Firebase Authentication anónimo para habilitar la lectura y el funcionamiento inicial. La sesión anónima por sí sola **no concede permisos de escritura**.

Para crear o editar canciones comunitarias se requiere una cuenta Google vinculada a la sesión y con correo verificado. La aplicación usa el flujo de autenticación Google mediante ventanas emergentes; el comportamiento de inicio/cierre de sesión debe validarse en la PWA y Safari de iPhone.

En Firebase Console, proyecto **cancionero-pruebas** → Authentication → Sign-in method, deben estar habilitados los proveedores que utiliza la aplicación:
- **Anonymous**, para el arranque y lectura pública.
- **Google**, para la identidad de quienes pueden editar contenido comunitario.

## Permisos vigentes definidos en `firestore.rules`

| Operación | Visitante sin sesión | Sesión anónima | Google verificado | Administrador |
|---|---:|---:|---:|---:|
| Leer `songs` | Sí | Sí | Sí | Sí |
| Crear canción comunitaria | No | No | Sí | Sí |
| Editar canción comunitaria | No | No | Sí | Sí |
| Crear o modificar canciones oficiales | No | No | No | Sí |
| Eliminar canciones | No | No | No | Sí |
| Leer o escribir otras colecciones no autorizadas | No | No | No | No |

La comprobación de administrador en las reglas exige una identidad Google con correo verificado y el correo administrativo configurado en `firestore.rules`. La lista administrativa declarada en la aplicación debe mantenerse coherente con esa configuración.

### Canal de selección remota del lector clásico para iPad

La colección `ipadReaderSelections/{roomCode}` es una excepción limitada para el seguimiento remoto del lector clásico:

- El lector puede realizar únicamente una lectura puntual (`get`) del documento cuyo ID coincide con su código de sala de cuatro caracteres. No necesita iniciar sesión.
- No se permite listar la colección (`list`) ni escribir desde el lector.
- Crear, actualizar y eliminar el documento requiere que la sesión autenticada sea propietaria de `liveRooms/{roomCode}`.
- El documento contiene solo `roomCode`, `songId` y `updatedAt`; no contiene letras, acordes, perfiles ni datos personales.
- La selección se elimina al cerrar la sala. El Director sigue usando PeerJS para Músico y Proyección; este canal no reemplaza esas conexiones.

Esta excepción no abre acceso a otras colecciones. Las reglas de `songs`, `liveRooms` y `livePresence` conservan sus condiciones específicas.


Las reglas protegen el catálogo oficial mediante los identificadores reservados `official_*`, el campo `isOfficial` y la metadata `officialCatalog`. También comprueban el estado anterior y posterior al editar, para impedir que una canción comunitaria se convierta en oficial mediante una actualización.

**Importante:** las reglas del repositorio son la versión propuesta/versionada; no constituyen por sí solas evidencia de qué reglas están publicadas actualmente en Firebase Console. Antes de cualquier publicación o cambio, comparar explícitamente las reglas activas del proyecto correcto con el archivo del repositorio. No publicar reglas de laboratorio en producción.

## Colección y datos

La aplicación utiliza la colección `songs` para el catálogo compartido. Las reglas deniegan el acceso a cualquier otra colección o documento que no esté expresamente autorizado. La lectura de canciones es pública; por tanto, no almacenar contraseñas, datos personales ni información privada en los documentos del cancionero.

## Funcionamiento sin conexión

La aplicación conserva una copia local de las canciones. Si se guarda o elimina una canción sin conexión o antes de completar la autenticación, la operación debe permanecer en la cola local y reintentarse al recuperar conexión y autenticación. Al abrir por primera vez sin conexión solo estarán disponibles las canciones que ya se hayan descargado o guardado en ese dispositivo.

La persistencia local de Firestore y el almacenamiento offline propio de la aplicación son mecanismos distintos. Cualquier cambio de reglas, autenticación o sincronización debe conservar el almacenamiento local, la cola pendiente y la protección contra duplicados. No borrar datos del sitio, IndexedDB ni almacenamiento local como procedimiento de prueba.

## Pruebas automatizadas

El flujo de integración ejecuta:
- Contrato estructural de las reglas (`tests/firestore-rules-contract.test.js`).
- Pruebas de permisos contra Firestore Emulator (`tests/firestore-rules/test.cjs`).
- Pruebas del flujo de autenticación Google (`tests/google-auth-flow.test.js`).

Las pruebas del emulador comprueban lectura pública, bloqueo de escritura anónima, escritura comunitaria por Google verificado, protección de documentos oficiales, eliminación exclusiva del administrador y denegación de otras colecciones. Estas pruebas verifican el código de reglas en el emulador; no inspeccionan ni modifican las reglas activas de Firebase Console.

## Identificación privada de músicos (v1.6.0 · propuesta de laboratorio)

La presencia en vivo utiliza dos colecciones nuevas y separadas del catálogo:

- `liveRooms/{roomCode}`: UID del Director, código de sala, Peer ID y marca de actualización. No guarda nombre, foto ni correo del Director.
- `livePresence/{presenceId}`: UID, nombre visible, URL de fotografía, tipo de identidad (Google o invitado), código de sala, Peer ID y marca de actualización. El documento se identifica por el Peer ID de cada sesión, por lo que una cuenta puede conectarse desde más de un dispositivo. No guarda correo electrónico ni credenciales.

Cada músico solo puede crear, actualizar o borrar documentos de presencia cuyo campo `uid` coincide con su propio UID; el ID del documento es el Peer ID de esa sesión para permitir varios dispositivos simultáneos. Para perfiles Google, las reglas exigen que el nombre y la fotografía coincidan con los claims firmados `name` y `picture` del token de Firebase. Una sesión anónima solo puede publicar un alias de invitado sin fotografía.

La lectura de un perfil individual se concede únicamente al usuario propietario del documento de sala correspondiente. Se bloquean los listados de ambas colecciones y cualquier acceso a colecciones no declaradas. El Director verifica que UID, Peer ID y código de sala correspondan a la conexión PeerJS recibida.

La identificación es complementaria: si Firestore no está disponible, la conexión PeerJS y la sincronización musical deben continuar y el Director mostrará al músico como no identificado. La presencia se elimina al salir del rol correspondiente cuando hay conexión. No modifica `songs`, IndexedDB, la cola offline ni las reglas de edición/eliminación del catálogo.

**Publicación:** el merge del repositorio no publica por sí solo reglas en Firebase Console. Antes de activar esta función en la PWA de laboratorio, desplegar y verificar estas reglas únicamente en el proyecto `cancionero-pruebas`. Nunca copiarlas a producción.
