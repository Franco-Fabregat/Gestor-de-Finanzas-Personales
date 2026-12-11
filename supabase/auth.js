(() => {
  const botonGoogle = document.getElementById("iniciarSesionGoogle");
  const botonEntrar = document.getElementById("entrarAplicacion");
  const botonCerrarSesion = document.getElementById("cerrarSesion");
  const estado = document.getElementById("estadoInicioSesion");
  const errorInicioSesion = document.getElementById("errorInicioSesion");
  const clienteConfigurado = window.gestorFinanzasSupabaseConfig;
  let conservarDatosAlCerrar = false;

  const mostrarError = (mensaje, error) => {
    errorInicioSesion.textContent = mensaje;
    errorInicioSesion.hidden = false;
    estado.textContent = "";
    console.error(mensaje, error);
  };

  const cargarScript = (ruta) =>
    new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = ruta;
      script.onload = resolve;
      script.onerror = () =>
        reject(new Error(`No se pudo cargar el módulo ${ruta}.`));
      document.body.appendChild(script);
    });

  const cargarAplicacion = async (usuario) => {
    estado.textContent = "Conectando con tu cuenta y cargando tus datos…";
    botonGoogle.disabled = true;
    try {
      await window.gestorFinanzasStorage.inicializar(usuario);
      for (const ruta of [
        "movimientos/movimientos.js",
        "planificacion/planificacion.js",
        "comparacion/comparacion.js",
      ]) {
        await cargarScript(ruta);
      }

      document.getElementById("usuarioAutenticado").textContent =
        usuario.email || "Sesión iniciada";
      document.getElementById("usuarioAutenticado").hidden = false;
      botonCerrarSesion.hidden = false;
      botonGoogle.hidden = true;
      botonEntrar.hidden = false;
      botonEntrar.disabled = false;
      estado.textContent = "Sesión protegida con Google.";
      errorInicioSesion.hidden = true;
    } catch (error) {
      mostrarError(
        "No se pudo cargar o sincronizar tu información. Revisa las tablas, las políticas RLS y la conexión antes de continuar.",
        error,
      );
      botonGoogle.disabled = false;
      document.getElementById("usuarioAutenticado").textContent =
        usuario.email || "Sesión iniciada";
      document.getElementById("usuarioAutenticado").hidden = false;
      botonCerrarSesion.hidden = false;
    }
  };

  const iniciarSesion = async () => {
    botonGoogle.disabled = true;
    estado.textContent = "Abriendo el inicio de sesión de Google…";
    errorInicioSesion.hidden = true;
    try {
      const destino = new URL(window.location.href);
      destino.search = "";
      destino.hash = "";
      const { error } = await window.supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: destino.toString() },
      });
      if (error) {
        throw error;
      }
    } catch (error) {
      mostrarError("No se pudo iniciar sesión con Google.", error);
      botonGoogle.disabled = false;
    }
  };

  const cerrarSesion = async () => {
    botonCerrarSesion.disabled = true;
    try {
      const sincronizado =
        await window.gestorFinanzasStorage.esperarSincronizacion();
      conservarDatosAlCerrar = !sincronizado;
      const { error } = await window.supabaseClient.auth.signOut();
      if (error) {
        throw error;
      }
      if (!conservarDatosAlCerrar) {
        window.localStorage.removeItem("gestorFinanzas.data.v1");
        window.localStorage.removeItem("gestorFinanzas.pendingSync.v1");
        window.localStorage.removeItem("gestorFinanzas.owner.v1");
      }
      window.location.reload();
    } catch (error) {
      mostrarError("No se pudo cerrar la sesión.", error);
      botonCerrarSesion.disabled = false;
    }
  };

  const iniciar = async () => {
    if (
      !window.supabase ||
      !clienteConfigurado ||
      !clienteConfigurado.url ||
      !clienteConfigurado.publishableKey
    ) {
      mostrarError(
        "Falta cargar la configuración de Supabase. Revisa la URL, la clave pública y la conexión de red.",
        new Error("Supabase JS o su configuración no están disponibles."),
      );
      return;
    }

    window.supabaseClient = window.supabase.createClient(
      clienteConfigurado.url,
      clienteConfigurado.publishableKey,
    );
    botonGoogle.addEventListener("click", iniciarSesion);
    botonCerrarSesion.addEventListener("click", cerrarSesion);
    window.supabaseClient.auth.onAuthStateChange((evento) => {
      if (evento === "SIGNED_OUT") {
        if (!conservarDatosAlCerrar) {
          window.localStorage.removeItem("gestorFinanzas.data.v1");
          window.localStorage.removeItem("gestorFinanzas.pendingSync.v1");
          window.localStorage.removeItem("gestorFinanzas.owner.v1");
        }
      }
    });

    estado.textContent = "Verificando tu sesión…";
    const { data, error } = await window.supabaseClient.auth.getSession();
    if (error) {
      mostrarError("No se pudo verificar la sesión de Supabase.", error);
      return;
    }
    if (data.session) {
      await cargarAplicacion(data.session.user);
    } else {
      estado.textContent = "Inicia sesión con Google para acceder a tus datos.";
      botonGoogle.focus({ preventScroll: true });
    }
  };

  const elementoUsuario = document.createElement("span");
  elementoUsuario.id = "usuarioAutenticado";
  elementoUsuario.className = "usuario-autenticado";
  elementoUsuario.hidden = true;
  document.querySelector(".acciones-encabezado").prepend(elementoUsuario);
  botonCerrarSesion.hidden = true;
  iniciar().catch((error) =>
    mostrarError("No se pudo inicializar Supabase.", error),
  );
})();
