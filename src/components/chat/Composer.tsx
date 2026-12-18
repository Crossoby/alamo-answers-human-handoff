import type { FormEvent } from "react";

import { MAX_MESSAGE_LENGTH } from "@/lib/chat/config";

export function Composer({
  value,
  onChange,
  onSend,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: (content: string) => void;
  disabled: boolean;
}) {
  const trimmed = value.trim();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!trimmed || disabled) return;
    onSend(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-b-[0.9rem] border-t bg-card px-3.5 py-2.5">
      <div className="flex items-center gap-2 rounded-xl border bg-field py-1.5 pr-1.5 pl-3 focus-within:ring-2 focus-within:ring-ring">
        <label className="sr-only" htmlFor="mensaje">
          Mensaje
        </label>
        <input
          id="mensaje"
          type="text"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Escribe tu mensaje…"
          className="min-w-0 flex-1 bg-transparent text-foreground outline-hidden placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!trimmed || disabled}
          className="min-h-9 cursor-pointer rounded-md bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-wine-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          {disabled ? "Enviando…" : "Enviar"}
        </button>
      </div>
    </form>
  );
}
