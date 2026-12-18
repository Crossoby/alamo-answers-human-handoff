import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { HISTORY_FOR_MODEL } from "./config";
import { DEFAULT_OPENROUTER_MODEL, requestCompletion, type ModelMessage } from "./openrouter.server";
import { buildSystemPrompt } from "./prompt.server";
import { parseAssistantReply, sourceKey } from "./reply";
import type { ChatMessage, KnowledgeSource, SendResult } from "./types";

type Client = SupabaseClient<Database>;
type MessageRow = Database["public"]["Tables"]["chat_messages"]["Row"];

const MESSAGE_COLUMNS = "id, user_id, role, content, source_ids, needs_human, created_at";

function toChatMessage(row: MessageRow): ChatMessage {
  return {
    id: row.id,
    role: row.role === "assistant" ? "assistant" : "user",
    content: row.content,
    sourceIds: row.source_ids,
    needsHuman: row.needs_human,
    createdAt: row.created_at,
  };
}

/** The caller's most recent messages, oldest first. */
export async function listMessages(supabase: Client, userId: string, limit: number): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from("chat_messages")
    .select(MESSAGE_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Could not load messages: ${error.message}`);
  return data.map(toChatMessage).reverse();
}

export async function listSources(supabase: Client): Promise<KnowledgeSource[]> {
  const { data, error } = await supabase
    .from("knowledge_sources")
    .select("id, title, content, url")
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new Error(`Could not load sources: ${error.message}`);
  return data;
}

export async function deleteMessages(supabase: Client, userId: string): Promise<void> {
  const { error } = await supabase.from("chat_messages").delete().eq("user_id", userId);
  if (error) throw new Error(`Could not delete messages: ${error.message}`);
}

/**
 * Answers one user message: asks OpenRouter with the caller's own history and the
 * verified sources, then stores both messages. Nothing is stored when the AI call fails.
 */
export async function generateReply(supabase: Client, userId: string, content: string): Promise<SendResult> {
  const apiKey = process.env["OPENROUTER_API_KEY"];
  if (!apiKey) return { ok: false, error: "not_configured" };
  const model = process.env["OPENROUTER_MODEL"] || DEFAULT_OPENROUTER_MODEL;

  let history: ChatMessage[];
  let sources: KnowledgeSource[];
  try {
    [history, sources] = await Promise.all([
      listMessages(supabase, userId, HISTORY_FOR_MODEL),
      listSources(supabase),
    ]);
  } catch (error) {
    console.error("[chat]", error);
    return { ok: false, error: "storage" };
  }

  const keyed = sources.map((source, index) => ({ ...source, key: sourceKey(index) }));
  const keyById = new Map(keyed.map((s) => [s.id, s.key]));
  const idByKey = new Map(keyed.map((s) => [s.key, s.id]));

  const messages: ModelMessage[] = [
    { role: "system", content: buildSystemPrompt(keyed) },
    ...history.map((message): ModelMessage =>
      message.role === "user"
        ? { role: "user", content: message.content }
        : {
            role: "assistant",
            content: JSON.stringify({
              answer: message.content,
              sources: message.sourceIds.flatMap((id) => keyById.get(id) ?? []),
              handoff: message.needsHuman,
            }),
          },
    ),
    { role: "user", content },
  ];

  const completion = await requestCompletion({ apiKey, model, messages });
  if (!completion.ok) return completion;

  const reply = parseAssistantReply(
    completion.content,
    keyed.map((s) => s.key),
  );
  if (!reply) return { ok: false, error: "empty" };

  const userInsert = await supabase
    .from("chat_messages")
    .insert({ user_id: userId, role: "user", content })
    .select(MESSAGE_COLUMNS)
    .single();
  if (userInsert.error) {
    console.error("[chat] user message:", userInsert.error.message);
    return { ok: false, error: "storage" };
  }

  // Assistant messages are written by the server only; users cannot insert them.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const assistantInsert = await supabaseAdmin
    .from("chat_messages")
    .insert({
      user_id: userId,
      role: "assistant",
      content: reply.answer,
      source_ids: reply.sourceKeys.flatMap((key) => idByKey.get(key) ?? []),
      needs_human: reply.handoff,
    })
    .select(MESSAGE_COLUMNS)
    .single();
  if (assistantInsert.error) {
    console.error("[chat] assistant message:", assistantInsert.error.message);
    await supabase.from("chat_messages").delete().eq("id", userInsert.data.id);
    return { ok: false, error: "storage" };
  }

  return { ok: true, messages: [toChatMessage(userInsert.data), toChatMessage(assistantInsert.data)] };
}
