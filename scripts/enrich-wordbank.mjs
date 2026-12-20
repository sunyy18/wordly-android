import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bankPath = path.join(root, "src", "lib", "wordbank-5k.json");

const PREFIXES = [
  "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m",
  "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z",
  "co", "re", "in", "un", "de", "pr", "st", "tr", "ma", "ca", "se", "ex",
  "di", "pa", "su", "al", "ac", "be", "ch", "fl", "gr", "sp", "sh", "br",
  "cr", "pl", "en", "im", "ad", "ap", "ar", "at", "ba", "bo", "cl", "fa",
  "fo", "ha", "la", "lo", "mo", "pe", "po", "ra", "sc", "so", "ta", "te",
  "vi", "wa", "an", "as", "bi", "bl", "bu", "ce", "ci", "cu", "da", "do",
  "dr", "el", "em", "ep", "ev", "fe", "fi", "fr", "ga", "ge", "gl", "gu",
  "he", "hi", "ho", "hu", "id", "il", "ir", "li", "lu", "me", "mi", "mu",
  "na", "ne", "no", "ob", "oc", "of", "op", "or", "ov", "ph", "pi", "pu",
  "qu", "ri", "ro", "ru", "sa", "si", "sl", "sm", "sn", "sw", "th", "ti",
  "to", "tu", "va", "ve", "vo", "wh", "wi", "wo",
];

function cleanDef(defs) {
  if (!Array.isArray(defs) || !defs.length) return "";
  for (const raw of defs) {
    if (typeof raw !== "string") continue;
    const stripped = raw
      .replace(/^[a-z]+\t/i, "")
      .replace(/^\([^)]+\)\s*/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (stripped.length >= 8 && stripped.length <= 150) {
      const cap = stripped.charAt(0).toUpperCase() + stripped.slice(1);
      return /[.!?]$/.test(cap) ? cap : `${cap}.`;
    }
  }
  const fallback = String(defs[0] ?? "")
    .replace(/^[a-z]+\t/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (fallback.length < 6) return "";
  const cap = fallback.charAt(0).toUpperCase() + fallback.slice(1);
  return /[.!?]$/.test(cap) ? cap : `${cap}.`;
}

async function fetchPrefix(prefix) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(
      `https://api.datamuse.com/words?sp=${encodeURIComponent(prefix)}*&md=df&max=1000`,
      { signal: controller.signal, headers: { Accept: "application/json" } },
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  let rows;
  try {
    rows = JSON.parse(await readFile(bankPath, "utf8"));
  } catch (err) {
    console.warn("[wordbank] Could not read wordbank-5k.json, skipping enrichment.");
    return;
  }
  if (!Array.isArray(rows) || !rows.length) return;

  const missingIndex = new Map();
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (Array.isArray(row) && typeof row[0] === "string" && (!row[6] || !String(row[6]).trim())) {
      missingIndex.set(row[0].toLowerCase(), i);
    }
  }

  if (missingIndex.size === 0) {
    console.log(`[wordbank] All ${rows.length} expanded words already have definitions.`);
    return;
  }

  console.log(`[wordbank] Enriching ${missingIndex.size} of ${rows.length} words with WordNet definitions...`);
  let filled = 0;
  const concurrency = 8;

  for (let offset = 0; offset < PREFIXES.length; offset += concurrency) {
    if (missingIndex.size === 0) break;
    const batch = PREFIXES.slice(offset, offset + concurrency);
    const lists = await Promise.all(batch.map(fetchPrefix));
    for (const items of lists) {
      for (const item of items) {
        const key = typeof item?.word === "string" ? item.word.toLowerCase() : "";
        if (!key || !missingIndex.has(key)) continue;
        const def = cleanDef(item.defs);
        if (!def) continue;
        const rowIdx = missingIndex.get(key);
        rows[rowIdx][6] = def;
        missingIndex.delete(key);
        filled += 1;
      }
    }
  }

  if (filled > 0) {
    await writeFile(bankPath, JSON.stringify(rows), "utf8");
  }
  console.log(`[wordbank] Enriched ${filled} definitions (${rows.length - missingIndex.size}/${rows.length} ready).`);
}

main().catch((err) => {
  console.warn("[wordbank] Enrichment skipped safely:", err?.message ?? err);
});
