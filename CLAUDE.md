# Social Media Studio

Herramienta para crear contenido de redes sociales de cualquier marca. Responde en el idioma de la persona.

- Todo pedido de contenido empieza por la skill `estudio`.
- Los trabajos van en `proyectos/<nombre>/`, que git ignora. No subas material de clientes.
- `local/` es material de terceros sin licencia. Nunca lo publiques.
- No edites `library/`: son copias. Se actualizan según `CREDITOS.md`.
- Los estilos de video viven en `motor/estilos/`, un archivo por estilo. Toda escena nueva se agrega a `VIDEO` en `scripts/estudio.mjs` y a `escenas.md`.
- Después de cambiar `motor/` o `scripts/`: `npm test`, y revisa cuadros de una plantilla en 16:9 y 9:16.
- El motor debe ser determinista: nada de reloj ni azar sin semilla.
