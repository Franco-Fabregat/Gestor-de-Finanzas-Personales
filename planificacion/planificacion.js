const botonNuevaPlanificacion = document.getElementById("nuevaPlanificacion");
const modalNuevaPlanificacion = document.getElementById(
  "modalNuevaPlanificacion",
);
const formularioNuevaPlanificacion = document.getElementById(
  "formularioNuevaPlanificacion",
);
const mesPlanificacion = document.getElementById("mesPlanificacion");
const anioPlanificacion = document.getElementById("anioPlanificacion");
const editorPlanificacion = document.getElementById("editorPlanificacion");
const periodoEditorPlanificacion = document.getElementById(
  "periodoEditorPlanificacion",
);
const tituloEditorPlanificacion = document.getElementById(
  "tituloEditorPlanificacion",
);
const descripcionEditorPlanificacion = document.getElementById(
  "descripcionEditorPlanificacion",
);
const tablasTandas = document.getElementById("tablasTandas");
const botonAgregarTanda = document.getElementById("agregarTanda");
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
const modalConfirmacionEliminarTanda = document.getElementById(
  "modalConfirmacionEliminarTanda",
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
let tandaPendienteDeEliminar = null;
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
  "gasto-fijo": "Gasto fijo",
  "gasto-variable": "Gasto variable",
  "deuda-compromiso": "Deuda o compromiso",
  "ahorro-objetivo": "Ahorro u objetivo",
  compra: "Compra planificada",
  otro: "Otro",
};
const nombresPrioridades = {
  esencial: "Esencial",
  importante: "Importante",
  flexible: "Flexible",
};
const formatoMontoPlanificacion = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const almacenamientoPlanificacion = window.gestorFinanzasStorage;
let planificacionesTemporales =
  almacenamientoPlanificacion.obtenerPlanificaciones();
let editorDivididoEnTandas = false;
let planBaseEscenarioEnEdicion = null;
let instantaneaBaseEscenarioEnEdicion = null;
let elementoPlanificacionEnEdicion = null;
let accionConfirmacionPlanificacion = null;

const fechaActual = new Date();
mesPlanificacion.value = String(fechaActual.getMonth() + 1);
anioPlanificacion.value = String(fechaActual.getFullYear());

const crearOpciones = (selector, opciones) => {
  opciones.forEach(([valor, texto]) => {
    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = texto;
    selector.appendChild(opcion);
  });
};

const obtenerOrdenConcepto = (concepto) => {
  if (concepto.tipo === "ingreso") {
    return 0;
  }

  const ordenPrioridad = {
    esencial: 1,
    importante: 2,
    flexible: 3,
  };
  return ordenPrioridad[concepto.prioridad] || 4;
};

const ordenarConceptos = (conceptos) =>
  conceptos
    .map((concepto, indice) => ({ concepto, indice }))
    .sort(
      (a, b) =>
        obtenerOrdenConcepto(a.concepto) - obtenerOrdenConcepto(b.concepto) ||
        a.indice - b.indice,
    )
    .map(({ concepto }) => concepto);

const crearFilaConcepto = (cuerpoTabla, conceptoExistente = null) => {
  const fila = document.createElement("tr");
  const celdaConcepto = document.createElement("td");
  const celdaTipo = document.createElement("td");
  const celdaPrioridad = document.createElement("td");
  const celdaMonto = document.createElement("td");
  const celdaAccion = document.createElement("td");
  celdaConcepto.dataset.label = "Concepto";
  celdaTipo.dataset.label = "Tipo";
  celdaPrioridad.dataset.label = "Prioridad";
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
  tipo.setAttribute("aria-label", "Tipo o categoría");
  crearOpciones(tipo, [
    ["", "Selecciona un tipo"],
    ["ingreso", "Ingreso esperado"],
    ["gasto-fijo", "Gasto fijo"],
    ["gasto-variable", "Gasto variable"],
    ["deuda-compromiso", "Deuda o compromiso"],
    ["ahorro-objetivo", "Ahorro u objetivo"],
    ["compra", "Compra planificada"],
    ["otro", "Otro"],
  ]);

  const prioridad = document.createElement("select");
  prioridad.name = "prioridad";
  prioridad.disabled = true;
  prioridad.setAttribute("aria-label", "Prioridad");
  crearOpciones(prioridad, [
    ["no-aplica", "No aplica"],
    ["", "Selecciona prioridad"],
    ["esencial", "Esencial"],
    ["importante", "Importante"],
    ["flexible", "Flexible"],
  ]);

  tipo.addEventListener("change", () => {
    const esIngreso = tipo.value === "ingreso";
    prioridad.disabled = esIngreso || tipo.value === "";
    prioridad.required = !esIngreso && tipo.value !== "";
    prioridad.value = esIngreso ? "no-aplica" : "";
  });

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
    if (conceptoExistente.tipo !== "ingreso") {
      prioridad.value = conceptoExistente.prioridad;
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
  celdaTipo.appendChild(tipo);
  celdaPrioridad.appendChild(prioridad);
  celdaMonto.appendChild(monto);
  celdaAccion.appendChild(eliminar);
  fila.append(
    celdaConcepto,
    celdaTipo,
    celdaPrioridad,
    celdaMonto,
    celdaAccion,
  );
  cuerpoTabla.appendChild(fila);
};

const actualizarTitulosTandas = () => {
  const secciones = [...tablasTandas.querySelectorAll(".tanda-editor")];
  const hayVariasTandas = secciones.length > 1;

  secciones.forEach((seccion, indice) => {
    const encabezado = seccion.querySelector(".encabezado-tanda-editor");
    const titulo = seccion.querySelector(".titulo-tanda");
    const tabla = seccion.querySelector(".tabla-planificacion");

    encabezado.hidden = !hayVariasTandas;
    titulo.hidden = !hayVariasTandas;
    titulo.textContent = `Tanda ${indice + 1}`;
    seccion.querySelector(".boton-eliminar-tanda").hidden = !hayVariasTandas;
    tabla.setAttribute(
      "aria-label",
      hayVariasTandas
        ? `Conceptos de la Tanda ${indice + 1}`
        : "Conceptos de la planificación",
    );
  });
};

const agregarTablaTanda = (idTanda = null) => {
  const seccion = document.createElement("section");
  const encabezadoTanda = document.createElement("div");
  const titulo = document.createElement("h3");
  const botonEliminarTanda = document.createElement("button");
  const contenedorTabla = document.createElement("div");
  const tabla = document.createElement("table");
  const encabezado = document.createElement("thead");
  const filaEncabezado = document.createElement("tr");
  const cuerpoTabla = document.createElement("tbody");
  const botonAgregarConcepto = document.createElement("button");
  const textoBotonAgregarConcepto = document.createElement("span");

  seccion.className = "tanda-editor";
  seccion.dataset.tandaId = idTanda || generarIdPlanificacion();
  encabezadoTanda.className = "encabezado-tanda-editor";
  titulo.className = "titulo-tanda";
  titulo.hidden = true;
  botonEliminarTanda.type = "button";
  botonEliminarTanda.className = "boton-eliminar-tanda boton-destructivo";
  botonEliminarTanda.textContent = "Eliminar tanda";
  botonEliminarTanda.setAttribute(
    "aria-label",
    "Eliminar esta tanda y sus conceptos",
  );
  botonEliminarTanda.addEventListener("click", () => {
    tandaPendienteDeEliminar = seccion;
    modalConfirmacionEliminarTanda.showModal();
  });
  encabezadoTanda.append(titulo, botonEliminarTanda);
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
  });

  [
    "Concepto",
    "Tipo",
    "Prioridad",
    "Importe (UYU)",
    "Acciones",
  ].forEach((texto) => {
    const celda = document.createElement("th");
    celda.scope = "col";
    celda.textContent = texto;
    filaEncabezado.appendChild(celda);
  });

  encabezado.appendChild(filaEncabezado);
  tabla.append(encabezado, cuerpoTabla);
  contenedorTabla.appendChild(tabla);
  seccion.append(
    encabezadoTanda,
    contenedorTabla,
    botonAgregarConcepto,
  );
  tablasTandas.appendChild(seccion);
  crearFilaConcepto(cuerpoTabla);
  actualizarTitulosTandas();
};

const prepararEditor = (dividirEnTandas) => {
  const nombreMes = mesPlanificacion.selectedOptions[0].textContent;
  periodoEditorPlanificacion.textContent =
    `${nombreMes} ${anioPlanificacion.value}`;
  tablasTandas.textContent = "";
  editorDivididoEnTandas = dividirEnTandas;
  planBaseEscenarioEnEdicion = null;
  instantaneaBaseEscenarioEnEdicion = null;
  elementoPlanificacionEnEdicion = null;
  tituloEditorPlanificacion.textContent = "Preparar planificación";
  descripcionEditorPlanificacion.textContent =
    "Añade ingresos y conceptos; todos los importes se expresan en pesos uruguayos (UYU).";
  guardarPlanificacion.textContent = "Guardar planificación";
  errorEditorPlanificacion.hidden = true;
  errorEditorPlanificacion.textContent = "";
  botonAgregarTanda.hidden = !dividirEnTandas;
  agregarTablaTanda();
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
    if (conceptoOriginal.prioridad !== conceptoEscenario.prioridad) {
      detalles.push(
        `Prioridad ${nombresPrioridades[conceptoOriginal.prioridad] || "No aplica"} → ${nombresPrioridades[conceptoEscenario.prioridad] || "No aplica"}`,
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

  if (concepto.prioridad) {
    datosCategoria.push(nombresPrioridades[concepto.prioridad]);
  }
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
    ordenarConceptos(tanda.conceptos).map((concepto) => ({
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
    ordenarConceptos(tanda.conceptos).forEach((concepto) => {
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
  mes: Number(mesPlanificacion.value),
  anio: Number(anioPlanificacion.value),
  divididoEnTandas: editorDivididoEnTandas,
  creadaEn: new Date().toISOString(),
  tandas: [...tablasTandas.querySelectorAll(".tanda-editor")].map(
    (seccion) => ({
      id: seccion.dataset.tandaId || generarIdPlanificacion(),
      conceptos: [...seccion.querySelectorAll("tbody tr")].map((fila) => {
        const tipo = fila.querySelector('[name="tipo"]').value;
        const prioridad = fila.querySelector('[name="prioridad"]').value;
        return {
          id: fila.dataset.conceptoId || generarIdPlanificacion(),
          nombre: fila.querySelector('[name="concepto"]').value.trim(),
          tipo,
          prioridad: tipo === "ingreso" ? null : prioridad,
          monto: Number(fila.querySelector('[name="monto"]').value),
        };
      }),
    }),
  ),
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

  const tandasVacias = [
    ...tablasTandas.querySelectorAll(".tanda-editor"),
  ].some((seccion) => seccion.querySelectorAll("tbody tr").length === 0);
  if (tandasVacias) {
    errorEditorPlanificacion.textContent =
      "Cada tanda debe incluir al menos un concepto para guardar la planificación.";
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
      mensaje:
        "Se actualizarán los datos de esta planificación. Puedes cancelar para descartar la edición.",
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
  plan.tandas.forEach((tanda, indice) => {
    let seccion = tablasTandas.querySelector(".tanda-editor");
    if (indice > 0) {
      agregarTablaTanda(tanda.id);
      seccion = tablasTandas.querySelector(".tanda-editor:last-child");
    }
    seccion.dataset.tandaId = tanda.id;
    const cuerpoTabla = seccion.querySelector("tbody");
    cuerpoTabla.textContent = "";
    tanda.conceptos.forEach((concepto) =>
      crearFilaConcepto(cuerpoTabla, concepto),
    );
    if (tanda.conceptos.length === 0) {
      crearFilaConcepto(cuerpoTabla);
    }
  });
  actualizarTitulosTandas();
};

const abrirEditorEscenario = (planBase) => {
  mesPlanificacion.value = String(planBase.mes);
  anioPlanificacion.value = String(planBase.anio);
  prepararEditor(planBase.divididoEnTandas);
  planBaseEscenarioEnEdicion = planBase;
  instantaneaBaseEscenarioEnEdicion =
    copiarPlanificacionParaComparacion(planBase);
  tituloEditorPlanificacion.textContent = `Crear escenario de ${mostrarPeriodo(planBase)}`;
  descripcionEditorPlanificacion.textContent =
    "Edita esta copia; la planificación original no cambiará. Los importes se expresan en pesos uruguayos (UYU).";
  guardarPlanificacion.textContent = "Guardar escenario";
  botonAgregarTanda.hidden = false;
  cargarPlanificacionEnEditor(planBase);
  editorPlanificacion.showModal();
};

const abrirEditorPlanificacion = (plan, planBase = null) => {
  mesPlanificacion.value = String(plan.mes);
  anioPlanificacion.value = String(plan.anio);
  prepararEditor(plan.divididoEnTandas);
  elementoPlanificacionEnEdicion = {
    tipo: planBase ? "escenario" : "planificacion",
    plan,
    planBase,
  };
  tituloEditorPlanificacion.textContent = planBase
    ? `Editar ${plan.nombre}`
    : `Editar planificación · ${mostrarPeriodo(plan)}`;
  descripcionEditorPlanificacion.textContent =
    "Los cambios se aplicarán solo después de confirmarlos. Los importes se expresan en pesos uruguayos (UYU).";
  guardarPlanificacion.textContent = "Guardar cambios";
  botonAgregarTanda.hidden = false;
  cargarPlanificacionEnEditor(plan);
  editorPlanificacion.showModal();
};

botonNuevaPlanificacion.addEventListener("click", () => {
  modalNuevaPlanificacion.showModal();
});
if (!almacenamientoPlanificacion.disponible) {
  botonNuevaPlanificacion.disabled = true;
}

document
  .getElementById("cancelarNuevaPlanificacion")
  .addEventListener("click", () => modalNuevaPlanificacion.close());

formularioNuevaPlanificacion.addEventListener("submit", (event) => {
  event.preventDefault();
  const dividirEnTandas =
    formularioNuevaPlanificacion.querySelector(
      'input[name="dividirTandas"]:checked',
    ).value === "si";

  prepararEditor(dividirEnTandas);
  modalNuevaPlanificacion.close();
  editorPlanificacion.showModal();
});

botonAgregarTanda.addEventListener("click", () => {
  editorDivididoEnTandas = true;
  agregarTablaTanda();
});

document
  .getElementById("cancelarEditorPlanificacion")
  .addEventListener("click", () => editorPlanificacion.close());

editorPlanificacion.addEventListener("close", () => {
  planBaseEscenarioEnEdicion = null;
  instantaneaBaseEscenarioEnEdicion = null;
  elementoPlanificacionEnEdicion = null;
});

formularioEditorPlanificacion.addEventListener(
  "submit",
  guardarPlanificacionActual,
);
document
  .getElementById("cerrarDetallePlanificacion")
  .addEventListener("click", () => detallePlanificacion.close());

document
  .getElementById("cancelarConfirmacionEliminarTanda")
  .addEventListener("click", () => modalConfirmacionEliminarTanda.close());

document
  .getElementById("confirmarEliminarTanda")
  .addEventListener("click", () => {
    if (
      !tandaPendienteDeEliminar ||
      tablasTandas.querySelectorAll(".tanda-editor").length <= 1
    ) {
      modalConfirmacionEliminarTanda.close();
      return;
    }

    tandaPendienteDeEliminar.remove();
    tandaPendienteDeEliminar = null;
    modalConfirmacionEliminarTanda.close();
    const planOriginalEnEdicion = elementoPlanificacionEnEdicion
      ? elementoPlanificacionEnEdicion.plan
      : planBaseEscenarioEnEdicion;
    if (
      planOriginalEnEdicion &&
      !planOriginalEnEdicion.divididoEnTandas &&
      tablasTandas.querySelectorAll(".tanda-editor").length === 1
    ) {
      editorDivididoEnTandas = false;
    }
    actualizarTitulosTandas();

    const siguienteBotonEliminar = tablasTandas.querySelector(
      ".boton-eliminar-tanda:not([hidden])",
    );
    (siguienteBotonEliminar || botonAgregarTanda).focus();
  });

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

modalConfirmacionEliminarTanda.addEventListener("close", () => {
  tandaPendienteDeEliminar = null;
});

renderizarPlanificaciones();
