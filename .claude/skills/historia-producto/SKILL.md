---
name: historia-producto
description: Crea o adapta un comercial corto de producto en una sola toma continua, donde el producto aparece, se compra, el botón se vuelve la pantalla, la confirmación se vuelve multitud y termina en la marca. Úsala para vender un producto, boletos de un evento, una reserva, un curso o una función de una app, y cuando pidan "como el del zip", "como el de Stripe", un checkout animado o un "se agotó". Entrega MP4 y un HTML que se abre sin internet.
---

# Historia de producto

Película de unos 14 segundos hecha con código y música originales de este repo. `RAIZ` es la carpeta tres niveles arriba de esta skill. Si falta `RAIZ/node_modules`, ejecuta `npm install` ahí.

La compra es simulada: nunca proceses pagos, no presentes cifras inventadas como reales ni sugieras que una marca participa si no es así.

## 1. Elige el camino

- **Misma historia, otra marca**: cambia marca, producto, precio y textos.
- **Otro negocio**: cambia también qué significa cada paso, con la tabla de abajo.
- **Escena que no existe**: agrégala en `RAIZ/motor/estilos/` siguiendo la skill `video-motion`.

| Paso | Escena | Tienda | Evento | Reserva o cita | App o SaaS | Curso |
| --- | --- | --- | --- | --- | --- | --- |
| Aparece | `producto` | el artículo | el boleto | el lugar | la función | el temario |
| Se elige | `accion` | talla, cantidad | zona, boletos | día, personas | interruptor, plan | grupo, horario |
| Se confirma | `confirmacion` | Pedido listo | Nos vemos ahí | Mesa lista | Activado | Inscripción lista |
| Se multiplica | `conteo` | piezas | asientos | citas | tareas | alumnos |
| Se celebra | `celebracion` | Se agotó | Lleno total | Agenda llena | Listo | Cupo lleno |
| Firma | `bandas` | marca y acción | | | | |

`conteo` y "se agotó" afirman algo: úsalos solo con un dato que te dieron. Sin dato, quita `conteo` y celebra con otra frase ("Es tuyo.", "Ya quedó.").

## 2. Hazla

1. `node RAIZ/scripts/estudio.mjs nuevo <nombre> --plantilla historia`
2. Edita `proyectos/<nombre>/brief.json`:

```json
"producto": { "nombre": "Medianoche", "detalle": "12 de abril", "precio": "$600", "imagen": "recursos/cartel.png" },
"escenas": [
  { "tipo": "producto", "golpes": 5, "titular": "Ya hay boletos." },
  { "tipo": "accion", "golpes": 6, "titulo": "Medianoche", "filas": [["Boletos", "1", "2"], ["Total", "$600", "$1,200"]], "boton": "Pagar" }
]
```

`filas` es `[etiqueta, antes, después]`: el primer clic cambia el valor. Comprueba la cuenta: dos piezas deben costar el doble, salvo que haya una promoción que te dieron.

3. `node RAIZ/scripts/estudio.mjs revisar proyectos/<nombre> --fino` y mira los cuadros. Fíjate en el abanico, los dos totales, el botón que crece, la última cifra y el nombre final.
4. Entrega:
   - `node RAIZ/scripts/estudio.mjs render proyectos/<nombre> --formato 9:16,16:9` para los MP4.
   - `node RAIZ/scripts/estudio.mjs html proyectos/<nombre> --formato 16:9` para un solo archivo con reproductor, sonido y barra de tiempo, útil para enseñarlo antes de renderizar.

## Qué la hace funcionar

- Cada escena empieza en la posición y escala donde terminó la anterior. No cambies el orden; sí puedes quitar `conteo`.
- El cursor llega antes de que el botón responda, y cada clic causa algo visible.
- A 125 BPM, los golpes caen en los clics y en la palomita. Si cambias la duración, usa múltiplos de medio golpe.
- La marca final queda quieta al menos dos segundos.
