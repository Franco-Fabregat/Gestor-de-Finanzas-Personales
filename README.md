# Gestor de Finanzas

## Descripción general

Este proyecto es una pequeña aplicación web para registrar transacciones financieras de forma simple y visual. Permite agregar ingresos y gastos, verlos en una tabla, calcular totales y mantener un balance general.

Hasta la actualidad, la aplicación funciona como una práctica de lógica en JavaScript, manipulación del DOM y manejo de formularios con validación básica.

Al entrar a la página se muestra una presentación breve con el nombre y el objetivo del proyecto, en tonos blancos y celestes. Se puede acceder con el botón “Entrar” o esperar a que la presentación avance automáticamente; se muestra de nuevo al abrir o recargar la página.

## ¿Qué hace el proyecto?

Actualmente la aplicación permite:

- Agregar una nueva transacción desde un formulario modal.
- Elegir entre tipo de movimiento: ingreso o gasto.
- Registrar cantidad, tipo y descripción.
- Mostrar las transacciones en una tabla dinámica.
- Calcular y mostrar:
  - total de ingresos
  - total de egresos
  - balance general
- Eliminar la última transacción registrada.
- Validar datos básicos antes de guardar una transacción.

## Cómo funciona

1. Se abre la página principal desde el archivo index.html.
2. El usuario pulsa el botón "Nueva Transacción".
3. Se muestra un formulario modal para completar los datos.
4. Al enviar el formulario, la app:
   - valida la información,
   - la muestra en la tabla,
   - y actualiza los resúmenes.
5. Si el usuario desea, también puede eliminar la última transacción registrada.

## Tecnologías utilizadas

- HTML5 para la estructura de la interfaz.
- CSS3 para los estilos, diseño responsive y apariencia básica del proyecto.
- JavaScript vanilla para:
  - crear elementos del DOM,
  - manejar eventos,
  - validar formularios,
  - actualizar la tabla y los totales.

## Propósito del proyecto

El objetivo de este proyecto es resolver un problema práctico y cotidiano: ayudar a una persona a llevar un control básico de sus ingresos y gastos de forma sencilla, rápida y visual.

La aplicación busca ofrecer una forma simple de registrar movimientos financieros para que el usuario pueda tener una idea clara de su situación económica en un momento dado. En lugar de usar métodos manuales o complicados, la herramienta permite registrar transacciones en unos pocos pasos y ver de inmediato información útil como:

- cuánto dinero entra,
- cuánto sale,
- y cuál es el balance general.

.

## Sección de Planificación

La sección permite crear planificaciones financieras independientes para proyectar ingresos y distribuir el dinero entre compromisos y objetivos. Estas proyecciones no registran movimientos reales ni modifican el historial de la sección Movimientos.

Al crear una planificación se eligen el mes, el año y si se organiza el plan en tandas según los ingresos esperados. El editor permite agregar conceptos con categoría, prioridad e importe, además de agregar o eliminar tandas con confirmación. Al guardar, la planificación aparece en una tarjeta durante la sesión actual. Se mantiene solo en memoria: al recargar o cerrar la página, desaparece.

Cada planificación puede originar varios escenarios comparativos. Crear un escenario abre una copia editable, sin modificar la planificación base. El resumen muestra los conceptos agregados, eliminados o modificados, el restante final del escenario y su variación frente al original. El detalle conserva el formato de ticket y el restante acumulado por tanda. Los escenarios también son temporales y desaparecen al recargar la página.

En pantallas estrechas, los campos del editor se apilan y el botón para agregar conceptos se reduce a un signo “+”, conservando su nombre accesible. Los nombres de conceptos usan el autocompletado estándar del navegador cuando está disponible; no se guarda un historial propio.

## Sistema de recomendaciones (futuro)

Se planea incorporar recomendaciones en las secciones Movimientos y Planificación. En Planificación, estas se basarán en los datos del plan, como los ingresos, los gastos y el dinero restante, para sugerir posibles asignaciones; por ejemplo, destinar una cantidad semanal a gastos variables.

Las recomendaciones podrían mostrarse en avisos rectangulares dentro de la pantalla. Esta función se abordará después de completar las funcionalidades básicas de ambas secciones.

## Estructura del proyecto

- index.html: estructura principal de la interfaz.
- estilos.css: estilos generales y diseño responsive.
- script.js: navegación entre las pestañas de Movimientos y Planificación.
- movimientos.js: formularios, movimientos, eliminación y cálculo de resumen.
- planificacion.js: editor, escenarios comparativos temporales, visualización y cálculo del restante por tanda.
- storage.js: reservado para futuras funciones compartidas de persistencia.

## Implementaciones próximas

Próximamente se pueden agregar las siguientes mejoras:

- Guardar los movimientos reales en localStorage para que no se pierdan al recargar la página.
- Permitir eliminar cualquier transacción específica, no solo la última.
- Añadir edición de transacciones ya registradas.
- Mejorar la validación con mensajes más claros y visuales.
- Agregar filtros por tipo, fecha o descripción.
- Implementar un historial más completo con categorías o fechas.
- Mejorar la experiencia visual del modal y la tabla.

## Nota Importante

- Es un proyecto pensado como una herramienta EDUCATIVA y de APRENDIZAJE, más que como una aplicación empresarial completa.
