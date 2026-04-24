import { Skeleton, Card, CardContent } from "@/components/heroui-client";

export default function Loading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <header className="space-y-3">
        <Skeleton className="h-9 w-48 rounded-md bg-neutral-200" />
        <Skeleton className="h-4 w-64 rounded-md bg-neutral-200" />
      </header>

      {/* Stat Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-none shadow-sm ring-1 ring-neutral-200/60 bg-white rounded-[24px]">
            <CardContent className="p-5">
              <div className="flex flex-col gap-4">
                <Skeleton className="w-12 h-12 rounded-2xl bg-neutral-100" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24 rounded bg-neutral-100" />
                  <Skeleton className="h-8 w-16 rounded bg-neutral-100" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table Section Skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-6 w-32 rounded-md bg-neutral-200" />
        <Card className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b border-neutral-200">
            <Skeleton className="h-10 w-full max-w-sm rounded-md bg-neutral-100" />
          </div>
          <div className="p-0">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="px-6 py-4 border-b border-neutral-100 last:border-none flex items-center justify-between">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-40 rounded bg-neutral-100" />
                  <Skeleton className="h-3 w-64 rounded bg-neutral-50" />
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-lg bg-neutral-100" />
                  <Skeleton className="h-8 w-8 rounded-lg bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
