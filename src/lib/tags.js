// Shared tag rules for the client. The server enforces the same limits
// (see devdeck-server/tags.js), so what you see here is what actually gets saved.

export const MAX_TAGS = 10;
export const MAX_TAG_LENGTH = 30;

// Tidies up a single tag: no leading "#", no stray spaces, capped length.
export function cleanTag(raw) {
  return String(raw ?? "")
    .trim()
    .replace(/^#+/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TAG_LENGTH);
}

// Cleans a whole list: drops blanks, removes duplicates (ignoring case,
// the first spelling wins) and stops at MAX_TAGS.
export function normalizeTags(list) {
  if (!Array.isArray(list)) return [];

  const seen = new Set();
  const result = [];

  for (const raw of list) {
    const tag = cleanTag(raw);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
    if (result.length === MAX_TAGS) break;
  }

  return result;
}