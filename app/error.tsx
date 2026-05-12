"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="max-w-md rounded-lg border border-red-400/30 bg-red-500/10 p-6 text-center">
        <AlertTriangle aria-hidden className="mx-auto mb-3 h-8 w-8 text-red-300" />
        <h1 className="text-2xl font-black text-white">Algo salió mal</h1>
        <p className="mt-2 text-sm text-red-100">{error.message}</p>
        <Button className="mt-5" onClick={reset}>
          Intentar de nuevo
        </Button>
      </div>
    </main>
  );
}
