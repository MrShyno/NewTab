export function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export function sanitizeHttpsUrl(raw: string): string | null {
  const sanitized = sanitizeHttpUrl(raw);
  if (!sanitized) return null;
  try {
    const url = new URL(sanitized);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function cssUrlValue(httpsUrl: string): string {
  return `url("${httpsUrl.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
}
