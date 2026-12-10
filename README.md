# Gestor de Finanzas

## Descripción general

Este proyecto es una aplicación web sencilla para registrar ingresos y gastos, consultar sus totales y balance, y preparar planificaciones financieras con escenarios comparativos.

La aplicación está hecha con HTML, CSS y JavaScript vanilla; no requiere dependencias ni un proceso de compilación. Los movimientos, las planificaciones y sus escenarios se guardan en el almacenamiento local del navegador (`localStorage`) y permanecen disponibles al volver a abrir la app en el mismo navegador y dispositivo.

Todos los importes se ingresan en pesos uruguayos (UYU). La conversión desde otras monedas es una posible mejora futura; para mantener cálculos verificables, se debería conservar el importe y la moneda originales junto con el tipo de cambio aplicado y su fecha.

Al entrar a la página se muestra una presentación con el nombre y el objetivo del proyecto, en tonos blancos y celestes. Para continuar, el usuario pulsa el botón “Entrar”; la presentación aparece de nuevo al abrir o recargar la página.

La guía práctica se puede abrir desde la presentación o desde el encabezado de la aplicación, visible tanto en Movimientos como en Planificación. Prioriza los pasos para crear una planificación, agregar tantos conceptos como se necesiten, registrar movimientos, editar planes y probar escenarios; incluye un resumen breve de los términos principales. Al entrar por primera vez en Movimientos o Planificación, se ofrece una demostración interactiva independiente para cada sección. Si el usuario omite o termina una guía, esa decisión se guarda en el navegador y la guía no vuelve a mostrarse automáticamente en esa sección; la otra sección conserva su propio estado. En teléfonos, las tarjetas de las demostraciones aparecen dentro del formulario para no cubrir sus campos; en pantallas mayores conservan su ubicación flotante. Las prácticas usan datos temporales y no modifican el historial ni las planificaciones guardadas.

## ¿Qué hace el proyecto?

Actualmente la aplicación permite:

- Agregar una nueva transacción desde un formulario modal.
- Elegir entre tipo de movimiento: ingreso o gasto.
- Registrar cantidad, tipo y descripción.
- Mostrar los movimientos registrados en una lista.
- Calcular y mostrar:
  - total de ingresos
  - total de egresos
  - balance general
- Seleccionar y eliminar uno o varios movimientos, con confirmación.
- Validar que el importe sea positivo y que la descripción no esté vacía.

## Cómo funciona

1. Se abre la página principal desde el archivo index.html.
2. El usuario pulsa el botón para agregar un movimiento.
3. Se muestra un formulario modal para completar los datos.
4. Al enviar el formulario, la app:
   - valida la información,
   - la muestra en la lista,
   - y actualiza los resúmenes.
5. Se pueden seleccionar y eliminar varios movimientos desde el historial.

## Tecnologías utilizadas

- HTML5 para la estructura de la interfaz.
- CSS3 para los estilos, diseño responsive y apariencia básica del proyecto.
- JavaScript vanilla para:
  - crear elementos del DOM,
  - manejar eventos,
  - validar formularios,
  - actualizar la lista y los totales.

## Propósito del proyecto

El objetivo de este proyecto es resolver un problema práctico y cotidiano: ayudar a una persona a llevar un control básico de sus ingresos y gastos de forma sencilla, rápida y visual.

La aplicación busca ofrecer una forma simple de registrar movimientos financieros para que el usuario pueda tener una idea clara de su situación económica en un momento dado. En lugar de usar métodos manuales o complicados, la herramienta permite registrar transacciones en unos pocos pasos y ver de inmediato información útil como:

- cuánto dinero entra,
- cuánto sale,
- y cuál es el balance general.

## Sección de Planificación

La sección permite crear planificaciones financieras independientes para proyectar ingresos y distribuir el dinero entre compromisos y objetivos. Estas proyecciones no registran movimientos reales ni modifican el historial de la sección Movimientos.

Al crear una planificación, queda asociada automáticamente al mes actual y se agregan conceptos indicando si son ingresos o gastos, con nombre e importe. Al editar una planificación existente, se conserva el mes que ya tenía. La categoría de los gastos está disponible como opción adicional, pero no es necesaria para guardar. Las categorías más comunes son alquiler, deuda, ahorro u objetivo y otro; un ingreso como el salario se registra con tipo “Ingreso” y el concepto “Salario”. Cada plan muestra un restante acumulado mensual. Al guardar, la planificación aparece en una tarjeta y se conserva al recargar o cerrar la página.

El formulario, las tarjetas y los tickets conservan el orden en que se agregan los conceptos. Cada planificación puede originar varios escenarios comparativos. Crear un escenario abre una copia editable, sin modificar la planificación base. El resumen muestra los conceptos agregados, eliminados o modificados, el restante final del escenario y su variación frente al original. Los escenarios se guardan junto a su planificación.

Las planificaciones y sus escenarios se pueden editar desde un botón con lápiz. Los cambios se revisan en el editor y requieren confirmación antes de aplicarse; cancelar descarta el borrador. También se pueden eliminar con el botón “×” y una confirmación. Al eliminar una planificación se eliminan también sus escenarios. Si se edita una planificación base, sus escenarios conservan sus propios datos y se comparan con la versión actualizada de la base.

Las planificaciones antiguas que estaban divididas en tandas se conservan. Al editarlas, el formulario las presenta como una sola lista mensual y avisa antes de guardar esa conversión.

Los nombres de conceptos usan el autocompletado estándar del navegador cuando está disponible; no se guarda un historial propio.

## Sistema de recomendaciones (futuro)

Se planea incorporar recomendaciones en las secciones Movimientos y Planificación. En Planificación, estas se basarán en los datos del plan, como los ingresos, los gastos y el dinero restante, para sugerir posibles asignaciones; por ejemplo, destinar una cantidad semanal a gastos variables.

Las recomendaciones podrían mostrarse en avisos rectangulares dentro de la pantalla. Esta función se abordará después de completar las funcionalidades básicas de ambas secciones.

## Estructura del proyecto

- `index.html`: punto de entrada, mantiene el marcado y los diálogos de la aplicación.
- `comunes/`: navegación compartida y estilos de bienvenida, ayuda y elementos comunes.
- `storage.js`: carga y guarda los datos versionados de la app en `localStorage`.
- `movimientos/`: lógica y estilos de la sección Movimientos.
- `planificacion/`: lógica y estilos de Planificación y escenarios comparativos.

La aplicación puede abrirse directamente desde `index.html` o publicarse como sitio estático, sin servidor ni herramientas de compilación. Los datos son locales a ese navegador y dispositivo; borrar los datos del sitio o usar otro navegador puede hacer que dejen de estar disponibles.

## Implementaciones próximas

Próximamente se pueden agregar las siguientes mejoras:

- Añadir exportación e importación de copias de seguridad.
- Añadir edición de transacciones ya registradas.
- Agregar filtros por tipo, fecha o descripción.
- Implementar un historial más completo con categorías o fechas.
- Permitir registrar importes en otras monedas y convertirlos a UYU con un tipo de cambio identificado por fecha.

## Nota Importante

- Es un proyecto pensado como una herramienta EDUCATIVA y de APRENDIZAJE, más que como una aplicación empresarial completa.
