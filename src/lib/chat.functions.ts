import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { deleteMessages, generateReply, listMessages, listSources } from "./chat/chat.server";
import { HISTORY_FOR_DISPLAY, MAX_MESSAGE_LENGTH } from "./chat/config";
import type { ChatState, SendResult } from "./chat/types";

const sendSchema = z.object({
  content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
});

/** The signed-in user's conversation and the verified sources. */
export const getChatState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ChatState> => {
    const [messages, sources] = await Promise.all([
      listMessages(context.supabase, context.userId, HISTORY_FOR_DISPLAY),
      listSources(context.supabase),
    ]);
    return { messages, sources };
  });

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => sendSchema.parse(data))
  .handler(
    async ({ data, context }): Promise<SendResult> =>
      generateReply(context.supabase, context.userId, data.content),
  );

export const clearHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ ok: true }> => {
    await deleteMessages(context.supabase, context.userId);
    return { ok: true };
  });
