/** Always-visible warning. It stays pinned while the page scrolls. */
export function AiNotice() {
  return (
    <div
      role="note"
      aria-label="Aviso de verificación"
      className="sticky top-0 z-10 mx-4 mt-3.5 flex items-center gap-3 rounded-xl border border-l-4 border-notice-border border-l-primary bg-notice px-3.5 py-2.5 text-wine-deep md:mx-9"
    >
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground"
      >
        !
      </span>
      <div className="min-w-0 text-sm">
        <strong className="block">La IA puede cometer errores.</strong>
        <p>Verifica la información en las fuentes antes de usarla.</p>
      </div>
    </div>
  );
}
