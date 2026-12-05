const pestanas = [...document.querySelectorAll('[role="tab"]')];
const pantallaBienvenida = document.getElementById("pantallaBienvenida");
const botonEntrar = document.getElementById("entrarAplicacion");
const aplicacion = document.getElementById("aplicacion");

let entradaIniciada = false;
let temporizadorBienvenida;

const entrarEnLaAplicacion = () => {
  if (entradaIniciada) {
    return;
  }

  entradaIniciada = true;
  window.clearTimeout(temporizadorBienvenida);
  pantallaBienvenida.classList.add("is-closing");

  window.setTimeout(() => {
    pantallaBienvenida.hidden = true;
    document.body.classList.remove("bienvenida-activa");
    aplicacion.removeAttribute("inert");
    aplicacion.removeAttribute("aria-hidden");
    document.getElementById("tabMovimientos").focus();
  }, 300);
};

botonEntrar.addEventListener("click", entrarEnLaAplicacion);
botonEntrar.focus();
temporizadorBienvenida = window.setTimeout(entrarEnLaAplicacion, 2400);

const activarPestana = (pestanaActiva) => {
  document.dispatchEvent(
    new CustomEvent("seccion-cambiada", {
      detail: {
        panel: pestanaActiva.getAttribute("aria-controls"),
      },
    }),
  );

  pestanas.forEach((pestana) => {
    const estaActiva = pestana === pestanaActiva;
    const panel = document.getElementById(pestana.getAttribute("aria-controls"));

    pestana.setAttribute("aria-selected", estaActiva);
    pestana.tabIndex = estaActiva ? 0 : -1;
    panel.hidden = !estaActiva;
  });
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

pestanas.forEach((pestana) => {
  pestana.addEventListener("click", () => activarPestana(pestana));
  pestana.addEventListener("keydown", manejarTeclasDePestanas);
});
