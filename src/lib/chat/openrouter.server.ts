import { z } from "zod";

import type { ChatErrorCode } from "./types";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
/** Free model on OpenRouter; override with the OPENROUTER_MODEL secret. Documented in README.md. */
export const DEFAULT_OPENROUTER_MODEL = "nvidia/nemotron-3.5-lightning:free";
const REQUEST_TIMEOUT_MS = 60_000;

export type ModelMessage = { role: "system" | "user" | "assistant"; content: string };

export type CompletionResult = { ok: true; content: string } | { ok: false; error: ChatErrorCode };

const completionSchema = z.object({
  choices: z
    .array(z.object({ message: z.object({ content: z.string().nullish() }) }))
    .optional(),
  error: z.object({ code: z.union([z.number(), z.string()]).optional() }).optional(),
});

function errorForStatus(status: number): ChatErrorCode {
  if (status === 401 || status === 403) return "auth";
  if (status === 402) return "credits";
  if (status === 408 || status === 504) return "timeout";
  if (status === 429) return "rate_limited";
  return "provider";
}

/** Calls OpenRouter and maps every failure to a typed error code. Never throws. */
export async function requestCompletion(input: {
  apiKey: string;
  model: string;
  messages: ModelMessage[];
}): Promise<CompletionResult> {
  let response: Response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${input.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: input.model, messages: input.messages, temperature: 0.2 }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    console.error("[openrouter] request failed:", name);
    return { ok: false, error: name === "TimeoutError" || name === "AbortError" ? "timeout" : "network" };
  }

  if (!response.ok) {
    console.error("[openrouter] HTTP status:", response.status);
    return { ok: false, error: errorForStatus(response.status) };
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { ok: false, error: "provider" };
  }

  const parsed = completionSchema.safeParse(body);
  if (!parsed.success) return { ok: false, error: "provider" };

  if (parsed.data.error) {
    const code = Number(parsed.data.error.code);
    console.error("[openrouter] error in body:", parsed.data.error.code);
    return { ok: false, error: Number.isFinite(code) ? errorForStatus(code) : "provider" };
  }

  const content = parsed.data.choices?.[0]?.message.content?.trim();
  if (!content) return { ok: false, error: "empty" };
  return { ok: true, content };
}
