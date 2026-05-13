"use client";

import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCurrentProfile } from "@/hooks/use-profile";
import { createClient } from "@/lib/supabase/browser";
import { getInitials } from "@/lib/utils";

export function AuthMenu() {
  const router = useRouter();
  const profile = useCurrentProfile();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.localStorage.removeItem("worldcup-2026-auth");
    await profile.refetch();
    router.refresh();
    router.push("/login");
  }

  if (profile.isLoading) {
    return <div className="h-10 w-28 animate-pulse rounded-md bg-white/10" aria-hidden="true" />;
  }

  if (!profile.data) {
    return (
      <Link
        href="/login"
        className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.12] bg-white/[0.08] px-4 text-sm font-semibold text-white transition hover:bg-white/[0.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400"
      >
        Entrar
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/profile"
        className="inline-flex h-10 items-center gap-2 rounded-md bg-white/[0.08] px-3 text-sm font-bold text-white transition hover:bg-white/[0.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-pitch-600 text-xs">
          {getInitials(profile.data.display_name ?? profile.data.username)}
        </span>
        <span className="max-w-28 truncate">{profile.data.display_name ?? profile.data.username}</span>
      </Link>
      <Button aria-label="Cerrar sesión" variant="ghost" size="icon" onClick={signOut}>
        <LogOut aria-hidden className="h-4 w-4" />
      </Button>
    </div>
  );
}

export function MobileProfileLink() {
  const profile = useCurrentProfile();

  if (!profile.data) return null;

  return (
    <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-300">
      <UserRound aria-hidden className="h-4 w-4" />
      {profile.data.display_name ?? profile.data.username}
    </Link>
  );
}
