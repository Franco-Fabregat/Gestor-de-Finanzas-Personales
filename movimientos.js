const nuevaEntrada = document.getElementById("nuevaTransaccion");
const botonEliminar = document.getElementById("eliminarTransaccion");
const botonConfirmarEliminacion = document.getElementById("confirmarEliminacion");
const historialInternoDeTransacciones = [];
const listaMovimientos = document.getElementById("listaMovimientos");
const mensajeSinMovimientos = document.getElementById("sinMovimientos");
const acordeonMovimientos = document.querySelector(".acordeon-movimientos");
const accionesEliminacion = document.getElementById("accionesEliminacion");
const estadoSeleccion = document.getElementById("estadoSeleccion");
const movimientosSeleccionados = new Set();
const modalConfirmacionEliminacion = document.getElementById(
  "modalConfirmacionEliminacion",
);
const tituloConfirmacionEliminacion = document.getElementById(
  "tituloConfirmacionEliminacion",
);
const mensajeConfirmacionEliminacion = document.getElementById(
  "mensajeConfirmacionEliminacion",
);
let modoEliminacionActivo = false;

// -------------------------
// Funcionalidad del formulario
// -------------------------
const formatearTexto = (texto) => {
  return texto
    .split(" ")
    .filter(Boolean)
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(" ");
};

const cerrarModal = (formulario, contenedor) => {
  formulario.remove();
  contenedor.classList.remove("activo");
};

const formatoMonto = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const formatearMonto = (cantidad) => `$${formatoMonto.format(cantidad)}`;

const actualizarEstadoEliminacion = () => {
  const cantidadSeleccionada = movimientosSeleccionados.size;
  estadoSeleccion.textContent =
    cantidadSeleccionada === 0
      ? "Selecciona uno o más movimientos."
      : cantidadSeleccionada === 1
        ? "1 movimiento seleccionado."
        : `${cantidadSeleccionada} movimientos seleccionados.`;
  botonConfirmarEliminacion.disabled = cantidadSeleccionada === 0;
};

const renderizarMovimientos = () => {
  listaMovimientos.textContent = "";
  mensajeSinMovimientos.hidden = historialInternoDeTransacciones.length > 0;
  accionesEliminacion.hidden = !modoEliminacionActivo;
  acordeonMovimientos.classList.toggle(
    "modo-eliminacion",
    modoEliminacionActivo,
  );

  historialInternoDeTransacciones
    .slice()
    .reverse()
    .forEach((transaccion) => {
      const fila = document.createElement("li");
      const botonSeleccion = document.createElement("button");
      const descripcion = document.createElement("span");
      const detalles = document.createElement("div");
      const tipo = document.createElement("span");
      const monto = document.createElement("span");

      fila.className = "movimiento-item";
      botonSeleccion.type = "button";
      botonSeleccion.className = "movimiento-seleccion";
      botonSeleccion.disabled = !modoEliminacionActivo;
      botonSeleccion.setAttribute(
        "aria-pressed",
        movimientosSeleccionados.has(transaccion),
      );
      botonSeleccion.classList.toggle(
        "seleccionado",
        movimientosSeleccionados.has(transaccion),
      );
      descripcion.className = "movimiento-descripcion";
      descripcion.textContent = transaccion.descripcion;

      detalles.className = "movimiento-detalles";
      tipo.className = `movimiento-tipo ${transaccion.tipo.toLowerCase()}`;
      tipo.textContent = transaccion.tipo;
      monto.className = "movimiento-monto";
      monto.textContent = formatearMonto(parseFloat(transaccion.cantidad));

      detalles.append(tipo, monto);
      botonSeleccion.append(descripcion, detalles);
      botonSeleccion.addEventListener("click", () => {
        if (!modoEliminacionActivo) {
          return;
        }

        if (movimientosSeleccionados.has(transaccion)) {
          movimientosSeleccionados.delete(transaccion);
        } else {
          movimientosSeleccionados.add(transaccion);
        }

        botonSeleccion.classList.toggle(
          "seleccionado",
          movimientosSeleccionados.has(transaccion),
        );
        botonSeleccion.setAttribute(
          "aria-pressed",
          movimientosSeleccionados.has(transaccion),
        );
        actualizarEstadoEliminacion();
      });

      fila.appendChild(botonSeleccion);
      listaMovimientos.appendChild(fila);
    });

  actualizarEstadoEliminacion();
};

const cambiarModoEliminacion = () => {
  modoEliminacionActivo = !modoEliminacionActivo;
  movimientosSeleccionados.clear();
  nuevaEntrada.disabled = modoEliminacionActivo;
  botonEliminar.title = modoEliminacionActivo
    ? "Salir del modo de eliminación"
    : "Seleccionar movimientos para eliminar";
  botonEliminar.setAttribute("aria-label", botonEliminar.title);

  if (modoEliminacionActivo) {
    acordeonMovimientos.open = true;
  }

  renderizarMovimientos();
};

const eliminarMovimientosSeleccionados = () => {
  for (
    let indice = historialInternoDeTransacciones.length - 1;
    indice >= 0;
    indice -= 1
  ) {
    if (movimientosSeleccionados.has(historialInternoDeTransacciones[indice])) {
      historialInternoDeTransacciones.splice(indice, 1);
    }
  }

  modoEliminacionActivo = false;
  movimientosSeleccionados.clear();
  nuevaEntrada.disabled = false;
  botonEliminar.title = "Seleccionar movimientos para eliminar";
  botonEliminar.setAttribute("aria-label", botonEliminar.title);
  renderizarMovimientos();
  actualizarResumen();
  botonEliminar.focus();
};

const mostrarConfirmacionEliminacion = () => {
  const cantidadSeleccionada = movimientosSeleccionados.size;

  if (cantidadSeleccionada === 0) {
    return;
  }

  tituloConfirmacionEliminacion.textContent =
    cantidadSeleccionada === 1
      ? "¿Eliminar este movimiento?"
      : "¿Eliminar estos movimientos?";
  mensajeConfirmacionEliminacion.textContent =
    cantidadSeleccionada === 1
      ? "¿Estás seguro de eliminar este movimiento? No habrá vuelta atrás."
      : `¿Estás seguro de eliminar estos ${cantidadSeleccionada} movimientos? No habrá vuelta atrás.`;
  modalConfirmacionEliminacion.showModal();
};

const validarTransaccion = (cantidad, descripcion) => {
  const errores = [];

  const cantidadNumerica = Number(cantidad);

  if (!cantidadNumerica || cantidadNumerica <= 0) {
    errores.push("La cantidad debe ser mayor que 0.");
  }

  const descripcionLimpia = descripcion.trim();

  if (!descripcionLimpia) {
    errores.push("La descripción no puede estar vacía.");
  } else if (!/^[a-zA-ZÁÉÍÓÚáéíóúñÑ\s]+$/.test(descripcionLimpia)) {
    errores.push("La descripción solo puede contener letras y espacios.");
  }

  return errores;
};

function agregarTransaccion() {
  const formulario = document.createElement("form");
  const contenedor = document.getElementById("contenedor");
  // Formulario de transacción
  formulario.innerHTML = `
    <label for="cantidad">Cantidad:</label>
    <input type="number" id="cantidad" placeholder="0.00" title="La cantidad es en base a la moneda local, UYU" min="0.01" step="0.01">
    <label for="tipo">Tipo:</label>
    <select id="tipo" required>
      <option value="ingreso">Ingreso</option>
      <option value="gasto">Gasto</option>
    </select>
    <label for="descripcion">Descripción:</label>
    <input type="text" id="descripcion" placeholder="Descripción...">
    <p id="mensajeError" style="color: red; margin: 0; font-size: 14px;"></p>
    <button type="submit">Agregar</button>
    <button type="button" id="cancelar" class="boton-destructivo">Cancelar</button>
  `;

  formulario.addEventListener("submit", (event) => {
    event.preventDefault();

    const cantidadValor = formulario.querySelector("#cantidad").value;
    const descripcionValor = formulario.querySelector("#descripcion").value;
    const mensajeError = formulario.querySelector("#mensajeError");

    const errores = validarTransaccion(cantidadValor, descripcionValor);

    if (errores.length > 0) {
      if (mensajeError) {
        mensajeError.textContent = errores[0];
      }
      return;
    }

    if (mensajeError) {
      mensajeError.textContent = "";
    }

    const cantidad = `${cantidadValor} UYU`;
    const tipo = formatearTexto(formulario.querySelector("#tipo").value);
    const descripcion = formatearTexto(descripcionValor);

    const nuevaTransaccion = {
      cantidad,
      tipo,
      descripcion,
    };

    historialInternoDeTransacciones.push(nuevaTransaccion);
    renderizarMovimientos();
    actualizarResumen();

    formulario.reset();
    cerrarModal(formulario, contenedor);
  });

  const cancelarButton = formulario.querySelector("#cancelar");

  cancelarButton.addEventListener("click", () => {
    cerrarModal(formulario, contenedor);
  });

  contenedor.innerHTML = "";
  contenedor.appendChild(formulario);
  contenedor.classList.add("activo");
}

// El resumen de ingresos y egresos se actualizará cada vez que se agregue una transacción
const actualizarResumen = () => {
  const totalIngresos = historialInternoDeTransacciones
    .filter((transaccion) => transaccion.tipo === "Ingreso")
    .reduce(
      (total, transaccion) => total + parseFloat(transaccion.cantidad),
      0,
    );

  const totalEgresos = historialInternoDeTransacciones
    .filter((transaccion) => transaccion.tipo === "Gasto")
    .reduce(
      (total, transaccion) => total + parseFloat(transaccion.cantidad),
      0,
    );

  const ingresosElement = document.getElementById("totalIngresos");
  const egresosElement = document.getElementById("totalEgresos");
  const balanceElement = document.getElementById("balance");

  if (ingresosElement) {
    ingresosElement.textContent = formatearMonto(totalIngresos);
  }

  if (egresosElement) {
    egresosElement.textContent = formatearMonto(totalEgresos);
  }

  if (balanceElement) {
    const balance = totalIngresos - totalEgresos;
    balanceElement.textContent = formatearMonto(balance);
  }
};

// -------------------------
// Evento principal
// -------------------------
nuevaEntrada.addEventListener("click", agregarTransaccion);

botonEliminar.addEventListener("click", cambiarModoEliminacion);
document.addEventListener("seccion-cambiada", (event) => {
  if (
    event.detail.panel === "panelPlanificacion" &&
    modoEliminacionActivo
  ) {
    cambiarModoEliminacion();
  }
});

botonConfirmarEliminacion.addEventListener(
  "click",
  mostrarConfirmacionEliminacion,
);
document
  .getElementById("cancelarEliminacion")
  .addEventListener("click", () => modalConfirmacionEliminacion.close());
document.getElementById("aceptarEliminacion").addEventListener("click", () => {
  modalConfirmacionEliminacion.close();
  eliminarMovimientosSeleccionados();
});

// Propuesta futura de validación del formulario
// - La validación debería aplicarse antes de guardar la transacción.
// - Para la cantidad: verificar que el valor exista y sea mayor que 0.
// - Para la descripción: comprobar que no esté vacía y que solo contenga caracteres permitidos.
// - Se puede usar una expresión regular simple para evitar números o símbolos no deseados.
// - Si la validación falla, no se debe agregar la fila ni cerrar el modal; en su lugar, mostrar un mensaje de error en el formulario.
// - El select de tipo no necesita validación extra porque ya solo permite Ingreso o Gasto.
