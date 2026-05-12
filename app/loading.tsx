import { AppShell } from "@/components/layout/app-shell";
import { MatchSkeleton } from "@/components/matches/match-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AppShell>
      <Skeleton className="mb-6 h-40 w-full" />
      <div className="grid gap-4 md:grid-cols-2">
        <MatchSkeleton />
        <MatchSkeleton />
      </div>
    </AppShell>
  );
}
