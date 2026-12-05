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
let planificacionesTemporales = [];
let editorDivididoEnTandas = false;
let planBaseEscenarioEnEdicion = null;
let instantaneaBaseEscenarioEnEdicion = null;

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
  celdaMonto.dataset.label = "Importe";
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
  monto.setAttribute("aria-label", "Importe");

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

  ["Concepto", "Tipo", "Prioridad", "Importe", "Acciones"].forEach((texto) => {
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
  tituloEditorPlanificacion.textContent = "Preparar planificación";
  descripcionEditorPlanificacion.textContent =
    "Añade los ingresos y los conceptos que quieras incluir.";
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

  conceptos.slice(0, 3).forEach(({ concepto, etiquetaTanda }) => {
    lista.appendChild(crearLineaTicket(concepto, etiquetaTanda));
  });

  encabezado.append(titulo, resumen);
  tarjeta.append(encabezado, lista);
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

const crearTarjetaEscenario = (escenario, indice) => {
  const tarjeta = document.createElement("article");
  const encabezado = document.createElement("h4");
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
  encabezado.textContent = escenario.nombre || `Escenario ${indice + 1}`;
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
  tarjeta.append(encabezado, cambios, resumenSaldos, botonDetalle);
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
    lista.appendChild(crearTarjetaEscenario(escenario, indice));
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
  if (planBaseEscenarioEnEdicion) {
    plan.nombre = `Escenario ${planBaseEscenarioEnEdicion.escenarios.length + 1}`;
    plan.baseSnapshot = instantaneaBaseEscenarioEnEdicion;
    planBaseEscenarioEnEdicion.escenarios.push(plan);
  } else {
    plan.escenarios = [];
    planificacionesTemporales.push(plan);
  }
  planBaseEscenarioEnEdicion = null;
  instantaneaBaseEscenarioEnEdicion = null;
  renderizarPlanificaciones();
  editorPlanificacion.close();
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
    "Edita esta copia; la planificación original no cambiará.";
  guardarPlanificacion.textContent = "Guardar escenario";
  botonAgregarTanda.hidden = false;

  planBase.tandas.forEach((tanda, indice) => {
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
  editorPlanificacion.showModal();
};

botonNuevaPlanificacion.addEventListener("click", () => {
  modalNuevaPlanificacion.showModal();
});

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
    if (
      planBaseEscenarioEnEdicion &&
      !planBaseEscenarioEnEdicion.divididoEnTandas &&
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

modalConfirmacionEliminarTanda.addEventListener("close", () => {
  tandaPendienteDeEliminar = null;
});

renderizarPlanificaciones();
