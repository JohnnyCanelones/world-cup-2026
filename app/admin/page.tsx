import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Administración"
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");

  return (
    <AppShell>
      <div className="mb-5">
        <h1 className="break-words text-3xl font-black text-white">Administración</h1>
        <p className="mt-2 text-zinc-400">Sincronización de partidos, cierres y operaciones de puntaje.</p>
      </div>
      <AdminDashboard />
    </AppShell>
  );
}
