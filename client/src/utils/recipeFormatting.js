/**
 * Extracts the first positive number from a servings label (e.g. "4 servings" -> 4).
 */
export function parseBaseServings(servingsText) {
  const match = String(servingsText || "").match(/\d+(\.\d+)?/);
  const parsed = match ? Number(match[0]) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatScaledNumber(value) {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : String(rounded).replace(/\.0+$/, "");
}

/**
 * Scales leading numeric or fractional quantities (e.g. "1/2 cup", "2 tbsp") by factor.
 * Non-numeric values like "to taste" are returned unchanged.
 */
export function scaleQuantity(quantity, factor) {
  if (!quantity || factor === 1) return quantity;

  const fractionMatch = quantity.match(/^(\d+)\s*\/\s*(\d+)(.*)$/);
  if (fractionMatch) {
    const value = (Number(fractionMatch[1]) / Number(fractionMatch[2])) * factor;
    return `${formatScaledNumber(value)}${fractionMatch[3]}`;
  }

  const numberMatch = quantity.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (numberMatch) {
    const value = Number(numberMatch[1]) * factor;
    return `${formatScaledNumber(value)}${numberMatch[2]}`;
  }

  return quantity;
}

/**
 * Formats seconds as MM:SS for the kitchen timer display.
 */
export function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
