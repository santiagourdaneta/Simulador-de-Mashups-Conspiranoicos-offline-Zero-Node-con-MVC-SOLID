const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;
const DANGEROUS_TAG_REGEX = /<\s*\/?\s*(script|iframe|object|embed|svg|math|style)\b[^>]*>/gi;
const EVENT_HANDLER_REGEX = /\bon[a-z]+\s*=/gi;

function replaceUntilStable(input, regex) {
  let previous;
  do {
    previous = input;
    input = input.replace(regex, '');
  } while (input !== previous);
  return input;
}

/**
 * Sanea texto libre para uso seguro en nodos DOM textContent (sin HTML ni control chars).
 */
export function sanitizePlainText(input, maxLength = 80) {
  if (typeof input !== 'string') {
    return '';
  }
  const cleaned = input.replace(CONTROL_CHARS_REGEX, ' ');
  const stableCleaned = replaceUntilStable(
    replaceUntilStable(cleaned, DANGEROUS_TAG_REGEX),
    EVENT_HANDLER_REGEX
  );
  const normalized = stableCleaned
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (normalized.length === 0) {
    return '';
  }
  return normalized.slice(0, maxLength);
}

/**
 * Valida y normaliza el rango de BPM con límites defensivos (anti-DoS / rangos).
 */
export function clampBpmRange(minBpm, maxBpm) {
  const MIN_ALLOWED = 40;
  const MAX_ALLOWED = 320;

  const parsedMin = Number.isFinite(Number(minBpm)) ? Math.trunc(Number(minBpm)) : 90;
  const parsedMax = Number.isFinite(Number(maxBpm)) ? Math.trunc(Number(maxBpm)) : 210;

  const safeMin = Math.max(MIN_ALLOWED, Math.min(MAX_ALLOWED, parsedMin));
  const safeMax = Math.max(MIN_ALLOWED, Math.min(MAX_ALLOWED, parsedMax));

  return safeMin <= safeMax
    ? { minBpm: safeMin, maxBpm: safeMax }
    : { minBpm: safeMax, maxBpm: safeMin };
}