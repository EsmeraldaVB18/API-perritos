const API_BASE = "https://api.thedogapi.com/v1";

const API_KEY = "live_PVJzhqivkiuKM4SraNQFVSAGyhggDfUszACS5tBnOunOPL9p81Fl0oy7xAZbdceC";

let razas = [];
let razasFiltradas = [];
let razaSeleccionadaId = null;


const contenedorRazas = document.getElementById("contenedorRazas");
const textoResultados = document.getElementById("textoResultados");
const textoEstado = document.getElementById("textoEstado");

const inputBuscar = document.getElementById("inputBuscar");
const selectGrupo = document.getElementById("selectGrupo");

const vistaListado = document.getElementById("vistaListado");
const vistaDetalle = document.getElementById("vistaDetalle");

const btnVolver = document.getElementById("btnVolver");
const btnHome = document.getElementById("btnHome");

const tituloDetalle = document.getElementById("tituloDetalle");
const infoDetalle = document.getElementById("infoDetalle");

const contenedorImgs = document.getElementById("contenedorImgs");
const btnRecargarImgs = document.getElementById("btnRecargarImgs");

const btnRandom = document.getElementById("btnRandom");
const modal = document.getElementById("modal");
const modalBackdrop = document.getElementById("modalBackdrop");
const btnCerrarModal = document.getElementById("btnCerrarModal");
const contenedorRandom = document.getElementById("contenedorRandom");

cargarRazas();
eventos();

function eventos() {
  inputBuscar.addEventListener("input", function () {
    aplicarFiltros();
  });

  selectGrupo.addEventListener("change", function () {
    aplicarFiltros();
  });

  btnVolver.addEventListener("click", function () {
    mostrarListado();
  });

  btnHome.addEventListener("click", function () {
    mostrarListado();
  });

  btnRecargarImgs.addEventListener("click", function () {
    if (razaSeleccionadaId != null) {
      cargarImagenesDeRaza(razaSeleccionadaId);
    }
  });

  btnRandom.addEventListener("click", function () {
    abrirModal();
    cargarRandom();
  });

  btnCerrarModal.addEventListener("click", function () {
    cerrarModal();
  });

  modalBackdrop.addEventListener("click", function () {
    cerrarModal();
  });
}

function fetchApi(url) {
  const opciones = {};
  if (API_KEY) {
    opciones.headers = { "x-api-key": API_KEY };
  }
  return fetch(url, opciones);
}

function cargarRazas() {
  textoEstado.textContent = "Cargando razas...";
  contenedorRazas.innerHTML = "";

  fetchApi(API_BASE + "/breeds")
    .then(res => res.json())
    .then(data => {
      razas = data;
      razasFiltradas = data;

      llenarSelectGrupo(razas);
      mostrarRazas(razasFiltradas);

      textoEstado.textContent = "";
    })
    .catch(error => {
      console.log(error);
      textoEstado.textContent = "Error al cargar datos. Revisa consola.";
      alert("Hubo un error al cargar la API.");
    });
}

function llenarSelectGrupo(lista) {
  const grupos = [];

  for (let i = 0; i < lista.length; i++) {
    if (lista[i].breed_group) {
      if (!grupos.includes(lista[i].breed_group)) {
        grupos.push(lista[i].breed_group);
      }
    }
  }

  grupos.sort();

  selectGrupo.innerHTML = `<option value="">Todos los grupos</option>`;
  for (let i = 0; i < grupos.length; i++) {
    const opt = document.createElement("option");
    opt.value = grupos[i];
    opt.textContent = grupos[i];
    selectGrupo.appendChild(opt);
  }
}

function aplicarFiltros() {
  const texto = inputBuscar.value.toLowerCase().trim();
  const grupo = selectGrupo.value;

  razasFiltradas = razas.filter(function (r) {
    const cumpleNombre = r.name.toLowerCase().includes(texto);
    const cumpleGrupo = (grupo === "" || r.breed_group === grupo);
    return cumpleNombre && cumpleGrupo;
  });

  mostrarRazas(razasFiltradas);
}

function mostrarRazas(lista) {
  contenedorRazas.innerHTML = "";
  textoResultados.textContent = lista.length + " resultado(s)";

  for (let i = 0; i < lista.length; i++) {
    const r = lista[i];

    const card = document.createElement("div");
    card.classList.add("card");

    const imgUrl = (r.image && r.image.url) ? r.image.url : "";

    card.innerHTML = `
      <div class="card-img">
        ${imgUrl ? `<img src="${imgUrl}" alt="Foto de ${r.name}" loading="lazy">` : `<span class="muted">Sin imagen</span>`}
      </div>
      <div class="card-body">
        <h3 class="card-title">${r.name}</h3>
        <div class="badges">
          <span class="badge">${r.breed_group ? r.breed_group : "Sin grupo"}</span>
          <span class="badge">Vida: ${r.life_span ? r.life_span : "N/D"}</span>
        </div>
        <button class="btn btn-primary card-btn" type="button">Ver detalle</button>
      </div>
    `;

    card.querySelector("button").addEventListener("click", function () {
      mostrarDetalle(r.id);
    });

    contenedorRazas.appendChild(card);
  }
}

function mostrarDetalle(id) {
  razaSeleccionadaId = id;

  vistaListado.classList.add("hidden");
  vistaDetalle.classList.remove("hidden");

  tituloDetalle.textContent = "Cargando...";
  infoDetalle.innerHTML = "";
  contenedorImgs.innerHTML = "";

  fetchApi(API_BASE + "/breeds/" + id)
    .then(res => res.json())
    .then(raza => {
      tituloDetalle.textContent = raza.name;

      infoDetalle.innerHTML = `
        <div class="k">Grupo</div><div>${raza.breed_group ? raza.breed_group : "N/D"}</div>
        <div class="k">Origen</div><div>${raza.origin ? raza.origin : "N/D"}</div>
        <div class="k">Criado para</div><div>${raza.bred_for ? raza.bred_for : "N/D"}</div>
        <div class="k">Vida</div><div>${raza.life_span ? raza.life_span : "N/D"}</div>
        <div class="k">Peso (kg)</div><div>${raza.weight && raza.weight.metric ? raza.weight.metric : "N/D"}</div>
        <div class="k">Altura (cm)</div><div>${raza.height && raza.height.metric ? raza.height.metric : "N/D"}</div>
        <div class="k">Temperamento</div><div>${raza.temperament ? raza.temperament : "N/D"}</div>
      `;
      cargarImagenesDeRaza(id);
    })
    .catch(error => {
      console.log(error);
      tituloDetalle.textContent = "Error";
      infoDetalle.innerHTML = `<div class="muted">No se pudo cargar la raza.</div>`;
    });
}

function cargarImagenesDeRaza(id) {
  contenedorImgs.innerHTML = `<span class="muted">Cargando imágenes...</span>`;

  fetchApi(API_BASE + "/images/search?limit=8&breed_ids=" + id)
    .then(res => res.json())
    .then(imgs => {
      if (!imgs || imgs.length === 0) {
        contenedorImgs.innerHTML = `<span class="muted">No hay imágenes para esta raza.</span>`;
        return;
      }

      contenedorImgs.innerHTML = "";
      for (let i = 0; i < imgs.length; i++) {
        const img = document.createElement("img");
        img.src = imgs[i].url;
        img.alt = "Imagen de la raza";
        img.loading = "lazy";
        contenedorImgs.appendChild(img);
      }
    })
    .catch(error => {
      console.log(error);
      contenedorImgs.innerHTML = `<span class="muted">Error al cargar imágenes.</span>`;
    });
}

function mostrarListado() {
  vistaDetalle.classList.add("hidden");
  vistaListado.classList.remove("hidden");
}

function abrirModal() {
  modal.classList.remove("hidden");
}

function cerrarModal() {
  modal.classList.add("hidden");
}

function cargarRandom() {
  contenedorRandom.innerHTML = `<span class="muted">Cargando random...</span>`;

  fetchApi(API_BASE + "/images/search?limit=6")
    .then(res => res.json())
    .then(imgs => {
      contenedorRandom.innerHTML = "";
      for (let i = 0; i < imgs.length; i++) {
        const img = document.createElement("img");
        img.src = imgs[i].url;
        img.alt = "Imagen random";
        img.loading = "lazy";
        contenedorRandom.appendChild(img);
      }
    })
    .catch(error => {
      console.log(error);
      contenedorRandom.innerHTML = `<span class="muted">Error al cargar random.</span>`;
    });
}
