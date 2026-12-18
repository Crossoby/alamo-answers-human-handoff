import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nueva contraseña | Asistente Álamo" },
      { name: "description", content: "Crea una nueva contraseña para tu cuenta del Asistente Álamo." },
      { property: "og:title", content: "Nueva contraseña | Asistente Álamo" },
      { property: "og:description", content: "Crea una nueva contraseña para tu cuenta del Asistente Álamo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // The emailed link carries type=recovery; the client turns it into a recovery session.
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) {
      setError("No pudimos guardar la contraseña. Usa una más segura o pide un nuevo enlace.");
      return;
    }
    void navigate({ to: "/chat" });
  }

  return (
    <AuthCard title="Crea una nueva contraseña" subtitle="Escribe la contraseña que usarás desde ahora.">
      {ready ? (
        <form onSubmit={handleSubmit} className="grid gap-3.5">
          <div className="grid gap-1.5">
            <Label htmlFor="new-password">Nueva contraseña</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={busy} className="h-11 w-full">
            {busy ? "Guardando…" : "Guardar contraseña"}
          </Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          Abre esta página desde el enlace que te enviamos por correo.{" "}
          <Link to="/auth" className="font-semibold text-primary underline underline-offset-2">
            Volver a iniciar sesión
          </Link>
        </p>
      )}
    </AuthCard>
  );
}
