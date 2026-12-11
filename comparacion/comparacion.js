const modalComparacion = document.getElementById("modalComparacion");
const botonAbrirComparacion = document.getElementById("abrirComparacion");
const botonCerrarComparacion = document.getElementById("cerrarComparacion");
const selectorPlanComparacion = document.getElementById("planComparacion");
const estadoComparacion = document.getElementById("estadoComparacion");
const contenidoComparacion = document.getElementById("contenidoComparacion");
const estadoMovimientosComparacion = document.getElementById(
  "estadoMovimientosComparacion",
);
const guiaComparacion = document.getElementById("guiaComparacion");
const botonAceptarGuiaComparacion = document.getElementById(
  "aceptarGuiaComparacion",
);
const botonOmitirGuiaComparacion = document.getElementById(
  "omitirGuiaComparacion",
);
const almacenamientoComparacion = window.gestorFinanzasStorage;
const claveGuiaComparacion = "gestorFinanzas.guiaComparacion.v1";
const formatoComparacion = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const tipoDineroActualComparacion = "dinero-actual";

const guiaComparacionYaRespondida = () => {
  try {
    return window.localStorage.getItem(claveGuiaComparacion) !== null;
  } catch (error) {
    console.error(
      "No se pudo consultar el estado de la guía de comparación.",
      error,
    );
    return false;
  }
};

const guardarEstadoGuiaComparacion = (estado) => {
  try {
    window.localStorage.setItem(claveGuiaComparacion, estado);
  } catch (error) {
    console.error(
      "No se pudo guardar el estado de la guía de comparación.",
      error,
    );
  }
};

const guiaDeSeccionVisible = () =>
  [
    document.getElementById("guiaInteractivaMovimientos"),
    document.getElementById("guiaInteractivaPlanificacion"),
  ].some(
    (guia) =>
      guia && !guia.hidden && guia.getClientRects().length > 0,
  );

const mostrarGuiaComparacionSiCorresponde = () => {
  if (
    guiaComparacionYaRespondida() ||
    document.body.classList.contains("bienvenida-activa")
  ) {
    guiaComparacion.hidden = true;
    botonAbrirComparacion.classList.remove("resaltado-guia-comparacion");
    return;
  }
  if (guiaDeSeccionVisible()) {
    guiaComparacion.hidden = true;
    botonAbrirComparacion.classList.remove("resaltado-guia-comparacion");
    return;
  }
  guiaComparacion.hidden = false;
  botonAbrirComparacion.classList.add("resaltado-guia-comparacion");
};

const responderGuiaComparacion = (estado) => {
  guardarEstadoGuiaComparacion(estado);
  guiaComparacion.hidden = true;
  botonAbrirComparacion.classList.remove("resaltado-guia-comparacion");
  botonAbrirComparacion.focus({ preventScroll: true });
};

const formatearCentavosComparacion = (centavos) =>
  `$${formatoComparacion.format(Math.abs(centavos) / 100)}`;

const obtenerPeriodoActualComparacion = () => {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}`;
};

const periodoPlanComparacion = (plan) => {
  const mes = Number(plan.mes);
  const anio = Number(plan.anio);
  if (
    Number.isInteger(mes) &&
    mes >= 1 &&
    mes <= 12 &&
    Number.isInteger(anio)
  ) {
    return `${anio}-${String(mes).padStart(2, "0")}`;
  }
  if (typeof plan.creadaEn === "string") {
    const fechaCreacion = new Date(plan.creadaEn);
    if (Number.isFinite(fechaCreacion.getTime())) {
      return `${fechaCreacion.getFullYear()}-${String(fechaCreacion.getMonth() + 1).padStart(2, "0")}`;
    }
  }
  return `${plan.anio}-${String(plan.mes).padStart(2, "0")}`;
};

const etiquetaPeriodoComparacion = (plan) => {
  const [anio, mes] = periodoPlanComparacion(plan).split("-").map(Number);
  return new Intl.DateTimeFormat("es-UY", {
    month: "long",
    year: "numeric",
  }).format(new Date(anio, mes - 1, 1));
};

const obtenerPlanesComparables = () =>
  almacenamientoComparacion
    .obtenerPlanificaciones()
    .filter(
      (plan) =>
        periodoPlanComparacion(plan) === obtenerPeriodoActualComparacion() &&
        Number.isInteger(Number(plan.mes)) &&
        Number(plan.mes) >= 1 &&
        Number(plan.mes) <= 12 &&
        Number.isInteger(Number(plan.anio)) &&
        Array.isArray(plan.conceptos),
    )
    .sort((a, b) => {
      const periodoOrden = periodoPlanComparacion(b).localeCompare(
        periodoPlanComparacion(a),
      );
      if (periodoOrden !== 0) {
        return periodoOrden;
      }
      return String(b.creadaEn || "").localeCompare(String(a.creadaEn || ""));
    });

const obtenerImportesPlanComparacion = (plan) =>
  plan.conceptos.reduce(
    (totales, concepto) => {
      const centavos = Math.round(Number(concepto.monto) * 100);
      if (!Number.isFinite(centavos)) {
        return totales;
      }
      if (concepto.tipo === "ingreso") {
        totales.ingresos += centavos;
      } else if (concepto.tipo === tipoDineroActualComparacion) {
        totales.dineroActual += centavos;
      } else {
        totales.gastos += centavos;
      }
      return totales;
    },
    { ingresos: 0, dineroActual: 0, gastos: 0 },
  );

const obtenerMovimientosComparables = (periodo) =>
  almacenamientoComparacion
    .obtenerMovimientos()
    .filter((movimiento) => movimiento.fecha?.slice(0, 7) === periodo);

const obtenerImportesMovimientosComparacion = (movimientos) =>
  movimientos.reduce(
    (totales, movimiento) => {
      const importe = Math.round(Number.parseFloat(movimiento.cantidad) * 100);
      if (!Number.isFinite(importe)) {
        return totales;
      }
      const tipo =
        typeof movimiento.tipo === "string"
          ? movimiento.tipo.toLocaleLowerCase("es")
          : "";
      if (tipo === "ingreso") {
        totales.ingresos += importe;
      } else if (tipo === "gasto") {
        totales.gastos += importe;
      }
      return totales;
    },
    { ingresos: 0, gastos: 0 },
  );

const actualizarValorComparacion = (id, centavos) => {
  document.getElementById(id).textContent =
    formatearCentavosComparacion(centavos);
};

const renderizarPlanComparacion = () => {
  const plan = obtenerPlanesComparables().find(
    (elemento) => elemento.id === selectorPlanComparacion.value,
  );
  contenidoComparacion.hidden = !plan;
  estadoComparacion.hidden = Boolean(plan);
  estadoMovimientosComparacion.hidden = true;

  if (!plan) {
    estadoComparacion.textContent =
      "Aún no hay planificaciones creadas este mes. Cuando guardes una, podrás compararla con los movimientos del mismo mes.";
    return;
  }

  const periodo = periodoPlanComparacion(plan);
  const movimientosDelPeriodo = obtenerMovimientosComparables(periodo);
  const planificacion = obtenerImportesPlanComparacion(plan);
  const movimientos =
    obtenerImportesMovimientosComparacion(movimientosDelPeriodo);
  const disponibleEstimado =
    planificacion.ingresos + planificacion.dineroActual;
  const restanteEstimado = disponibleEstimado - planificacion.gastos;
  const restanteReal =
    planificacion.dineroActual + movimientos.ingresos - movimientos.gastos;

  actualizarValorComparacion("dineroDisponibleEstimado", disponibleEstimado);
  actualizarValorComparacion("dineroDestinadoEstimado", planificacion.gastos);
  actualizarValorComparacion("dineroRestanteEstimado", restanteEstimado);
  actualizarValorComparacion("dineroRecibidoReal", movimientos.ingresos);
  actualizarValorComparacion("dineroGastadoReal", movimientos.gastos);
  actualizarValorComparacion("dineroRestanteReal", restanteReal);

  if (movimientosDelPeriodo.length === 0) {
    estadoMovimientosComparacion.textContent =
      `Aún no hay movimientos registrados para ${etiquetaPeriodoComparacion(plan)}. Los valores reales se actualizarán cuando registres alguno.`;
    estadoMovimientosComparacion.hidden = false;
  }
};

const abrirVistaComparacion = () => {
  const planes = obtenerPlanesComparables();
  selectorPlanComparacion.textContent = "";

  const planesPorPeriodo = new Map();
  planes.forEach((plan) => {
    const periodo = periodoPlanComparacion(plan);
    planesPorPeriodo.set(periodo, (planesPorPeriodo.get(periodo) || 0) + 1);
  });
  const indicePorPeriodo = new Map();
  planes.forEach((plan) => {
    const periodo = periodoPlanComparacion(plan);
    const indice = (indicePorPeriodo.get(periodo) || 0) + 1;
    indicePorPeriodo.set(periodo, indice);
    const opcion = document.createElement("option");
    opcion.value = plan.id;
    const sufijo = planesPorPeriodo.get(periodo) > 1 ? ` · ${indice}` : "";
    opcion.textContent = `${plan.nombre || "Planificación"} · ${etiquetaPeriodoComparacion(plan)}${sufijo}`;
    selectorPlanComparacion.appendChild(opcion);
  });

  if (planes.length > 0) {
    selectorPlanComparacion.value = planes[0].id;
  }

  renderizarPlanComparacion();
  modalComparacion.showModal();
};

botonAbrirComparacion.addEventListener("click", () => {
  if (!guiaComparacion.hidden) {
    responderGuiaComparacion("aceptada");
  }
  abrirVistaComparacion();
});
botonCerrarComparacion.addEventListener("click", () =>
  modalComparacion.close(),
);
selectorPlanComparacion.addEventListener(
  "change",
  renderizarPlanComparacion,
);
botonAceptarGuiaComparacion.addEventListener("click", () =>
  responderGuiaComparacion("aceptada"),
);
botonOmitirGuiaComparacion.addEventListener("click", () =>
  responderGuiaComparacion("omitida"),
);

const guiasDeSeccionComparacion = [
  document.getElementById("guiaInteractivaMovimientos"),
  document.getElementById("guiaInteractivaPlanificacion"),
].filter(Boolean);
const observadorGuiasComparacion = new MutationObserver(
  mostrarGuiaComparacionSiCorresponde,
);
guiasDeSeccionComparacion.forEach((guia) =>
  observadorGuiasComparacion.observe(guia, {
    attributes: true,
    attributeFilter: ["hidden"],
  }),
);
document.addEventListener("seccion-cambiada", () => {
  window.requestAnimationFrame(mostrarGuiaComparacionSiCorresponde);
});
window.addEventListener("resize", () => {
  if (!guiaComparacion.hidden) {
    mostrarGuiaComparacionSiCorresponde();
  }
});
