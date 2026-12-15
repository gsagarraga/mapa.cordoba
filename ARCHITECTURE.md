# Arquitectura · Mapa interactivo de Córdoba

## Entrada y datos

El SVG está en `index.html`. Al iniciar, `initApp` recorre las claves de `definitions` y solicita en paralelo los archivos correspondientes de `data/`. Cada solicitud tiene un límite de 12 segundos. `Promise.allSettled` permite evaluar cada resultado por separado una vez terminadas las solicitudes.

Se comprueban la variable principal, las etiquetas, los años cuando corresponden, la presencia de totales y la estructura de los 26 departamentos. La validación es estructural y no certifica la exactitud de cada valor. Solo las fuentes válidas pasan a `DATASETS`. La primera disponible se usa como predeterminada. Las demás quedan identificadas en los selectores si fallaron.

Las fichas y los informes parciales indican las categorías ausentes. Si un enlace de comparación pide un tema ausente, se muestra un aviso en la vista principal. El botón de reintento recarga la página completa y conserva los parámetros de la URL.

## Componentes y dependencias

Las series se distribuyen entre pbr.json, censo.json, matricula.json, salud.json, vitales.json, empleo.json, sociodemo.json, mercadolaboral.json y condvida.json. La estructura varía por tema. lib/ incluye recursos de exportación.

## Verificación de extremo a extremo

Compará tabla, mapa e informe para el mismo departamento, año e indicador. Probá la exportación y simulá la ausencia de una serie.

[Volver al proyecto](README.md)

## Navegación móvil

El bloque de navegación al final del HTML usa pushState y popstate para cerrar una capa por vez mediante sus controles. Al cambiar esos controles, revisar los selectores de layers y probar el cierre manual y con Atrás.

## Control de publicación

Ejecutá `python3 tests/sitio.py` antes de integrar cambios. Verifica metadatos, dependencias locales, sintaxis JavaScript y los controles de datos disponibles. Si cambia la interfaz, renová `docs/vista.webp` desde la portada pública y revisá el teclado y el ancho móvil.
