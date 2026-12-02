# Spec Delta

## Purpose

Define cómo la persona usuaria marca páginas mediante texto o miniaturas, cómo
se validan los números y cómo se mantiene una única selección coherente entre el
campo de texto, la cuadrícula y el resultado.

## ADDED Requirements

### Requirement: Selección mediante lista de números

El sistema SHALL aceptar una lista de páginas separadas por comas, punto y coma
o espacios, y SHALL marcar exactamente las páginas indicadas.

#### Scenario: Lista simple

- **WHEN** la persona usuaria escribe `1, 3, 5`
- **THEN** el sistema marca las páginas 1, 3 y 5 y ninguna más

#### Scenario: Separadores mezclados

- **WHEN** la persona usuaria escribe `1; 2, 4`
- **THEN** el sistema marca las páginas 1, 2 y 4

### Requirement: Selección mediante rangos

El sistema SHALL aceptar rangos con guion o con la palabra «a», incluyendo
rangos escritos en orden descendente, y SHALL marcar todas las páginas
comprendidas entre sus extremos.

#### Scenario: Rango ascendente

- **WHEN** la persona usuaria escribe `5-8`
- **THEN** el sistema marca las páginas 5, 6, 7 y 8

#### Scenario: Rango con la palabra «a»

- **WHEN** la persona usuaria escribe `1 a 3`
- **THEN** el sistema marca las páginas 1, 2 y 3

#### Scenario: Rango descendente

- **WHEN** la persona usuaria escribe `8-6`
- **THEN** el sistema marca las páginas 6, 7 y 8

### Requirement: Normalización de la selección

El sistema SHALL eliminar duplicados, ordenar las páginas y SHALL reescribir la
selección como rangos compactos separados por comas.

#### Scenario: Selección con duplicados

- **WHEN** la selección contiene las páginas 1, 2, 2 y 4
- **THEN** el campo de texto muestra `1-2, 4`

#### Scenario: Selección actualizada desde las miniaturas

- **WHEN** la persona usuaria marca las páginas 1, 2, 4 y 10 haciendo clic en sus miniaturas
- **THEN** el campo de texto muestra `1-2, 4, 10`

### Requirement: Validación de páginas inexistentes

El sistema SHALL rechazar cualquier página menor que 1 o mayor que el total del
documento, y SHALL indicar el límite real sin modificar la selección válida
anterior.

#### Scenario: Página fuera del documento

- **WHEN** la persona usuaria escribe `99` en un PDF de 10 páginas
- **THEN** el sistema muestra que la página 99 no existe y que el PDF tiene 10 páginas, y conserva la selección anterior

#### Scenario: Página cero

- **WHEN** la persona usuaria escribe `0`
- **THEN** el sistema muestra «Las páginas empiezan en 1.» y conserva la selección anterior

### Requirement: Validación de texto no reconocido

El sistema SHALL rechazar fragmentos que no sean números o rangos y SHALL
mostrar un mensaje con el fragmento no entendido y un ejemplo de formato
válido.

#### Scenario: Texto inválido

- **WHEN** la persona usuaria escribe `abc`
- **THEN** el sistema muestra «No entiendo «abc». Usa números o rangos: 1, 3, 5-8.» y conserva la selección anterior

#### Scenario: Rango incompleto

- **WHEN** la persona usuaria escribe `3-`
- **THEN** el sistema muestra un error de formato y conserva la selección anterior

### Requirement: Aplicación inmediata de la selección

El sistema SHALL aplicar al resultado la selección escrita tan pronto como el
texto sea válido, sin exigir confirmación adicional.

#### Scenario: Edición del campo de páginas

- **WHEN** la persona usuaria cambia el texto de `1, 3` a `1, 3, 5`
- **THEN** el resultado pasa a incluir la página 5 sin pulsar ningún botón

#### Scenario: Campo vacío

- **WHEN** la persona usuaria borra todo el contenido del campo
- **THEN** el sistema deja de haber páginas marcadas

### Requirement: Acciones rápidas de selección

El sistema SHALL ofrecer acciones para marcar todas las páginas, no marcar
ninguna o invertir la selección actual, y SHALL reflejar el cambio en el campo
de texto y en el resultado.

#### Scenario: Seleccionar todas

- **WHEN** la persona usuaria pulsa «Todas»
- **THEN** todas las páginas quedan marcadas y el campo muestra el rango completo

#### Scenario: Invertir la selección

- **WHEN** la persona usuaria tiene marcadas las páginas 1 y 2 de un PDF de cuatro páginas y pulsa «Invertir»
- **THEN** quedan marcadas las páginas 3 y 4

### Requirement: Sincronización entre texto y miniaturas

El sistema SHALL mantener una sola selección: marcar o desmarcar una miniatura
SHALL actualizar el campo de texto, y editar el texto SHALL actualizar el estado
visual de las miniaturas.

#### Scenario: Marcar una miniatura

- **WHEN** la persona usuaria pulsa la miniatura de la página 7
- **THEN** la página 7 pasa a estar marcada y el campo de texto la incluye

#### Scenario: Corregir un error desde las miniaturas

- **WHEN** hay un error de formato en el campo y la persona usuaria pulsa una miniatura
- **THEN** el error desaparece y el campo muestra la nueva selección normalizada
