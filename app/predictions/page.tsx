import type { Metadata } from "next";
import { RequireLocalSession } from "@/components/auth/require-local-session";
import { AppShell } from "@/components/layout/app-shell";
import { MyPredictionsList } from "@/components/predictions/my-predictions-list";

export const metadata: Metadata = {
  title: "Mis predicciones",
  description: "Revisa tus predicciones guardadas, puntos y resultados del Mundial 2026."
};

export default function PredictionsPage() {
  return (
    <AppShell>
      <div className="mb-5">
        <h1 className="text-3xl font-black text-white">Mis predicciones</h1>
        <p className="mt-2 text-zinc-400">Aquí ves todos los marcadores que guardaste y los puntos que sumaron.</p>
      </div>
      <RequireLocalSession>
        <MyPredictionsList />
      </RequireLocalSession>
    </AppShell>
  );
}
