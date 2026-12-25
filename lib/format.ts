import type { Instrument } from "./quotes/types";

export function formatPrice(value: number, format: Instrument["format"]): string {
  switch (format) {
    case "yield":
      return `${value.toFixed(2)}%`;
    case "fx":
      return value.toFixed(4);
    case "micro":
      return value.toFixed(4);
    case "index":
    case "price":
    default:
      return value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  }
}

export function formatChange(value: number, format: Instrument["format"]): string {
  const decimals = format === "fx" || format === "micro" ? 4 : 2;
  const formatted = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return formatted;
}

export function formatChangePercent(value: number): string {
  const formatted = Math.abs(value).toFixed(2);
  if (value > 0) return `+${formatted}%`;
  if (value < 0) return `-${formatted}%`;
  return `${formatted}%`;
}

// Yields move in basis points on every trading desk — "-5bps" reads as
// fluent, "-0.05 (-1.05%)" reads as an app that's never seen a rates desk.
export function formatChangeLine(
  change: number,
  changePercent: number,
  format: Instrument["format"]
): string {
  if (format === "yield") {
    const bps = Math.round(change * 100);
    const sign = bps > 0 ? "+" : "";
    return `${sign}${bps}bps`;
  }
  return `${formatChange(change, format)} (${formatChangePercent(changePercent)})`;
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// News headlines read better as "2h ago" than an absolute clock time — a
// trading-desk news ticker convention, and it ages gracefully without a
// live-updating clock.
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}
