import { NewsTabs } from "@/components/news/NewsTabs";

export default function News() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 pt-5">
      <div className="mx-4 mb-4 sm:mx-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b-2 border-amber-500 pb-2">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-500">
              Headlines Across Asset Classes
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
              Market News
            </h1>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-600">
            Refreshed Every 3h
          </p>
        </div>
        <div className="h-px bg-zinc-800" />
      </div>
      <NewsTabs fullPage />
    </div>
  );
}
