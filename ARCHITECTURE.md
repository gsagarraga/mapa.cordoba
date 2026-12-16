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

## Descargas vectoriales

Al pedir el primer PDF se cargan lib/pdf-vector.js y lib/pdf-fonts.js. La ficha toma una copia del panel seleccionado y el informe usa informeDocHtml. El mapa traduce los contornos SVG de los 26 departamentos (órdenes M, L, H y V absolutas y relativas), con sus transformaciones. Si cambia el SVG, revisar esos comandos y los selectores de series y tablas.

Las fuentes estáticas MapaPDF se derivan con fontTools de fonts/rubik.woff2 en pesos 400 y 700 (licencia fonts/OFL.txt). Se agregaron los triángulos de comparación y se guardaron los TTF en base64 con anchos en unidades de 1000 y mapas de glifos. El PDF incluye tablas ToUnicode para copiar cifras y texto. html2canvas se reserva para PNG.

Al probar descargas, verificar con pdfimages -list que no haya imágenes, con pdffonts que las dos fuentes estén incrustadas y con pdftotext que se recuperen los datos y tildes. Comprobar el nombre de cada departamento y la continuación de las tablas en hojas A4.
