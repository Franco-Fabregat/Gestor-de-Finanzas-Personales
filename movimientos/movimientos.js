const nuevaEntrada = document.getElementById("nuevaTransaccion");
const botonEliminar = document.getElementById("eliminarTransaccion");
const botonConfirmarEliminacion = document.getElementById("confirmarEliminacion");
const almacenamientoFinanzas = window.gestorFinanzasStorage;
const contenedorTransaccion = document.getElementById("contenedor");
const guiaInteractivaMovimientos = document.getElementById(
  "guiaInteractivaMovimientos",
);
const progresoGuiaMovimientos = document.getElementById(
  "progresoGuiaMovimientos",
);
const tituloGuiaMovimientos = document.getElementById("tituloGuiaMovimientos");
const mensajeGuiaMovimientos = document.getElementById(
  "mensajeGuiaMovimientos",
);
const notaGuiaMovimientos = document.getElementById("notaGuiaMovimientos");
const anteriorGuiaMovimientos = document.getElementById(
  "anteriorGuiaMovimientos",
);
const omitirGuiaMovimientos = document.getElementById("omitirGuiaMovimientos");
const siguienteGuiaMovimientos = document.getElementById(
  "siguienteGuiaMovimientos",
);
const claveGuiaMovimientos = "gestorFinanzas.guiaMovimientos.v1";
const historialInternoDeTransacciones =
  almacenamientoFinanzas.obtenerMovimientos();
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
let estadoGuiaMovimientos = "inactiva";
let pasoGuiaMovimientos = 0;
let demostracionMovimientosActiva = false;
let objetivosResaltadosMovimientos = [];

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
const obtenerFechaLocalMovimiento = () => {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
};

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
  const movimientosActualizados = historialInternoDeTransacciones.filter(
    (movimiento) => !movimientosSeleccionados.has(movimiento),
  );
  if (!almacenamientoFinanzas.guardarMovimientos(movimientosActualizados)) {
    return;
  }
  historialInternoDeTransacciones.splice(
    0,
    historialInternoDeTransacciones.length,
    ...movimientosActualizados,
  );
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
  }

  return errores;
};

function agregarTransaccion(esDemostracion = false) {
  demostracionMovimientosActiva = esDemostracion;
  const formulario = document.createElement("form");
  // Formulario de transacción
  formulario.innerHTML = `
    <label for="cantidad">Cantidad (UYU):</label>
    <input type="number" id="cantidad" placeholder="0.00" title="La cantidad es en base a la moneda local, UYU" min="0.01" step="0.01">
    <label for="tipo">Tipo:</label>
    <select id="tipo" required>
      <option value="ingreso">Ingreso</option>
      <option value="gasto">Gasto</option>
    </select>
    <label for="descripcion">Descripción:</label>
    <input type="text" id="descripcion" placeholder="Descripción...">
    <p id="mensajeError" class="mensaje-error-movimientos" role="alert"></p>
    <button type="submit">Agregar</button>
    <button type="button" id="cancelar" class="boton-destructivo">Cancelar</button>
  `;
  if (esDemostracion) {
    formulario.classList.add("formulario-transaccion--demostracion");
  }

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

    if (
      demostracionMovimientosActiva &&
      formulario.querySelector("#tipo").value !== "gasto"
    ) {
      mensajeError.textContent = "Para este ejemplo, elige Gasto.";
      return;
    }

    if (mensajeError) {
      mensajeError.textContent = "";
    }

    if (demostracionMovimientosActiva) {
      finalizarDemostracionMovimientos(formulario);
      return;
    }

    const cantidad = `${cantidadValor} UYU`;
    const tipo = formatearTexto(formulario.querySelector("#tipo").value);
    const descripcion = formatearTexto(descripcionValor);

    const nuevaTransaccion = {
      id: almacenamientoFinanzas.generarId(),
      cantidad,
      tipo,
      descripcion,
      fecha: obtenerFechaLocalMovimiento(),
    };

    historialInternoDeTransacciones.push(nuevaTransaccion);
    if (
      !almacenamientoFinanzas.guardarMovimientos(
        historialInternoDeTransacciones,
      )
    ) {
      historialInternoDeTransacciones.pop();
      return;
    }
    renderizarMovimientos();
    actualizarResumen();

    formulario.reset();
    cerrarModal(formulario, contenedorTransaccion);
  });

  const cancelarButton = formulario.querySelector("#cancelar");

  cancelarButton.addEventListener("click", () => {
    if (demostracionMovimientosActiva) {
      volverAlInicioDemostracionMovimientos(formulario);
      return;
    }
    cerrarModal(formulario, contenedorTransaccion);
  });

  contenedorTransaccion.innerHTML = "";
  contenedorTransaccion.appendChild(formulario);
  contenedorTransaccion.classList.add("activo");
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

const guiaMovimientosYaVista = () => {
  try {
    return window.localStorage.getItem(claveGuiaMovimientos) !== null;
  } catch (error) {
    console.error(
      "No se pudo consultar el estado de la guía de movimientos.",
      error,
    );
    return false;
  }
};

const guardarEstadoGuiaMovimientos = (estado) => {
  try {
    window.localStorage.setItem(claveGuiaMovimientos, estado);
  } catch (error) {
    console.error(
      "No se pudo guardar el estado de la guía de movimientos.",
      error,
    );
  }
};

const obtenerObjetivosGuiaMovimientos = () => {
  if (estadoGuiaMovimientos === "inicio" || pasoGuiaMovimientos === 1) {
    return [nuevaEntrada];
  }
  if (demostracionMovimientosActiva && pasoGuiaMovimientos === 2) {
    const formulario = contenedorTransaccion.querySelector("form");
    return formulario
      ? [
          ...formulario.querySelectorAll(
            "#descripcion, #tipo, #cantidad, [type='submit']",
          ),
        ]
      : [];
  }
  return [];
};

const vistaMovilGuiaMovimientos = () =>
  window.matchMedia("(max-width: 600px)").matches;

const limpiarPosicionTarjetaGuiaMovimientos = () => {
  ["left", "top", "right", "bottom"].forEach((propiedad) =>
    guiaInteractivaMovimientos.style.removeProperty(propiedad),
  );
};

const renderizarGuiaMovimientos = () => {
  document
    .querySelectorAll(".resaltado-guia-movimientos")
    .forEach((elemento) =>
      elemento.classList.remove("resaltado-guia-movimientos"),
    );
  objetivosResaltadosMovimientos = [];

  if (estadoGuiaMovimientos === "inactiva") {
    guiaInteractivaMovimientos.hidden = true;
    window.gestorFinanzasGuia.actualizarReserva();
    return;
  }

  guiaInteractivaMovimientos.hidden = false;
  window.gestorFinanzasGuia.actualizarReserva();
  progresoGuiaMovimientos.hidden = true;
  notaGuiaMovimientos.hidden = true;
  anteriorGuiaMovimientos.hidden = true;
  omitirGuiaMovimientos.hidden = true;
  siguienteGuiaMovimientos.hidden = true;

  if (estadoGuiaMovimientos === "inicio") {
    tituloGuiaMovimientos.textContent =
      "¿Aprendemos a registrar un movimiento?";
    mensajeGuiaMovimientos.textContent =
      "Practicaremos con un gasto de supermercado.";
    notaGuiaMovimientos.textContent =
      "Esta práctica no se guardará ni cambiará tus movimientos.";
    notaGuiaMovimientos.hidden = false;
    omitirGuiaMovimientos.hidden = false;
    siguienteGuiaMovimientos.textContent = "Vamos";
    siguienteGuiaMovimientos.hidden = false;
  } else if (estadoGuiaMovimientos === "paso" && pasoGuiaMovimientos === 1) {
    progresoGuiaMovimientos.textContent = "Paso 1 de 2";
    progresoGuiaMovimientos.hidden = false;
    tituloGuiaMovimientos.textContent = "Comienza aquí";
    mensajeGuiaMovimientos.textContent =
      "Toca + para agregar un movimiento.";
    omitirGuiaMovimientos.hidden = false;
  } else if (estadoGuiaMovimientos === "paso") {
    progresoGuiaMovimientos.textContent = "Paso 2 de 2";
    progresoGuiaMovimientos.hidden = false;
    tituloGuiaMovimientos.textContent = "Agrega un gasto de ejemplo";
    mensajeGuiaMovimientos.textContent =
      "Escribe Supermercado en Descripción, elige Gasto y anota 1.500 en Cantidad. Después toca Agregar.";
    anteriorGuiaMovimientos.hidden = false;
    omitirGuiaMovimientos.hidden = false;
  } else {
    tituloGuiaMovimientos.textContent = "¡Listo!";
    mensajeGuiaMovimientos.textContent =
      "Para registrar un ingreso, sigue los mismos pasos y cambia la descripción, el tipo y la cantidad según corresponda.";
    siguienteGuiaMovimientos.textContent = "Terminar";
    siguienteGuiaMovimientos.hidden = false;
  }

  const objetivos = obtenerObjetivosGuiaMovimientos();
  objetivos.forEach((objetivo) =>
    objetivo.classList.add("resaltado-guia-movimientos"),
  );
  objetivosResaltadosMovimientos = objetivos;
  if (vistaMovilGuiaMovimientos()) {
    limpiarPosicionTarjetaGuiaMovimientos();
  } else {
    window.gestorFinanzasGuia.colocarTarjeta(
      guiaInteractivaMovimientos,
      objetivos,
    );
  }
};

const finalizarDemostracionMovimientos = (formulario) => {
  demostracionMovimientosActiva = false;
  document
    .getElementById("panelMovimientos")
    .appendChild(guiaInteractivaMovimientos);
  cerrarModal(formulario, contenedorTransaccion);
  guardarEstadoGuiaMovimientos("completada");
  estadoGuiaMovimientos = "final";
  renderizarGuiaMovimientos();
};

const volverAlInicioDemostracionMovimientos = (formulario) => {
  demostracionMovimientosActiva = false;
  document
    .getElementById("panelMovimientos")
    .appendChild(guiaInteractivaMovimientos);
  cerrarModal(formulario, contenedorTransaccion);
  estadoGuiaMovimientos = "paso";
  pasoGuiaMovimientos = 1;
  renderizarGuiaMovimientos();
};

const iniciarDemostracionMovimientos = () => {
  pasoGuiaMovimientos = 2;
  agregarTransaccion(true);
  const formulario = contenedorTransaccion.querySelector("form");
  if (vistaMovilGuiaMovimientos()) {
    formulario.prepend(guiaInteractivaMovimientos);
  } else {
    contenedorTransaccion.appendChild(guiaInteractivaMovimientos);
  }
  renderizarGuiaMovimientos();
};

const descartarGuiaMovimientos = () => {
  if (demostracionMovimientosActiva) {
    const formulario = contenedorTransaccion.querySelector("form");
    if (formulario) {
      demostracionMovimientosActiva = false;
      document
        .getElementById("panelMovimientos")
        .appendChild(guiaInteractivaMovimientos);
      cerrarModal(formulario, contenedorTransaccion);
    }
  }
  guardarEstadoGuiaMovimientos("omitida");
  estadoGuiaMovimientos = "inactiva";
  renderizarGuiaMovimientos();
};

const avanzarGuiaMovimientos = () => {
  if (estadoGuiaMovimientos === "inicio") {
    estadoGuiaMovimientos = "paso";
    pasoGuiaMovimientos = 1;
    renderizarGuiaMovimientos();
    return;
  }
  if (estadoGuiaMovimientos === "final") {
    estadoGuiaMovimientos = "inactiva";
    renderizarGuiaMovimientos();
  }
};

// -------------------------
// Evento principal
// -------------------------
nuevaEntrada.addEventListener("click", () => {
  if (estadoGuiaMovimientos === "paso" && pasoGuiaMovimientos === 1) {
    iniciarDemostracionMovimientos();
    return;
  }
  if (estadoGuiaMovimientos !== "inactiva") {
    descartarGuiaMovimientos();
  }
  agregarTransaccion();
});

botonEliminar.addEventListener("click", cambiarModoEliminacion);
if (!almacenamientoFinanzas.disponible) {
  nuevaEntrada.disabled = true;
  botonEliminar.disabled = true;
}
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
anteriorGuiaMovimientos.addEventListener("click", () => {
  const formulario = contenedorTransaccion.querySelector("form");
  if (demostracionMovimientosActiva && formulario) {
    volverAlInicioDemostracionMovimientos(formulario);
  }
});
omitirGuiaMovimientos.addEventListener("click", descartarGuiaMovimientos);
siguienteGuiaMovimientos.addEventListener("click", avanzarGuiaMovimientos);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && demostracionMovimientosActiva) {
    event.preventDefault();
    const formulario = contenedorTransaccion.querySelector("form");
    if (formulario) {
      volverAlInicioDemostracionMovimientos(formulario);
    }
  }
});
document.addEventListener("seccion-cambiada", (event) => {
  if (
    event.detail.panel !== "panelMovimientos" ||
    demostracionMovimientosActiva
  ) {
    return;
  }
  if (
    estadoGuiaMovimientos === "inactiva" &&
    !guiaMovimientosYaVista() &&
    almacenamientoFinanzas.disponible
  ) {
    estadoGuiaMovimientos = "inicio";
  }
  renderizarGuiaMovimientos();
});
window.addEventListener("resize", () => {
  if (!guiaInteractivaMovimientos.hidden) {
    if (demostracionMovimientosActiva) {
      const formulario = contenedorTransaccion.querySelector("form");
      if (formulario && vistaMovilGuiaMovimientos()) {
        formulario.prepend(guiaInteractivaMovimientos);
      } else {
        contenedorTransaccion.appendChild(guiaInteractivaMovimientos);
      }
    }

    if (vistaMovilGuiaMovimientos()) {
      limpiarPosicionTarjetaGuiaMovimientos();
    } else {
      window.gestorFinanzasGuia.colocarTarjeta(
        guiaInteractivaMovimientos,
        objetivosResaltadosMovimientos,
      );
    }
  }
});
document
  .getElementById("cancelarEliminacion")
  .addEventListener("click", () => modalConfirmacionEliminacion.close());
document.getElementById("aceptarEliminacion").addEventListener("click", () => {
  modalConfirmacionEliminacion.close();
  eliminarMovimientosSeleccionados();
});

renderizarMovimientos();
actualizarResumen();
renderizarGuiaMovimientos();

