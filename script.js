const pestanas = [...document.querySelectorAll('[role="tab"]')];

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
