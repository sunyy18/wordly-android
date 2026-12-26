import type { VocabularyWord } from "@/lib/worldly-data";

export type ShareCardFormat = "story" | "post";

export interface ShareCardTheme {
  background: string;
  accent: string;
  accentSoft: string;
  isDark: boolean;
  isOled: boolean;
  showHindi: boolean;
  showExample: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const part of words) {
    const test = current ? `${current} ${part}` : part;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = part;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateAndShareWordCard(
  word: VocabularyWord,
  theme: ShareCardTheme,
  format: ShareCardFormat = "story",
): Promise<{ ok: boolean; shared: boolean; message: string }> {
  if (typeof document === "undefined") {
    return { ok: false, shared: false, message: "Share cards require a browser environment." };
  }

  const isStory = format === "story";
  const width = 1080;
  const height = isStory ? 1920 : 1350;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { ok: false, shared: false, message: "Couldn't create the word card on this device." };
  }

  const bg = theme.isOled ? "#000000" : theme.background || (theme.isDark ? "#242129" : "#F4F0E7");
  const cardSurface = theme.isOled
    ? "#0E0E14"
    : theme.isDark
      ? "rgba(255, 255, 255, 0.055)"
      : "rgba(255, 255, 255, 0.72)";
  const cardBorder = theme.isOled
    ? "rgba(255, 255, 255, 0.14)"
    : theme.isDark
      ? "rgba(255, 255, 255, 0.12)"
      : "rgba(40, 34, 48, 0.09)";
  const ink = theme.isDark ? "#F7F4FC" : "#241F2B";
  const muted = theme.isDark ? "#B9B0C7" : "#6B6275";
  const accent = theme.accent || (theme.isDark ? "#C69DF6" : "#7838C8");
  const accentSoft = theme.accentSoft || (theme.isDark ? "rgba(198, 157, 246, 0.18)" : "rgba(120, 56, 200, 0.12)");

  // Base canvas fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow matching chosen accent
  const glow = ctx.createRadialGradient(width * 0.5, height * 0.18, 40, width * 0.5, height * 0.22, width * 0.78);
  glow.addColorStop(0, theme.isDark ? "rgba(148, 86, 246, 0.24)" : "rgba(127, 3, 248, 0.11)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Modern rounded inner card container
  const padX = 72;
  const cardTop = isStory ? 210 : 108;
  const cardBottom = isStory ? height - 240 : height - 150;
  const cardW = width - padX * 2;
  const cardH = cardBottom - cardTop;

  drawRoundedRect(ctx, padX, cardTop, cardW, cardH, 56);
  ctx.fillStyle = cardSurface;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = cardBorder;
  ctx.stroke();

  const innerX = width / 2;
  const maxTextW = cardW - 140;

  // Top category & difficulty pills
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const pillLabel = `${word.difficulty.toUpperCase()}  ·  ${word.category.toUpperCase()}`;
  ctx.font = "700 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  const pillTextW = ctx.measureText(pillLabel).width;
  const pillW = Math.min(maxTextW, pillTextW + 64);
  const pillH = 56;
  const pillY = cardTop + (isStory ? 110 : 76);

  drawRoundedRect(ctx, innerX - pillW / 2, pillY, pillW, pillH, 28);
  ctx.fillStyle = accentSoft;
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillText(pillLabel, innerX, pillY + pillH / 2 + 1);

  // Main Editorial Word (auto-scaled so long words never clip)
  let wordFontSize = word.word.length > 13 ? 86 : word.word.length > 9 ? 104 : 118;
  ctx.font = `700 ${wordFontSize}px Georgia, 'Times New Roman', serif`;
  while (ctx.measureText(word.word).width > maxTextW && wordFontSize > 60) {
    wordFontSize -= 4;
    ctx.font = `700 ${wordFontSize}px Georgia, 'Times New Roman', serif`;
  }
  const wordY = pillY + (isStory ? 235 : 175);
  ctx.fillStyle = ink;
  ctx.fillText(word.word, innerX, wordY);

  // Pronunciation
  let cursorY = wordY + (isStory ? 92 : 76);
  if (word.pronunciation) {
    ctx.font = "400 34px Georgia, 'Times New Roman', serif";
    ctx.fillStyle = accent;
    ctx.fillText(word.pronunciation, innerX, cursorY);
    cursorY += isStory ? 96 : 74;
  } else {
    cursorY += 32;
  }

  // English definition
  ctx.font = "500 44px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillStyle = ink;
  const engLines = wrapLines(ctx, word.english, maxTextW).slice(0, 4);
  for (const row of engLines) {
    ctx.fillText(row, innerX, cursorY);
    cursorY += 62;
  }

  // Hindi meaning (optional)
  if (theme.showHindi && word.hindi.trim()) {
    cursorY += 18;
    ctx.font = "400 34px 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillStyle = muted;
    const hiLines = wrapLines(ctx, word.hindi, maxTextW).slice(0, 3);
    for (const row of hiLines) {
      ctx.fillText(row, innerX, cursorY);
      cursorY += 50;
    }
  }

  // Rounded Example Card
  if (theme.showExample && word.example.trim()) {
    const exBoxW = cardW - 120;
    ctx.font = "italic 32px Georgia, 'Times New Roman', serif";
    const exLines = wrapLines(ctx, `“${word.example}”`, exBoxW - 72).slice(0, 3);
    const exBoxH = 72 + exLines.length * 46;
    const exBoxY = Math.min(cardBottom - exBoxH - 76, cursorY + (isStory ? 66 : 34));

    drawRoundedRect(ctx, innerX - exBoxW / 2, exBoxY, exBoxW, exBoxH, 32);
    ctx.fillStyle = theme.isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(40, 34, 48, 0.045)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = cardBorder;
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = "700 20px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText("EXAMPLE", innerX, exBoxY + 38);

    ctx.fillStyle = ink;
    ctx.font = "italic 31px Georgia, 'Times New Roman', serif";
    exLines.forEach((row, idx) => {
      ctx.fillText(row, innerX, exBoxY + 84 + idx * 44);
    });
  }

  // Clean Wordly footer brand
  const footerY = isStory ? height - 134 : height - 76;
  ctx.fillStyle = accent;
  ctx.font = "800 44px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("wordly", innerX, footerY);

  if (isStory) {
    ctx.fillStyle = muted;
    ctx.font = "500 24px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("turn scrolling into productive", innerX, footerY + 46);
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) {
    return { ok: false, shared: false, message: "Couldn't export the word card." };
  }

  const filename = `${word.id}-wordly-${format}.png`;
  const file = new File([blob], filename, { type: "image/png" });
  if (typeof navigator !== "undefined" && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: `${word.word} · wordly`, files: [file] });
      return { ok: true, shared: true, message: "Word card shared." };
    } catch {
      // User dismissed share sheet or share unavailable; fall back to saving the PNG.
    }
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
  return { ok: true, shared: false, message: isStory ? "9:16 Story card saved." : "Word card saved." };
}
