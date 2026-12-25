import { getQuotes } from "../quotes/getQuotes";
import { getNews } from "../news/getNews";
import { generateJournal } from "./generateJournal";
import { todaysDateKey, getOrStartGeneration } from "./cache";
import { loadEntry, loadLatestEntry, saveEntry } from "./store";
import type { JournalEntry } from "./types";

export interface JournalResult {
  entry: JournalEntry | null;
  // true when `entry` is an earlier day's entry shown because today's
  // couldn't be generated (out of API credits, API error, etc.).
  isFallback: boolean;
}

// Cache-once-daily (hard rule) is enforced two layers deep: the persisted
// store (store.ts) is checked first so the guarantee survives restarts and
// redeploys, not just a single warm instance; the in-memory coalescing in
// cache.ts still guards against two concurrent requests both triggering
// generation while a store round-trip is in flight.
export async function getJournal(): Promise<JournalResult> {
  const dateKey = todaysDateKey();

  const persisted = await loadEntry(dateKey);
  if (persisted) return { entry: persisted, isFallback: false };

  const generatedToday = await getOrStartGeneration(dateKey, async () => {
    const [quotesResponse, news] = await Promise.all([getQuotes(), getNews()]);
    const generated = await generateJournal(quotesResponse.quotes, news);
    if (!generated) return null;
    const entry: JournalEntry = { date: dateKey, ...generated };
    try {
      await saveEntry(entry);
    } catch (err) {
      // Keep the (already paid-for) entry in the in-memory cache even if the
      // store write fails, so it isn't regenerated on the next request.
      console.error("[journal] failed to persist entry:", err);
    }
    return entry;
  });
  if (generatedToday) return { entry: generatedToday, isFallback: false };

  const latest = await loadLatestEntry();
  return { entry: latest, isFallback: latest !== null };
}
