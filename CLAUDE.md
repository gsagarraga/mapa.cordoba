# Contexto para Claude · Mapa interactivo de Córdoba

Explorador de indicadores económicos, sanitarios, educativos y demográficos de los 26 departamentos de Córdoba.

En un proyecto de Claude Chat, consultá [AGENTS.md](AGENTS.md), [ARCHITECTURE.md](ARCHITECTURE.md) y [CHANGELOG.md](CHANGELOG.md) junto con los archivos de la tarea. Si faltan cambios recientes, comprobá qué rama y archivos se sincronizaron.

Conservá las claves de los 26 departamentos. Verificá el año, la unidad y la definición de cada variable. Distinguí un valor cero de un dato ausente.

Cuando propongas cambios desde el chat, distinguí el código sugerido de los cambios ya guardados en GitHub. Las tareas de [TODO.md](TODO.md) son propuestas.

## Control de publicación

Ejecutá `python3 tests/sitio.py` antes de integrar cambios. Verifica metadatos, dependencias locales, sintaxis JavaScript y los controles de datos disponibles. Si cambia la interfaz, renová `docs/vista.webp` desde la portada pública y revisá el teclado y el ancho móvil.
