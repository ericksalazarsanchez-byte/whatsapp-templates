import { Template } from "./models/Template.js";
import { cargarPlantillas, cargarFiltro } from "./storage.js";

export const state = {
  plantillas: cargarPlantillas(),
  editandoId: null,
  filtro: cargarFiltro(),
  orden: "recientes"
};

export function agregarPlantilla(titulo, mensaje, hashtag) {
  const nueva = new Template(titulo, mensaje, hashtag);
  state.plantillas = [...state.plantillas, nueva];
}

export function normalizarHashtags(texto) {
  const lista = texto
    .trim()
    .split(/\s+/)
    .filter(tag => tag.length > 0)
    .map(tag => {
      const limpio = tag.toLowerCase();
      return limpio.startsWith("#") ? limpio : "#" + limpio;
    });
  return lista.length > 0 ? lista : ["#general"];
}

export function contarPorHashtag(plantillas) {
  const conteo = {};
  plantillas.forEach(function (plantilla) {
    const tags = Array.isArray(plantilla.hashtag) ? plantilla.hashtag : [plantilla.hashtag];
    tags.forEach(tag => {
      conteo[tag] = (conteo[tag] || 0) + 1;
    });
  });
  return conteo;
}

function ordenar(plantillas) {
  const copia = [...plantillas];
  if (state.orden === "antiguas") {
    return copia.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  }
  if (state.orden === "alfabetico") {
    return copia.sort((a, b) => a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }));
  }
  return copia.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

export function plantillasVisibles() {
  const filtroTexto = (state.filtro ?? "").trim().toLowerCase();
  const filtradas = filtroTexto === ""
    ? state.plantillas
    : state.plantillas.filter(plantilla => {
        const tags = Array.isArray(plantilla.hashtag) ? plantilla.hashtag : [plantilla.hashtag];
        return tags.some(tag => tag.toLowerCase().includes(filtroTexto));
      });

  return ordenar(filtradas);
}