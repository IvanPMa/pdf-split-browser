# Spec Delta

## Purpose

Define una interfaz homogénea en español, comprensible, responsive y operable
con teclado o lector de pantalla, con estados de carga, error y vacío claros.

## ADDED Requirements

### Requirement: Idioma y mensajes en español

El sistema SHALL presentar toda la interfaz, las ayudas y los errores en
español, con mensajes que expliquen qué ocurrió y cómo continuar.

#### Scenario: Error de archivo

- **WHEN** la persona usuaria intenta abrir un archivo que no es PDF
- **THEN** el mensaje está en español e indica que debe elegir un documento `.pdf`

#### Scenario: Documento en español

- **WHEN** se inspecciona el documento HTML de la aplicación
- **THEN** declara el idioma español como idioma principal de la página

### Requirement: Diseño responsive

El sistema SHALL adaptar la distribución a escritorio, tableta y móvil, sin
provocar desplazamiento horizontal y manteniendo utilizables todas las acciones.

#### Scenario: Pantalla de móvil

- **WHEN** la aplicación se abre en una pantalla de 390 píxeles de ancho
- **THEN** el editor se muestra en una sola columna y la cuadrícula usa dos miniaturas por fila

#### Scenario: Pantalla de escritorio

- **WHEN** la aplicación se abre en una pantalla ancha
- **THEN** la selección de páginas y el resumen del resultado se muestran en paneles separados

### Requirement: Operación completa por teclado

El sistema SHALL permitir alcanzar y activar todos los controles con el teclado,
incluida la zona de carga, las miniaturas y los botones de acción.

#### Scenario: Activar la zona de carga

- **WHEN** la zona de carga tiene el foco y la persona usuaria pulsa `Enter` o `Espacio`
- **THEN** se abre el selector de archivos

#### Scenario: Marcar una página con el teclado

- **WHEN** el foco está en una miniatura y la persona usuaria pulsa `Enter` o `Espacio`
- **THEN** la página cambia su estado de selección

### Requirement: Foco visible

El sistema SHALL mostrar un indicador de foco claro en todos los elementos
interactivos y SHALL NOT eliminar el contorno de foco sin sustituirlo por otro
visible.

#### Scenario: Navegación con Tab

- **WHEN** la persona usuaria recorre la interfaz con la tecla `Tab`
- **THEN** cada control enfocado muestra un contorno visible y reconocible

### Requirement: Semántica y anuncios accesibles

El sistema SHALL usar elementos semánticos y atributos accesibles para
identificar el estado de selección, los errores, la carga y los cambios en el
recuento de páginas.

#### Scenario: Error anunciado

- **WHEN** la selección escrita contiene un error
- **THEN** el mensaje se marca como alerta y el campo se identifica como inválido para las tecnologías de asistencia

#### Scenario: Cambio en el recuento

- **WHEN** cambia el número de páginas del resultado
- **THEN** el nuevo recuento se anuncia de forma cortés sin robar el foco

#### Scenario: Miniaturas seleccionables

- **WHEN** una miniatura está marcada
- **THEN** expone su estado de selección mediante el atributo accesible correspondiente

### Requirement: Contraste y legibilidad

El sistema SHALL mantener un contraste de texto suficiente para lectura normal y
SHALL NOT depender únicamente del color para indicar estados.

#### Scenario: Auditoría de accesibilidad

- **WHEN** se audita la interfaz con una herramienta de accesibilidad
- **THEN** no se detectan problemas de contraste en textos, ayudas ni etiquetas

#### Scenario: Página marcada

- **WHEN** una página está marcada
- **THEN** además del color, muestra un texto o icono que confirma el estado

### Requirement: Movimiento reducido

El sistema SHALL respetar la preferencia del sistema de reducir el movimiento y
SHALL minimizar las animaciones en ese caso.

#### Scenario: Preferencia de movimiento reducido

- **WHEN** el sistema operativo indica que se prefiere reducir el movimiento
- **THEN** las animaciones y transiciones se acortan y no se producen desplazamientos animados

### Requirement: Estados de carga, vacío y error

El sistema SHALL comunicar visualmente cuándo está trabajando, cuándo no hay
resultado y cuándo una acción ha fallado, y SHALL deshabilitar las acciones que
no pueden completarse.

#### Scenario: Resultado vacío

- **WHEN** la selección produciría un PDF sin páginas
- **THEN** el panel muestra un estado vacío explicativo y los botones de descarga y vista previa quedan deshabilitados

#### Scenario: Acción en curso

- **WHEN** se está generando o abriendo la vista previa
- **THEN** el botón correspondiente muestra un indicador de progreso y evita acciones duplicadas

### Requirement: Recursos visuales autocontenidos

El sistema SHALL usar iconos vectoriales incluidos en la aplicación y tipografías
del sistema, sin fuentes de iconos ni tipografías remotas.

#### Scenario: Carga de la interfaz

- **WHEN** la aplicación se abre por primera vez
- **THEN** los iconos y el texto se muestran sin solicitar fuentes ni recursos visuales externos
