"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/browser";

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<AuthCallbackShell message="Guardando tu sesión..." />}>
      <AuthCallbackContent />
    </Suspense>
  );
}

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Guardando tu sesión...");

  useEffect(() => {
    async function completeLogin() {
      const code = searchParams.get("code");
      const supabase = createClient();

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setMessage(error.message);
          return;
        }
      }

      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (user) {
        const username = `fan_${user.id.replaceAll("-", "").slice(0, 10)}`;
        await supabase.from("profiles").upsert(
          {
            id: user.id,
            username,
            display_name:
              user.user_metadata.display_name ??
              user.email?.split("@")[0] ??
              "Hincha del Mundial"
          },
          { onConflict: "id", ignoreDuplicates: true }
        );
      }

      window.dispatchEvent(new Event("worldcup-auth-change"));
      router.replace("/matches");
    }

    void completeLogin();
  }, [router, searchParams]);

  return <AuthCallbackShell message={message} />;
}

function AuthCallbackShell({ message }: { message: string }) {
  return (
    <AppShell>
      <Card className="mx-auto max-w-md p-5 text-center">
        <h1 className="text-2xl font-black text-white">Entrando</h1>
        <p className="mt-2 text-sm text-zinc-400">{message}</p>
      </Card>
    </AppShell>
  );
}
