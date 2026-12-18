import { FileText, LogOut, MessageSquare, UserRound } from "lucide-react";

import { BrandMark } from "@/components/brand/BrandMark";

const NAV = [
  { href: "#conversacion", label: "Conversación", icon: MessageSquare },
  { href: "#fuentes", label: "Fuentes", icon: FileText },
  { href: "#atencion-humana", label: "Atención humana", icon: UserRound },
] as const;

export function HelpRail({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  return (
    <aside
      aria-label="Centro de ayuda de Álamo"
      className="bg-rail relative isolate flex flex-row flex-wrap items-center gap-x-4 gap-y-2 overflow-hidden px-4 py-3 text-rail-foreground lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-7 lg:rounded-l-[1.2rem] lg:px-4.5 lg:pt-7 lg:pb-5"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-22 -z-10 size-64 rounded-full border border-rail-foreground/15"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-22 -bottom-26 -z-10 size-64 rounded-full border border-rail-foreground/15"
      />

      <div className="flex items-center gap-3 lg:border-b lg:border-rail-foreground/20 lg:px-2 lg:pb-6">
        <BrandMark />
        <div>
          <span className="block font-serif text-2xl leading-none font-semibold">Álamo</span>
          <span className="mt-1 block text-xs text-rail-muted">Centro de ayuda</span>
        </div>
      </div>

      <nav
        aria-label="Navegación del centro de ayuda"
        className="order-last flex basis-full flex-wrap gap-1 lg:order-none lg:grid lg:basis-auto lg:gap-1.5"
      >
        {NAV.map(({ href, label, icon: Icon }, index) => (
          <a
            key={href}
            href={href}
            className={`flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-rail-foreground no-underline hover:bg-rail-foreground/10 ${
              index === 0 ? "bg-rail-foreground/10 shadow-[inset_2px_0_var(--rail-accent)]" : ""
            }`}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </a>
        ))}
      </nav>

      <div className="ml-auto flex min-w-0 items-center gap-2 lg:mt-auto lg:ml-0 lg:flex-col lg:items-stretch">
        <p className="hidden truncate px-2 text-xs text-rail-muted sm:block" title={email}>
          {email}
        </p>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-rail-foreground/25 px-3 text-sm text-rail-foreground hover:bg-rail-foreground/10"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
