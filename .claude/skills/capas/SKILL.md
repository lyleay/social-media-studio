---
name: capas
description: Crea capas animadas con fondo transparente para poner encima de otro video en CapCut, Premiere, DaVinci o After Effects. Úsala para rótulos con nombre, botón de seguir o suscribirse, y etiquetas de precio o descuento.
---

# Capas transparentes

`RAIZ` es la carpeta tres niveles arriba de esta skill.

1. `node RAIZ/scripts/estudio.mjs nuevo <nombre> --plantilla capa`.
2. Deja en `escenas` solo la capa que necesitas, una por proyecto, para que se pueda mover con libertad en el editor. La marca usa los mismos campos que `../video-motion/references/escenas.md`.

| Capa | Campos |
| --- | --- |
| `tercio` | `nombre`, `cargo`, `segundos` |
| `boton` | `texto`, `despues`, `segundos` |
| `etiqueta` | `grande`, `texto`, `segundos` |

3. `revisar`, mira los cuadros, y luego `node RAIZ/scripts/estudio.mjs render proyectos/<nombre>`.

Sale en MOV ProRes 4444, el más compatible con editores. `--contenedor webm` pesa mucho menos y sirve para web. Un MP4 no guarda transparencia. No llevan música.

Para subtítulos sincronizados o cortar el fondo de una persona, usa el plugin `hyperframes`.
