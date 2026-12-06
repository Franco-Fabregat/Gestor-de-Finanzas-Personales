(() => {
  const claveAlmacenamiento = "gestorFinanzas.data.v1";
  const estadoAlmacenamiento = document.getElementById(
    "estadoAlmacenamiento",
  );
  const crearEstadoVacio = () => ({
    version: 1,
    movimientos: [],
    planificaciones: [],
  });

  let datos = crearEstadoVacio();
  let disponible = true;

  const mostrarError = (mensaje, error) => {
    estadoAlmacenamiento.textContent = mensaje;
    estadoAlmacenamiento.hidden = false;
    console.error(mensaje, error);
  };

  const copiarDatos = (valor) => JSON.parse(JSON.stringify(valor));

  try {
    const guardado = window.localStorage.getItem(claveAlmacenamiento);
    if (guardado !== null) {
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

      datos = datosGuardados;
    }
  } catch (error) {
    disponible = false;
    mostrarError(
      "No se pudieron cargar los datos guardados. La edición está desactivada para evitar sobrescribirlos.",
      error,
    );
  }

  const guardar = (cambios) => {
    if (!disponible) {
      return false;
    }

    const nuevosDatos = { ...datos, ...cambios };
    datos = nuevosDatos;

    try {
      window.localStorage.setItem(
        claveAlmacenamiento,
        JSON.stringify(nuevosDatos),
      );
      estadoAlmacenamiento.hidden = true;
      estadoAlmacenamiento.textContent = "";
      return true;
    } catch (error) {
      mostrarError(
        "No se pudieron guardar los cambios en este navegador. Los datos actuales podrían perderse al cerrar o recargar la página.",
        error,
      );
      return false;
    }
  };

  window.gestorFinanzasStorage = Object.freeze({
    disponible,
    obtenerMovimientos: () => copiarDatos(datos.movimientos),
    obtenerPlanificaciones: () => copiarDatos(datos.planificaciones),
    guardarMovimientos: (movimientos) => guardar({ movimientos }),
    guardarPlanificaciones: (planificaciones) =>
      guardar({ planificaciones }),
  });
})();
