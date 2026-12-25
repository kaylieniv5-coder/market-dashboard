import { Redis } from "@upstash/redis";
import type { JournalEntry } from "./types";

const INDEX_KEY = "journal:index";
const entryKey = (date: string) => `journal:entry:${date}`;

let client: Redis | null | undefined;

// Redis.fromEnv() checks UPSTASH_REDIS_REST_URL/TOKEN, falling back to
// KV_REST_API_URL/TOKEN — covers both a direct Upstash account and any
// Vercel Marketplace Redis integration. Returns null (not a throw) when
// unconfigured, so local dev without a linked store degrades to "no
// persisted history" rather than crashing.
function getClient(): Redis | null {
  if (client !== undefined) return client;
  const hasCreds =
    (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) &&
    (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN);
  client = hasCreds ? Redis.fromEnv() : null;
  if (!client) console.warn("[journal:store] no Redis credentials — history persistence disabled");
  return client;
}

// One cheap read so the Upstash free-tier database registers activity
// (Upstash deletes free databases after ~2–4 weeks with zero requests).
// Returns the number of saved entries, or null when no store is configured.
export async function pingStore(): Promise<number | null> {
  const redis = getClient();
  if (!redis) return null;
  return redis.zcard(INDEX_KEY);
}

export async function saveEntry(entry: JournalEntry): Promise<void> {
  const redis = getClient();
  if (!redis) return;
  const score = Number(entry.date.replaceAll("-", ""));
  await Promise.all([
    redis.set(entryKey(entry.date), entry),
    redis.zadd(INDEX_KEY, { score, member: entry.date }),
  ]);
}

export async function loadEntry(date: string): Promise<JournalEntry | null> {
  const redis = getClient();
  if (!redis) return null;
  return (await redis.get<JournalEntry>(entryKey(date))) ?? null;
}

// Most recent persisted entry (any date). Used as the fallback when today's
// entry can't be generated, so the page shows real content, not an empty box.
export async function loadLatestEntry(): Promise<JournalEntry | null> {
  const redis = getClient();
  if (!redis) return null;
  const [latestDate] = await redis.zrange<string[]>(INDEX_KEY, 0, 0, { rev: true });
  return latestDate ? loadEntry(latestDate) : null;
}

export async function listEntries(): Promise<JournalEntry[]> {
  const redis = getClient();
  if (!redis) return [];

  const dates = await redis.zrange<string[]>(INDEX_KEY, 0, -1, { rev: true });
  if (dates.length === 0) return [];

  const keys = dates.map(entryKey);
  const entries = await redis.mget<JournalEntry[]>(...keys);
  return entries.filter((entry): entry is JournalEntry => entry !== null);
}
