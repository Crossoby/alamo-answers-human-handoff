import { z } from "zod";

export type ParsedReply = {
  answer: string;
  sourceKeys: string[];
  handoff: boolean;
};

const replySchema = z.object({
  answer: z.string(),
  sources: z.array(z.string()).optional(),
  handoff: z.boolean().optional(),
});

/** Short key the model uses to cite a source ("S1", "S2", ...). */
export function sourceKey(index: number): string {
  return `S${index + 1}`;
}

function extractJson(raw: string): unknown {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) return undefined;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return undefined;
  }
}

/**
 * Turns the model's raw output into a reply. Only sources that exist in
 * `validKeys` survive, so a citation the model made up is never shown.
 * Returns null when there is no answer text.
 */
export function parseAssistantReply(raw: string, validKeys: readonly string[]): ParsedReply | null {
  const text = raw.trim();
  if (!text) return null;

  const parsed = replySchema.safeParse(extractJson(text));
  if (!parsed.success) {
    // Not the agreed format: keep the text, cite nothing.
    return { answer: text, sourceKeys: [], handoff: false };
  }

  const answer = parsed.data.answer.trim();
  if (!answer) return null;

  const valid = new Set(validKeys);
  const sourceKeys = [...new Set(parsed.data.sources ?? [])].filter((key) => valid.has(key));
  return { answer, sourceKeys, handoff: parsed.data.handoff ?? false };
}
