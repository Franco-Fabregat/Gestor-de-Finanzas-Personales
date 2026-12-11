const pestanas = [...document.querySelectorAll('[role="tab"]')];
const pantallaBienvenida = document.getElementById("pantallaBienvenida");
const botonEntrar = document.getElementById("entrarAplicacion");
const aplicacion = document.getElementById("aplicacion");
const modalAyuda = document.getElementById("modalAyuda");

let entradaIniciada = false;

document
  .getElementById("abrirAyudaBienvenida")
  .addEventListener("click", () => modalAyuda.showModal());
document
  .getElementById("abrirAyudaAplicacion")
  .addEventListener("click", () => modalAyuda.showModal());
document
  .getElementById("cerrarAyuda")
  .addEventListener("click", () => modalAyuda.close());

const entrarEnLaAplicacion = () => {
  if (entradaIniciada) {
    return;
  }

  entradaIniciada = true;
  pantallaBienvenida.classList.add("is-closing");

  window.setTimeout(() => {
    pantallaBienvenida.hidden = true;
    document.body.classList.remove("bienvenida-activa");
    aplicacion.removeAttribute("inert");
    aplicacion.removeAttribute("aria-hidden");
    document.dispatchEvent(
      new CustomEvent("seccion-cambiada", {
        detail: { panel: "panelMovimientos" },
      }),
    );
    window.gestorFinanzasGuia.actualizarReserva();
    document.getElementById("tabMovimientos").focus();
  }, 300);
};

botonEntrar.addEventListener("click", entrarEnLaAplicacion);
if (!botonEntrar.hidden && !botonEntrar.disabled) {
  botonEntrar.focus({ preventScroll: true });
}

const activarPestana = (pestanaActiva) => {
  pestanas.forEach((pestana) => {
    const estaActiva = pestana === pestanaActiva;
    const panel = document.getElementById(pestana.getAttribute("aria-controls"));

    pestana.setAttribute("aria-selected", estaActiva);
    pestana.tabIndex = estaActiva ? 0 : -1;
    panel.hidden = !estaActiva;
  });

  document.dispatchEvent(
    new CustomEvent("seccion-cambiada", {
      detail: {
        panel: pestanaActiva.getAttribute("aria-controls"),
      },
    }),
  );
  window.gestorFinanzasGuia.actualizarReserva();
};

const manejarTeclasDePestanas = (event) => {
  const indiceActual = pestanas.indexOf(event.currentTarget);
  let indiceSiguiente;

  if (event.key === "ArrowRight") {
    indiceSiguiente = (indiceActual + 1) % pestanas.length;
  } else if (event.key === "ArrowLeft") {
    indiceSiguiente = (indiceActual - 1 + pestanas.length) % pestanas.length;
  } else if (event.key === "Home") {
    indiceSiguiente = 0;
  } else if (event.key === "End") {
    indiceSiguiente = pestanas.length - 1;
  } else {
    return;
  }

  event.preventDefault();
  const pestanaSiguiente = pestanas[indiceSiguiente];
  activarPestana(pestanaSiguiente);
  pestanaSiguiente.focus();
};

window.gestorFinanzasGuia = {
  actualizarReserva: () => {
    const guiaVisible = [
      ...document.querySelectorAll(
        ".guia-interactiva--planificacion:not([hidden])",
      ),
    ].some((tarjeta) => tarjeta.getClientRects().length > 0);
    document.body.classList.toggle(
      "guia-interactiva-activa",
      guiaVisible,
    );
  },
  colocarTarjeta: (tarjeta, objetivos) => {
    const objetivo = objetivos[objetivos.length - 1];
    if (!objetivo) {
      tarjeta.style.left = "auto";
      tarjeta.style.top = "auto";
      tarjeta.style.right = "16px";
      tarjeta.style.bottom = "16px";
      return;
    }

    objetivo.scrollIntoView({ block: "nearest", inline: "nearest" });
    window.requestAnimationFrame(() => {
      if (tarjeta.hidden || !objetivo.isConnected) {
        return;
      }

      const margen = 12;
      const separacion = 12;
      const rectObjetivo = objetivo.getBoundingClientRect();
      const rectTarjeta = tarjeta.getBoundingClientRect();
      const anchoVentana = document.documentElement.clientWidth;
      const altoVentana = document.documentElement.clientHeight;
      if (anchoVentana <= 480 && altoVentana <= 650) {
        tarjeta.style.left = `${margen}px`;
        tarjeta.style.top = "auto";
        tarjeta.style.right = "auto";
        tarjeta.style.bottom = `${margen}px`;
        const bordeVisible = altoVentana - rectTarjeta.height - margen - separacion;
        const desborde = rectObjetivo.bottom - bordeVisible;
        if (desborde > 0) {
          let contenedorDesplazable = objetivo.parentElement;
          while (
            contenedorDesplazable &&
            contenedorDesplazable !== document.body
          ) {
            const estilo = window.getComputedStyle(contenedorDesplazable);
            if (
              ["auto", "scroll"].includes(estilo.overflowY) &&
              contenedorDesplazable.scrollHeight >
                contenedorDesplazable.clientHeight
            ) {
              contenedorDesplazable.scrollTop += desborde;
              return;
            }
            contenedorDesplazable = contenedorDesplazable.parentElement;
          }
          window.scrollBy(0, desborde);
        }
        return;
      }

      const izquierda = Math.max(
        margen,
        Math.min(
          rectObjetivo.left + rectObjetivo.width / 2 - rectTarjeta.width / 2,
          anchoVentana - rectTarjeta.width - margen,
        ),
      );
      const espacioAbajo = altoVentana - rectObjetivo.bottom - separacion;
      const espacioArriba = rectObjetivo.top - separacion;
      const arriba =
        espacioAbajo >= rectTarjeta.height || espacioAbajo >= espacioArriba
          ? rectObjetivo.bottom + separacion
          : rectObjetivo.top - rectTarjeta.height - separacion;
      const arribaLimitada = Math.max(
        margen,
        Math.min(arriba, altoVentana - rectTarjeta.height - margen),
      );

      tarjeta.style.left = `${izquierda}px`;
      tarjeta.style.top = `${arribaLimitada}px`;
      tarjeta.style.right = "auto";
      tarjeta.style.bottom = "auto";
    });
  },
};

pestanas.forEach((pestana) => {
  pestana.addEventListener("click", () => activarPestana(pestana));
  pestana.addEventListener("keydown", manejarTeclasDePestanas);
});
