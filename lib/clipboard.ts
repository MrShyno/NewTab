export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

export async function readClipboard(): Promise<string> {
  return navigator.clipboard.readText();
}
