# Spec Delta

## Purpose

Garantiza que los documentos se procesan exclusivamente en el navegador de la
persona usuaria, sin subidas, cuentas, rastreo ni almacenamiento persistente de
los archivos.

## ADDED Requirements

### Requirement: Procesamiento exclusivamente local

El sistema SHALL leer, analizar y transformar el PDF dentro del navegador y
SHALL NOT enviar el documento ni parte de él a ningún servidor.

#### Scenario: Carga de un documento

- **WHEN** la persona usuaria añade un PDF
- **THEN** el archivo se lee en memoria local y no se realiza ninguna petición de red con su contenido

#### Scenario: Generación del resultado

- **WHEN** se extrae o se quita una página
- **THEN** el nuevo PDF se construye en el dispositivo y la descarga se origina desde memoria local

### Requirement: Sin cuentas ni datos personales

El sistema SHALL funcionar sin registro, inicio de sesión ni recogida de datos
personales, y SHALL estar disponible para cualquier visitante sin límite de uso
por cuenta.

#### Scenario: Primera visita

- **WHEN** una persona entra por primera vez en la aplicación
- **THEN** puede cargar y dividir un PDF sin crear una cuenta ni facilitar datos personales

### Requirement: Sin persistencia de documentos

El sistema SHALL NOT guardar el documento, la selección ni el resultado en
`localStorage`, `sessionStorage`, cookies o IndexedDB, y SHALL mantenerlos
únicamente en memoria mientras la pestaña está abierta.

#### Scenario: Recarga de la página

- **WHEN** la persona usuaria recarga la pestaña después de cargar un PDF
- **THEN** la aplicación vuelve a la pantalla de inicio sin recuperar el documento ni la selección

#### Scenario: Cierre del documento

- **WHEN** la persona usuaria pulsa «Cerrar»
- **THEN** el documento, sus miniaturas y la selección se descartan de la memoria de la aplicación

### Requirement: Sin almacenamiento en el servidor

El sistema SHALL NOT disponer de backend, base de datos ni almacenamiento
remoto para los documentos, y SHALL servir únicamente los archivos estáticos de
la propia aplicación.

#### Scenario: Revisión del tráfico de red

- **WHEN** se inspeccionan las peticiones de red durante el uso normal
- **THEN** solo aparecen recursos estáticos de la propia aplicación y el trabajador de PDF incluido en ella

### Requirement: Sin rastreo ni terceros

El sistema SHALL NOT incluir analítica, píxeles de seguimiento, fuentes
externas, CDN ni llamadas a servicios de terceros.

#### Scenario: Carga inicial

- **WHEN** la aplicación se abre en el navegador
- **THEN** no se solicita ningún recurso a un dominio externo al de la aplicación

### Requirement: Descarga controlada por la persona usuaria

El sistema SHALL entregar el resultado como una descarga del navegador y SHALL
dejar en manos de la persona usuaria decidir si conserva el archivo.

#### Scenario: Resultado descargado

- **WHEN** la persona usuaria descarga el PDF final
- **THEN** el archivo se guarda en la ubicación que el navegador tenga configurada y la aplicación no conserva una copia

### Requirement: Liberación de recursos temporales

El sistema SHALL liberar los recursos del documento anterior al reemplazarlo o
cerrarlo, y SHALL revocar las direcciones temporales usadas para descargar.

#### Scenario: Reemplazo de documento

- **WHEN** se carga un segundo PDF sobre uno ya abierto
- **THEN** el documento anterior y sus miniaturas dejan de utilizarse y se liberan
