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
  ingreso: "Ingreso estimado",
  gasto: "Gasto estimado",
  "dinero-actual": "Dinero que ya tengo",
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
let elementoPlanificacionEnEdicion = null;
let accionConfirmacionPlanificacion = null;
let estadoGuiaPlanificacion = "inactiva";
let pasoGuiaPlanificacion = 0;
let demostracionPlanificacionActiva = false;
let objetivoResaltadoGuia = null;

const obtenerPeriodoActualPlanificacion = (fecha = new Date()) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
let periodoEditorPlanificacion = obtenerPeriodoActualPlanificacion();
const tipoDineroActual = "dinero-actual";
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
          "Escribe Salario en Concepto, elige Ingreso estimado y escribe 20000 en Importe. Es un ejemplo de 20.000 UYU.",
      },
      {
        titulo: "Agrega otro concepto",
        mensaje:
          "Toca + Agregar concepto para añadir otro ingreso o gasto.",
      },
      {
        titulo: "Anota un gasto",
        mensaje:
          "Escribe Alquiler, elige Gasto estimado y escribe 8000 en Importe. Es un ejemplo de 8.000 UYU.",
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
    ["ingreso", "Ingreso estimado"],
    ["gasto", "Gasto estimado"],
    [tipoDineroActual, "Dinero que ya tengo"],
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
    const esGasto = tipo.value === "gasto";
    detallesConcepto.hidden = !esGasto;
    detallesConcepto.open = esGasto;
    if (!esGasto) {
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
    tipo.value = conceptoExistente.tipo;
    tipo.dispatchEvent(new Event("change"));
    if (conceptoExistente.categoria) {
      const categoriaGuardada = conceptoExistente.categoria;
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
      categoria.value = categoriaGuardada;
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

const crearTablaConceptos = () => {
  const seccion = document.createElement("section");
  const contenedorTabla = document.createElement("div");
  const tabla = document.createElement("table");
  const encabezado = document.createElement("thead");
  const filaEncabezado = document.createElement("tr");
  const cuerpoTabla = document.createElement("tbody");
  const botonAgregarConcepto = document.createElement("button");
  const textoBotonAgregarConcepto = document.createElement("span");

  seccion.className = "conceptos-editor";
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

const prepararEditor = (
  periodo = obtenerPeriodoActualPlanificacion(),
) => {
  periodoEditorPlanificacion = periodo;
  listaConceptosPlanificacion.textContent = "";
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

const mostrarPeriodo = (plan) =>
  `${nombresMeses[plan.mes]} ${plan.anio}`;

const generarIdPlanificacion = () => almacenamientoPlanificacion.generarId();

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

const crearLineaTicket = (concepto) => {
  const elemento = document.createElement("li");
  const informacion = document.createElement("div");
  const nombre = document.createElement("span");
  const monto = document.createElement("span");
  const detalles = document.createElement("p");
  const datosCategoria = [nombresCategorias[concepto.tipo]];
  if (concepto.categoria) {
    datosCategoria.push(nombresCategorias[concepto.categoria] || concepto.categoria);
  }

  const esDisponible =
    concepto.tipo === "ingreso" || concepto.tipo === tipoDineroActual;
  elemento.className = `linea-ticket ${esDisponible ? "linea-ticket--ingreso" : "linea-ticket--egreso"}`;
  informacion.className = "informacion-linea-ticket";
  nombre.textContent = concepto.nombre;
  monto.className = "monto-linea-ticket";
  monto.textContent = `${esDisponible ? "+" : "-"}${formatearMontoPlanificacion(concepto.monto)}`;
  detalles.textContent = datosCategoria.join(" · ");
  informacion.append(nombre, detalles);
  elemento.append(informacion, monto);
  return elemento;
};

const calcularSaldoPlanificacion = (conceptos) =>
  conceptos.reduce((saldo, concepto) => {
    const importe = Math.round(concepto.monto * 100);
    return concepto.tipo === "ingreso" || concepto.tipo === tipoDineroActual
      ? saldo + importe
      : saldo - importe;
  }, 0);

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
  const conceptos = plan.conceptos;
  const saldo = calcularSaldoPlanificacion(conceptos);
  const mostrarDetalle = conceptos.length > 3;

  tarjeta.className = "tarjeta-planificacion";
  accionesEdicion.className = "acciones-icono-planificacion";
  acciones.className = "acciones-tarjeta-planificacion";
  encabezado.className = "encabezado-tarjeta-planificacion";
  titulo.textContent = mostrarPeriodo(plan);
  const resumenConceptos =
    conceptos.length === 1 ? "1 concepto" : `${conceptos.length} conceptos`;
  resumen.textContent = resumenConceptos;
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

  conceptos.slice(0, 3).forEach((concepto) => {
    lista.appendChild(crearLineaTicket(concepto));
  });

  encabezado.append(titulo, resumen);
  tarjeta.append(encabezado, accionesEdicion, lista);
  tarjeta.appendChild(crearFilaRestanteTicket(saldo));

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

  tarjeta.appendChild(acciones);
  return tarjeta;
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
  tituloDetallePlanificacion.textContent = "Detalle de planificación";
  periodoDetallePlanificacion.textContent = mostrarPeriodo(plan);
  contenidoDetallePlanificacion.textContent = "";
  const seccion = document.createElement("section");
  const lista = document.createElement("ul");
  seccion.className = "ticket-planificacion";
  lista.className = "lineas-ticket";
  plan.conceptos.forEach((concepto) => {
    lista.appendChild(crearLineaTicket(concepto));
  });
  seccion.append(
    lista,
    crearFilaRestanteTicket(calcularSaldoPlanificacion(plan.conceptos)),
  );
  contenidoDetallePlanificacion.appendChild(seccion);
  detallePlanificacion.showModal();
};

const construirPlanificacion = () => {
  const fechaCreacion = new Date();
  const esNuevaPlanificacion = !elementoPlanificacionEnEdicion;
  const periodo = esNuevaPlanificacion
    ? obtenerPeriodoActualPlanificacion(fechaCreacion)
    : periodoEditorPlanificacion;
  const [anio, mes] = periodo.split("-").map(Number);

  return {
    id: generarIdPlanificacion(),
    mes,
    anio,
    creadaEn: fechaCreacion.toISOString(),
    conceptos: [
      ...listaConceptosPlanificacion.querySelectorAll(
        ".conceptos-editor tbody tr",
      ),
    ].map((fila) => ({
      id: fila.dataset.conceptoId || generarIdPlanificacion(),
      nombre: fila.querySelector('[name="concepto"]').value.trim(),
      tipo: fila.querySelector('[name="tipo"]').value,
      categoria: fila.querySelector('[name="categoria"]').value || null,
      monto: Number(fila.querySelector('[name="monto"]').value),
    })),
  };
};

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

const solicitarEliminarPlanificacion = (plan) => {
  solicitarConfirmacionPlanificacion({
    titulo: "¿Eliminar esta planificación?",
    mensaje: "Esta acción no se puede deshacer.",
    textoCancelar: "No, conservar",
    textoAceptar: "Sí, eliminar",
    esDestructiva: true,
    alAceptar: () => {
      const actualizadas = planificacionesTemporales.filter(
        (planificacion) => planificacion !== plan,
      );
      if (!almacenamientoPlanificacion.guardarPlanificaciones(actualizadas)) {
        return;
      }
      planificacionesTemporales = actualizadas;
      renderizarPlanificaciones();
    },
  });
};

const guardarEdicionConfirmada = (planActualizado, edicion) => {
  const actualizadas = planificacionesTemporales.map((planificacion) =>
    planificacion === edicion.plan ? planActualizado : planificacion,
  );
  if (!almacenamientoPlanificacion.guardarPlanificaciones(actualizadas)) {
    errorEditorPlanificacion.textContent =
      "No se pudo guardar la planificación. Conservamos el formulario para que puedas reintentar.";
    errorEditorPlanificacion.hidden = false;
    return;
  }
  Object.assign(edicion.plan, planActualizado);
  planificacionesTemporales = actualizadas;
  elementoPlanificacionEnEdicion = null;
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

    solicitarConfirmacionPlanificacion({
      titulo: "¿Guardar los cambios?",
      mensaje:
        "Se actualizará la lista de conceptos de esta planificación. Puedes cancelar para descartar la edición.",
      textoCancelar: "No, descartar cambios",
      textoAceptar: "Sí, guardar cambios",
      alAceptar: () => guardarEdicionConfirmada(plan, edicion),
      alCancelar: () => editorPlanificacion.close(),
    });
    return;
  }

  const actualizadas = [...planificacionesTemporales, plan];
  if (!almacenamientoPlanificacion.guardarPlanificaciones(actualizadas)) {
    errorEditorPlanificacion.textContent =
      "No se pudo guardar la planificación. Conservamos el formulario para que puedas reintentar.";
    errorEditorPlanificacion.hidden = false;
    return;
  }
  planificacionesTemporales = actualizadas;
  renderizarPlanificaciones();
  editorPlanificacion.close();
};

const cargarPlanificacionEnEditor = (plan) => {
  const cuerpoTabla = listaConceptosPlanificacion.querySelector(
    ".conceptos-editor tbody",
  );
  cuerpoTabla.textContent = "";
  plan.conceptos.forEach((concepto) => crearFilaConcepto(cuerpoTabla, concepto));
  if (cuerpoTabla.children.length === 0) {
    crearFilaConcepto(cuerpoTabla);
  }
};

const abrirEditorPlanificacion = (plan) => {
  prepararEditor(`${plan.anio}-${String(plan.mes).padStart(2, "0")}`);
  elementoPlanificacionEnEdicion = { plan };
  tituloEditorPlanificacion.textContent =
    `Editar planificación · ${mostrarPeriodo(plan)}`;
  descripcionEditorPlanificacion.textContent =
    "Cada concepto conserva su tipo, categoría e importe; “Dinero que ya tengo” corresponde al inicio del mes.";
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
    "Agrega ingresos y gastos estimados. “Dinero que ya tengo” debe ser el importe disponible al iniciar el mes, antes de registrar sus movimientos.";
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
        "Completa Salario, elige Ingreso estimado y escribe un importe para continuar.";
      avisoGuiaPlanificacion.hidden = false;
      return;
    }
    pasoGuiaPlanificacion = 3;
  } else if (pasoGuiaPlanificacion === 4) {
    if (!validarConceptoDemostracion(2, "gasto")) {
      avisoGuiaPlanificacion.textContent =
        "Completa Alquiler, elige Gasto estimado y escribe un importe para continuar.";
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
