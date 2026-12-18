import { queryOptions } from "@tanstack/react-query";

import { getChatState } from "@/lib/chat.functions";

/** Keyed by user so one person's conversation is never shown to another. */
export const chatStateQuery = (userId: string) =>
  queryOptions({
    queryKey: ["chat", userId] as const,
    queryFn: () => getChatState(),
  });
