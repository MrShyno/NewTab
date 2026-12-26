import { hexToRgb } from "@/lib/color";
import { PRESETS } from "@/lib/settings/defaults";
import type { Settings } from "@/lib/settings/types";
import { cssUrlValue, sanitizeHttpsUrl } from "@/lib/shortcuts/url";

export function applyTheme(settings: Settings) {
  const root = document.documentElement;
  const preset = PRESETS[settings.preset] || PRESETS.midnight;
  const bg = settings.useCustomBg ? settings.customBg : preset.bg;
  const accent = settings.accent || preset.accent;
  const { r, g, b } = hexToRgb(accent);

  root.style.setProperty("--bg", bg);
  root.style.setProperty("--accent-rgb", `${r}, ${g}, ${b}`);
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--overlay-dim", `${settings.overlayDim / 100}`);
  root.style.setProperty("--canvas-opacity", String(settings.canvasOpacity / 100));

  document.body.style.background = settings.useCustomBg
    ? bg
    : preset.gradient || bg;

  const layer = document.getElementById("bgLayer");
  if (layer) {
    const image = sanitizeHttpsUrl(settings.bgImage);
    if (image) {
      layer.style.backgroundImage = cssUrlValue(image);
      layer.classList.add("has-image");
    } else {
      layer.style.backgroundImage = "";
      layer.classList.remove("has-image");
    }
  }

  const o1 = document.querySelector<HTMLElement>(".orb-1");
  const o2 = document.querySelector<HTMLElement>(".orb-2");
  if (o1) {
    o1.style.background = `radial-gradient(circle, rgba(${r},${g},${b},0.22), transparent 70%)`;
  }
  if (o2) {
    o2.style.background = `radial-gradient(circle, rgba(${r},${g},${b},0.12), transparent 70%)`;
  }
}
