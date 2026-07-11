import { Skeleton, Card } from "@/components/heroui-client";

export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Skeleton */}
      <header className="space-y-2">
        <Skeleton className="h-9 w-48 rounded-md bg-neutral-200" />
        <Skeleton className="h-4 w-72 rounded-md bg-neutral-200" />
      </header>

      {/* Table Skeleton */}
      <Card className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-4 py-3 border-b border-neutral-200 flex gap-3 justify-between items-center">
          <Skeleton className="h-10 w-full max-w-sm rounded-md bg-neutral-100" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32 rounded-md bg-neutral-100" />
            <Skeleton className="h-10 w-24 rounded-md bg-neutral-100" />
            <Skeleton className="h-10 w-24 rounded-md bg-neutral-100" />
          </div>
        </div>

        {/* Table rows */}
        <div className="p-0">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="px-6 py-4 border-b border-neutral-100 last:border-none flex items-center justify-between"
            >
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-44 rounded bg-neutral-100" />
                <Skeleton className="h-3 w-32 rounded bg-neutral-50" />
              </div>
              <div className="flex items-center gap-6">
                <Skeleton className="h-5 w-24 rounded-md bg-neutral-100" />
                <Skeleton className="h-5 w-28 rounded-md bg-neutral-100" />
                <Skeleton className="h-5 w-20 rounded bg-neutral-100" />
                <div className="flex gap-1">
                  <Skeleton className="h-8 w-8 rounded-lg bg-neutral-100" />
                  <Skeleton className="h-8 w-8 rounded-lg bg-neutral-100" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-neutral-200 flex justify-between items-center bg-neutral-50">
          <Skeleton className="h-4 w-36 rounded bg-neutral-200" />
          <div className="flex gap-1">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-8 w-8 rounded-md bg-neutral-200" />
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
