# Tasks

## 1. Inventario y coherencia de las especificaciones

- [ ] 1.1 Confirmar que existen las siete especificaciones declaradas en el proposal (`document-intake`, `page-selection`, `pdf-output`, `result-preview`, `local-privacy`, `static-hosting`, `interface-guidelines`) y que `openspec validate documentar-comportamiento-actual` termina sin errores
- [ ] 1.2 Ejecutar `openspec validate documentar-comportamiento-actual --strict` y corregir cualquier requisito sin escenario, sin `WHEN`/`THEN` o con descripción superior a 500 caracteres
- [ ] 1.3 Revisar que cada capacidad usa kebab-case, que el contenido está en español y que `SHALL`/`MUST` se mantienen en inglés; verificar con una búsqueda en `openspec/changes/documentar-comportamiento-actual/specs/`

## 2. Verificación de carga y selección

- [ ] 2.1 Contrastar `document-intake` con `src/App.tsx` y `src/components/Dropzone.tsx`: carga por arrastre y selector, rechazo de no PDF, archivo vacío, firma `%PDF-`, cero páginas, PDF cifrado y reemplazo/cierre; anotar cualquier discrepancia y corregir la especificación o abrir un cambio
- [ ] 2.2 Verificar los escenarios de `page-selection` en la interfaz con un PDF de diez páginas: `1, 3, 5`, `5-8`, `1 a 3`, `8-6`, `1; 2, 4`, `abc`, `0`, `3-`, «Todas», «Ninguna» e «Invertir»; comprobar que la selección anterior se conserva ante errores
- [ ] 2.3 Verificar la sincronización texto-miniaturas: marcar la página 10 desde la cuadrícula debe mostrar `1-2, 4, 10` cuando la selección previa era `1, 2, 4`, y debe limpiar el error del campo
- [ ] 2.4 Ejecutar `npm run typecheck` y confirmar que el proyecto compila sin errores tras la documentación

## 3. Verificación de salida y vista previa

- [ ] 3.1 Generar un PDF temporal de diez páginas y comprobar que extraer `1, 3, 5` produce un PDF de tres páginas con el contenido de las páginas originales 1, 3 y 5, en ese orden
- [ ] 3.2 Comprobar que quitar `2, 4, 5` produce siete páginas con las originales 1, 3, 6, 7, 8, 9 y 10; comprobar también que quitar sin marcar páginas produce un PDF de diez páginas y que marcar todas deshabilita la exportación
- [ ] 3.3 Verificar los nombres de archivo: `demo-10-paginas-paginas-1_5_7.pdf`, `demo-10-paginas-sin-3-paginas.pdf`, el caso de etiqueta de más de 48 caracteres y el nombre base vacío
- [ ] 3.4 Abrir la vista previa del PDF final y comprobar nombre, total de páginas, navegación con botones y flechas, límites en primera y última página, cierre con `Escape`, trampa de foco y retorno del foco al botón de origen
- [ ] 3.5 Revisar la interfaz a 390 píxeles de ancho: una sola columna, cuadrícula de dos miniaturas por fila, sin desplazamiento horizontal y con la vista previa utilizable
- [ ] 3.6 Eliminar los PDF y archivos temporales creados para estas comprobaciones y confirmar que no quedan en el repositorio

## 4. Verificación de privacidad, hosting e interfaz

- [ ] 4.1 Inspeccionar las peticiones de red durante carga, extracción, vista previa y descarga: solo deben aparecer recursos del origen de la aplicación; confirmar que `localStorage`, `sessionStorage`, cookies e IndexedDB están vacíos
- [ ] 4.2 Ejecutar `npm run build` y `npm run preview`, comprobar que el worker de PDF.js se sirve desde el sitio y que `netlify.toml` declara `npm run build`, `dist` y Node 22
- [ ] 4.3 Ejecutar una auditoría de accesibilidad sobre la compilación de producción y confirmar que no hay fallos de contraste, foco ni semántica en la pantalla inicial, el editor y la vista previa
- [ ] 4.4 Revisar que todos los textos visibles y mensajes de error nuevos o existentes están en español y que `index.html` declara `lang="es"`

## 5. Documentación del método SDD

- [ ] 5.1 Añadir al `README.md` una sección «Desarrollo guiado por especificaciones» que explique SDD + OpenSpec, el flujo propose → apply → archive y dónde viven `openspec/specs/` y `openspec/changes/`
- [ ] 5.2 Verificar que los comandos documentados (`openspec list --specs`, `npm run build`, `npm run typecheck`) funcionan tal como se escriben
- [ ] 5.3 Revisar que el README y las especificaciones no se contradicen en privacidad, modos, formatos de selección ni despliegue; corregir la fuente que esté desactualizada

## Workflow follow-up

- Archivar el cambio con `openspec archive documentar-comportamiento-actual` una vez completadas las tareas y la revisión.
- Verificar que `openspec/specs/` contiene las siete capacidades y que `openspec list --specs` las muestra.
