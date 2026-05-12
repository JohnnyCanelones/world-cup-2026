import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { MyPredictionsList } from "@/components/predictions/my-predictions-list";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Mis predicciones",
  description: "Revisa tus predicciones guardadas, puntos y resultados del Mundial 2026."
};

export default async function PredictionsPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <AppShell>
      <div className="mb-5">
        <h1 className="text-3xl font-black text-white">Mis predicciones</h1>
        <p className="mt-2 text-zinc-400">Aquí ves todos los marcadores que guardaste y los puntos que sumaron.</p>
      </div>
      <MyPredictionsList />
    </AppShell>
  );
}
