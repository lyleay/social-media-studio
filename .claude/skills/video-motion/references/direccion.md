# Dirección

Cada estilo parte de un video de referencia. Se toma su estructura y su ritmo; las escenas, textos, música y código son propios.

| Estilo | Referencia |
| --- | --- |
| `ancla` | [@realAbsham](https://x.com/realAbsham/status/2136704179720888572) |
| `historia` | [@atlastwts](https://x.com/atlastwts/status/2135113217105895428) |
| `resplandor` | [@aygramm_](https://x.com/aygramm_/status/2135124602020131203) |
| `rebote` | [@damianonotes](https://x.com/damianonotes/status/2135144344218734999) |
| `demo` | [@timkochjar](https://x.com/timkochjar/status/2092278549679886507) |
| `senal` | [@dariosolenne](https://x.com/dariosolenne/status/2135740902488367312) |

## Estilo "ancla"

Una sola idea sostiene todo: el símbolo ocupa el mismo punto y el mismo tamaño en cada cuadro. Solo cambia de color para leerse.

| Tramo | Golpes a 128 BPM | Qué pasa |
| --- | --- | --- |
| Montaje | 1 por mundo (0.47 s), 10 a 12 mundos | Corte seco en el golpe. Cada mundo se mueve por dentro. |
| Ráfaga | 1/4 por mundo (0.12 s), 4 mundos | Aceleración justo antes del final. |
| Pausa | 1 | Todo desaparece. Queda el símbolo solo. |
| Cierre | 4 a 5 | El símbolo se aparta y descubre el nombre. Se queda quieto. |

- Alterna claro, color y oscuro: nunca dos fondos iguales seguidos.
- Alterna densidad: un mundo lleno (`trama`, `mosaico`, `ondas`), uno vacío (`plano`, `fila`, `ficha`).
- Un mundo, una lectura. Máximo seis palabras visibles, y el sentido llega aunque no se lean todas.
- Cada mundo sale de la marca: lo que dice su cliente (`chat`), sus cifras (`rodillo`), sus pasos (`fila`), sus idiomas o variantes (`pila`), su foto (`foto`).

## Estilo "historia"

Un objeto nunca abandona la pantalla: se transforma.

1. `producto`: entra enorme, se aleja y se abre en abanico.
2. `accion`: la misma tarjeta encaja en un panel. El cursor hace dos clics y cada uno causa algo.
3. `confirmacion`: el botón crece hasta ser el mundo.
4. `conteo`: el círculo de la palomita se encoge y es el primer punto de la multitud.
5. `celebracion`: una cápsula se abre desde el centro.
6. `bandas`: franjas diagonales y marca.

Conserva ese orden: cada escena empieza donde termina la anterior (misma posición y escala). Si quitas `conteo`, pasa de `confirmacion` a `celebracion` o a `cierre`. Si no hay cifra real, quítala.

Adáptalo al negocio: en una app, `accion` es activar una función; en un restaurante, elegir y pedir; en un curso, inscribirse.

## Estilo "resplandor"

Casi todo es oscuridad. Una frase corta cambia de sentido delante de quien mira y un punto de luz une cada escena.

1. `frase`: la parte fija nunca sale. Lo que decía antes se rompe en chispas, se vuelve una caja, alguien escribe y aparece el nuevo final.
2. `rueda`: `palabra` repite `nuevoFinal` sin el punto final; así la palabra y su punto viajan solos a su lugar.
3. `carrusel`: el punto se abre en la primera tarjeta y luego en una galería. Es donde se ven los productos: usa fotos reales.
4. `inundacion`: el punto llena la pantalla de luz y queda la marca.

La frase debe tener contraste verdadero: "Mudarse empieza con cajas." → "Mudarse empieza con un clic." Un solo color cálido o saturado como `principal`, `oscuro` muy profundo. A 100 BPM, con `"ambiente": "calido"`.

## Estilo "rebote"

La pelota es la protagonista: levanta las palabras, se vuelve el fondo y acaba como punto final del nombre.

- Una frase muy corta repartida en órdenes: "Sal a jugar", "Salta", "Elige cancha", "Junta puntos".
- Colores planos y opuestos en `principal`, `secundario` y `acento`. Nada de degradados.
- `cubos` admite hasta 6 letras. `acordeon`, de 4 a 6 palabras parecidas en largo.
- Usa `mundo` solo si es cierto que llega a varios lugares; `puntos` marca cuáles.
- A 124 BPM, con `"ambiente": "saltos"`.

## Estilo "demo"

El producto trabaja y la cámara lo sigue. Alterna interfaz, frase y seda de color: nunca dos pantallas llenas seguidas.

1. `apertura` → `consulta`: alguien pide algo concreto con sus palabras.
2. `pasos` → `tabla`: se ve el trabajo y luego el resultado. La última columna se llena sola: ahí está el valor.
3. `remarca` → `orbita` → `firma`: qué se evita, con qué se conecta y qué hacer.

Los datos de la tabla son de ejemplo: que se note, y que el total de `resultado` coincida con las filas. Muestra solo funciones que existen. Si hay capturas reales, es mejor el plugin `hyperframes`. Los logos de otras marcas en `orbita` solo si la conexión es real. A 104 BPM, con `"ambiente": "suave"`.

## Estilo "senal"

Tensión y luego claridad: ruido, saturación, una sola señal.

1. `cifra` abre con un dato que cambia (año, precio, versión).
2. `terminales` y `ventanas`: el problema se escribe y queda sepultado.
3. `pixeles`: la imagen central, hecha de signos. Acepta una foto con mucho contraste sobre fondo oscuro.
4. `autoria` → `sello`: quién lo resuelve y un destello de luz.

Minúsculas, frases cortas, sin signos de admiración. A 120 BPM, con `"ambiente": "tecnico"`.

## Para todos

- El primer cuadro ya engancha: nunca negro ni solo el logo.
- Llegadas lentas, salidas limpias. Un texto que aterriza se queda quieto.
- Un acento de color, reservado para lo que importa.
- Una frase para leer necesita 0.5 s más 0.3 s por palabra. El cierre, 2 s o más.
- Se entiende sin sonido.
- En 9:16 el texto vive entre 15% y 65% de la altura; el resto lo tapa la app.
