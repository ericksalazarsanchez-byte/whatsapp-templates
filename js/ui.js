import { state, plantillasVisibles, contarPorHashtag, normalizarHashtags, agregarPlantilla } from "./state.js";
import { guardarEstado } from "./storage.js";

const lista = document.getElementById("listaPlantillas");
const selector = document.getElementById("selector");
const salida = document.getElementById("mensaje-final");
const form = document.getElementById("form-plantilla");
const tituloInput = document.getElementById("titulo");
const hashtagInput = document.getElementById("hashtag");
const mensajeInput = document.getElementById("mensaje");
const btnSubmit = document.getElementById("btn-submit");
const btnCancelarEdicion = document.getElementById("btn-cancelar-edicion");
const buscadorInput = document.getElementById("buscador");
const btnLimpiarFiltro = document.getElementById("btn-limpiar-filtro");
const modal = document.getElementById("modal");

let accionPendiente = null;

// Modal reutilizable (HU1 + Logro 1: cerrar al hacer clic fuera)
function cerrarModal() {
  modal.classList.add("hidden");
  accionPendiente = null;
}

function pedirConfirmacion(mensaje, accion) {
  document.getElementById("modal-texto").textContent = mensaje;
  accionPendiente = accion;
  modal.classList.remove("hidden");
}

document.getElementById("modal-cancelar").addEventListener("click", cerrarModal);

document.getElementById("modal-confirmar").addEventListener("click", function () {
  if (accionPendiente) accionPendiente();
  cerrarModal();
});

modal.addEventListener("click", function (evento) {
  if (evento.target === modal) cerrarModal();
});

function renderSelector() {
  if (state.plantillas.length === 0) {
    selector.innerHTML = `<option value="">-- Sin plantillas --</option>`;
    return;
  }
  selector.innerHTML = state.plantillas
    .map((plantilla, indice) => `<option value="${indice}">${plantilla.titulo}</option>`)
    .join("");
}

function renderStats() {
  const total = state.plantillas.length;
  const porTag = contarPorHashtag(state.plantillas);

  const etiquetas = Object.entries(porTag)
    .map(([tag, cantidad]) =>
      `<span class="text-xs bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full text-slate-700">${tag} · <strong>${cantidad}</strong></span>`
    )
    .join("");

  document.getElementById("panel-stats").innerHTML = `
    <div class="flex items-center gap-2 flex-wrap">
      <span class="text-sm font-semibold text-slate-700">${total} plantilla(s)</span>
      ${etiquetas}
    </div>`;
}

export function render() {
  const visibles = plantillasVisibles();
  lista.innerHTML = "";

  // Sincronizar input buscador y botón X (Logro 3)
  buscadorInput.value = state.filtro;
  if (state.filtro.trim().length > 0) {
    btnLimpiarFiltro.classList.remove("hidden");
  } else {
    btnLimpiarFiltro.classList.add("hidden");
  }

  // HU2: Estados vacíos diferenciados
  if (visibles.length === 0) {
    const mensajeVacio = state.plantillas.length === 0
      ? "Aún no tienes plantillas. ¡Crea la primera!"
      : "No se encontraron plantillas con ese filtro.";

    lista.innerHTML = `
      <li class="sm:col-span-2 text-center text-slate-400 py-10 bg-white rounded-lg shadow">
        <div class="text-3xl mb-2">📭</div>
        <p class="text-sm">${mensajeVacio}</p>
      </li>`;
  } else {
    visibles.forEach(function (plantilla) {
      const fechaObj = new Date(plantilla.fecha);
      const fechaTexto = !isNaN(fechaObj) ? fechaObj.toLocaleDateString("es-PE") : "Fecha Inválida";

      const tagsArray = Array.isArray(plantilla.hashtag) ? plantilla.hashtag : [plantilla.hashtag];
      const hashtagsHtml = tagsArray
        .map(tag => `<span class="inline-block text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">${tag}</span>`)
        .join(" ");

      const li = document.createElement("li");
      li.className = "bg-white p-4 rounded-lg shadow flex flex-col justify-between";
      li.innerHTML = `
        <div>
          <div class="flex items-start justify-between gap-2">
            <strong class="text-slate-800">${plantilla.titulo}</strong>
            <span class="text-xs text-slate-400 shrink-0">${fechaTexto}</span>
          </div>
          <p class="text-sm text-slate-600 mt-1 whitespace-pre-wrap">${plantilla.mensaje}</p>
          <div class="flex flex-wrap gap-1 mt-2">
            ${hashtagsHtml}
          </div>
        </div>
        <div class="flex gap-2 mt-4 pt-2 border-t border-slate-100">
          <button class="btn-editar text-xs px-2.5 py-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition font-medium" data-id="${plantilla.id}">Editar</button>
          <button class="btn-eliminar text-xs px-2.5 py-1 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition font-medium" data-id="${plantilla.id}">Eliminar</button>
        </div>
      `;
      lista.appendChild(li);
    });
  }

  renderSelector();
  renderStats();
  guardarEstado(state.plantillas, state.filtro);

  const indicador = document.getElementById("estado");
  if (indicador) {
    indicador.textContent = state.plantillas.length > 0 ? "Guardado ✓" : "Vacío";
  }
}

// Delegación de eventos en la lista
lista.addEventListener("click", function (evento) {
  const btn = evento.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  if (!id) return;

  if (btn.classList.contains("btn-eliminar")) {
    pedirConfirmacion("¿Eliminar esta plantilla?", function () {
      state.plantillas = state.plantillas.filter(plantilla => plantilla.id !== id);
      if (state.editandoId === id) resetearFormulario();
      render();
    });
  }
  if (btn.classList.contains("btn-editar")) {
    cargarEnFormulario(id);
  }
});

function cargarEnFormulario(id) {
  const plantilla = state.plantillas.find(p => p.id === id);
  if (!plantilla) return;

  tituloInput.value = plantilla.titulo;
  mensajeInput.value = plantilla.mensaje;
  const tagsArray = Array.isArray(plantilla.hashtag) ? plantilla.hashtag : [plantilla.hashtag];
  hashtagInput.value = tagsArray.join(" ");
  state.editandoId = id;

  document.getElementById("titulo-form").textContent = "Editando plantilla";
  btnSubmit.textContent = "Guardar cambios";
  btnCancelarEdicion.classList.remove("hidden");
}

function resetearFormulario() {
  state.editandoId = null;
  form.reset();
  document.getElementById("titulo-form").textContent = "Nueva plantilla";
  btnSubmit.textContent = "Agregar plantilla";
  btnCancelarEdicion.classList.add("hidden");
}

btnCancelarEdicion.addEventListener("click", resetearFormulario);

form.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const tituloTexto = tituloInput.value.trim();
  const mensajeTexto = mensajeInput.value.trim();
  const hashtagsArray = normalizarHashtags(hashtagInput.value);

  if (tituloTexto.length === 0 || mensajeTexto.length === 0) {
    alert("Título y mensaje son obligatorios.");
    return;
  }

  if (state.editandoId) {
    state.plantillas = state.plantillas.map(plantilla =>
      plantilla.id === state.editandoId
        ? { ...plantilla, titulo: tituloTexto, mensaje: mensajeTexto, hashtag: hashtagsArray }
        : plantilla
    );
    resetearFormulario();
  } else {
    agregarPlantilla(tituloTexto, mensajeTexto, hashtagsArray);
    form.reset();
  }

  render();
});

buscadorInput.addEventListener("input", function (evento) {
  state.filtro = evento.target.value;
  render();
});

btnLimpiarFiltro.addEventListener("click", function () {
  state.filtro = "";
  render();
});

function generarMensajeFinal(plantilla, valorNombre) {
  const reemplazo = valorNombre || "{nombre}";
  return plantilla.mensaje.replaceAll("{nombre}", reemplazo);
}

document.getElementById("btn-generar").addEventListener("click", function () {
  if (state.plantillas.length === 0) return;
  const plantilla = state.plantillas[Number(selector.value)];
  if (!plantilla) return;

  const nombre = document.getElementById("valorNombre").value.trim();
  salida.textContent = generarMensajeFinal(plantilla, nombre);
});

document.getElementById("btn-copiar").addEventListener("click", function () {
  if (salida.textContent.trim() === "") return;
  navigator.clipboard.writeText(salida.textContent);
  const btnCopiar = document.getElementById("btn-copiar");
  btnCopiar.textContent = "✓ Copiado";
  setTimeout(() => { btnCopiar.textContent = "📋 Copiar"; }, 1800);
});

const btnVaciar = document.getElementById("btn-vaciar");
if (btnVaciar) {
  btnVaciar.addEventListener("click", function () {
    if (state.plantillas.length === 0) return;
    pedirConfirmacion("Esto borrará todas tus plantillas. ¿Continuar?", function () {
      state.plantillas = [];
      state.filtro = "";
      resetearFormulario();
      render();
    });
  });
}

const selectOrden = document.getElementById("orden");
if (selectOrden) {
  selectOrden.value = state.orden;
  selectOrden.addEventListener("change", function (evento) {
    state.orden = evento.target.value;
    render();
  });
}