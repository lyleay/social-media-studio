---
name: estudio
description: Punto de entrada para crear contenido de redes sociales. Úsala cuando pidan un video, Reel, TikTok, Short, anuncio, promoción, lanzamiento, post, carrusel, historia, miniatura, capa u overlay, o una campaña completa para cualquier marca. Elige la herramienta, reúne los datos de la marca y dirige el trabajo hasta el archivo final.
---

# Estudio

`RAIZ` es la carpeta tres niveles arriba de esta skill (contiene `scripts/`, `motor/` y `library/`). Usa rutas absolutas.

## 1. Entiende el pedido

La marca cambia en cada pedido. Saca del mensaje: marca, qué se anuncia, para quién, red, objetivo y acción final. Si dan un sitio, un logo o fotos, míralos antes de elegir colores.

Pregunta solo lo que cambie el resultado y no puedas deducir, en un único mensaje. Si falta el logo, usa la inicial y dilo. Nunca inventes precios, cifras, reseñas ni fechas: pídelos o deja la escena fuera.

## 2. Elige el camino

| Piden | Usa |
| --- | --- |
| Comercial de un producto, evento o reserva, con compra animada | skill `historia-producto` |
| Video de marca, lanzamiento, promoción, demo de software, anuncio animado | skill `video-motion` (seis estilos) |
| Post, carrusel, historia fija, cita, dato | skill `piezas-estaticas` |
| Rótulo, botón de seguir o etiqueta para poner sobre otro video | skill `capas` |
| Texto del post, guion, ganchos, hashtags, calendario, estrategia, métricas | skill `biblioteca` |
| Editar metraje, subtítulos, voz, avatar, mapas, 3D, rehacer un video | plugin `hyperframes` |
| Muchos videos desde datos, o un proyecto React existente | Remotion (`npx skills add remotion-dev/skills`; revisa su licencia si la empresa tiene más de 3 personas) |
| Explicación matemática o técnica | Manim, instalado aparte |

Un pedido puede usar varios. Orden normal: mensaje y gancho, pieza visual, texto del post.

## 3. Formato por red

| Red | Formato | Duración de video |
| --- | --- | --- |
| Reels, TikTok, Shorts, historias | 9:16 | 7 a 30 s |
| Feed de Instagram y Facebook | 4:5 | 6 a 15 s |
| LinkedIn | 4:5 o 1:1 | 10 a 30 s |
| X, YouTube, web | 16:9 | 9 a 30 s |
| Pinterest | 2:3 | imagen o 6 a 15 s |

## 4. Entrega

Mira siempre los cuadros antes de entregar. Entrega la ruta del archivo, el texto del post y lo que supusiste. Publicar lo decide la persona: no conectes cuentas ni publiques sin que lo pida.
