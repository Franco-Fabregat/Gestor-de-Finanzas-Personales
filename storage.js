(() => {
  const claveAlmacenamiento = "gestorFinanzas.data.v1";
  const clavePendiente = "gestorFinanzas.pendingSync.v1";
  const clavePropietario = "gestorFinanzas.owner.v1";
  const estadoAlmacenamiento = document.getElementById(
    "estadoAlmacenamiento",
  );
  const crearEstadoVacio = () => ({
    version: 1,
    movimientos: [],
    planificaciones: [],
  });
  const mostrarError = (mensaje, error) => {
    estadoAlmacenamiento.textContent = mensaje;
    estadoAlmacenamiento.hidden = false;
    console.error(mensaje, error);
  };
  const copiarDatos = (valor) => JSON.parse(JSON.stringify(valor));
  const obtenerFechaLocal = () => {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
  };
  const generarId = () => {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }

    const valores = new Uint8Array(16);
    window.crypto.getRandomValues(valores);
    valores[6] = (valores[6] & 0x0f) | 0x40;
    valores[8] = (valores[8] & 0x3f) | 0x80;
    const hexadecimal = [...valores].map((valor) =>
      valor.toString(16).padStart(2, "0"),
    );
    return [
      hexadecimal.slice(0, 4).join(""),
      hexadecimal.slice(4, 6).join(""),
      hexadecimal.slice(6, 8).join(""),
      hexadecimal.slice(8, 10).join(""),
      hexadecimal.slice(10).join(""),
    ].join("-");
  };
  const esUuid = (valor) =>
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      valor,
    );
  const obtenerPeriodoFecha = (fecha) => {
    if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      return null;
    }
    const [anio, mes, dia] = fecha.split("-").map(Number);
    const fechaValidada = new Date(anio, mes - 1, dia);
    if (
      fechaValidada.getFullYear() !== anio ||
      fechaValidada.getMonth() !== mes - 1 ||
      fechaValidada.getDate() !== dia
    ) {
      return null;
    }
    return fecha.slice(0, 7);
  };
  const obtenerPeriodoPlanificacion = (planificacion) => {
    const anio = Number(planificacion.anio);
    const mes = Number(planificacion.mes);
    if (
      Number.isInteger(anio) &&
      Number.isInteger(mes) &&
      mes >= 1 &&
      mes <= 12
    ) {
      return `${anio}-${String(mes).padStart(2, "0")}`;
    }
    if (typeof planificacion.creadaEn === "string") {
      const fecha = new Date(planificacion.creadaEn);
      if (Number.isFinite(fecha.getTime())) {
        return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
      }
    }
    return null;
  };
  const normalizarConcepto = (concepto) => {
    const tipoOriginal = String(concepto.tipo || "").toLocaleLowerCase("es");
    const aliasTipos = {
      "ingreso estimado": "ingreso",
      "gasto estimado": "gasto",
      "dinero que ya tengo": "dinero-actual",
      "dinero actual": "dinero-actual",
    };
    const tiposValidos = ["ingreso", "gasto", "dinero-actual"];
    const tipoCanonico = aliasTipos[tipoOriginal] || tipoOriginal;
    if (!tipoCanonico) {
      throw new Error("Un concepto de planificación no tiene un tipo válido.");
    }
    const tipo = tiposValidos.includes(tipoCanonico) ? tipoCanonico : "gasto";
    const categoria =
      concepto.categoria ||
      (!tiposValidos.includes(tipoCanonico) && tipo === "gasto"
        ? tipoOriginal
        : "");
    const monto = Number(concepto.monto);
    const nombre = String(concepto.nombre || concepto.concepto || "").trim();
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new Error("Un concepto de planificación tiene un importe inválido.");
    }
    if (!nombre) {
      throw new Error("Un concepto de planificación no tiene nombre.");
    }
    return {
      id: concepto.id || generarId(),
      nombre,
      tipo,
      categoria,
      monto,
    };
  };
  const normalizarPlanificacion = (planificacion) => {
    const conceptosExistentes = Array.isArray(planificacion.conceptos)
      ? planificacion.conceptos
      : Array.isArray(planificacion.tandas)
        ? planificacion.tandas.flatMap((tanda) => tanda.conceptos || [])
        : [];
    const fechaCreacion = planificacion.creadaEn || planificacion.created_at;
    const fecha = fechaCreacion ? new Date(fechaCreacion) : new Date();
    if (fechaCreacion && !Number.isFinite(fecha.getTime())) {
      throw new Error("Una planificación tiene una fecha de creación inválida.");
    }
    const mes = planificacion.mes !== null &&
      planificacion.mes !== undefined &&
      planificacion.mes !== ""
      ? Number(planificacion.mes)
      : fecha.getMonth() + 1;
    const anio = planificacion.anio !== null &&
      planificacion.anio !== undefined &&
      planificacion.anio !== ""
      ? Number(planificacion.anio)
      : fecha.getFullYear();
    if (
      !Number.isInteger(mes) ||
      mes < 1 ||
      mes > 12 ||
      !Number.isInteger(anio) ||
      anio < 1
    ) {
      throw new Error("Una planificación tiene un período inválido.");
    }
    const plan = {
      id: esUuid(planificacion.id) ? planificacion.id : generarId(),
      mes,
      anio,
      creadaEn: Number.isFinite(fecha.getTime())
        ? fecha.toISOString()
        : new Date().toISOString(),
      conceptos: conceptosExistentes.map(normalizarConcepto),
    };
    if (plan.conceptos.length === 0 && planificacion.concepto) {
      plan.conceptos.push(
        normalizarConcepto({
          id: planificacion.id,
          nombre: planificacion.concepto,
          tipo: planificacion.tipo,
          categoria: planificacion.categoria,
          monto: planificacion.monto,
        }),
      );
    }
    return plan;
  };
  const normalizarMovimiento = (movimiento) => {
    const monto = Number.parseFloat(
      movimiento.cantidad ?? movimiento.monto,
    );
    const tipoOriginal = String(movimiento.tipo || "").toLocaleLowerCase("es");
    if (!Number.isFinite(monto) || monto <= 0) {
      throw new Error("Un movimiento financiero tiene un importe inválido.");
    }
    if (!["ingreso", "gasto"].includes(tipoOriginal)) {
      throw new Error("Un movimiento financiero tiene un tipo inválido.");
    }
    if (movimiento.fecha && !obtenerPeriodoFecha(movimiento.fecha)) {
      throw new Error("Un movimiento financiero tiene una fecha inválida.");
    }
    const descripcion = String(
      movimiento.descripcion || movimiento.concepto || "",
    ).trim();
    if (!descripcion) {
      throw new Error("Un movimiento financiero no tiene descripción.");
    }
    return {
      id: esUuid(movimiento.id) ? movimiento.id : generarId(),
      cantidad: `${monto} UYU`,
      tipo: tipoOriginal === "ingreso" ? "Ingreso" : "Gasto",
      descripcion,
      fecha: obtenerPeriodoFecha(movimiento.fecha)
        ? movimiento.fecha
        : obtenerFechaLocal(),
      created_at: movimiento.created_at || null,
    };
  };

  let datos = crearEstadoVacio();
  let disponible = true;
  let almacenamientoLocalAccesible = true;
  let datosLocalesInvalidos = false;
  let usuario = null;
  let colaSincronizacion = Promise.resolve();

  let guardado;
  try {
    guardado = window.localStorage.getItem(claveAlmacenamiento);
  } catch (error) {
    disponible = false;
    almacenamientoLocalAccesible = false;
    mostrarError(
      "No se pudo acceder al almacenamiento local de este navegador.",
      error,
    );
  }

  if (almacenamientoLocalAccesible && guardado !== null) {
    try {
      const datosGuardados = JSON.parse(guardado);
      if (
        !datosGuardados ||
        typeof datosGuardados !== "object" ||
        datosGuardados.version !== 1 ||
        !Array.isArray(datosGuardados.movimientos) ||
        !Array.isArray(datosGuardados.planificaciones)
      ) {
        throw new Error("El formato de los datos guardados no es compatible.");
      }

      datos = {
        version: 1,
        movimientos: datosGuardados.movimientos.map(normalizarMovimiento),
        planificaciones:
          datosGuardados.planificaciones.map(normalizarPlanificacion),
      };
    } catch (error) {
      disponible = false;
      datosLocalesInvalidos = true;
      mostrarError(
        "Los datos locales no se pudieron leer. Si hay una copia válida en Supabase, se podrá recuperar desde allí.",
        error,
      );
    }
  }

  const guardarLocalmente = (nuevoEstado) => {
    window.localStorage.setItem(
      claveAlmacenamiento,
      JSON.stringify(nuevoEstado),
    );
  };
  const serializarPendiente = (estado, eliminados) =>
    JSON.stringify({ userId: usuario.id, estado, eliminados });
  const acumularEliminadosPendientes = (estado, eliminados) => {
    const guardado = window.localStorage.getItem(clavePendiente);
    const anteriores =
      guardado === null ? null : JSON.parse(guardado);
    const eliminadosAnteriores =
      anteriores && anteriores.userId === usuario.id
        ? anteriores.eliminados
        : { movimientos: [], planificaciones: [] };
    return {
      movimientos: [
        ...new Set([
          ...eliminadosAnteriores.movimientos,
          ...eliminados.movimientos,
        ]),
      ].filter(
        (id) => !estado.movimientos.some((movimiento) => movimiento.id === id),
      ),
      planificaciones: [
        ...new Set([
          ...eliminadosAnteriores.planificaciones,
          ...eliminados.planificaciones,
        ]),
      ].filter(
        (id) =>
          !estado.planificaciones.some(
            (planificacion) => planificacion.id === id,
          ),
      ),
    };
  };

  const crearFilasMovimientos = (movimientos) =>
    movimientos.map((movimiento) => ({
      id: movimiento.id,
      user_id: usuario.id,
      created_at: movimiento.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
      concepto: movimiento.descripcion,
      monto: Number.parseFloat(movimiento.cantidad),
      tipo: movimiento.tipo.toLocaleLowerCase("es"),
      fecha: movimiento.fecha,
    }));

  const crearFilasPlanificaciones = (planificaciones) =>
    planificaciones.map((planificacion) => ({
      id: planificacion.id,
      user_id: usuario.id,
      created_at: planificacion.creadaEn,
      updated_at: new Date().toISOString(),
      concepto: null,
      monto: null,
      tipo: null,
      categoria: null,
      mes: planificacion.mes,
      anio: planificacion.anio,
      conceptos: planificacion.conceptos,
    }));

  const sincronizarTabla = async (tabla, filas, idsEliminados) => {
    if (filas.length > 0) {
      const { error: errorUpsert } = await window.supabaseClient
        .from(tabla)
        .upsert(filas, { onConflict: "id" });
      if (errorUpsert) {
        throw errorUpsert;
      }
    }

    if (idsEliminados.length > 0) {
      const { error: errorBorrado } = await window.supabaseClient
        .from(tabla)
        .delete()
        .eq("user_id", usuario.id)
        .in("id", idsEliminados);
      if (errorBorrado) {
        throw errorBorrado;
      }
    }
  };

  const sincronizarEstado = async (estado, eliminados) => {
    await sincronizarTabla(
      "movimientos",
      crearFilasMovimientos(estado.movimientos),
      eliminados.movimientos,
    );
    await sincronizarTabla(
      "planificaciones",
      crearFilasPlanificaciones(estado.planificaciones),
      eliminados.planificaciones,
    );
  };

  const programarSincronizacion = (eliminados) => {
    const instantanea = copiarDatos(datos);
    const eliminadosAcumulados = acumularEliminadosPendientes(
      instantanea,
      eliminados,
    );
    const serializada = serializarPendiente(
      instantanea,
      eliminadosAcumulados,
    );
    window.localStorage.setItem(clavePendiente, serializada);
    colaSincronizacion = colaSincronizacion
      .then(() => sincronizarEstado(instantanea, eliminadosAcumulados))
      .then(() => {
        if (window.localStorage.getItem(clavePendiente) === serializada) {
          window.localStorage.removeItem(clavePendiente);
        }
        estadoAlmacenamiento.hidden = true;
        estadoAlmacenamiento.textContent = "";
      })
      .catch((error) => {
        mostrarError(
          "Los cambios quedaron guardados en este navegador, pero no se pudieron sincronizar con Supabase. Se volverá a intentar al iniciar sesión.",
          error,
        );
      });
  };

  const leerEstadoRemoto = async () => {
    const [
      { data: movimientos, error: errorMovimientos },
      { data: planificaciones, error: errorPlanificaciones },
    ] = await Promise.all([
      window.supabaseClient
        .from("movimientos")
        .select("*")
        .eq("user_id", usuario.id),
      window.supabaseClient
        .from("planificaciones")
        .select("*")
        .eq("user_id", usuario.id),
    ]);
    if (errorMovimientos) {
      throw errorMovimientos;
    }
    if (errorPlanificaciones) {
      throw errorPlanificaciones;
    }

    return {
      version: 1,
      movimientos: movimientos.map(normalizarMovimiento),
      planificaciones: planificaciones.map((fila) =>
        normalizarPlanificacion({
          ...fila,
          creadaEn: fila.created_at,
        }),
      ),
    };
  };

  const estadoEstaVacio = (estado) =>
    estado.movimientos.length === 0 && estado.planificaciones.length === 0;

  const inicializar = async (usuarioAutenticado) => {
    if (!almacenamientoLocalAccesible) {
      throw new Error("El almacenamiento local no está disponible.");
    }
    usuario = usuarioAutenticado;

    const propietarioLocal = window.localStorage.getItem(clavePropietario);
    const estadoPendiente = window.localStorage.getItem(clavePendiente);
    const remoto = await leerEstadoRemoto();
    if (estadoPendiente !== null) {
      const pendiente = JSON.parse(estadoPendiente);
      if (pendiente.userId !== usuario.id) {
        throw new Error(
          "Hay cambios pendientes asociados a otra cuenta. Inicia sesión con esa cuenta para sincronizarlos.",
        );
      }
      datos = {
        version: 1,
        movimientos: pendiente.estado.movimientos.map(normalizarMovimiento),
        planificaciones: pendiente.estado.planificaciones.map(
          normalizarPlanificacion,
        ),
      };
      await sincronizarEstado(
        datos,
        pendiente.eliminados || { movimientos: [], planificaciones: [] },
      );
      window.localStorage.removeItem(clavePendiente);
    } else if (
      propietarioLocal !== usuario.id &&
      propietarioLocal !== null
    ) {
      datos = remoto;
    } else if (datosLocalesInvalidos) {
      if (estadoEstaVacio(remoto)) {
        throw new Error(
          "Los datos locales no se pueden leer y la cuenta de Supabase no tiene una copia para recuperar.",
        );
      }
      datos = remoto;
    } else if (estadoEstaVacio(remoto) && !estadoEstaVacio(datos)) {
      window.localStorage.setItem(
        clavePendiente,
        serializarPendiente(datos, { movimientos: [], planificaciones: [] }),
      );
      await sincronizarEstado(datos, {
        movimientos: [],
        planificaciones: [],
      });
      window.localStorage.removeItem(clavePendiente);
    } else {
      datos = remoto;
    }

    guardarLocalmente(datos);
    disponible = true;
    estadoAlmacenamiento.hidden = true;
    estadoAlmacenamiento.textContent = "";
    window.localStorage.setItem(clavePropietario, usuario.id);
    const periodoActual = obtenerFechaLocal().slice(0, 7);
    const movimientos = datos.movimientos.filter(
      (movimiento) => obtenerPeriodoFecha(movimiento.fecha) >= periodoActual,
    );
    const planificaciones = datos.planificaciones.filter((planificacion) => {
      const periodo = obtenerPeriodoPlanificacion(planificacion);
      return !periodo || periodo >= periodoActual;
    });
    if (
      movimientos.length !== datos.movimientos.length ||
      planificaciones.length !== datos.planificaciones.length
    ) {
      const eliminados = {
        movimientos: datos.movimientos
          .filter((movimiento) => !movimientos.includes(movimiento))
          .map((movimiento) => movimiento.id),
        planificaciones: datos.planificaciones
          .filter(
            (planificacion) => !planificaciones.includes(planificacion),
          )
          .map((planificacion) => planificacion.id),
      };
      datos = { ...datos, movimientos, planificaciones };
      guardarLocalmente(datos);
      window.localStorage.setItem(
        clavePendiente,
        serializarPendiente(datos, eliminados),
      );
      await sincronizarEstado(datos, eliminados);
      window.localStorage.removeItem(clavePendiente);
    }
  };

  const guardar = (cambios) => {
    if (!disponible || !usuario) {
      return false;
    }
    const nuevosDatos = { ...datos, ...cambios };
    const idsPresentes = (elementos) =>
      new Set(elementos.map((elemento) => elemento.id));
    const eliminados = {
      movimientos: Object.prototype.hasOwnProperty.call(
        cambios,
        "movimientos",
      )
        ? datos.movimientos
            .filter(
              (movimiento) =>
                !idsPresentes(cambios.movimientos).has(movimiento.id),
            )
            .map((movimiento) => movimiento.id)
        : [],
      planificaciones: Object.prototype.hasOwnProperty.call(
        cambios,
        "planificaciones",
      )
        ? datos.planificaciones
            .filter(
              (planificacion) =>
                !idsPresentes(cambios.planificaciones).has(planificacion.id),
            )
            .map((planificacion) => planificacion.id)
        : [],
    };
    try {
      guardarLocalmente(nuevosDatos);
      datos = nuevosDatos;
      programarSincronizacion(eliminados);
      return true;
    } catch (error) {
      mostrarError(
        "No se pudieron guardar los cambios. La edición está desactivada para evitar perder datos.",
        error,
      );
      return false;
    }
  };

  window.gestorFinanzasStorage = Object.freeze({
    get disponible() {
      return disponible;
    },
    inicializar,
    generarId,
    esperarSincronizacion: async () => {
      await colaSincronizacion;
      return window.localStorage.getItem(clavePendiente) === null;
    },
    obtenerMovimientos: () => copiarDatos(datos.movimientos),
    obtenerPlanificaciones: () => copiarDatos(datos.planificaciones),
    guardarMovimientos: (movimientos) =>
      guardar({ movimientos: movimientos.map(normalizarMovimiento) }),
    guardarPlanificaciones: (planificaciones) =>
      guardar({
        planificaciones: planificaciones.map(normalizarPlanificacion),
      }),
  });
})();
