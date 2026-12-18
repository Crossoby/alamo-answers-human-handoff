export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  sourceIds: string[];
  needsHuman: boolean;
  createdAt: string;
};

export type KnowledgeSource = {
  id: string;
  title: string;
  content: string;
  url: string | null;
};

export type ChatState = {
  messages: ChatMessage[];
  sources: KnowledgeSource[];
};

export type ChatErrorCode =
  | "not_configured"
  | "auth"
  | "credits"
  | "rate_limited"
  | "timeout"
  | "network"
  | "provider"
  | "empty"
  | "storage";

export type SendResult = { ok: true; messages: ChatMessage[] } | { ok: false; error: ChatErrorCode };
