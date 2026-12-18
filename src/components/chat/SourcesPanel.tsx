import { FileText } from "lucide-react";

import type { KnowledgeSource } from "@/lib/chat/types";

export function SourcesPanel({ sources }: { sources: KnowledgeSource[] }) {
  return (
    <section id="fuentes" aria-labelledby="titulo-fuentes" className="scroll-mt-24 rounded-2xl border bg-muted p-4">
      <h2 id="titulo-fuentes" className="font-serif text-xl leading-tight font-semibold text-wine-deep">
        Fuentes verificadas
      </h2>
      {sources.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Aún no hay fuentes verificadas disponibles.</p>
      ) : (
        sources.map((source) => (
          <article
            key={source.id}
            id={`fuente-${source.id}`}
            className="mt-2.5 scroll-mt-24 rounded-lg border bg-card px-3 py-2.5 target:outline-2 target:outline-offset-2 target:outline-primary"
          >
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-primary">
              <FileText className="size-4 shrink-0" aria-hidden="true" />
              {source.title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{source.content}</p>
            {source.url ? (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-sm font-semibold text-primary underline underline-offset-2"
              >
                Abrir documento
              </a>
            ) : null}
          </article>
        ))
      )}
    </section>
  );
}
