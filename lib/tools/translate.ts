export const TRANSLATE_LANGS = [
  { id: "fa", label: "Persian" },
  { id: "en", label: "English" },
  { id: "ar", label: "Arabic" },
  { id: "tr", label: "Turkish" },
  { id: "de", label: "German" },
  { id: "fr", label: "French" },
  { id: "es", label: "Spanish" },
  { id: "ru", label: "Russian" },
  { id: "zh-CN", label: "Chinese" },
  { id: "ja", label: "Japanese" },
  { id: "ko", label: "Korean" },
  { id: "it", label: "Italian" },
  { id: "pt", label: "Portuguese" },
  { id: "hi", label: "Hindi" },
] as const;

export type TranslateLang = (typeof TRANSLATE_LANGS)[number]["id"] | "auto";

const MYMEMORY_MAX_BYTES = 480;

export function detectLanguage(text: string): Exclude<TranslateLang, "auto"> {
  const persian = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  if (persian > latin) return "fa";
  return "en";
}

export function resolveSourceLang(
  text: string,
  source: TranslateLang,
): Exclude<TranslateLang, "auto"> {
  return source === "auto" ? detectLanguage(text) : source;
}

export function chunkTextByBytes(text: string, maxBytes = MYMEMORY_MAX_BYTES): string[] {
  const encoder = new TextEncoder();
  if (encoder.encode(text).length <= maxBytes) return [text];

  const chunks: string[] = [];
  let current = "";

  const pushCurrent = () => {
    if (current) chunks.push(current);
    current = "";
  };

  for (const part of text.split(/(\s+)/)) {
    const next = current + part;
    if (encoder.encode(next).length <= maxBytes) {
      current = next;
      continue;
    }
    pushCurrent();
    if (encoder.encode(part).length <= maxBytes) {
      current = part;
      continue;
    }
    let buffer = "";
    for (const char of part) {
      const trial = buffer + char;
      if (encoder.encode(trial).length > maxBytes) {
        if (buffer) chunks.push(buffer);
        buffer = char;
      } else {
        buffer = trial;
      }
    }
    current = buffer;
  }
  pushCurrent();
  return chunks.filter((chunk) => chunk.length > 0);
}

export function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCharCode(Number.parseInt(code, 16)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}
