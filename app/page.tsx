import Link from "next/link";
import { ArrowRight, Sparkles, Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { LeaderboardTable } from "@/components/leaderboard/leaderboard-table";
import { MatchList } from "@/components/matches/match-list";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  return (
    <AppShell>
      <section className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <div className="min-w-0 space-y-5">
          <div className="min-w-0 max-w-full rounded-lg border border-white/10 bg-[linear-gradient(135deg,rgba(24,201,122,0.18),rgba(255,255,255,0.06))] p-4 sm:p-5 md:p-8">
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-neon-400 sm:text-sm">
              <Sparkles aria-hidden className="h-4 w-4" />
              <span className="truncate">Predicciones del Mundial 2026</span>
            </div>
            <h1 className="max-w-2xl break-words text-balance text-3xl font-black leading-tight text-white sm:text-4xl md:text-6xl">
              Pronostica cada partido. Sube en el ranking. Comparte tu puesto.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-zinc-300">
              Guarda marcadores antes del pitazo inicial, gana bonos por resultados exactos, desbloquea
              insignias y sigue tu ranking desde la fase de grupos hasta la final.
            </p>
            <Link
              href="/matches"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-md bg-neon-500 px-5 font-black text-surface-900 shadow-glow transition hover:bg-neon-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-400"
            >
              Hacer predicciones
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-black text-white">Próximos cierres</h2>
              <Link href="/matches" className="text-sm font-bold text-neon-400">
                Ver todos
              </Link>
            </div>
            <MatchList />
          </div>
        </div>
        <aside className="space-y-4">
          <Card className="p-4">
            <Trophy aria-hidden className="mb-3 h-6 w-6 text-neon-400" />
            <h2 className="text-xl font-black text-white">Ranking en vivo</h2>
            <p className="mt-1 text-sm text-zinc-400">Los puestos se actualizan cuando se confirman los resultados.</p>
          </Card>
          <LeaderboardTable />
        </aside>
      </section>
    </AppShell>
  );
}
