# Social Media Studio

Pídele a Claude un Reel, un anuncio, un carrusel o una capa animada, para la marca que quieras, y recibe el archivo listo para subir.

![Video de ejemplo, estilo ancla](docs/ejemplos/ancla.gif)

## Qué hace

| Pides | Recibes |
| --- | --- |
| Video de lanzamiento, promoción o producto | MP4 a 60 fps con música original, en 9:16, 4:5, 1:1, 16:9 o 2:3 |
| Post o carrusel | PNG numerados |
| Rótulo, botón de seguir o etiqueta de descuento | Video transparente para CapCut, Premiere o DaVinci |
| Textos, guiones, calendario, estrategia | Respuesta basada en 123 guías incluidas |

La marca se define en cada pedido: nombre, colores, logo, fuente y fotos.

## Instalar

Necesitas [Claude Code](https://claude.com/claude-code), [Node 22.19 o superior](https://nodejs.org), [FFmpeg](https://ffmpeg.org/download.html) y Google Chrome.

```bash
git clone https://github.com/lyleay/social-media-studio
cd social-media-studio
npm install
npm run estudio doctor
claude
```

Las 5 skills propias se activan al abrir la carpeta. Claude Code te preguntará si confías en ella y si quieres instalar el plugin oficial de HyperFrames, que agrega edición de metraje, subtítulos y unos 450 efectos. Acepta para tener todo.

<details>
<summary>Usarlo como plugin desde cualquier carpeta</summary>

```text
/plugin marketplace add lyleay/social-media-studio
/plugin install social-media-studio@social-media-studio
```

La primera vez, Claude instala las dependencias dentro del plugin.

Las 123 guías se consultan solo cuando hacen falta. Si prefieres tenerlas como skills activas, aunque ocupan mucho contexto:

```text
/plugin install biblioteca-social@social-media-studio
/plugin install linkedin-charlie@social-media-studio
```

</details>

## Pedir algo

> Video estilo ancla para Nómada, app de rentas cortas. Verde #0E7C5A y crema, logo adjunto. 9:16. Cierra con "Renta sin aval".

> Anuncio 9:16: corte y barba de $350 a $245, solo este sábado. Barbería Norte, negro y dorado.

> Carrusel para LinkedIn: 5 errores al declarar impuestos como freelancer.

Hay más en [recetas](docs/recetas.md).

## Los dos estilos de video

**Ancla.** El símbolo de la marca no se mueve. El mundo cambia detrás en cada golpe de la música, acelera, hace una pausa y revela el nombre.

![Escenas del estilo ancla](docs/ejemplos/ancla.png)

**Historia.** Un producto viaja por toda la película: aparece, se compra, el botón se vuelve la pantalla, la confirmación se vuelve multitud y termina en la marca.

![Escenas del estilo historia](docs/ejemplos/historia.png)

Las marcas de los ejemplos son ficticias.

## Sin Claude

Cada pieza es un `brief.json`. También puedes editarlo a mano:

```bash
node scripts/estudio.mjs nuevo mi-anuncio --plantilla ancla   # o historia, oferta, capa, carrusel, post
node scripts/estudio.mjs revisar proyectos/mi-anuncio         # cuadros para revisar
node scripts/estudio.mjs render proyectos/mi-anuncio --formato 9:16
```

Los campos están en [escenas.md](.claude/skills/video-motion/references/escenas.md).

## Guías

- [Qué hace cada una de las 123 skills y cómo pedirla](docs/skills.md)
- [Recetas por tipo de publicación](docs/recetas.md)
- [Las 10 herramientas de motion evaluadas](docs/herramientas.md)
- [Cómo se dirigen los videos](.claude/skills/video-motion/references/direccion.md)

## Límites

- No publica en tus redes. Entrega archivos y textos.
- No genera video ni voz con IA por sí solo. Escribe los prompts para Veo, Kling, HeyGen o ElevenLabs, y tú usas tu cuenta.
- La telemetría de HyperFrames viene desactivada.

## Licencia

MIT para el código propio. Las skills, la fuente y las dependencias conservan la suya: ver [CREDITOS.md](CREDITOS.md).
