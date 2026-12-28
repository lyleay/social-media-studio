---
name: piezas-estaticas
description: Crea imágenes PNG para redes, para cualquier marca. Úsala para posts, carruseles, historias fijas, citas, datos, anuncios de imagen y portadas en 4:5, 1:1, 9:16, 16:9 o 2:3.
---

# Piezas estáticas

`RAIZ` es la carpeta tres niveles arriba de esta skill. Si falta `RAIZ/node_modules`, ejecuta `npm install` ahí.

1. Define el mensaje antes del diseño. Para carruseles, lee `RAIZ/library/social-media-skills/skills/carousel-writer/SKILL.md`; para el gancho, `hook-writer` en la misma carpeta.
2. `node RAIZ/scripts/estudio.mjs nuevo <nombre> --plantilla carrusel` (o `post`).
3. Edita `brief.json`. La marca usa los mismos campos que `../video-motion/references/escenas.md`. Cada lámina es una escena:

| Lámina | Campos |
| --- | --- |
| `portada` | `titulo`, `texto` |
| `punto` | `numero`, `titulo`, `texto` |
| `dato` | `grande`, `texto` (incluye la fuente) |
| `cita` | `texto`, `autor` |
| `llamada` | `titulo`, `texto`, `boton` |

Todas aceptan `fondo`, `imagen` (queda detrás, teñida) y `"adorno": false`.

4. `node RAIZ/scripts/estudio.mjs imagenes proyectos/<nombre>` deja `01.png`, `02.png`… en `salida/<formato>/`.
5. Abre cada PNG y revisa cortes, contraste y ortografía.

Carrusel: portada con la promesa, una idea por lámina, cierre con una sola acción. De 5 a 8 láminas. Citas, datos y testimonios solo si son reales y los dio la persona.

Para una imagen generada con IA (Nano Banana, Ideogram, FLUX), la skill `biblioteca` tiene guías de prompts.
