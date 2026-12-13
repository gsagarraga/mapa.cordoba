# Arquitectura · Mapa interactivo de Córdoba

## Entrada y datos

index.html incluye el SVG y carga con Promise.all nueve archivos de data/ antes de ejecutar initApp. Si una petición falla, showLoadError muestra un aviso.

## Componentes y dependencias

Las series se distribuyen entre pbr.json, censo.json, matricula.json, salud.json, vitales.json, empleo.json, sociodemo.json, mercadolaboral.json y condvida.json. La estructura varía por tema. lib/ incluye recursos de exportación.

## Verificación de extremo a extremo

Compará tabla, mapa e informe para el mismo departamento, año e indicador. Probá la exportación y simulá la ausencia de una serie.

[Volver al proyecto](README.md)
