const botonNuevaPlanificacion = document.getElementById("nuevaPlanificacion");
const editorPlanificacion = document.getElementById("editorPlanificacion");
const guiaInteractivaPlanificacion = document.getElementById(
  "guiaInteractivaPlanificacion",
);
const progresoGuiaPlanificacion = document.getElementById(
  "progresoGuiaPlanificacion",
);
const tituloGuiaPlanificacion = document.getElementById(
  "tituloGuiaPlanificacion",
);
const mensajeGuiaPlanificacion = document.getElementById(
  "mensajeGuiaPlanificacion",
);
const notaGuiaPlanificacion = document.getElementById("notaGuiaPlanificacion");
const avisoGuiaPlanificacion = document.getElementById(
  "avisoGuiaPlanificacion",
);
const anteriorGuiaPlanificacion = document.getElementById(
  "anteriorGuiaPlanificacion",
);
const omitirGuiaPlanificacion = document.getElementById(
  "omitirGuiaPlanificacion",
);
const siguienteGuiaPlanificacion = document.getElementById(
  "siguienteGuiaPlanificacion",
);
const tituloEditorPlanificacion = document.getElementById(
  "tituloEditorPlanificacion",
);
const descripcionEditorPlanificacion = document.getElementById(
  "descripcionEditorPlanificacion",
);
const listaConceptosPlanificacion = document.getElementById(
  "listaConceptosPlanificacion",
);
const formularioEditorPlanificacion = document.getElementById(
  "formularioEditorPlanificacion",
);
const guardarPlanificacion = document.getElementById("guardarPlanificacion");
const errorEditorPlanificacion = document.getElementById(
  "errorEditorPlanificacion",
);
const estadoPlanificaciones = document.getElementById("estadoPlanificaciones");
const tarjetasPlanificaciones = document.getElementById(
  "planificacionesGuardadas",
);
const detallePlanificacion = document.getElementById("detallePlanificacion");
const periodoDetallePlanificacion = document.getElementById(
  "periodoDetallePlanificacion",
);
const tituloDetallePlanificacion = document.getElementById(
  "tituloDetallePlanificacion",
);
const contenidoDetallePlanificacion = document.getElementById(
  "contenidoDetallePlanificacion",
);
const modalConfirmacionPlanificacion = document.getElementById(
  "modalConfirmacionPlanificacion",
);
const tituloConfirmacionPlanificacion = document.getElementById(
  "tituloConfirmacionPlanificacion",
);
const mensajeConfirmacionPlanificacion = document.getElementById(
  "mensajeConfirmacionPlanificacion",
);
const cancelarConfirmacionPlanificacion = document.getElementById(
  "cancelarConfirmacionPlanificacion",
);
const aceptarConfirmacionPlanificacion = document.getElementById(
  "aceptarConfirmacionPlanificacion",
);
const nombresMeses = [
  "",
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];
const nombresCategorias = {
  ingreso: "Ingreso esperado",
  alquiler: "Alquiler",
  deuda: "Deuda",
  "gasto-fijo": "Gasto fijo",
  "gasto-variable": "Gasto variable",
  "deuda-compromiso": "Deuda o compromiso",
  "ahorro-objetivo": "Ahorro u objetivo",
  compra: "Compra planificada",
  otro: "Otro",
};
const formatoMontoPlanificacion = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const almacenamientoPlanificacion = window.gestorFinanzasStorage;
let planificacionesTemporales =
  almacenamientoPlanificacion.obtenerPlanificaciones();
let planBaseEscenarioEnEdicion = null;
let instantaneaBaseEscenarioEnEdicion = null;
let elementoPlanificacionEnEdicion = null;
let accionConfirmacionPlanificacion = null;
let estadoGuiaPlanificacion = "inactiva";
let pasoGuiaPlanificacion = 0;
let demostracionPlanificacionActiva = false;
let objetivoResaltadoGuia = null;

const fechaActual = new Date();
const periodoActual =
  `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, "0")}`;
let periodoEditorPlanificacion = periodoActual;
const claveGuiaPlanificacion = "gestorFinanzas.guiaPlanificacion.v1";

const guiaPlanificacionYaVista = () => {
  try {
    return window.localStorage.getItem(claveGuiaPlanificacion) !== null;
  } catch (error) {
    console.error("No se pudo consultar el estado de la guía práctica.", error);
    return false;
  }
};

const guardarEstadoGuiaPlanificacion = (estado) => {
  try {
    window.localStorage.setItem(claveGuiaPlanificacion, estado);
  } catch (error) {
    console.error("No se pudo guardar el estado de la guía práctica.", error);
  }
};

const vistaMovilGuiaPlanificacion = () =>
  window.matchMedia("(max-width: 600px)").matches;

const limpiarPosicionTarjetaGuiaPlanificacion = () => {
  ["left", "top", "right", "bottom"].forEach((propiedad) =>
    guiaInteractivaPlanificacion.style.removeProperty(propiedad),
  );
};

const obtenerObjetivosPasoGuia = () => {
  if (estadoGuiaPlanificacion === "inicio") {
    return [botonNuevaPlanificacion];
  }
  if (estadoGuiaPlanificacion !== "paso") {
    return [];
  }
  if (pasoGuiaPlanificacion === 1) {
    return [botonNuevaPlanificacion];
  }
  if (pasoGuiaPlanificacion === 2 || pasoGuiaPlanificacion === 4) {
    const fila = listaConceptosPlanificacion.querySelector(
      `.conceptos-editor tbody tr:nth-child(${pasoGuiaPlanificacion === 2 ? 1 : 2})`,
    );
    return fila
      ? [
          ...fila.querySelectorAll(
            '[name="concepto"], [name="tipo"], [name="monto"]',
          ),
        ]
      : [];
  }
  if (pasoGuiaPlanificacion === 3) {
    const botonAgregar = listaConceptosPlanificacion.querySelector(
      ".boton-agregar-concepto",
    );
    return botonAgregar ? [botonAgregar] : [];
  }
  return pasoGuiaPlanificacion === 5 ? [guardarPlanificacion] : [];
};

const renderizarGuiaPlanificacion = () => {
  document
    .querySelectorAll(".resaltado-guia-planificacion")
    .forEach((elemento) =>
      elemento.classList.remove("resaltado-guia-planificacion"),
    );
  objetivoResaltadoGuia = null;

  if (estadoGuiaPlanificacion === "inactiva") {
    guiaInteractivaPlanificacion.hidden = true;
    window.gestorFinanzasGuia.actualizarReserva();
    return;
  }

  guiaInteractivaPlanificacion.hidden = false;
  window.gestorFinanzasGuia.actualizarReserva();
  progresoGuiaPlanificacion.hidden = true;
  notaGuiaPlanificacion.hidden = true;
  avisoGuiaPlanificacion.hidden = true;
  anteriorGuiaPlanificacion.hidden = true;
  omitirGuiaPlanificacion.hidden = true;
  siguienteGuiaPlanificacion.hidden = true;

  if (estadoGuiaPlanificacion === "inicio") {
    tituloGuiaPlanificacion.textContent =
      "¿Hacemos una planificación juntos?";
    mensajeGuiaPlanificacion.textContent =
      "Una planificación te ayuda a organizar el dinero que ya recibiste o esperas recibir y a anotar los gastos que tienes durante el mes. Así podrás ver cuánto dinero te queda y decidir cómo usarlo. Practicaremos con un salario y un alquiler.";
    notaGuiaPlanificacion.textContent =
      "Esta demostración no se guardará ni cambiará tus datos.";
    notaGuiaPlanificacion.hidden = false;
    omitirGuiaPlanificacion.hidden = false;
    siguienteGuiaPlanificacion.textContent = "Vamos";
    siguienteGuiaPlanificacion.hidden = false;
  } else if (estadoGuiaPlanificacion === "paso") {
    const pasos = [
      null,
      {
        titulo: "Comienza aquí",
        mensaje: "Toca el botón verde + para comenzar una planificación.",
      },
      {
        titulo: "Anota un ingreso",
        mensaje:
          "Escribe Salario en Concepto, elige Ingreso y escribe 20000 en Importe. Es un ejemplo de 20.000 UYU.",
      },
      {
        titulo: "Agrega otro concepto",
        mensaje:
          "Toca + Agregar concepto para añadir otro ingreso o gasto.",
      },
      {
        titulo: "Anota un gasto",
        mensaje:
          "Escribe Alquiler, elige Gasto y escribe 8000 en Importe. Es un ejemplo de 8.000 UYU.",
      },
      {
        titulo: "Guarda la práctica",
        mensaje:
          "La categoría es opcional; para este ejemplo puedes dejarla sin elegir. Toca Guardar planificación para terminar la práctica.",
      },
    ];
    const paso = pasos[pasoGuiaPlanificacion];
    progresoGuiaPlanificacion.textContent =
      `Paso ${pasoGuiaPlanificacion} de ${pasos.length - 1}`;
    progresoGuiaPlanificacion.hidden = false;
    tituloGuiaPlanificacion.textContent = paso.titulo;
    mensajeGuiaPlanificacion.textContent = paso.mensaje;
    anteriorGuiaPlanificacion.hidden = pasoGuiaPlanificacion === 1;
    omitirGuiaPlanificacion.hidden = false;
    siguienteGuiaPlanificacion.hidden = ![2, 4].includes(
      pasoGuiaPlanificacion,
    );
    siguienteGuiaPlanificacion.textContent = "Siguiente";
  } else {
    tituloGuiaPlanificacion.textContent = "¡Listo!";
    mensajeGuiaPlanificacion.textContent =
      "La práctica terminó. Ahora puedes crear tu planificación con tus propios datos.";
    siguienteGuiaPlanificacion.textContent = "Terminar";
    siguienteGuiaPlanificacion.hidden = false;
  }

  const objetivos = obtenerObjetivosPasoGuia();
  objetivos.forEach((objetivo) =>
    objetivo.classList.add("resaltado-guia-planificacion"),
  );
  objetivoResaltadoGuia = objetivos[0] || null;
  if (vistaMovilGuiaPlanificacion()) {
    limpiarPosicionTarjetaGuiaPlanificacion();
  } else {
    window.gestorFinanzasGuia.colocarTarjeta(
      guiaInteractivaPlanificacion,
      objetivos,
    );
  }
};

const iniciarDemostracionPlanificacion = () => {
  demostracionPlanificacionActiva = true;
  prepararEditor();
  tituloEditorPlanificacion.textContent = "Práctica de planificación";
  descripcionEditorPlanificacion.textContent =
    "Sigue los pasos de la guía. Estos ejemplos no se guardarán.";
  if (vistaMovilGuiaPlanificacion()) {
    formularioEditorPlanificacion.prepend(guiaInteractivaPlanificacion);
  } else {
    editorPlanificacion.appendChild(guiaInteractivaPlanificacion);
  }
  editorPlanificacion.showModal();
  estadoGuiaPlanificacion = "paso";
  pasoGuiaPlanificacion = 2;
  renderizarGuiaPlanificacion();
};

const descartarDemostracionPlanificacion = () => {
  demostracionPlanificacionActiva = false;
  if (editorPlanificacion.open) {
    editorPlanificacion.close();
  }
  listaConceptosPlanificacion.textContent = "";
  document
    .getElementById("panelPlanificacion")
    .appendChild(guiaInteractivaPlanificacion);
};

const finalizarDemostracionPlanificacion = () => {
  descartarDemostracionPlanificacion();
  guardarEstadoGuiaPlanificacion("completada");
  estadoGuiaPlanificacion = "final";
  renderizarGuiaPlanificacion();
};

const descartarGuiaPlanificacion = () => {
  if (demostracionPlanificacionActiva) {
    descartarDemostracionPlanificacion();
  } else {
    document
      .getElementById("panelPlanificacion")
      .appendChild(guiaInteractivaPlanificacion);
  }
  guardarEstadoGuiaPlanificacion("omitida");
  estadoGuiaPlanificacion = "inactiva";
  renderizarGuiaPlanificacion();
};

const volverAlInicioDemostracion = () => {
  descartarDemostracionPlanificacion();
  estadoGuiaPlanificacion = "paso";
  pasoGuiaPlanificacion = 1;
  renderizarGuiaPlanificacion();
};

const validarConceptoDemostracion = (indiceFila, tipoEsperado) => {
  const fila = listaConceptosPlanificacion.querySelector(
    `.conceptos-editor tbody tr:nth-child(${indiceFila})`,
  );
  if (!fila) {
    return false;
  }
  const nombre = fila.querySelector('[name="concepto"]').value.trim();
  const tipo = fila.querySelector('[name="tipo"]').value;
  const monto = Number(fila.querySelector('[name="monto"]').value);
  return Boolean(nombre) && tipo === tipoEsperado && monto > 0;
};

const crearOpciones = (selector, opciones) => {
  opciones.forEach(([valor, texto]) => {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = texto;
    selector.appendChild(opcion);
  });
};

const crearFilaConcepto = (cuerpoTabla, conceptoExistente = null) => {
  const fila = document.createElement("tr");
  const celdaConcepto = document.createElement("td");
  const celdaTipo = document.createElement("td");
  const celdaMonto = document.createElement("td");
  const celdaAccion = document.createElement("td");
  const detallesConcepto = document.createElement("details");
  const resumenDetalles = document.createElement("summary");
  const camposDetalles = document.createElement("div");
  const etiquetaCategoria = document.createElement("label");
  const categoria = document.createElement("select");
  celdaConcepto.dataset.label = "Concepto";
  celdaTipo.dataset.label = "Tipo";
  celdaMonto.dataset.label = "Importe (UYU)";
  celdaAccion.dataset.label = "Acción";

  const concepto = document.createElement("input");
  concepto.type = "text";
  concepto.name = "concepto";
  concepto.autocomplete = "on";
  concepto.required = true;
  concepto.placeholder = "Ej. Salario, alquiler";
  concepto.setAttribute("aria-label", "Concepto");

  const tipo = document.createElement("select");
  tipo.name = "tipo";
  tipo.required = true;
  tipo.setAttribute("aria-label", "Tipo de concepto");
  crearOpciones(tipo, [
    ["", "Selecciona un tipo"],
    ["ingreso", "Ingreso"],
    ["gasto", "Gasto"],
  ]);

  detallesConcepto.className = "detalles-concepto";
  resumenDetalles.textContent = "Opciones adicionales (opcional)";
  etiquetaCategoria.textContent = "Categoría";
  categoria.name = "categoria";
  categoria.setAttribute("aria-label", "Categoría opcional");
  crearOpciones(categoria, [
    ["", "Sin categoría"],
    ["alquiler", "Alquiler"],
    ["deuda", "Deuda"],
    ["ahorro-objetivo", "Ahorro u objetivo"],
    ["otro", "Otro"],
  ]);
  etiquetaCategoria.appendChild(categoria);
  camposDetalles.className = "campos-detalles-concepto";
  camposDetalles.appendChild(etiquetaCategoria);
  detallesConcepto.append(resumenDetalles, camposDetalles);

  tipo.addEventListener("change", () => {
    const esIngreso = tipo.value === "ingreso";
    detallesConcepto.hidden = esIngreso;
    detallesConcepto.open = !esIngreso;
    if (esIngreso) {
      categoria.value = "";
    }
  });
  tipo.dispatchEvent(new Event("change"));

  const monto = document.createElement("input");
  monto.type = "number";
  monto.name = "monto";
  monto.min = "0.01";
  monto.step = "0.01";
  monto.required = true;
  monto.placeholder = "0.00";
  monto.setAttribute("aria-label", "Importe en pesos uruguayos (UYU)");

  if (conceptoExistente) {
    fila.dataset.conceptoId = conceptoExistente.id;
    concepto.value = conceptoExistente.nombre;
    const esIngreso = conceptoExistente.tipo === "ingreso";
    tipo.value = esIngreso ? "ingreso" : "gasto";
    tipo.dispatchEvent(new Event("change"));
    if (!esIngreso) {
      const categoriaGuardada = conceptoExistente.tipo;
      if (
        ![...categoria.options].some(
          (opcion) => opcion.value === categoriaGuardada,
        )
      ) {
        const opcionCategoriaGuardada = document.createElement("option");
        opcionCategoriaGuardada.value = categoriaGuardada;
        opcionCategoriaGuardada.textContent =
          nombresCategorias[categoriaGuardada] || categoriaGuardada;
        categoria.appendChild(opcionCategoriaGuardada);
      }
      categoria.value = conceptoExistente.tipo;
    }
    monto.value = String(conceptoExistente.monto);
  }

  const eliminar = document.createElement("button");
  eliminar.type = "button";
  eliminar.className = "eliminar-concepto boton-destructivo";
  eliminar.textContent = "×";
  eliminar.title = "Eliminar concepto";
  eliminar.setAttribute("aria-label", "Eliminar concepto");
  eliminar.addEventListener("click", () => fila.remove());

  celdaConcepto.appendChild(concepto);
  celdaConcepto.appendChild(detallesConcepto);
  celdaTipo.appendChild(tipo);
  celdaMonto.appendChild(monto);
  celdaAccion.appendChild(eliminar);
  fila.append(celdaConcepto, celdaTipo, celdaMonto, celdaAccion);
  cuerpoTabla.appendChild(fila);
};

const crearTablaConceptos = (idTanda = null) => {
  const seccion = document.createElement("section");
  const contenedorTabla = document.createElement("div");
  const tabla = document.createElement("table");
  const encabezado = document.createElement("thead");
  const filaEncabezado = document.createElement("tr");
  const cuerpoTabla = document.createElement("tbody");
  const botonAgregarConcepto = document.createElement("button");
  const textoBotonAgregarConcepto = document.createElement("span");

  seccion.className = "conceptos-editor";
  seccion.dataset.tandaId = idTanda || generarIdPlanificacion();
  contenedorTabla.className = "tabla-planificacion-scroll";
  tabla.className = "tabla-planificacion";
  tabla.setAttribute("aria-label", "Conceptos de la planificación");
  botonAgregarConcepto.type = "button";
  botonAgregarConcepto.className = "boton-agregar-concepto";
  botonAgregarConcepto.setAttribute("aria-label", "Agregar concepto");
  botonAgregarConcepto.title = "Agregar concepto";
  textoBotonAgregarConcepto.textContent = "Agregar concepto";
  botonAgregarConcepto.appendChild(textoBotonAgregarConcepto);
  botonAgregarConcepto.addEventListener("click", () => {
    crearFilaConcepto(cuerpoTabla);
    if (
      demostracionPlanificacionActiva &&
      pasoGuiaPlanificacion === 3
    ) {
      pasoGuiaPlanificacion = 4;
      renderizarGuiaPlanificacion();
    }
  });

  ["Concepto", "Tipo", "Importe (UYU)", "Acciones"].forEach((texto) => {
    const celda = document.createElement("th");
    celda.scope = "col";
    celda.textContent = texto;
    filaEncabezado.appendChild(celda);
  });

  encabezado.appendChild(filaEncabezado);
  tabla.append(encabezado, cuerpoTabla);
  contenedorTabla.appendChild(tabla);
  seccion.append(contenedorTabla, botonAgregarConcepto);
  listaConceptosPlanificacion.appendChild(seccion);
  crearFilaConcepto(cuerpoTabla);
};

const prepararEditor = (periodo = periodoActual) => {
  periodoEditorPlanificacion = periodo;
  listaConceptosPlanificacion.textContent = "";
  planBaseEscenarioEnEdicion = null;
  instantaneaBaseEscenarioEnEdicion = null;
  elementoPlanificacionEnEdicion = null;
  tituloEditorPlanificacion.textContent = "Preparar planificación";
  descripcionEditorPlanificacion.textContent =
    "Añade ingresos y conceptos; todos los importes se expresan en pesos uruguayos (UYU).";
  guardarPlanificacion.textContent = "Guardar planificación";
  errorEditorPlanificacion.hidden = true;
  errorEditorPlanificacion.textContent = "";
  crearTablaConceptos();
};

const formatearMontoPlanificacion = (monto) =>
  `$${formatoMontoPlanificacion.format(monto)}`;

const formatearSaldoCentavos = (centavos) => {
  const signo = centavos < 0 ? "-" : "";
  return `${signo}$${formatoMontoPlanificacion.format(Math.abs(centavos) / 100)}`;
};

const formatearDiferenciaCentavos = (centavos) => {
  const signo = centavos > 0 ? "+" : centavos < 0 ? "-" : "";
  return `${signo}$${formatoMontoPlanificacion.format(Math.abs(centavos) / 100)}`;
};

const mostrarPeriodo = (plan) =>
  `${nombresMeses[plan.mes]} ${plan.anio}`;

const generarIdPlanificacion = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const copiarPlanificacionParaComparacion = (plan) => ({
  id: plan.id,
  mes: plan.mes,
  anio: plan.anio,
  divididoEnTandas: plan.divididoEnTandas,
  tandas: plan.tandas.map((tanda) => ({
    id: tanda.id,
    conceptos: tanda.conceptos.map((concepto) => ({ ...concepto })),
  })),
});

const describirEstructuraPlanificacion = (plan) =>
  plan.divididoEnTandas
    ? `${plan.tandas.length} ${plan.tandas.length === 1 ? "tanda" : "tandas"}`
    : "Mes completo";

const obtenerConceptosConTanda = (plan) =>
  plan.tandas.flatMap((tanda, indiceTanda) =>
    tanda.conceptos.map((concepto) => ({ ...concepto, indiceTanda })),
  );

const compararPlanificaciones = (original, escenario) => {
  const cambios = [];
  const conceptosOriginales = obtenerConceptosConTanda(original);
  const conceptosEscenario = obtenerConceptosConTanda(escenario);
  const conceptosEscenarioPorId = new Map(
    conceptosEscenario.map((concepto) => [concepto.id, concepto]),
  );

  if (
    original.divididoEnTandas !== escenario.divididoEnTandas ||
    original.tandas.length !== escenario.tandas.length
  ) {
    cambios.push({
      tipo: "estructura",
      texto: `Organización · ${describirEstructuraPlanificacion(original)} → ${describirEstructuraPlanificacion(escenario)}`,
    });
  }

  conceptosOriginales.forEach((conceptoOriginal) => {
    const conceptoEscenario = conceptosEscenarioPorId.get(conceptoOriginal.id);
    if (!conceptoEscenario) {
      cambios.push({
        tipo: "eliminado",
        texto: `${conceptoOriginal.nombre} · eliminado · ${formatearMontoPlanificacion(conceptoOriginal.monto)}`,
      });
      return;
    }

    conceptosEscenarioPorId.delete(conceptoOriginal.id);
    const detalles = [];
    const nombre = conceptoOriginal.nombre === conceptoEscenario.nombre
      ? conceptoOriginal.nombre
      : `${conceptoOriginal.nombre} → ${conceptoEscenario.nombre}`;

    if (
      Math.round(conceptoOriginal.monto * 100) !==
      Math.round(conceptoEscenario.monto * 100)
    ) {
      detalles.push(
        `${formatearMontoPlanificacion(conceptoOriginal.monto)} → ${formatearMontoPlanificacion(conceptoEscenario.monto)}`,
      );
    }
    if (conceptoOriginal.tipo !== conceptoEscenario.tipo) {
      detalles.push(
        `Tipo ${nombresCategorias[conceptoOriginal.tipo]} → ${nombresCategorias[conceptoEscenario.tipo]}`,
      );
    }
    if (conceptoOriginal.indiceTanda !== conceptoEscenario.indiceTanda) {
      const tandaOriginal = original.divididoEnTandas
        ? `Tanda ${conceptoOriginal.indiceTanda + 1}`
        : "Mes completo";
      const tandaEscenario = escenario.divididoEnTandas
        ? `Tanda ${conceptoEscenario.indiceTanda + 1}`
        : "Mes completo";
      detalles.push(`${tandaOriginal} → ${tandaEscenario}`);
    }
    if (detalles.length > 0) {
      cambios.push({
        tipo: "modificado",
        texto: `${nombre} · ${detalles.join(" · ")}`,
      });
    }
  });

  conceptosEscenarioPorId.forEach((concepto) => {
    cambios.push({
      tipo: "agregado",
      texto: `${concepto.nombre} · agregado · ${formatearMontoPlanificacion(concepto.monto)}`,
    });
  });

  return cambios;
};

const crearBotonIconoPlanificacion = (
  icono,
  descripcion,
  claseAdicional,
  accion,
) => {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = `boton-icono-planificacion ${claseAdicional}`.trim();
  boton.textContent = icono;
  boton.title = descripcion;
  boton.setAttribute("aria-label", descripcion);
  boton.addEventListener("click", accion);
  return boton;
};

const crearLineaTicket = (concepto, etiquetaTanda = "") => {
  const elemento = document.createElement("li");
  const informacion = document.createElement("div");
  const nombre = document.createElement("span");
  const monto = document.createElement("span");
  const detalles = document.createElement("p");
  const datosCategoria = [nombresCategorias[concepto.tipo]];

  if (etiquetaTanda) {
    datosCategoria.push(etiquetaTanda);
  }

  const esIngreso = concepto.tipo === "ingreso";
  elemento.className = `linea-ticket ${esIngreso ? "linea-ticket--ingreso" : "linea-ticket--egreso"}`;
  informacion.className = "informacion-linea-ticket";
  nombre.textContent = concepto.nombre;
  monto.className = "monto-linea-ticket";
  monto.textContent = `${esIngreso ? "+" : "-"}${formatearMontoPlanificacion(concepto.monto)}`;
  detalles.textContent = datosCategoria.join(" · ");
  informacion.append(nombre, detalles);
  elemento.append(informacion, monto);
  return elemento;
};

const calcularSaldosTandas = (tandas) => {
  let saldoAcumuladoCentavos = 0;

  return tandas.map((tanda) => {
    const ingresosCentavos = tanda.conceptos.reduce(
      (total, concepto) =>
        concepto.tipo === "ingreso"
          ? total + Math.round(concepto.monto * 100)
          : total,
      0,
    );
    const egresosCentavos = tanda.conceptos.reduce(
      (total, concepto) =>
        concepto.tipo !== "ingreso"
          ? total + Math.round(concepto.monto * 100)
          : total,
      0,
    );

    saldoAcumuladoCentavos += ingresosCentavos - egresosCentavos;
    return saldoAcumuladoCentavos;
  });
};

const crearFilaRestanteTicket = (saldoCentavos) => {
  const fila = document.createElement("div");
  const etiqueta = document.createElement("span");
  const monto = document.createElement("strong");

  fila.className = "fila-restante-ticket";
  etiqueta.textContent = "Restante acumulado";
  monto.textContent = formatearSaldoCentavos(saldoCentavos);
  fila.append(etiqueta, monto);
  return fila;
};

const crearTarjetaPlanificacion = (plan) => {
  const tarjeta = document.createElement("article");
  const encabezado = document.createElement("header");
  const titulo = document.createElement("h3");
  const resumen = document.createElement("p");
  const lista = document.createElement("ul");
  const accionesEdicion = document.createElement("div");
  const acciones = document.createElement("div");
  const botonCrearEscenario = document.createElement("button");
  const saldosTandas = calcularSaldosTandas(plan.tandas);
  const conceptos = plan.tandas.flatMap((tanda, indice) =>
    tanda.conceptos.map((concepto) => ({
      concepto,
      etiquetaTanda: plan.divididoEnTandas ? `Tanda ${indice + 1}` : "",
    })),
  );
  const cantidadTandas = plan.divididoEnTandas ? plan.tandas.length : 0;
  const mostrarDetalle = conceptos.length > 3 || cantidadTandas > 1;

  tarjeta.className = "tarjeta-planificacion";
  accionesEdicion.className = "acciones-icono-planificacion";
  acciones.className = "acciones-tarjeta-planificacion";
  encabezado.className = "encabezado-tarjeta-planificacion";
  titulo.textContent = mostrarPeriodo(plan);
  const resumenTandas = !plan.divididoEnTandas
    ? "Mes completo"
    : cantidadTandas === 1
      ? "1 tanda"
      : `${cantidadTandas} tandas`;
  const resumenConceptos =
    conceptos.length === 1 ? "1 concepto" : `${conceptos.length} conceptos`;
  resumen.textContent = `${resumenTandas} · ${resumenConceptos}`;
  lista.className = "resumen-conceptos-planificacion";
  accionesEdicion.append(
    crearBotonIconoPlanificacion(
      "✎",
      `Editar planificación de ${mostrarPeriodo(plan)}`,
      "",
      () => abrirEditorPlanificacion(plan),
    ),
    crearBotonIconoPlanificacion(
      "×",
      `Eliminar planificación de ${mostrarPeriodo(plan)}`,
      "boton-destructivo",
      () => solicitarEliminarPlanificacion(plan),
    ),
  );

  conceptos.slice(0, 3).forEach(({ concepto, etiquetaTanda }) => {
    lista.appendChild(crearLineaTicket(concepto, etiquetaTanda));
  });

  encabezado.append(titulo, resumen);
  tarjeta.append(encabezado, accionesEdicion, lista);
  tarjeta.appendChild(
    crearFilaRestanteTicket(saldosTandas[saldosTandas.length - 1]),
  );

  if (mostrarDetalle) {
    const botonVerMas = document.createElement("button");
    botonVerMas.type = "button";
    botonVerMas.className = "boton-ver-mas";
    botonVerMas.textContent = "Ver más";
    botonVerMas.setAttribute(
      "aria-label",
      `Ver detalle de la planificación de ${mostrarPeriodo(plan)}`,
    );
    botonVerMas.addEventListener("click", () =>
      mostrarDetallePlanificacion(plan),
    );
    acciones.appendChild(botonVerMas);
  }

  botonCrearEscenario.type = "button";
  botonCrearEscenario.className = "boton-crear-escenario";
  botonCrearEscenario.textContent = "Crear escenario";
  botonCrearEscenario.setAttribute(
    "aria-label",
    `Crear un escenario comparativo para ${mostrarPeriodo(plan)}`,
  );
  botonCrearEscenario.addEventListener("click", () =>
    abrirEditorEscenario(plan),
  );
  acciones.appendChild(botonCrearEscenario);
  tarjeta.appendChild(acciones);

  if (plan.escenarios && plan.escenarios.length > 0) {
    tarjeta.appendChild(crearAcordeonEscenarios(plan));
  }

  return tarjeta;
};

const crearTarjetaEscenario = (escenario, planBase, indice) => {
  const tarjeta = document.createElement("article");
  const encabezadoTarjeta = document.createElement("div");
  const encabezado = document.createElement("h4");
  const accionesEdicion = document.createElement("div");
  const cambios = document.createElement("div");
  const resumenSaldos = document.createElement("div");
  const restanteFinal = document.createElement("p");
  const variacionFinal = document.createElement("p");
  const botonDetalle = document.createElement("button");
  const snapshot = escenario.baseSnapshot;
  const cambiosDetectados = compararPlanificaciones(
    snapshot,
    escenario,
  );
  const saldosBase = calcularSaldosTandas(snapshot.tandas);
  const saldosEscenario = calcularSaldosTandas(escenario.tandas);
  const saldoBase =
    saldosBase.length > 0 ? saldosBase[saldosBase.length - 1] : 0;
  const saldoEscenario =
    saldosEscenario.length > 0
      ? saldosEscenario[saldosEscenario.length - 1]
      : 0;
  const variacion = saldoEscenario - saldoBase;

  tarjeta.className = "tarjeta-escenario";
  encabezadoTarjeta.className = "encabezado-tarjeta-escenario";
  encabezado.textContent = escenario.nombre || `Escenario ${indice + 1}`;
  accionesEdicion.className = "acciones-icono-planificacion";
  accionesEdicion.append(
    crearBotonIconoPlanificacion(
      "✎",
      `Editar ${encabezado.textContent}`,
      "",
      () => abrirEditorPlanificacion(escenario, planBase),
    ),
    crearBotonIconoPlanificacion(
      "×",
      `Eliminar ${encabezado.textContent}`,
      "boton-destructivo",
      () => solicitarEliminarEscenario(escenario, planBase),
    ),
  );
  encabezadoTarjeta.append(encabezado, accionesEdicion);
  cambios.className = "lista-cambios-escenario";
  if (cambiosDetectados.length === 0) {
    const sinCambios = document.createElement("span");
    sinCambios.className = "cambio-escenario cambio-escenario--sin-cambios";
    sinCambios.textContent = "Sin cambios respecto de la planificación base";
    cambios.appendChild(sinCambios);
  } else {
    cambiosDetectados.forEach((cambio) => {
      const etiqueta = document.createElement("span");
      etiqueta.className = `cambio-escenario cambio-escenario--${cambio.tipo}`;
      etiqueta.textContent = cambio.texto;
      cambios.appendChild(etiqueta);
    });
  }

  resumenSaldos.className = "resumen-saldos-escenario";
  const montoFinal = document.createElement("strong");
  montoFinal.textContent = formatearSaldoCentavos(saldoEscenario);
  restanteFinal.append("Restante final: ", montoFinal);
  const montoVariacion = document.createElement("strong");
  montoVariacion.textContent = formatearDiferenciaCentavos(variacion);
  montoVariacion.className =
    variacion > 0
      ? "variacion-escenario--positiva"
      : variacion < 0
        ? "variacion-escenario--negativa"
        : "variacion-escenario--neutra";
  variacionFinal.append("Variación frente al original: ", montoVariacion);
  resumenSaldos.append(restanteFinal, variacionFinal);

  botonDetalle.type = "button";
  botonDetalle.className = "boton-ver-mas";
  botonDetalle.textContent = "Ver detalle";
  botonDetalle.setAttribute(
    "aria-label",
    `Ver detalle de ${encabezado.textContent}`,
  );
  botonDetalle.addEventListener("click", () =>
    mostrarDetallePlanificacion(escenario),
  );
  tarjeta.append(encabezadoTarjeta, cambios, resumenSaldos, botonDetalle);
  return tarjeta;
};

const crearAcordeonEscenarios = (plan) => {
  const acordeon = document.createElement("details");
  const encabezado = document.createElement("summary");
  const lista = document.createElement("div");

  acordeon.className = "acordeon-escenarios";
  acordeon.open = true;
  encabezado.textContent = `Escenarios comparativos (${plan.escenarios.length})`;
  lista.className = "lista-escenarios";
  plan.escenarios.forEach((escenario, indice) => {
    lista.appendChild(crearTarjetaEscenario(escenario, plan, indice));
  });
  acordeon.append(encabezado, lista);
  return acordeon;
};

const renderizarPlanificaciones = () => {
  tarjetasPlanificaciones.textContent = "";
  estadoPlanificaciones.hidden = planificacionesTemporales.length > 0;
  tarjetasPlanificaciones.hidden = planificacionesTemporales.length === 0;

  planificacionesTemporales
    .slice()
    .reverse()
    .forEach((plan) => {
      tarjetasPlanificaciones.appendChild(crearTarjetaPlanificacion(plan));
    });
};

const mostrarDetallePlanificacion = (plan) => {
  tituloDetallePlanificacion.textContent = plan.baseSnapshot
    ? `Detalle de ${plan.nombre}`
    : "Detalle de planificación";
  periodoDetallePlanificacion.textContent = mostrarPeriodo(plan);
  contenidoDetallePlanificacion.textContent = "";
  const saldosTandas = calcularSaldosTandas(plan.tandas);

  plan.tandas.forEach((tanda, indice) => {
    const seccion = document.createElement("section");
    const titulo = document.createElement("h3");
    const lista = document.createElement("ul");

    seccion.className = "detalle-tanda-planificacion ticket-planificacion";
    titulo.textContent = plan.divididoEnTandas
      ? `Tanda ${indice + 1}`
      : "Mes completo";
    lista.className = "lineas-ticket";
    tanda.conceptos.forEach((concepto) => {
      lista.appendChild(crearLineaTicket(concepto));
    });
    seccion.append(
      titulo,
      lista,
      crearFilaRestanteTicket(saldosTandas[indice]),
    );
    contenidoDetallePlanificacion.appendChild(seccion);
  });

  detallePlanificacion.showModal();
};

const construirPlanificacion = () => ({
  id: generarIdPlanificacion(),
  mes: Number(periodoEditorPlanificacion.split("-")[1]),
  anio: Number(periodoEditorPlanificacion.split("-")[0]),
  divididoEnTandas: false,
  creadaEn: new Date().toISOString(),
  tandas: [
    {
      id:
        listaConceptosPlanificacion.querySelector(".conceptos-editor")
          .dataset.tandaId ||
        generarIdPlanificacion(),
      conceptos: [
        ...listaConceptosPlanificacion.querySelectorAll(
          ".conceptos-editor tbody tr",
        ),
      ].map((fila) => {
        const esIngreso = fila.querySelector('[name="tipo"]').value === "ingreso";
        const categoria = fila.querySelector('[name="categoria"]').value;
        return {
          id: fila.dataset.conceptoId || generarIdPlanificacion(),
          nombre: fila.querySelector('[name="concepto"]').value.trim(),
          tipo: esIngreso ? "ingreso" : categoria || "otro",
          monto: Number(fila.querySelector('[name="monto"]').value),
        };
      }),
    },
  ],
});

const solicitarConfirmacionPlanificacion = ({
  titulo,
  mensaje,
  textoCancelar,
  textoAceptar,
  esDestructiva = false,
  alAceptar,
  alCancelar = () => {},
}) => {
  tituloConfirmacionPlanificacion.textContent = titulo;
  mensajeConfirmacionPlanificacion.textContent = mensaje;
  cancelarConfirmacionPlanificacion.textContent = textoCancelar;
  aceptarConfirmacionPlanificacion.textContent = textoAceptar;
  aceptarConfirmacionPlanificacion.className = "boton-confirmacion-aceptar";
  aceptarConfirmacionPlanificacion.classList.toggle(
    "boton-destructivo",
    esDestructiva,
  );
  accionConfirmacionPlanificacion = { alAceptar, alCancelar };
  modalConfirmacionPlanificacion.showModal();
};

const resolverConfirmacionPlanificacion = (aceptar) => {
  const accion = accionConfirmacionPlanificacion;
  accionConfirmacionPlanificacion = null;
  modalConfirmacionPlanificacion.close();

  if (!accion) {
    return;
  }
  if (aceptar) {
    accion.alAceptar();
  } else {
    accion.alCancelar();
  }
};

const generarNombreEscenario = (planBase) => {
  const numerosUsados = new Set(
    planBase.escenarios
      .map((escenario) => /^Escenario (\d+)$/.exec(escenario.nombre || ""))
      .filter(Boolean)
      .map((coincidencia) => Number(coincidencia[1])),
  );
  let numero = 1;
  while (numerosUsados.has(numero)) {
    numero += 1;
  }
  return `Escenario ${numero}`;
};

const solicitarEliminarPlanificacion = (plan) => {
  const cantidadEscenarios = plan.escenarios.length;
  const complemento = cantidadEscenarios
    ? ` También se eliminarán sus ${cantidadEscenarios} ${cantidadEscenarios === 1 ? "escenario asociado" : "escenarios asociados"}.`
    : "";
  solicitarConfirmacionPlanificacion({
    titulo: "¿Eliminar esta planificación?",
    mensaje: `Esta acción no se puede deshacer.${complemento}`,
    textoCancelar: "No, conservar",
    textoAceptar: "Sí, eliminar",
    esDestructiva: true,
    alAceptar: () => {
      planificacionesTemporales = planificacionesTemporales.filter(
        (planificacion) => planificacion !== plan,
      );
      almacenamientoPlanificacion.guardarPlanificaciones(
        planificacionesTemporales,
      );
      renderizarPlanificaciones();
    },
  });
};

const solicitarEliminarEscenario = (escenario, planBase) => {
  solicitarConfirmacionPlanificacion({
    titulo: "¿Eliminar este escenario?",
    mensaje: "Esta acción no se puede deshacer.",
    textoCancelar: "No, conservar",
    textoAceptar: "Sí, eliminar",
    esDestructiva: true,
    alAceptar: () => {
      planBase.escenarios = planBase.escenarios.filter(
        (elemento) => elemento !== escenario,
      );
      almacenamientoPlanificacion.guardarPlanificaciones(
        planificacionesTemporales,
      );
      renderizarPlanificaciones();
    },
  });
};

const guardarEdicionConfirmada = (planActualizado, edicion) => {
  Object.assign(edicion.plan, planActualizado);

  if (edicion.tipo === "planificacion") {
    const instantaneaActualizada = copiarPlanificacionParaComparacion(
      edicion.plan,
    );
    edicion.plan.escenarios.forEach((escenario) => {
      escenario.baseSnapshot = copiarPlanificacionParaComparacion(
        instantaneaActualizada,
      );
      escenario.mes = edicion.plan.mes;
      escenario.anio = edicion.plan.anio;
    });
  }

  elementoPlanificacionEnEdicion = null;
  planBaseEscenarioEnEdicion = null;
  instantaneaBaseEscenarioEnEdicion = null;
  almacenamientoPlanificacion.guardarPlanificaciones(
    planificacionesTemporales,
  );
  renderizarPlanificaciones();
  editorPlanificacion.close();
};

const guardarPlanificacionActual = (event) => {
  event.preventDefault();
  errorEditorPlanificacion.hidden = true;
  errorEditorPlanificacion.textContent = "";

  if (demostracionPlanificacionActiva) {
    finalizarDemostracionPlanificacion();
    return;
  }

  const noHayConceptos =
    listaConceptosPlanificacion.querySelectorAll(
      ".conceptos-editor tbody tr",
    ).length === 0;
  if (noHayConceptos) {
    errorEditorPlanificacion.textContent =
      "Añade al menos un concepto para guardar la planificación.";
    errorEditorPlanificacion.hidden = false;
    return;
  }

  const plan = construirPlanificacion();
  if (elementoPlanificacionEnEdicion) {
    const edicion = elementoPlanificacionEnEdicion;
    plan.id = edicion.plan.id;
    plan.creadaEn = edicion.plan.creadaEn;

    if (edicion.tipo === "planificacion") {
      plan.escenarios = edicion.plan.escenarios;
    } else {
      plan.nombre = edicion.plan.nombre;
      plan.baseSnapshot = copiarPlanificacionParaComparacion(
        edicion.planBase,
      );
    }

    solicitarConfirmacionPlanificacion({
      titulo: "¿Guardar los cambios?",
      mensaje: edicion.plan.divididoEnTandas || edicion.plan.tandas.length > 1
        ? "Se actualizarán los datos y la antigua división en tandas se convertirá en una sola lista mensual. Puedes cancelar para conservar el original."
        : "Se actualizarán los datos de esta planificación. Puedes cancelar para descartar la edición.",
      textoCancelar: "No, descartar cambios",
      textoAceptar: "Sí, guardar cambios",
      alAceptar: () => guardarEdicionConfirmada(plan, edicion),
      alCancelar: () => editorPlanificacion.close(),
    });
    return;
  }

  if (planBaseEscenarioEnEdicion) {
    plan.nombre = generarNombreEscenario(planBaseEscenarioEnEdicion);
    plan.baseSnapshot = instantaneaBaseEscenarioEnEdicion;
    planBaseEscenarioEnEdicion.escenarios.push(plan);
  } else {
    plan.escenarios = [];
    planificacionesTemporales.push(plan);
  }
  almacenamientoPlanificacion.guardarPlanificaciones(planificacionesTemporales);
  planBaseEscenarioEnEdicion = null;
  instantaneaBaseEscenarioEnEdicion = null;
  renderizarPlanificaciones();
  editorPlanificacion.close();
};

const cargarPlanificacionEnEditor = (plan) => {
  const seccion =
    listaConceptosPlanificacion.querySelector(".conceptos-editor");
  const cuerpoTabla = seccion.querySelector("tbody");
  seccion.dataset.tandaId = plan.tandas[0]?.id || generarIdPlanificacion();
  cuerpoTabla.textContent = "";
  plan.tandas
    .flatMap((tanda) => tanda.conceptos)
    .forEach((concepto) => crearFilaConcepto(cuerpoTabla, concepto));
  if (cuerpoTabla.children.length === 0) {
    crearFilaConcepto(cuerpoTabla);
  }
};

const abrirEditorEscenario = (planBase) => {
  prepararEditor(
    `${planBase.anio}-${String(planBase.mes).padStart(2, "0")}`,
  );
  planBaseEscenarioEnEdicion = planBase;
  instantaneaBaseEscenarioEnEdicion =
    copiarPlanificacionParaComparacion(planBase);
  tituloEditorPlanificacion.textContent = `Crear escenario de ${mostrarPeriodo(planBase)}`;
  descripcionEditorPlanificacion.textContent =
    "Edita esta copia sin cambiar la planificación original. Elige ingreso o gasto y agrega concepto e importe; los detalles son opcionales.";
  guardarPlanificacion.textContent = "Guardar escenario";
  cargarPlanificacionEnEditor(planBase);
  editorPlanificacion.showModal();
};

const abrirEditorPlanificacion = (plan, planBase = null) => {
  prepararEditor(`${plan.anio}-${String(plan.mes).padStart(2, "0")}`);
  elementoPlanificacionEnEdicion = {
    tipo: planBase ? "escenario" : "planificacion",
    plan,
    planBase,
  };
  tituloEditorPlanificacion.textContent = planBase
    ? `Editar ${plan.nombre}`
    : `Editar planificación · ${mostrarPeriodo(plan)}`;
  const planTieneTandasPrevias =
    plan.divididoEnTandas || plan.tandas.length > 1;
  descripcionEditorPlanificacion.textContent = planTieneTandasPrevias
    ? "Este plan antiguo usa tandas. Al guardar, sus conceptos quedarán en una sola lista mensual. Cada concepto necesita tipo, nombre e importe."
    : "Cada concepto necesita tipo, nombre e importe; la categoría es opcional.";
  guardarPlanificacion.textContent = "Guardar cambios";
  cargarPlanificacionEnEditor(plan);
  editorPlanificacion.showModal();
};

botonNuevaPlanificacion.addEventListener("click", () => {
  if (
    estadoGuiaPlanificacion === "paso" &&
    pasoGuiaPlanificacion === 1
  ) {
    iniciarDemostracionPlanificacion();
    return;
  }
  if (estadoGuiaPlanificacion === "inicio") {
    guardarEstadoGuiaPlanificacion("omitida");
    estadoGuiaPlanificacion = "inactiva";
    renderizarGuiaPlanificacion();
  }
  prepararEditor();
  tituloEditorPlanificacion.textContent = "Nueva planificación";
  descripcionEditorPlanificacion.textContent =
    "Agrega cada ingreso o gasto con su concepto e importe.";
  editorPlanificacion.showModal();
});
if (!almacenamientoPlanificacion.disponible) {
  botonNuevaPlanificacion.disabled = true;
}

document
  .getElementById("cancelarEditorPlanificacion")
  .addEventListener("click", () => {
    if (demostracionPlanificacionActiva) {
      volverAlInicioDemostracion();
      return;
    }
    editorPlanificacion.close();
  });

editorPlanificacion.addEventListener("close", () => {
  planBaseEscenarioEnEdicion = null;
  instantaneaBaseEscenarioEnEdicion = null;
  elementoPlanificacionEnEdicion = null;
  if (demostracionPlanificacionActiva) {
    volverAlInicioDemostracion();
  }
});

editorPlanificacion.addEventListener("cancel", (event) => {
  if (demostracionPlanificacionActiva) {
    event.preventDefault();
    volverAlInicioDemostracion();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && demostracionPlanificacionActiva) {
    event.preventDefault();
    volverAlInicioDemostracion();
  }
});

formularioEditorPlanificacion.addEventListener(
  "submit",
  guardarPlanificacionActual,
);
document
  .getElementById("cerrarDetallePlanificacion")
  .addEventListener("click", () => detallePlanificacion.close());

cancelarConfirmacionPlanificacion.addEventListener("click", () =>
  resolverConfirmacionPlanificacion(false),
);
aceptarConfirmacionPlanificacion.addEventListener("click", () =>
  resolverConfirmacionPlanificacion(true),
);
modalConfirmacionPlanificacion.addEventListener("cancel", (event) => {
  event.preventDefault();
  resolverConfirmacionPlanificacion(false);
});

const avanzarGuiaPlanificacion = () => {
  if (estadoGuiaPlanificacion === "inicio") {
    estadoGuiaPlanificacion = "paso";
    pasoGuiaPlanificacion = 1;
    renderizarGuiaPlanificacion();
    return;
  }

  if (estadoGuiaPlanificacion === "final") {
    estadoGuiaPlanificacion = "inactiva";
    renderizarGuiaPlanificacion();
    return;
  }

  if (pasoGuiaPlanificacion === 2) {
    if (!validarConceptoDemostracion(1, "ingreso")) {
      avisoGuiaPlanificacion.textContent =
        "Completa Salario, elige Ingreso y escribe un importe para continuar.";
      avisoGuiaPlanificacion.hidden = false;
      return;
    }
    pasoGuiaPlanificacion = 3;
  } else if (pasoGuiaPlanificacion === 4) {
    if (!validarConceptoDemostracion(2, "gasto")) {
      avisoGuiaPlanificacion.textContent =
        "Completa Alquiler, elige Gasto y escribe un importe para continuar.";
      avisoGuiaPlanificacion.hidden = false;
      return;
    }
    pasoGuiaPlanificacion = 5;
  }
  renderizarGuiaPlanificacion();
};

siguienteGuiaPlanificacion.addEventListener(
  "click",
  avanzarGuiaPlanificacion,
);
anteriorGuiaPlanificacion.addEventListener("click", () => {
  if (pasoGuiaPlanificacion === 2) {
    volverAlInicioDemostracion();
    return;
  }
  if (pasoGuiaPlanificacion > 2) {
    pasoGuiaPlanificacion -= 1;
    renderizarGuiaPlanificacion();
  }
});
omitirGuiaPlanificacion.addEventListener(
  "click",
  descartarGuiaPlanificacion,
);

document.addEventListener("seccion-cambiada", (event) => {
  if (event.detail.panel !== "panelPlanificacion" || demostracionPlanificacionActiva) {
    return;
  }
  if (
    estadoGuiaPlanificacion === "inactiva" &&
    !guiaPlanificacionYaVista() &&
    almacenamientoPlanificacion.disponible
  ) {
    estadoGuiaPlanificacion = "inicio";
  }
  renderizarGuiaPlanificacion();
});

window.addEventListener("resize", () => {
  if (!guiaInteractivaPlanificacion.hidden) {
    if (demostracionPlanificacionActiva) {
      if (vistaMovilGuiaPlanificacion()) {
        formularioEditorPlanificacion.prepend(guiaInteractivaPlanificacion);
      } else {
        editorPlanificacion.appendChild(guiaInteractivaPlanificacion);
      }
    }

    if (vistaMovilGuiaPlanificacion()) {
      limpiarPosicionTarjetaGuiaPlanificacion();
    } else {
      window.gestorFinanzasGuia.colocarTarjeta(
        guiaInteractivaPlanificacion,
        objetivoResaltadoGuia ? [objetivoResaltadoGuia] : [],
      );
    }
  }
});

renderizarPlanificaciones();
