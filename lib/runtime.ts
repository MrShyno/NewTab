export type RuntimeKind = "web" | "extension";

export function getRuntime(): RuntimeKind {
  if (typeof chrome !== "undefined" && Boolean(chrome.runtime?.id)) {
    return "extension";
  }
  return "web";
}

export function isExtensionRuntime(): boolean {
  return getRuntime() === "extension";
}
