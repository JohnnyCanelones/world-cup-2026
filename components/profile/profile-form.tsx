"use client";

import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentProfile, useUpdateProfile } from "@/hooks/use-profile";

export function ProfileForm() {
  const profile = useCurrentProfile();
  const updateProfile = useUpdateProfile();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [favoriteTeam, setFavoriteTeam] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    if (!profile.data) return;
    setUsername(profile.data.username);
    setDisplayName(profile.data.display_name ?? "");
    setFavoriteTeam(profile.data.favorite_team ?? "");
    setAvatarUrl(profile.data.avatar_url ?? "");
  }, [profile.data]);

  if (profile.isLoading) {
    return (
      <Card className="p-4">
        <Skeleton className="mb-4 h-7 w-40" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      </Card>
    );
  }

  if (!profile.data) {
    return (
      <Card className="p-5">
        <h2 className="text-xl font-black text-white">No has iniciado sesión</h2>
        <p className="mt-2 text-sm text-zinc-400">Entra primero para guardar tu perfil y tus predicciones.</p>
        <Link
          href="/login"
          className="mt-4 inline-flex h-11 items-center justify-center rounded-md bg-neon-500 px-4 font-bold text-surface-900 shadow-glow"
        >
          Entrar
        </Link>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          updateProfile.mutate({
            username,
            displayName,
            favoriteTeam,
            avatarUrl
          });
        }}
      >
        <div>
          <h2 className="text-xl font-black text-white">Datos de la cuenta</h2>
          <p className="mt-1 text-sm text-zinc-400">Esto aparecerá en el ranking y en tus tarjetas para compartir.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-zinc-300">Usuario</span>
            <Input value={username} onChange={(event) => setUsername(event.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-zinc-300">Nombre visible</span>
            <Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-zinc-300">Equipo favorito</span>
            <Input value={favoriteTeam} onChange={(event) => setFavoriteTeam(event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-zinc-300">URL del avatar</span>
            <Input value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={updateProfile.isPending}>
            <Save aria-hidden className="h-4 w-4" />
            {updateProfile.isPending ? "Guardando" : "Guardar perfil"}
          </Button>
          {updateProfile.isSuccess ? (
            <p className="text-sm font-semibold text-neon-400" role="status">
              Perfil guardado.
            </p>
          ) : null}
          {updateProfile.error ? (
            <p className="text-sm font-semibold text-red-300" role="alert">
              {updateProfile.error.message}
            </p>
          ) : null}
        </div>
      </form>
    </Card>
  );
}
