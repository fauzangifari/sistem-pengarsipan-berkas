import { Skeleton, Card, CardContent } from "@/components/heroui-client";

export default function Loading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-44 rounded-md bg-neutral-200" />
          <Skeleton className="h-4 w-64 rounded-md bg-neutral-200" />
        </div>
      </section>

      {/* Stat Cards Skeleton — 4 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <Card
            key={i}
            className="border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]"
          >
            <CardContent className="p-5">
              <div className="flex flex-col gap-4">
                <Skeleton className="w-12 h-12 rounded-2xl bg-neutral-100" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-28 rounded bg-neutral-100" />
                  <Skeleton className="h-9 w-16 rounded bg-neutral-200" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart Section Skeleton */}
      <section>
        <Card className="border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]">
          <CardContent className="p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-40 rounded bg-neutral-200" />
                <Skeleton className="h-4 w-24 rounded bg-neutral-100" />
              </div>
              {/* Batang-batang chart */}
              <div className="flex items-end gap-3 h-48 pt-2">
                {[65, 85, 45, 90, 70, 55].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col justify-end gap-2">
                    <Skeleton
                      className="w-full rounded-t-md bg-neutral-100"
                      style={{ height: `${h}%` }}
                    />
                    <Skeleton className="h-3 w-full rounded bg-neutral-100" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* CTA Skeleton */}
      <section className="rounded-2xl bg-white border border-neutral-200 ring-1 ring-neutral-100 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-5 w-36 rounded bg-neutral-200" />
          <Skeleton className="h-4 w-72 rounded bg-neutral-100" />
        </div>
        <Skeleton className="h-10 w-40 rounded-xl bg-neutral-200 shrink-0" />
      </section>
    </div>
  );
}
