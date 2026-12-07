/** Eventos de UI leves para abrir overlays globais a partir de qualquer página. */
export const uiEvents = {
  newTask: () => window.dispatchEvent(new Event("taskflow:new-task")),
  search: () => window.dispatchEvent(new Event("taskflow:search")),
};
