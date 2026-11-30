# Gestor de Plantillas para WhatsApp — Proyecto Integrador (Módulo 4)

Aplicación web interactiva desarrollada en JavaScript moderno (ES6+) y Tailwind CSS para crear, editar, filtrar, ordenar y reutilizar plantillas de mensajes de WhatsApp con variables dinámicas (`{nombre}`), persistencia en `localStorage` y arquitectura modular ESM.

## 🚀 Enlace al Proyecto Desplegado
[Ver Gestor de Plantillas en GitHub Pages](https://ericksalazarsanchez-byte.github.io/whatsapp-templates/)

---

## 🏗️ Arquitectura Modular (ESM)
El código está dividido en módulos independientes mediante `export` / `import` y `<script type="module">`, eliminando variables globales y separando responsabilidades:

* **`js/models/Template.js`:** Define y exporta la clase `Template` con identificador único (`crypto.randomUUID()`) y marca temporal (`new Date()`).
* **`js/state.js`:** Centraliza el estado de la aplicación (`state`), la normalización de múltiples hashtags, el cálculo puro de estadísticas (`contarPorHashtag`) y la derivación de vistas filtradas y ordenadas (`plantillasVisibles` con copia inmutable `[...plantillas].sort()`).
* **`js/storage.js`:** Encapsula la persistencia en `localStorage` (`guardarEstado`, `cargarPlantillas`, `cargarFiltro`). Tanto la escritura (`setItem`) como la lectura (`getItem` + `JSON.parse`) están envueltas en bloques `try/catch` para proteger la app contra datos corruptos o límites de cuota del navegador.
* **`js/ui.js`:** Gestiona el renderizado del DOM (`render`), estados vacíos diferenciados, delegación de eventos en el contenedor padre, el modal de confirmación reutilizable y el generador de mensajes.
* **`js/app.js`:** Punto de entrada que inicializa la interfaz sincronizada con el almacenamiento local.

---

## 📋 Historias de Usuario Implementadas

* **HU1 — Modal de confirmación propio:** Ventana modal reutilizable (`accionPendiente`) antes de eliminar una plantilla o vaciar la colección completa.
* **HU2 — Estados vacíos amigables:** Diferencia visualmente entre una colección vacía (*"Aún no tienes plantillas"*) y una búsqueda sin resultados (*"No se encontraron plantillas con ese filtro"*).
* **HU3 — Modularización con ESM:** Separación limpia en `Template.js`, `state.js`, `storage.js`, `ui.js` y `app.js`.
* **HU4 — Ordenamiento dinámico:** Selector para ordenar por fecha (*Más recientes* / *Más antiguas*) sin mutar el estado original.
* **HU5 — Persistencia y sincronización automática:** Guardado automático en cada `render()` y restauración de plantillas y filtro tras recargar la página.

### Historias Adicionales (Retos Implementados)
* **HU Adicional 1 — Cierre de modal al hacer clic fuera:** Mejora de UX cerrando el cuadro de diálogo al pulsar sobre el overlay oscuro.
* **HU Adicional 2 — Ordenamiento alfabético (`localeCompare`):** Tercera opción en el selector para ordenar títulos de la A a la Z respetando tildes y mayúsculas.
* **HU Adicional 3 — Limpieza rápida de filtro (`✕`):** Botón contextual dentro del buscador para restablecer el filtro en un clic.