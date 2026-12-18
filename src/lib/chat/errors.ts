import type { ChatErrorCode } from "./types";

/** What the user reads for each failure. Provider details stay in the server logs. */
export const CHAT_ERROR_MESSAGES: Record<ChatErrorCode, string> = {
  not_configured:
    "El asistente aún no está conectado al servicio de IA. Mientras tanto, puedes escribir a nuestro equipo.",
  auth: "No pudimos autenticarnos con el servicio de IA. Avisa al equipo de atención.",
  credits: "El servicio de IA no tiene saldo disponible en este momento. Avisa al equipo de atención.",
  rate_limited: "Hay muchas consultas en este momento. Espera unos segundos e inténtalo de nuevo.",
  timeout: "La respuesta tardó demasiado. Inténtalo de nuevo.",
  network: "No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.",
  provider: "El servicio de IA no está disponible en este momento. Inténtalo de nuevo más tarde.",
  empty: "El asistente no devolvió una respuesta. Inténtalo de nuevo.",
  storage: "No pudimos guardar la conversación. Inténtalo de nuevo.",
};
