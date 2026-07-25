import { Skeleton, Card, CardContent } from "@/components/heroui-client";

export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-56 rounded-md bg-neutral-200" />
          <Skeleton className="h-4 w-72 rounded-md bg-neutral-200" />
        </div>
      </section>

      {/* Periode & Toolbar */}
      <div className="space-y-3 -mt-2">
        <Skeleton className="h-4 w-48 rounded bg-neutral-100" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-40 rounded-xl bg-neutral-100" />
          <Skeleton className="h-10 w-40 rounded-xl bg-neutral-100" />
          <Skeleton className="h-10 w-28 rounded-xl bg-neutral-100" />
        </div>
      </div>

      {/* KPI Cards Skeleton — 4 cards (2x2 grid on mobile, 4 on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[0, 1, 2, 3].map((i) => (
          <Card
            key={i}
            className="border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]"
          >
            <CardContent className="p-5">
              <div className="flex flex-col gap-4">
                <Skeleton className="w-12 h-12 rounded-2xl bg-neutral-100" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24 rounded bg-neutral-100" />
                  <Skeleton className="h-9 w-14 rounded bg-neutral-200" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Skeleton — 2 charts side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Monthly trend chart */}
        <Card className="border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]">
          <CardContent className="p-6">
            <div className="space-y-5">
              <Skeleton className="h-5 w-40 rounded bg-neutral-200" />
              <div className="flex items-end gap-2 h-40">
                {[50, 75, 40, 90, 60, 80, 45, 70, 55, 85, 65, 75].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col justify-end">
                    <Skeleton
                      className="w-full rounded-t bg-neutral-100"
                      style={{ height: `${h}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location pie chart */}
        <Card className="border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]">
          <CardContent className="p-6">
            <div className="space-y-5">
              <Skeleton className="h-5 w-36 rounded bg-neutral-200" />
              <div className="flex items-center justify-center">
                <Skeleton className="h-36 w-36 rounded-full bg-neutral-100" />
              </div>
              <div className="space-y-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton className="h-3 w-3 rounded-full bg-neutral-200" />
                    <Skeleton className="h-3 flex-1 rounded bg-neutral-100" />
                    <Skeleton className="h-3 w-8 rounded bg-neutral-100" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabel rincian lokasi Skeleton */}
      <section className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <Skeleton className="h-5 w-48 rounded bg-neutral-200" />
        </div>
        <div className="p-0">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="px-6 py-3 border-b border-neutral-100 last:border-none flex items-center justify-between"
            >
              <Skeleton className="h-6 w-32 rounded bg-neutral-100" />
              <Skeleton className="h-5 w-16 rounded bg-neutral-100" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
