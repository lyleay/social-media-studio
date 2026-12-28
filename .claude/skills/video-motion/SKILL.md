---
name: video-motion
description: Crea videos de motion design para redes, para cualquier marca, con música y render MP4. Úsala para lanzamientos, promociones, anuncios animados, Reels o TikToks gráficos, revelación de logo y videos con transiciones al ritmo. Tiene dos estilos, "ancla" (el símbolo queda fijo mientras cambia el mundo) e "historia" (un producto viaja de escena en escena).
---

# Video motion

`RAIZ` es la carpeta tres niveles arriba de esta skill. Si falta `RAIZ/node_modules`, ejecuta `npm install` ahí. Requiere Node 22.19+, FFmpeg y Chrome.

## Elige el estilo

- **`ancla`**: marca, app, lanzamiento, identidad. Muchas ideas cortas, un solo símbolo que no se mueve. Unos 9 s.
- **`historia`**: producto, tienda, evento, SaaS. Se ve qué es, qué se hace y qué se logra. Unos 14 s.
- **`oferta`**: precio y urgencia. Unos 9 s.

Lee `references/direccion.md` antes de diseñar y `references/escenas.md` para los campos de cada escena.

## Trabajo

1. `node RAIZ/scripts/estudio.mjs nuevo <nombre> --plantilla ancla|historia|oferta` crea `proyectos/<nombre>/brief.json` en la carpeta actual.
2. Reescribe el brief para la marca: colores, símbolo, textos y escenas. No entregues la plantilla con otro nombre: cada mundo debe decir algo de esa marca. Copia imágenes y logos a `recursos/` y refiérelos como `recursos/archivo.png`.
3. `node RAIZ/scripts/estudio.mjs revisar proyectos/<nombre> --fino` saca tres cuadros por escena en `revision/`. Ábrelos y míralos: texto cortado, contraste, encimados, cifras que no cuadran, saltos entre escenas.
4. Corrige y repite. Revisa cada formato que vayas a entregar.
5. `node RAIZ/scripts/estudio.mjs render proyectos/<nombre> --formato 9:16,16:9 --calidad looks` deja los MP4 en `salida/`. Usa `draft` para pruebas y `delivery` para el máster. Lánzalo en segundo plano si son varios formatos.
6. Comprueba duración y tamaño con `ffprobe` y mira un par de cuadros del MP4.

`ver` abre la vista previa. Para una escena que no existe, agrégala en `RAIZ/motor/motor.js` (objeto `M`) y en la lista `VIDEO` de `RAIZ/scripts/estudio.mjs`: recibe `(g, t, d, s)` y dibuja solo a partir de `t`. Si el pedido es metraje real, subtítulos o 3D, usa el plugin `hyperframes`.

## Límites

- El conteo, los precios y "se agotó" son afirmaciones: úsalos solo con datos que te dieron.
- La música es sintetizada y original. Para otra pista, pon el archivo en `recursos/` y `"musica": "recursos/pista.mp3"`; la persona debe tener los derechos.
- No copies marcas, escenas ni textos de los videos de referencia. Se toma el ritmo, no el contenido.
- Si existe `RAIZ/local/atlas-stripe-motion`, es material de un tercero sin licencia: sirve como consulta local, nunca se publica.
