# Auditoría del diccionario de acordes — respaldo oficial de 686 canciones

**Fuente:** `respaldo-laboratorio-686-oficiales.json`, exportación de laboratorio del catálogo oficial.
**Alcance:** 686 documentos; 678 canciones con acordes estructurados y 8 canciones sin acordes estructurados ni líneas de acordes detectables en `rawText`.
**Extracción:** se recorrieron las notas de cada fila de `structuredContent.blocks[].rows[].chords[]`; se conservó la calidad y el bajo de cada símbolo.
**Resultado:** 32,637 apariciones de acordes y 164 símbolos distintos.

## Resultado antes de v1.6.62

- 103 símbolos ya tenían cobertura por formas abiertas, patrones móviles, diagramas extendidos o inversiones registradas.
- 61 símbolos distintos no tenían diagrama y aparecían en el repertorio.
- Los nombres `M7` (mayor séptima) y `2` (add2/add9) se normalizan a las familias equivalentes; no se contabilizan como faltantes independientes cuando la forma correspondiente ya existe.

## Símbolos que se incorporan en v1.6.62

Cada uno recibe dos posiciones candidatas generadas sobre afinación estándar E–A–D–G–B–E. Las pruebas verifican el conjunto de notas del acorde, la nota más grave exigida por la barra, la asignación de dedos y el renderizado de ambos diagramas.

| Símbolo | Apariciones | Canciones |
|---|---:|---:|
| `A#/D` | 8 | 1 |
| `Badd9` | 8 | 2 |
| `Bm/A` | 8 | 3 |
| `C9` | 7 | 1 |
| `Amadd9` | 5 | 1 |
| `Em/D` | 5 | 1 |
| `G6` | 5 | 1 |
| `A6` | 4 | 1 |
| `Am6` | 4 | 1 |
| `Bm/A#` | 4 | 1 |
| `D/A` | 4 | 1 |
| `Em9` | 4 | 1 |
| `F/A` | 4 | 2 |
| `F/D` | 4 | 1 |
| `G/D` | 4 | 1 |
| `G2` | 4 | 1 |
| `Gm/F` | 4 | 1 |
| `Am9` | 3 | 1 |
| `Eb9` | 3 | 1 |
| `F#dim` | 3 | 1 |
| `F#m/D#` | 3 | 1 |
| `F#m/E` | 3 | 1 |
| `Fadd9` | 3 | 2 |
| `Fmadd9` | 3 | 1 |
| `A/E` | 2 | 1 |
| `A9` | 2 | 1 |
| `C/F` | 2 | 1 |
| `C2` | 2 | 1 |
| `D9` | 2 | 2 |
| `E6` | 2 | 1 |
| `G#/G` | 2 | 1 |
| `G/A` | 2 | 2 |
| `G/C` | 2 | 1 |
| `G2/B` | 2 | 1 |
| `A#/C` | 1 | 1 |
| `A#dim` | 1 | 1 |
| `A#m/G` | 1 | 1 |
| `A6/B` | 1 | 1 |
| `Am/G` | 1 | 1 |
| `Am7/C` | 1 | 1 |
| `Bm/G#` | 1 | 1 |
| `Bm9` | 1 | 1 |
| `Bø` | 1 | 1 |
| `C#/B` | 1 | 1 |
| `C#m/B` | 1 | 1 |
| `C/B` | 1 | 1 |
| `C/E` | 1 | 1 |
| `Cm7/D#` | 1 | 1 |
| `D6` | 1 | 1 |
| `D7/F#` | 1 | 1 |
| `Dm/Bb` | 1 | 1 |
| `Dm6` | 1 | 1 |
| `E/D` | 1 | 1 |
| `Em/F` | 1 | 1 |
| `Em6` | 1 | 1 |
| `F#9` | 1 | 1 |
| `F#m/F` | 1 | 1 |
| `F/E` | 1 | 1 |
| `F/G` | 1 | 1 |
| `F9` | 1 | 1 |
| `G#m/G` | 1 | 1 |

## Criterios y límites

- Para acordes slash, la nota después de la barra debe ser la nota más grave del diagrama. Cuando el bajo no forma parte de la tríada/tétrada escrita, se conserva como nota de bajo adicional, sin alterar la fórmula del acorde.
- Las digitaciones son posiciones candidatas verificadas matemáticamente; la comodidad física y la transición entre posiciones todavía requieren validación en guitarra.
- No se modificó ningún contenido de canción, tonalidad original, letra, acorde almacenado, Mi Set, sincronización ni Firebase.
- Los ocho documentos sin acordes no se modifican ni se cuentan como faltantes.
- La lista cubre los símbolos presentes en esta exportación de 686 documentos; no pretende cubrir cualquier acorde que pueda añadirse en canciones futuras.
