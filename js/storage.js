export const CLAVE = "whatsapp-templates";
export const CLAVE_FILTRO = "whatsapp-templates-filtro";

export function guardarEstado(plantillas, filtro) {
  try {
    if (plantillas.length === 0) {
      localStorage.removeItem(CLAVE);
    } else {
      localStorage.setItem(CLAVE, JSON.stringify(plantillas));
    }
    localStorage.setItem(CLAVE_FILTRO, filtro ?? "");
  } catch (error) {
    console.warn("No se pudo guardar en localStorage (cuota excedida o modo privado):", error);
  }
}

export function cargarPlantillas() {
  const guardado = localStorage.getItem(CLAVE);
  if (!guardado) return [];

  try {
    return JSON.parse(guardado);
  } catch (error) {
    console.warn("Datos corruptos en LocalStorage, iniciando con lista vacía:", error);
    return [];
  }
}

export function cargarFiltro() {
  return localStorage.getItem(CLAVE_FILTRO) ?? "";
}