import { FileText, Sparkles, UserRound } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";

import type { ChatMessage, KnowledgeSource } from "@/lib/chat/types";

function AssistantShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full max-w-152 grid-cols-[1.85rem_minmax(0,1fr)] gap-2">
      <span
        aria-hidden="true"
        className="grid size-7.5 place-items-center rounded-lg bg-primary text-primary-foreground"
      >
        <Sparkles className="size-4" />
      </span>
      <div className="min-w-0 rounded-xl rounded-tl-sm border bg-card px-3 py-2.5">
        <p className="mb-0.5 text-xs font-bold text-primary">Asistente de IA</p>
        {children}
      </div>
    </div>
  );
}

function Citation({ message, sourcesById }: { message: ChatMessage; sourcesById: Map<string, KnowledgeSource> }) {
  const cited = message.sourceIds.flatMap((id) => sourcesById.get(id) ?? []);

  return (
    <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 border-t pt-1.5 text-[0.82rem] text-muted-foreground">
      <FileText className="size-3.5 shrink-0 self-center" aria-hidden="true" />
      {cited.length > 0 ? (
        <>
          <span>{cited.length === 1 ? "Fuente" : "Fuentes"}</span>
          {cited.map((source, index) => (
            <span key={source.id}>
              <a
                href={`#fuente-${source.id}`}
                className="font-semibold text-primary underline decoration-1 underline-offset-2"
              >
                {source.title}
              </a>
              {index < cited.length - 1 ? "," : ""}
            </span>
          ))}
        </>
      ) : (
        <span>Sin fuente verificada para esta respuesta.</span>
      )}
    </p>
  );
}

function AssistantMessage({
  message,
  sourcesById,
}: {
  message: ChatMessage;
  sourcesById: Map<string, KnowledgeSource>;
}) {
  return (
    <AssistantShell>
      <div className="space-y-2 break-words [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
        <ReactMarkdown>{message.content}</ReactMarkdown>
      </div>
      <Citation message={message} sourcesById={sourcesById} />
      {message.needsHuman ? (
        <a
          href="#atencion-humana"
          className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-primary underline decoration-1 underline-offset-2"
        >
          <UserRound className="size-4" aria-hidden="true" />
          Consultar a un asesor
        </a>
      ) : null}
    </AssistantShell>
  );
}

function UserMessage({ content }: { content: string }) {
  return (
    <p className="max-w-[88%] self-end rounded-xl rounded-br-sm border border-notice-border bg-secondary px-3 py-2 break-words whitespace-pre-wrap text-secondary-foreground">
      <span className="sr-only">Tú. </span>
      {content}
    </p>
  );
}

function TypingIndicator() {
  return (
    <AssistantShell>
      <div role="status" className="flex items-center gap-1.5 py-1.5">
        <span className="sr-only">El asistente está escribiendo…</span>
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            aria-hidden="true"
            className="typing-dot size-2 rounded-full bg-primary"
            style={{ animationDelay: `${dot * 0.15}s` }}
          />
        ))}
      </div>
    </AssistantShell>
  );
}

export function MessageList({
  messages,
  sources,
  pendingContent,
}: {
  messages: ChatMessage[];
  sources: KnowledgeSource[];
  /** The message being answered right now, if any. */
  pendingContent: string | null;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sourcesById = new Map(sources.map((source) => [source.id, source]));

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages.length, pendingContent]);

  const isEmpty = messages.length === 0 && pendingContent === null;

  return (
    <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4.5" aria-live="polite">
      {isEmpty ? (
        <div className="grid h-full place-items-center text-center">
          <div className="max-w-sm">
            <p className="font-serif text-xl font-semibold text-wine-deep">¿En qué puedo ayudarte?</p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Escribe tu consulta. Respondo solo con información de las fuentes verificadas y, si hace falta, te
              derivo a una persona del equipo.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3">
          {messages.map((message) =>
            message.role === "user" ? (
              <UserMessage key={message.id} content={message.content} />
            ) : (
              <AssistantMessage key={message.id} message={message} sourcesById={sourcesById} />
            ),
          )}
          {pendingContent !== null ? (
            <>
              <UserMessage content={pendingContent} />
              <TypingIndicator />
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
