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
  "bpm": 128, "fps": 60, "formatos": ["9:16", "16:9"], "musica": true, "ambiente": "pulso",
  "producto": { "nombre": "Botella 750", "detalle": "Acero térmico", "precio": "$450", "imagen": "recursos/botella.png" },
  "escenas": [{ "tipo": "trama", "golpes": 1 }]
}
```

- `simbolo`: `trazo` es el `d` de un SVG y `caja` su viewBox (`grosor` si es de línea). O `{"imagen": "recursos/logo.png"}`, que se tiñe de un color; `"original": true` conserva sus colores. Un trazo da el mejor resultado en `ondas`. Sin símbolo se usa la inicial.
- `fuente` es opcional (Inter por defecto). `musica`: `true`, `false` o un archivo. `ambiente` cambia la música generada: `pulso`, `calido`, `saltos`, `suave` o `tecnico`.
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

## Resplandor

| Escena | Campos | Golpes |
| --- | --- | --- |
| `frase` | `inicio`, `fija`, `final`, `pregunta` (lo que se teclea), `nuevoInicio`, `nuevoFinal` | 14 |
| `rueda` | `palabra`, `opciones` (4 a 7) | 8 |
| `carrusel` | `tarjetas`: `[{"titulo", "imagen"}]` (4 a 8) | 10 |
| `inundacion` | `lema`, `cta` | 7 |

## Rebote

| Escena | Campos | Golpes |
| --- | --- | --- |
| `rebote` | `texto` (2 a 4 palabras) | 7 |
| `cubos` | `texto` (hasta 6 letras) | 5 |
| `iconos` | `texto` opcional que cae encima | 7 |
| `moneda` | `texto` (1 o 2 palabras) escrito con puntos | 7 |
| `mundo` | `texto`, `puntos` (`[[latitud, longitud]]`) | 7 |
| `acordeon` | `palabras` (4 a 6) | 1 por palabra |
| `remate` | `lema`, `cta` | 8 |

## Demo

| Escena | Campos | Golpes |
| --- | --- | --- |
| `apertura` | `texto` opcional antes de la marca | 4 |
| `consulta` | `texto`, `ayuda`, `sugerencias` (hasta 4) | 8 |
| `pasos` | `pregunta`, `pasos` (3 a 5), `resultado` | 8 |
| `tabla` | `titulo`, `boton`, `columnas` (3 a 5), `filas` (4 a 7). En la última columna, un número de 0 a 100 se dibuja como barra. En vertical se ven la primera y las dos últimas | 11 |
| `remarca` | `frases` (1 a 4); `*así*` se resalta | 2 por frase |
| `orbita` | `texto`, `elementos`: `[{"texto"}]` o `[{"imagen"}]` (8) | 6 |
| `firma` | `lema`, `cta` | 6 |

## Señal

| Escena | Campos | Golpes |
| --- | --- | --- |
| `cifra` | `texto`, `de`, `a` ("En 202", "6", "7") | 5 |
| `terminales` | `texto`, `lugares` (3 a 5) | 8 |
| `ventanas` | `texto`, `ventanas`: `[{"titulo", "imagen"}]` | 7 |
| `pixeles` | `imagen` o `forma` (`faro`, `ondas`, `llama`, `ruido`, `simbolo`), `texto`, `abajo` | 2 a 5 |
| `autoria` | `texto`, `nombre` | 4 |
| `sello` | `lema`, `cta` | 7 |

## Promoción

| Escena | Campos | Golpes |
| --- | --- | --- |
| `texto` | `texto`, `px` | 3 |
| `oferta` | `antes`, `grande`, `texto` | 4 |
| `lista` | `titulo`, `puntos` (hasta 5) | 5 |
| `imagen` | `imagen`, `texto` | 4 |
