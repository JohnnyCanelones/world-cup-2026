import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function MatchSkeleton() {
  return (
    <Card className="p-4">
      <div className="flex justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-4 w-36" />
        </div>
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 sm:gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="mt-10 h-4 w-5" />
        <Skeleton className="h-20" />
      </div>
      <div className="mt-4 flex justify-between">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-9 w-24" />
      </div>
    </Card>
  );
}
