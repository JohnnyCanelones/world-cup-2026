import { createClient } from "@/lib/supabase/browser";
import type { Profile } from "@/lib/types";
import { profileSchema, type ProfileInput } from "@/lib/validations/profile";

export async function getCurrentProfile() {
  const supabase = createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) return null;

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  if (error) throw error;
  if (!data) {
    const username = `fan_${user.id.replaceAll("-", "").slice(0, 10)}`;
    const { data: createdProfile, error: createError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        username,
        display_name: user.user_metadata.display_name ?? user.email?.split("@")[0] ?? username
      })
      .select()
      .single();

    if (createError) throw createError;
    return createdProfile as Profile;
  }

  return data as Profile;
}

export async function updateCurrentProfile(input: ProfileInput) {
  const payload = profileSchema.parse(input);
  const supabase = createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("Debes iniciar sesión para editar tu perfil.");

  const { data, error } = await supabase
    .from("profiles")
    .update({
      username: payload.username,
      display_name: payload.displayName || null,
      favorite_team: payload.favoriteTeam || null,
      avatar_url: payload.avatarUrl || null
    })
    .eq("id", user.id)
    .select()
    .single();

  if (error) throw error;
  return data as Profile;
}
