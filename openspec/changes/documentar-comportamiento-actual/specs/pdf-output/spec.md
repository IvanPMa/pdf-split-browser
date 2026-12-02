# Spec Delta

## Purpose

Convierte la selección de páginas en un PDF final coherente, con la semántica
correcta para extraer o quitar, conservando el contenido original y ofreciendo
una descarga local con un nombre descriptivo.

## ADDED Requirements

### Requirement: Modo Extraer

En modo Extraer, el sistema SHALL conservar únicamente las páginas marcadas y
SHALL excluir el resto del PDF final.

#### Scenario: Extraer tres páginas

- **WHEN** la persona usuaria marca las páginas 1, 3 y 5 de un PDF de diez páginas y el modo es Extraer
- **THEN** el PDF final contiene exactamente las páginas 1, 3 y 5, en ese orden

#### Scenario: Extraer sin páginas marcadas

- **WHEN** el modo es Extraer y no hay ninguna página marcada
- **THEN** el sistema muestra que aún no hay páginas elegidas y deshabilita la descarga y la vista previa

### Requirement: Modo Quitar

En modo Quitar, el sistema SHALL eliminar las páginas marcadas y SHALL conservar
el resto en su orden original.

#### Scenario: Quitar tres páginas

- **WHEN** la persona usuaria marca las páginas 2, 4 y 5 de un PDF de diez páginas y el modo es Quitar
- **THEN** el PDF final contiene las páginas 1, 3, 6, 7, 8, 9 y 10, en ese orden

#### Scenario: Quitar sin páginas marcadas

- **WHEN** el modo es Quitar y no hay ninguna página marcada
- **THEN** el sistema avisa de que el resultado será idéntico al original y permite descargarlo

#### Scenario: Quitar todas las páginas

- **WHEN** el modo es Quitar y están marcadas todas las páginas
- **THEN** el sistema muestra que el PDF quedaría vacío y deshabilita la descarga y la vista previa

### Requirement: Orden y contenido de las páginas

El sistema SHALL mantener las páginas en su orden original y SHALL copiar su
contenido sin recomprimirlo, sin reordenar, rotar ni modificar su calidad.

#### Scenario: Selección desordenada

- **WHEN** la persona usuaria escribe `7, 1, 5` en modo Extraer
- **THEN** el PDF final presenta las páginas en el orden 1, 5 y 7

#### Scenario: Contenido conservado

- **WHEN** se extrae una página con texto e imágenes
- **THEN** esa página conserva el mismo texto, imágenes y orientación que en el documento original

### Requirement: Generación bajo demanda

El sistema SHALL construir el PDF final solo cuando la persona usuaria solicita
una vista previa o una descarga, y SHALL reutilizar el resultado mientras la
selección y el modo no cambien.

#### Scenario: Primera vista previa

- **WHEN** la persona usuaria pulsa «Vista previa» con una selección válida
- **THEN** el sistema genera el PDF final y lo abre en el visor

#### Scenario: Cambio de selección

- **WHEN** la persona usuaria cambia la selección después de haber generado un resultado
- **THEN** la siguiente vista previa o descarga refleja la nueva selección

### Requirement: Nombre del archivo de salida

El sistema SHALL construir el nombre de descarga a partir del nombre original y
del tipo de operación, y SHALL usar una etiqueta compacta de páginas cuando sea
corta.

#### Scenario: Extracción con etiqueta corta

- **WHEN** se extraen las páginas 1, 5 y 7 de `demo-10-paginas.pdf`
- **THEN** el archivo se llama `demo-10-paginas-paginas-1_5_7.pdf`

#### Scenario: Eliminación de páginas

- **WHEN** se quitan tres páginas de `demo-10-paginas.pdf`
- **THEN** el archivo se llama `demo-10-paginas-sin-3-paginas.pdf`

#### Scenario: Etiqueta demasiado larga

- **WHEN** la etiqueta compacta de las páginas extraídas supera los 48 caracteres
- **THEN** el archivo se llama `<nombre>-extraido.pdf`

#### Scenario: Nombre original vacío

- **WHEN** el archivo original no aporta un nombre utilizable
- **THEN** el sistema usa `documento` como base del nombre de salida

### Requirement: Descarga local del resultado

El sistema SHALL descargar el PDF final como archivo en el dispositivo de la
persona usuaria y SHALL notificar visualmente mientras lo genera.

#### Scenario: Descarga correcta

- **WHEN** la persona usuaria pulsa «Descargar PDF» con un resultado válido
- **THEN** el navegador guarda el archivo con el nombre calculado sin enviarlo a ningún servidor

#### Scenario: Generación en curso

- **WHEN** el PDF final se está construyendo
- **THEN** el botón muestra «Generando…» y no se pueden lanzar acciones duplicadas

### Requirement: Errores al generar o descargar

El sistema SHALL informar en español si el PDF final no se puede generar o
descargar, y SHALL dejar la interfaz lista para reintentar.

#### Scenario: Fallo de generación

- **WHEN** el documento no se puede procesar por tamaño, daño o cifrado
- **THEN** el sistema muestra un mensaje descriptivo y vuelve a habilitar los botones

### Requirement: Resumen numérico del resultado

El sistema SHALL mostrar cuántas páginas están marcadas, cuántas se conservan o
se quitan según el modo y cuántas formarán el PDF final.

#### Scenario: Resumen en modo Quitar

- **WHEN** hay 10 páginas y 3 marcadas en modo Quitar
- **THEN** el resumen indica 3 seleccionadas, 3 se quitan y 7 páginas en el PDF final
