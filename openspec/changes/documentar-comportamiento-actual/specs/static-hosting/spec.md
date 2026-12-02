# Spec Delta

## Purpose

Define las condiciones para publicar la aplicación como sitio estático,
gratuito y abierto a cualquier persona, sin backend ni costes por almacenar o
transferir los PDFs.

## ADDED Requirements

### Requirement: Aplicación estática

El sistema SHALL compilarse en un conjunto de archivos estáticos que puedan
servirse desde cualquier hosting sin ejecutar código de servidor.

#### Scenario: Compilación de producción

- **WHEN** se ejecuta la compilación de producción
- **THEN** se genera una carpeta publicable con HTML, CSS, JavaScript y el trabajador de PDF incluidos

#### Scenario: Publicación en un hosting estático

- **WHEN** se sube la carpeta compilada a un hosting estático
- **THEN** la aplicación funciona sin configurar una base de datos ni un servidor de aplicaciones

### Requirement: Despliegue gratuito en Netlify

El sistema SHALL incluir la configuración necesaria para desplegarse en el plan
gratuito de Netlify con el comando de compilación y la carpeta de publicación
correctos.

#### Scenario: Despliegue desde repositorio

- **WHEN** se conecta el repositorio a Netlify
- **THEN** Netlify usa la configuración del proyecto, compila la aplicación y publica la carpeta de salida

#### Scenario: Despliegue manual

- **WHEN** la persona responsable del proyecto arrastra la carpeta compilada a Netlify Drop
- **THEN** la aplicación queda publicada y accesible por HTTPS

### Requirement: Sin servicios de servidor

El sistema SHALL NOT requerir funciones serverless, backend, base de datos,
sistema de archivos remoto ni trabajos programados para funcionar.

#### Scenario: Uso completo sin backend

- **WHEN** una persona carga, divide, previsualiza y descarga un PDF
- **THEN** ninguna de esas acciones invoca un servicio de servidor

### Requirement: Acceso público sin cuentas

El sistema SHALL ser accesible para cualquier persona con la dirección del
sitio, sin registro, invitación ni límite de documentos impuesto por la
aplicación.

#### Scenario: Visitante anónimo

- **WHEN** una persona abre la dirección pública en un navegador compatible
- **THEN** puede usar todas las funciones sin iniciar sesión

### Requirement: Recursos de red acotados al sitio

El sistema SHALL cargar todos sus recursos desde el propio dominio de
publicación y SHALL NOT depender de CDN, fuentes remotas ni APIs externas.

#### Scenario: Primera carga desde el hosting

- **WHEN** el navegador solicita la aplicación publicada
- **THEN** todos los recursos necesarios se sirven desde el mismo sitio

### Requirement: Los PDFs no consumen recursos del hosting

El sistema SHALL procesar los documentos en el cliente, de forma que el hosting
solo sirva los archivos de la aplicación y no almacene ni transfiera los PDFs de
las personas usuarias.

#### Scenario: Uso con documentos grandes

- **WHEN** muchas personas procesan PDFs desde la aplicación publicada
- **THEN** el tráfico y el almacenamiento del hosting corresponden solo a los archivos estáticos de la aplicación

### Requirement: Cabeceras de seguridad y caché

El despliegue de referencia SHALL servir la aplicación con cabeceras de
seguridad básicas y SHALL cachear de forma duradera los recursos versionados.

#### Scenario: Respuesta del hosting

- **WHEN** el navegador solicita la página y sus recursos versionados
- **THEN** la página incluye cabeceras de seguridad y los recursos versionados se sirven con caché de larga duración
