# Spec Delta

## Purpose

Permite incorporar un documento PDF a la aplicación, validarlo y conocer cuántas
páginas contiene antes de trabajar con él, sin que el archivo salga del
dispositivo de la persona usuaria.

## ADDED Requirements

### Requirement: Carga de un PDF

El sistema SHALL permitir añadir un único archivo PDF mediante arrastre y
soltura sobre la zona de carga o mediante el selector de archivos del sistema.

#### Scenario: Añadir un PDF arrastrándolo

- **WHEN** la persona usuaria arrastra un archivo PDF válido sobre la zona de carga
- **THEN** el sistema lo abre, muestra el progreso de lectura y pasa al editor de páginas

#### Scenario: Añadir un PDF desde el selector

- **WHEN** la persona usuaria activa la zona de carga con el teclado o el ratón y elige un PDF
- **THEN** el sistema abre el archivo elegido y pasa al editor de páginas

### Requirement: Rechazo de archivos que no son PDF

El sistema SHALL rechazar cualquier archivo cuya extensión o tipo declarado no
corresponda a un PDF, y SHALL mostrar un mensaje de error comprensible sin
abrir el editor.

#### Scenario: Archivo con otra extensión

- **WHEN** la persona usuaria intenta cargar un archivo que no termina en `.pdf` ni declara el tipo PDF
- **THEN** el sistema muestra «Solo se admiten archivos PDF. Elige un documento .pdf.» y permanece en la pantalla de inicio

#### Scenario: Archivo PDF dañado o con cabecera ausente

- **WHEN** el archivo tiene extensión PDF pero está vacío o no contiene la firma `%PDF-`
- **THEN** el sistema muestra un error de archivo vacío o no válido y no abre el editor

### Requirement: Detección y presentación del número de páginas

El sistema SHALL determinar el número de páginas del PDF y SHALL mostrarlo junto
al nombre del archivo y su tamaño en cuanto el documento termina de cargarse.

#### Scenario: PDF válido con varias páginas

- **WHEN** se carga un PDF válido de diez páginas
- **THEN** el sistema muestra «10 páginas», el nombre del archivo, su tamaño y una miniatura por página

#### Scenario: PDF de una sola página

- **WHEN** se carga un PDF válido de una página
- **THEN** el sistema muestra «1 página» en singular

### Requirement: Rechazo de documentos sin páginas

El sistema SHALL rechazar un PDF que no contenga ninguna página y SHALL
informarlo sin crear una sesión de edición.

#### Scenario: Documento sin páginas

- **WHEN** el archivo se abre correctamente pero declara cero páginas
- **THEN** el sistema muestra «El PDF no contiene páginas.» y libera el documento

### Requirement: Errores de apertura del documento

El sistema SHALL traducir los fallos de apertura a mensajes en español y SHALL
mantener intacto el documento que ya estuviera abierto.

#### Scenario: PDF protegido con contraseña

- **WHEN** la persona usuaria intenta abrir un PDF cifrado
- **THEN** el sistema explica que debe quitar la protección y conserva el documento anterior si lo había

#### Scenario: PDF corrupto o demasiado grande

- **WHEN** el archivo no se puede interpretar o el dispositivo no tiene memoria suficiente
- **THEN** el sistema muestra un mensaje descriptivo y no deja la interfaz bloqueada

### Requirement: Ciclo de vida del documento abierto

El sistema SHALL permitir reemplazar el documento actual por otro o cerrarlo, y
SHALL liberar los recursos del documento anterior al hacerlo.

#### Scenario: Cambiar de PDF

- **WHEN** hay un documento abierto y la persona usuaria elige «Cambiar PDF» y carga otro
- **THEN** el editor muestra el nuevo documento con su propio recuento y selección vacía

#### Scenario: Cerrar el documento

- **WHEN** la persona usuaria pulsa «Cerrar»
- **THEN** el sistema vuelve a la pantalla de inicio, descarta la selección y libera el documento

### Requirement: Estado de carga y cargas simultáneas

El sistema SHALL indicar visualmente que está leyendo el archivo y SHALL ignorar
nuevos intentos de carga mientras el anterior sigue en curso.

#### Scenario: Lectura en curso

- **WHEN** un archivo se está abriendo
- **THEN** la zona de carga muestra «Leyendo el PDF…» y no acepta otra carga hasta terminar
