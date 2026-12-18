import { Mail, UserRound } from "lucide-react";

import { SUPPORT, SUPPORT_MAILTO } from "@/lib/chat/config";

export function SupportCard() {
  return (
    <section
      id="atencion-humana"
      aria-labelledby="titulo-atencion"
      className="scroll-mt-24 rounded-2xl border border-notice-border bg-notice p-4 target:outline-2 target:outline-offset-2 target:outline-primary"
    >
      <span aria-hidden="true" className="mb-2.5 grid size-8 place-items-center rounded-lg bg-secondary text-primary">
        <UserRound className="size-4" />
      </span>
      <h2 id="titulo-atencion" className="font-serif text-xl leading-tight font-semibold text-wine-deep">
        Atención humana
      </h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Un asesor revisa solicitudes importantes y ayuda a confirmar datos que la IA desconoce.
      </p>
      <div className="mt-3 border-t border-notice-border pt-2.5">
        <span className="block text-sm font-bold text-primary">{SUPPORT.teamName}</span>
        <a
          href={SUPPORT_MAILTO}
          className="mt-2 inline-flex min-h-10 max-w-full items-center gap-2 rounded-lg border border-wine-border bg-card px-3 text-sm font-semibold text-primary no-underline hover:bg-secondary"
        >
          <Mail className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{SUPPORT.email}</span>
        </a>
      </div>
    </section>
  );
}
