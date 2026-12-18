/** Client-safe settings of the assistant. Change values here, not in components. */
export const ASSISTANT_NAME = "Asistente Álamo";

export const SUPPORT = {
  teamName: "Equipo de servicio al cliente",
  email: "emasilva2602@outlook.com",
} as const;

export const SUPPORT_MAILTO = `mailto:${SUPPORT.email}?subject=${encodeURIComponent(
  "Consulta desde Asistente Álamo",
)}`;

export const MAX_MESSAGE_LENGTH = 2000;
/** Messages shown when the conversation opens. */
export const HISTORY_FOR_DISPLAY = 200;
/** Previous messages sent to the model as context. */
export const HISTORY_FOR_MODEL = 20;
