// Single source of truth for the movement colors — every component that
// renders price change (rows, sparklines) reads from here so red/green never
// drifts between components.
export const COLOR_POSITIVE = "#34d399"; // emerald-400
export const COLOR_NEGATIVE = "#f87171"; // red-400
export const COLOR_NEUTRAL = "#52525b"; // zinc-600
