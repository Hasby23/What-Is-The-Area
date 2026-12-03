/**
 * Formats a finite number up to `maxDecimals` decimal places, stripping
 * trailing zeros and avoiding `-0`.
 */
export function formatNumber(value: number, maxDecimals = 4): string {
  if (!Number.isFinite(value)) {
    return '—';
  }
  const rounded = Number(value.toFixed(maxDecimals));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return clean.toString();
}

/**
 * Parses a raw user input string. Returns `null` for empty/whitespace-only
 * strings, `NaN` for invalid numeric text, or the parsed finite number.
 */
export function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return Number.NaN;
  }
  return parsed;
}
