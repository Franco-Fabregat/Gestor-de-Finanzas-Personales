# Gestor de Finanzas

## Descripción general

Este proyecto es una aplicación web sencilla para registrar ingresos y gastos, consultar sus totales y balance, preparar planificaciones mensuales y contrastar una planificación con los movimientos reales del mismo mes.

La aplicación está hecha con HTML, CSS y JavaScript vanilla; no requiere un proceso de compilación. Temporalmente funciona sin registro ni conexión a Supabase: los movimientos y planificaciones se guardan en `localStorage` del navegador.

Los movimientos se asocian a su fecha real y las planificaciones conservan mes y año. La app muestra en Comparación únicamente planes y movimientos del mes actual. Los datos se mantienen en el mismo navegador y origen; no se sincronizan entre dispositivos.

### Integración de Supabase (inactiva temporalmente)

Los módulos y la migración SQL se conservan en [`supabase/`](./supabase/), pero `index.html` no los carga. No se requiere configuración OAuth ni Supabase para usar la aplicación. Los registros que existan únicamente en la nube no se descargan mientras este modo esté activo.

El archivo [`.gitignore`](./.gitignore) excluye archivos `.env`, claves privadas, credenciales, bases de datos y exportaciones locales.

Todos los importes se ingresan en pesos uruguayos (UYU). La conversión desde otras monedas es una posible mejora futura; para mantener cálculos verificables, se debería conservar el importe y la moneda originales junto con el tipo de cambio aplicado y su fecha.

Al abrir la página se muestra una presentación con el nombre y el objetivo del proyecto, en tonos blancos y celestes. Pulsa “Entrar” para abrir la aplicación; la presentación aparece de nuevo al recargar la página.

La guía práctica se puede abrir desde la presentación o desde el encabezado de la aplicación. La primera vez que se entra en Movimientos o Planificación, hay una demostración interactiva independiente para cada sección. Las prácticas usan datos temporales y no modifican los registros. La guía breve de Comparación también se puede aceptar u omitir.

La vista Comparación solo muestra las planificaciones creadas durante el mes actual y compara una de ellas con los movimientos registrados en ese mismo mes. Presenta el dinero disponible, destinado y restante estimado junto con el dinero recibido, gastado y restante real, sin relacionar conceptos individuales. El tipo “Dinero que ya tengo” se refiere al importe disponible al iniciar el mes, se incluye en el disponible estimado y sirve como saldo de partida para el restante real. Así no se vuelven a sumar como saldo inicial los movimientos registrados durante ese mes. Si hay varias planificaciones creadas ese mes, el selector permite elegir una.

## ¿Qué hace el proyecto?

Actualmente la aplicación permite:

- Abrir la aplicación sin registro ni inicio de sesión.
- Registrar ingresos y gastos reales con fecha, descripción e importe positivo en UYU.
- Consultar movimientos, totales de ingresos y gastos y balance general.
- Seleccionar y eliminar uno o varios movimientos con confirmación.
- Crear planes mensuales con tantos conceptos como se necesiten: ingreso estimado, gasto estimado o dinero actual.
- Asignar una categoría opcional a cada gasto, y editar o eliminar planes.
- Ver el restante estimado de un plan y compararlo con los movimientos reales del mismo mes.
- Conservar movimientos y planificaciones en el almacenamiento local del navegador.
- Usar demostraciones interactivas para aprender las secciones sin guardar ejemplos.

Al iniciar la aplicación, los movimientos y planes de meses anteriores se eliminan automáticamente de la copia local, igual que en el comportamiento local original. No es un historial financiero de largo plazo.

## Cómo funciona

1. Se abre la app y se pulsa “Entrar”.
2. Se cargan los registros guardados en el almacenamiento local de ese navegador.
3. El usuario agrega un movimiento mediante un formulario modal.
4. Al enviar el formulario, la app:
   - valida la información,
   - lo guarda en `localStorage`,
   - y actualiza la lista y los resúmenes.
5. Se pueden seleccionar y eliminar varios movimientos con confirmación.

## Tecnologías utilizadas

- HTML5 para la estructura de la interfaz.
- CSS3 para los estilos, diseño responsive y apariencia básica del proyecto.
- JavaScript vanilla para:
  - crear elementos del DOM,
  - manejar eventos,
  - validar formularios,
  - actualizar la lista y los totales.
- `localStorage` para persistencia local en el navegador.

## Propósito del proyecto

El objetivo de este proyecto es resolver un problema práctico y cotidiano: ayudar a una persona a llevar un control básico de sus ingresos y gastos de forma sencilla, rápida y visual.

La aplicación busca ofrecer una forma simple de registrar movimientos financieros para que el usuario pueda tener una idea clara de su situación económica en un momento dado. En lugar de usar métodos manuales o complicados, la herramienta permite registrar transacciones en unos pocos pasos y ver de inmediato información útil como:

- cuánto dinero entra,
- cuánto sale,
- y cuál es el balance general.

## Sección de Planificación

La sección permite crear planificaciones financieras independientes para proyectar ingresos y distribuir el dinero entre compromisos y objetivos. Estas proyecciones no registran movimientos reales ni modifican el historial de la sección Movimientos.

Al crear una planificación, queda asociada automáticamente al mes actual y se agregan conceptos indicando si son ingresos estimados, gastos estimados o dinero que ya se tiene, con nombre e importe. Al editar una planificación existente, se conserva el mes que ya tenía. La categoría de los gastos está disponible como opción adicional, pero no es necesaria para guardar. Las categorías más comunes son alquiler, deuda, ahorro u objetivo y otro; un ingreso como el salario se registra con tipo “Ingreso estimado” y el concepto “Salario”. Cada plan muestra un restante acumulado mensual. Al guardar, la planificación aparece en una tarjeta y se conserva al recargar o cerrar la página.

El formulario, las tarjetas y los tickets conservan el orden en que se agregan los conceptos. Cada planificación incluye una lista simple de conceptos con su tipo, categoría opcional e importe.

Las planificaciones se pueden editar desde un botón con lápiz. Los cambios se revisan en el editor y requieren confirmación antes de aplicarse; cancelar descarta el borrador. También se pueden eliminar con el botón “×” y una confirmación.

Cada planificación mantiene una lista ordenada de conceptos. Los conceptos conservan por separado el tipo (`ingreso`, `gasto` o `dinero-actual`) y la categoría opcional del gasto.

Los nombres de conceptos usan el autocompletado estándar del navegador cuando está disponible; no se guarda un historial propio.

## Sistema de recomendaciones (futuro)

Se planea incorporar recomendaciones en las secciones Movimientos y Planificación. En Planificación, estas se basarán en los datos del plan, como los ingresos, los gastos y el dinero restante, para sugerir posibles asignaciones; por ejemplo, destinar una cantidad semanal a gastos variables.

Las recomendaciones podrían mostrarse en avisos rectangulares dentro de la pantalla. Esta función se abordará después de completar las funcionalidades básicas de ambas secciones.

## Estructura del proyecto

- `index.html`: punto de entrada, mantiene el marcado y los diálogos de la aplicación.
- `comunes/`: navegación compartida y estilos de bienvenida, ayuda y elementos comunes.
- `storage.js`: carga, valida y guarda los datos en `localStorage`.
- `supabase/`: configuración, inicio de sesión Google y migración SQL conservados, pero inactivos en el flujo principal.
- `movimientos/`: lógica y estilos de la sección Movimientos.
- `planificacion/`: lógica y estilos de Planificación.

Se recomienda servir la aplicación desde `http://localhost` o HTTPS. Los datos dependen del almacenamiento del navegador y del origen; limpiar los datos del navegador los elimina. No se sincronizan con Supabase ni con otros dispositivos.

## Implementaciones próximas

Próximamente se pueden agregar las siguientes mejoras:

- Añadir exportación e importación de copias de seguridad.
- Añadir edición de transacciones ya registradas.
- Agregar filtros por tipo, fecha o descripción.
- Implementar un historial más completo con categorías o fechas.
- Permitir registrar importes en otras monedas y convertirlos a UYU con un tipo de cambio identificado por fecha.

## Nota Importante

- Es un proyecto pensado como una herramienta EDUCATIVA y de APRENDIZAJE, más que como una aplicación empresarial completa.
