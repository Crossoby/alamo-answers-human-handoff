import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Lock, Sparkles, UserRound } from "lucide-react";

import { BrandMark } from "@/components/brand/BrandMark";

const DESCRIPTION =
  "Asistente Álamo responde tus consultas con fuentes verificadas y te deriva a una persona del equipo cuando hace falta.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Asistente Álamo | Centro de ayuda" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Asistente Álamo | Centro de ayuda" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  {
    icon: FileText,
    title: "Fuentes verificadas",
    text: "Cada respuesta muestra la fuente que la respalda o indica que no hay una.",
  },
  {
    icon: UserRound,
    title: "Atención humana",
    text: "Las consultas importantes se derivan a una persona del equipo.",
  },
  {
    icon: Lock,
    title: "Historial privado",
    text: "Tu conversación es independiente y solo tú puedes verla.",
  },
] as const;

function Index() {
  return (
    <main className="grid min-h-dvh place-items-center md:p-[clamp(0.75rem,2.4vw,2.25rem)]">
      <div className="grid w-full max-w-5xl overflow-hidden bg-card shadow-workspace md:rounded-[1.25rem] md:border lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <section className="bg-rail relative isolate overflow-hidden px-6 py-10 text-rail-foreground sm:px-10 sm:py-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-28 -bottom-24 -z-10 size-72 rounded-full border border-rail-foreground/15"
          />
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <span className="block font-serif text-2xl leading-none font-semibold">Álamo</span>
              <span className="mt-1 block text-xs text-rail-muted">Centro de ayuda</span>
            </div>
          </div>
          <h1 className="mt-10 font-serif text-[clamp(2.2rem,6vw,3.4rem)] leading-[1.05] font-semibold tracking-tight">
            Asistente Álamo
          </h1>
          <p className="mt-4 max-w-md text-rail-muted">
            Resuelve tus consultas sobre pedidos y entregas con respuestas claras, respaldadas por fuentes
            verificadas.
          </p>
          <Link
            to="/chat"
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-mark px-5 font-semibold text-wine-deep no-underline transition-colors hover:bg-rail-foreground"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            Abrir el asistente
          </Link>
        </section>

        <section className="px-6 py-8 sm:px-10 sm:py-12">
          <ul className="grid gap-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3">
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-secondary text-primary">
                  <Icon className="size-4" />
                </span>
                <div>
                  <h2 className="font-serif text-lg leading-tight font-semibold text-wine-deep">{title}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p
            role="note"
            className="mt-7 rounded-xl border border-l-4 border-notice-border border-l-primary bg-notice px-3.5 py-2.5 text-sm text-wine-deep"
          >
            <strong>La IA puede cometer errores.</strong> Verifica la información en las fuentes antes de usarla.
          </p>
        </section>
      </div>
    </main>
  );
}
