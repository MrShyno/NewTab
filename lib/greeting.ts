import type { GreetingStyle } from "@/lib/settings/types";

export function greetingBase(style: GreetingStyle, hour: number): string {
  if (style === "hello") return "Hello";
  if (style === "welcome") return "Welcome";
  if (style === "salam") return "سلام";
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

export function greetingText(
  style: GreetingStyle,
  name: string,
  hour: number,
): string {
  const base = greetingBase(style, hour);
  const trimmed = name.trim();
  return trimmed ? `${base}, ${trimmed}` : base;
}
