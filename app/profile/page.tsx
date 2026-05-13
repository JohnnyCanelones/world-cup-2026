import type { Metadata } from "next";
import { RequireLocalSession } from "@/components/auth/require-local-session";
import { AppShell } from "@/components/layout/app-shell";
import { BadgeGrid } from "@/components/profile/badge-grid";
import { ProfileForm } from "@/components/profile/profile-form";

export const metadata: Metadata = {
  title: "Perfil"
};

export default function ProfilePage() {
  return (
    <AppShell>
      <div className="mb-5">
        <h1 className="text-3xl font-black text-white">Perfil</h1>
        <p className="mt-2 text-zinc-400">Insignias, rachas y datos para tu tarjeta pública de ranking.</p>
      </div>
      <RequireLocalSession>
        <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
          <ProfileForm />
          <BadgeGrid />
        </div>
      </RequireLocalSession>
    </AppShell>
  );
}
