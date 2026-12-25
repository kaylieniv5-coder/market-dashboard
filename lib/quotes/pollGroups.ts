import type { PollGroup } from "./types";
import { computeEquitiesMarketStatus } from "./marketStatus";
import { computeCommoditiesFuturesStatus } from "./commoditiesSession";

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
  /** Absent = always poll (crypto, fx, treasuryYields, fedFunds). */
  gate?: (now?: Date) => "OPEN" | "CLOSED";
}

export const POLL_GROUP_CONFIG: Record<PollGroup, PollGroupConfig> = {
  crypto: { intervalMs: 45_000 },
  fx: { intervalMs: 60_000 },
  equities: { intervalMs: 60_000, gate: computeEquitiesMarketStatus },
  goldSession: { intervalMs: 90_000, gate: computeCommoditiesFuturesStatus },
  // Same gate function as `equities` — WTI's real data source (USO ETF via
  // Finnhub) only updates during NYSE hours, regardless of futures sessions.
  oilEquityHours: { intervalMs: 90_000, gate: computeEquitiesMarketStatus },
  treasuryYields: { intervalMs: 10 * 60_000 },
  fedFunds: { intervalMs: 24 * 60 * 60_000 },
};
