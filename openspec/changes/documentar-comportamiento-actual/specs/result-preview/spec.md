# Spec Delta

## Purpose

Ofrece una representación visual del documento y del resultado, y permite abrir
el PDF final real en un visor navegable antes de descargarlo.

## ADDED Requirements

### Requirement: Cuadrícula de miniaturas del documento

El sistema SHALL mostrar una miniatura por cada página del documento original,
identificada por su número y con un estado visual claro de marcada o no marcada.

#### Scenario: Documento de varias páginas

- **WHEN** se abre un PDF de diez páginas
- **THEN** la cuadrícula muestra diez miniaturas numeradas de la 1 a la 10

#### Scenario: Página marcada

- **WHEN** la persona usuaria marca una página en modo Extraer
- **THEN** su miniatura muestra el estado «Conservar» y un indicador de selección

#### Scenario: Página marcada para quitar

- **WHEN** la persona usuaria marca una página en modo Quitar
- **THEN** su miniatura muestra el estado «Quitar» y un indicador de eliminación

### Requirement: Carga perezosa de miniaturas

El sistema SHALL generar las miniaturas bajo demanda y SHALL reutilizar las ya
generadas para el mismo documento, sin bloquear la interfaz.

#### Scenario: Desplazamiento por un documento largo

- **WHEN** la persona usuaria se desplaza por un PDF extenso
- **THEN** las miniaturas visibles se van generando y las lejanas permanecen como marcadores de carga

#### Scenario: Miniatura ya generada

- **WHEN** una página aparece de nuevo en la cuadrícula o en el resumen del resultado
- **THEN** el sistema reutiliza la imagen generada en lugar de volver a crearla

### Requirement: Resumen visual del PDF final

El sistema SHALL mostrar una tira con las primeras páginas del resultado y el
número total, indicando la correspondencia con el documento original.

#### Scenario: Resultado de tres páginas

- **WHEN** el PDF final tiene tres páginas
- **THEN** el resumen muestra tres miniaturas numeradas del 1 al 3 e indica el total de páginas

#### Scenario: Resultado con muchas páginas

- **WHEN** el PDF final supera las 60 páginas
- **THEN** el resumen muestra las primeras 60 y un contador con las restantes

### Requirement: Vista previa del PDF final real

El sistema SHALL abrir en un diálogo el PDF final generado, no una
reconstrucción aproximada, y SHALL mostrar su nombre de archivo y el total de
páginas.

#### Scenario: Abrir la vista previa

- **WHEN** la persona usuaria pulsa «Vista previa» con un resultado válido
- **THEN** se abre un diálogo con la primera página del PDF que se descargará y el nombre del archivo

#### Scenario: Navegar entre páginas

- **WHEN** la persona usuaria pulsa «Siguiente», «Anterior» o las flechas del teclado
- **THEN** el visor muestra la página correspondiente y actualiza el indicador «Página X de Y»

#### Scenario: Límites de navegación

- **WHEN** la persona usuaria está en la primera o en la última página
- **THEN** el botón que saldría del documento aparece deshabilitado

### Requirement: Controles y cierre de la vista previa

El sistema SHALL permitir cerrar la vista previa con el botón de cierre, con
`Escape` o pulsando fuera del diálogo, y SHALL ofrecer la descarga desde el
propio visor.

#### Scenario: Cerrar con Escape

- **WHEN** la vista previa está abierta y la persona usuaria pulsa `Escape`
- **THEN** el diálogo se cierra y vuelve al editor

#### Scenario: Descargar desde el visor

- **WHEN** la persona usuaria pulsa «Descargar» dentro de la vista previa
- **THEN** se descarga el mismo PDF que se está visualizando

### Requirement: Accesibilidad y foco de la vista previa

El sistema SHALL comportarse como un diálogo modal: SHALL bloquear el
desplazamiento de fondo, SHALL mantener el foco dentro del diálogo y SHALL
devolverlo al control que lo abrió al cerrarse.

#### Scenario: Apertura con teclado

- **WHEN** la persona usuaria abre la vista previa desde el teclado
- **THEN** el foco se coloca en el botón de cierre y el resto de la página queda inerte

#### Scenario: Cierre y retorno del foco

- **WHEN** la persona usuaria cierra la vista previa
- **THEN** el foco vuelve al botón «Vista previa» del editor

### Requirement: Adaptación y errores del visor

El sistema SHALL ajustar la página al espacio disponible sin recortarla y SHALL
mostrar estados de carga y error comprensibles.

#### Scenario: Ventana estrecha

- **WHEN** la vista previa se abre en una pantalla pequeña
- **THEN** la página se escala para caber completa y los controles siguen siendo utilizables

#### Scenario: Error al mostrar una página

- **WHEN** una página del PDF final no se puede renderizar
- **THEN** el visor muestra un mensaje de error sin cerrar el diálogo
