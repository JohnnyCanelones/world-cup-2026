"use client";

import { useState } from "react";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/browser";
import { siteConfig } from "@/lib/config";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${siteConfig.url}/auth/callback`
      }
    });

    setPending(false);
    setStatus(error ? error.message : "Revisa tu correo para abrir el enlace de acceso.");
  }

  return (
    <Card className="mx-auto max-w-md p-5">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <h1 className="text-2xl font-black text-white">Entrar</h1>
          <p className="mt-1 text-sm text-zinc-400">Usa un enlace seguro para guardar y gestionar tus predicciones.</p>
        </div>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-zinc-300">Correo</span>
          <Input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="tu@ejemplo.com"
          />
        </label>
        <Button type="submit" disabled={pending} className="w-full">
          <LogIn aria-hidden className="h-4 w-4" />
          {pending ? "Enviando" : "Enviar enlace"}
        </Button>
        {status ? (
          <p className="text-sm font-medium text-zinc-300" role="status">
            {status}
          </p>
        ) : null}
      </form>
    </Card>
  );
}
