import type { ReactNode } from "react";

import { BrandMark } from "@/components/brand/BrandMark";

/** Shared frame of the sign-in and password pages. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8">
      <div className="w-full max-w-md overflow-hidden rounded-[1.25rem] border bg-card shadow-workspace">
        <div className="bg-rail flex items-center gap-3 px-6 py-5 text-rail-foreground">
          <BrandMark />
          <div>
            <span className="block font-serif text-2xl leading-none font-semibold">Álamo</span>
            <span className="mt-1 block text-xs text-rail-muted">Centro de ayuda</span>
          </div>
        </div>
        <div className="px-6 py-6">
          <h1 className="font-serif text-2xl leading-tight font-semibold text-wine-deep">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-5">{children}</div>
        </div>
      </div>
    </main>
  );
}
