# Mapa interactivo de Córdoba

[Abrir el proyecto](https://gsagarraga.github.io/mapa.cordoba/) · [Más proyectos de Gonzalo Sagarraga](https://gsagarraga.github.io/)

Explorador de indicadores económicos, sanitarios, educativos y demográficos de los 26 departamentos de Córdoba.

Elegí una variable, compará dos departamentos y consultá el informe de uno de ellos.

## Vista local

Desde la raíz del repositorio, ejecutá `python -m http.server 8000 --bind 127.0.0.1` con Python 3 y abrí [la portada](http://127.0.0.1:8000/). En Windows también podés usar `py` en lugar de `python`. Algunos recursos externos pueden requerir conexión.

## Mantenimiento

- [Arquitectura y recorrido de los datos](ARCHITECTURE.md)
- [Guía de cambios y pruebas](AGENTS.md)
- [Contexto para Claude](CLAUDE.md)
- [Historial](CHANGELOG.md) y [tareas propuestas](TODO.md)


## Vista de escritorio

[![Vista de Mapa interactivo de Córdoba](docs/vista.webp)](https://gsagarraga.github.io/mapa.cordoba/)

## Verificación local

Ejecutá `python3 tests/sitio.py` desde la raíz antes de publicar. Requiere Python 3 y Node.js.
