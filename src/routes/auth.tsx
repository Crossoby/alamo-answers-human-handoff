import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { AuthCard } from "@/components/auth/AuthCard";
import { ProviderButtons } from "@/components/auth/ProviderButtons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Iniciar sesión | Asistente Álamo" },
      { name: "description", content: "Inicia sesión para conversar con el Asistente Álamo y ver tu historial." },
      { property: "og:title", content: "Iniciar sesión | Asistente Álamo" },
      {
        property: "og:description",
        content: "Inicia sesión para conversar con el Asistente Álamo y ver tu historial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

const COPY: Record<Mode, { title: string; subtitle: string; submit: string }> = {
  signin: {
    title: "Inicia sesión",
    subtitle: "Tu conversación es privada y solo tú puedes verla.",
    submit: "Iniciar sesión",
  },
  signup: {
    title: "Crea tu cuenta",
    subtitle: "Cada persona tiene su propio historial de conversación.",
    submit: "Crear cuenta",
  },
  forgot: {
    title: "Recupera tu contraseña",
    subtitle: "Te enviaremos un enlace para crear una nueva.",
    submit: "Enviar enlace",
  },
};

function AuthPage() {
  const navigate = useNavigate();
  const { session } = useSession();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (session) void navigate({ to: "/chat" });
  }, [session, navigate]);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setInfo(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === "signin") {
        const { error: failure } = await supabase.auth.signInWithPassword({ email, password });
        if (failure) setError("Correo o contraseña incorrectos, o la cuenta aún no está confirmada.");
      } else if (mode === "signup") {
        const { data, error: failure } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (failure) setError("No pudimos crear la cuenta. Revisa el correo y usa una contraseña más segura.");
        else if (!data.session) setInfo("Te enviamos un correo. Abre el enlace para confirmar tu cuenta.");
      } else {
        const { error: failure } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (failure) setError("No pudimos enviar el enlace. Inténtalo de nuevo.");
        else setInfo("Si el correo está registrado, recibirás un enlace para crear una nueva contraseña.");
      }
    } catch {
      setError("No pudimos conectarnos. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  const copy = COPY[mode];

  return (
    <AuthCard title={copy.title} subtitle={copy.subtitle}>
      <form onSubmit={handleSubmit} className="grid gap-3.5">
        <div className="grid gap-1.5">
          <Label htmlFor="email">Correo electrónico</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        {mode !== "forgot" ? (
          <div className="grid gap-1.5">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {info ? (
          <p role="status" className="rounded-lg border border-notice-border bg-notice px-3 py-2 text-sm text-wine-deep">
            {info}
          </p>
        ) : null}

        <Button type="submit" disabled={busy} className="h-11 w-full">
          {busy ? "Un momento…" : copy.submit}
        </Button>
      </form>

      <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
        {mode === "signin" ? (
          <>
            <button type="button" onClick={() => switchMode("signup")} className="cursor-pointer font-semibold text-primary underline underline-offset-2">
              Crear una cuenta
            </button>
            <button type="button" onClick={() => switchMode("forgot")} className="cursor-pointer text-primary underline underline-offset-2">
              Olvidé mi contraseña
            </button>
          </>
        ) : (
          <button type="button" onClick={() => switchMode("signin")} className="cursor-pointer font-semibold text-primary underline underline-offset-2">
            Ya tengo cuenta
          </button>
        )}
      </div>

      {mode !== "forgot" ? (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />o<span className="h-px flex-1 bg-border" />
          </div>
          <ProviderButtons onError={setError} disabled={busy} />
        </>
      ) : null}

      <p className="mt-5 text-center text-sm">
        <Link to="/" className="text-muted-foreground underline underline-offset-2">
          Volver al inicio
        </Link>
      </p>
    </AuthCard>
  );
}
