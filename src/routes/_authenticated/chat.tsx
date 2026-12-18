import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { MessageSquare, Sparkles, Trash2, UserRound } from "lucide-react";
import { useState } from "react";

import { AiNotice } from "@/components/chat/AiNotice";
import { Composer } from "@/components/chat/Composer";
import { HelpRail } from "@/components/chat/HelpRail";
import { MessageList } from "@/components/chat/MessageList";
import { SourcesPanel } from "@/components/chat/SourcesPanel";
import { SupportCard } from "@/components/chat/SupportCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { clearHistory, sendMessage } from "@/lib/chat.functions";
import { ASSISTANT_NAME, SUPPORT_MAILTO } from "@/lib/chat/config";
import { CHAT_ERROR_MESSAGES } from "@/lib/chat/errors";
import { chatStateQuery } from "@/lib/chat/queries";
import type { ChatErrorCode } from "@/lib/chat/types";

export const Route = createFileRoute("/_authenticated/chat")({
  head: () => ({
    meta: [
      { title: `Conversación | ${ASSISTANT_NAME}` },
      { name: "description", content: "Tu conversación privada con el Asistente Álamo." },
      { property: "og:title", content: `Conversación | ${ASSISTANT_NAME}` },
      { property: "og:description", content: "Tu conversación privada con el Asistente Álamo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(chatStateQuery(context.user.id)),
  component: ChatPage,
  errorComponent: ChatLoadError,
  notFoundComponent: () => <p className="p-8 text-center">No encontramos esta página.</p>,
});

function ChatLoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div className="max-w-md">
        <h1 className="font-serif text-2xl font-semibold text-wine-deep">No pudimos cargar tu conversación</h1>
        <p className="mt-2 text-sm text-muted-foreground">Revisa tu conexión e inténtalo de nuevo.</p>
        <button
          type="button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
          className="mt-5 min-h-10 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-wine-deep"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}

function ChatPage() {
  const { user } = Route.useRouteContext();
  const query = chatStateQuery(user.id);
  const { data } = useSuspenseQuery(query);
  const queryClient = useQueryClient();

  const [draft, setDraft] = useState("");
  const [error, setError] = useState<ChatErrorCode | null>(null);

  const send = useServerFn(sendMessage);
  const clear = useServerFn(clearHistory);

  const sendMutation = useMutation({
    mutationFn: (content: string) => send({ data: { content } }),
    onSuccess: (result, content) => {
      if (!result.ok) {
        setError(result.error);
        setDraft(content);
        return;
      }
      queryClient.setQueryData(query.queryKey, (previous) =>
        previous ? { ...previous, messages: [...previous.messages, ...result.messages] } : previous,
      );
    },
    onError: (_error, content) => {
      setError("network");
      setDraft(content);
    },
  });

  const clearMutation = useMutation({
    mutationFn: () => clear(),
    onSuccess: () => {
      setError(null);
      queryClient.setQueryData(query.queryKey, (previous) => (previous ? { ...previous, messages: [] } : previous));
    },
    onError: () => setError("storage"),
  });

  const navigate = useNavigate();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  function handleSend(content: string) {
    setError(null);
    setDraft("");
    sendMutation.mutate(content);
  }

  const pendingContent = sendMutation.isPending ? sendMutation.variables : null;

  return (
    <div className="min-h-dvh md:p-[clamp(0.75rem,2.4vw,2.25rem)]">
      <a
        href="#conversacion"
        className="fixed top-3 left-3 z-20 -translate-y-[200%] rounded-lg bg-card px-4 py-2.5 text-primary focus:translate-y-0"
      >
        Ir a la conversación
      </a>

      <div className="mx-auto grid max-w-360 bg-card shadow-workspace md:rounded-[1.25rem] md:border lg:grid-cols-[12.5rem_minmax(0,1fr)]">
        <HelpRail email={user.email} onSignOut={() => void handleSignOut()} />

        <main className="min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-4 py-4 md:px-9 md:py-6">
            <div className="flex min-w-0 items-center gap-3.5">
              <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-[0.85rem] bg-primary text-primary-foreground"
              >
                <Sparkles className="size-6" />
              </span>
              <div className="min-w-0">
                <h1 className="font-serif text-[clamp(1.65rem,3.15vw,2.15rem)] leading-tight font-semibold tracking-tight text-wine-deep">
                  {ASSISTANT_NAME}
                </h1>
                <p className="mt-0.5 text-sm text-muted-foreground">Consultas sobre pedidos y entregas</p>
              </div>
            </div>
            <a
              href={SUPPORT_MAILTO}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-wine-border bg-card px-3 text-sm font-semibold text-primary no-underline hover:bg-secondary"
            >
              <UserRound className="size-4" aria-hidden="true" />
              Hablar con una persona
            </a>
          </header>

          <AiNotice />

          <div className="grid gap-4 px-4 pt-4 pb-6 md:grid-cols-[minmax(0,1fr)_minmax(15rem,18.25rem)] md:gap-6 md:px-9">
            <section
              id="conversacion"
              aria-labelledby="titulo-conversacion"
              className="flex h-[min(72dvh,44rem)] min-h-96 min-w-0 scroll-mt-24 flex-col rounded-2xl border bg-muted"
            >
              <header className="flex items-center gap-2 rounded-t-[0.9rem] border-b bg-card px-4 py-2.5 text-wine-deep">
                <MessageSquare className="size-4 shrink-0" aria-hidden="true" />
                <h2 id="titulo-conversacion" className="min-w-0 flex-1 truncate text-[0.95rem] font-bold">
                  Tu conversación
                </h2>
                <AlertDialog>
                  <AlertDialogTrigger
                    disabled={data.messages.length === 0 || sendMutation.isPending || clearMutation.isPending}
                    className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-primary hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Borrar historial
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Borrar tu historial?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Se eliminarán todos los mensajes de tu conversación. Esta acción no se puede deshacer.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => clearMutation.mutate()}>Borrar</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </header>

              <MessageList messages={data.messages} sources={data.sources} pendingContent={pendingContent} />

              {error ? (
                <div
                  role="alert"
                  className="mx-3 mb-2.5 rounded-lg border border-destructive/40 bg-card px-3 py-2 text-sm text-destructive"
                >
                  <p>{CHAT_ERROR_MESSAGES[error]}</p>
                  <a href={SUPPORT_MAILTO} className="font-semibold text-primary underline underline-offset-2">
                    Escribir al equipo de atención
                  </a>
                </div>
              ) : null}

              <Composer value={draft} onChange={setDraft} onSend={handleSend} disabled={sendMutation.isPending} />
            </section>

            <aside aria-label="Ayuda y verificación" className="grid content-start gap-3.5">
              <SupportCard />
              <SourcesPanel sources={data.sources} />
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
