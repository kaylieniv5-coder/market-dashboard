import type { PollGroup } from "./types";
import { computeEquitiesMarketStatus } from "./marketStatus";
import { computeCommoditiesFuturesStatus } from "./commoditiesSession";
import { computeFxMarketStatus } from "./fxSession";

export const POLL_GROUP_ORDER: PollGroup[] = [
  "crypto",
  "fx",
  "equities",
  "goldSession",
  "oilEquityHours",
  "treasuryYields",
  "fedFunds",
];

interface PollGroupConfig {
  intervalMs: number;
  /** Absent = always poll (crypto, treasuryYields, fedFunds). */
  gate?: (now?: Date) => "OPEN" | "CLOSED";
}

export const POLL_GROUP_CONFIG: Record<PollGroup, PollGroupConfig> = {
  crypto: { intervalMs: 45_000 },
  // 5 min, gated to FX hours (user-approved 2026-12-26): 6 pairs at 60s used
  // ~360 Twelve Data credits/hour against an 800/day free-tier cap, blanking
  // FX + Gold after ~2h of viewing. 5 min cuts FX to ~72 credits/hour.
  fx: { intervalMs: 5 * 60_000, gate: computeFxMarketStatus },
  equities: { intervalMs: 60_000, gate: computeEquitiesMarketStatus },
  goldSession: { intervalMs: 90_000, gate: computeCommoditiesFuturesStatus },
  // Same gate function as `equities` — WTI's real data source (USO ETF via
  // Finnhub) only updates during NYSE hours, regardless of futures sessions.
  oilEquityHours: { intervalMs: 90_000, gate: computeEquitiesMarketStatus },
  treasuryYields: { intervalMs: 10 * 60_000 },
  fedFunds: { intervalMs: 24 * 60 * 60_000 },
};
