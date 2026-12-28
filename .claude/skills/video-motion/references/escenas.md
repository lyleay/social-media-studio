# brief.json

```json
{
  "tipo": "video",
  "marca": {
    "nombre": "Voltio",
    "simbolo": { "trazo": "M58 6 L20 56 ...Z", "caja": [0, 0, 100, 100] },
    "colores": { "claro": "#FFF6EE", "oscuro": "#17100E", "principal": "#FF5A36", "secundario": "#FFB59E", "acento": "#D7FF3E" },
    "fuente": "recursos/Marca.woff2"
  },
  "bpm": 128, "fps": 60, "formatos": ["9:16", "16:9"], "musica": true,
  "producto": { "nombre": "Botella 750", "detalle": "Acero térmico", "precio": "$450", "imagen": "recursos/botella.png" },
  "escenas": [{ "tipo": "trama", "golpes": 1 }]
}
```

- `simbolo`: `trazo` es el `d` de un SVG y `caja` su viewBox (`grosor` si es de línea). O `{"imagen": "recursos/logo.png"}`, que se tiñe de un color; `"original": true` conserva sus colores. Un trazo da el mejor resultado en `ondas`. Sin símbolo se usa la inicial.
- `fuente` es opcional (Inter por defecto). `musica`: `true`, `false` o un archivo.
- Duración: `golpes` (a 128 BPM, 1 = 0.47 s) o `segundos`.
- Formatos: `16:9`, `9:16`, `4:5`, `1:1`, `2:3`, `1.91:1`.
- Casi todas aceptan `fondo` y algunas `color`: `claro`, `oscuro`, `principal`, `secundario`, `acento` o un hex. El color del texto se elige solo por contraste.

## Mundos del estilo ancla

| Escena | Campos |
| --- | --- |
| `trama` | puntos que fluyen |
| `chat` | `mensajes` (2) |
| `foto` | `imagen` opcional; se vuelve tramado con los colores de la marca |
| `plano` | retícula de construcción del logo |
| `rodillo` | `valores`, `unidad`, `elegido` (índice) |
| `titular` | `texto` corto, gigante |
| `ondas` | el contorno del símbolo se expande |
| `fila` | `palabras` (6): los pasos |
| `pila` | `palabras` (5): idiomas, sabores, ciudades |
| `mosaico` | `texto` |
| `teclas` | el símbolo es una tecla |
| `ficha` | `lineas` (3) |
| `pausa` | silencio |
| `cierre` | `lema`, `cta` |

## Historia de producto

| Escena | Campos | Golpes |
| --- | --- | --- |
| `producto` | `titular` (usa `producto`) | 5 |
| `accion` | `titulo`, `filas` (hasta 3: `[etiqueta, antes, después]`), `boton` | 6 |
| `confirmacion` | `texto` | 2.5 |
| `conteo` | `hasta`, `etiqueta` | 6 |
| `celebracion` | `texto` | 4 |
| `bandas` | `lema`, `cta` | 6 |

## Promoción

| Escena | Campos | Golpes |
| --- | --- | --- |
| `texto` | `texto`, `px` | 3 |
| `oferta` | `antes`, `grande`, `texto` | 4 |
| `lista` | `titulo`, `puntos` (hasta 5) | 5 |
| `imagen` | `imagen`, `texto` | 4 |
