export type JsonInspect = {
  type: string;
  keys: number;
  bytes: number;
  depth: number;
};

export function parseJson(raw: string): unknown {
  const text = raw.trim();
  if (!text) throw new Error("Empty input");
  return JSON.parse(text) as unknown;
}

export function formatJson(raw: string, indent = 2, sortKeys = false): string {
  const value = parseJson(raw);
  return JSON.stringify(sortKeys ? sortValue(value) : value, null, indent);
}

export function minifyJson(raw: string, sortKeys = false): string {
  const value = parseJson(raw);
  return JSON.stringify(sortKeys ? sortValue(value) : value);
}

export function inspectJson(value: unknown): JsonInspect {
  return {
    type: Array.isArray(value) ? `array[${value.length}]` : typeof value,
    keys: value && typeof value === "object" ? Object.keys(value).length : 0,
    bytes: new TextEncoder().encode(JSON.stringify(value)).length,
    depth: measureDepth(value),
  };
}

export function jsonErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return "Invalid JSON";
  return error.message;
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort((a, b) => a.localeCompare(b))
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortValue((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value;
}

function measureDepth(value: unknown): number {
  if (!value || typeof value !== "object") return 0;
  const children = Array.isArray(value)
    ? value
    : Object.values(value as Record<string, unknown>);
  if (!children.length) return 1;
  return 1 + Math.max(...children.map(measureDepth));
}
