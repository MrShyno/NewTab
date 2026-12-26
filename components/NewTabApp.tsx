"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BackgroundLayers } from "@/components/background/BackgroundLayers";
import { CanvasBackground } from "@/components/CanvasBackground";
import { InfoPanel } from "@/components/info/InfoPanel";
import { SearchHero } from "@/components/search/SearchHero";
import { SettingsFab } from "@/components/settings/SettingsFab";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { QuickLinks } from "@/components/shortcuts/QuickLinks";
import { ShortcutModal } from "@/components/shortcuts/ShortcutModal";
import { Toast } from "@/components/Toast";
import { ToolModal } from "@/components/tools/ToolModal";
import type { ToolId } from "@/components/tools/registry";
import { applyTheme } from "@/lib/apply-theme";
import { greetingText } from "@/lib/greeting";
import { SEARCH_ENGINES } from "@/lib/search/engines";
import { DEFAULT_SETTINGS } from "@/lib/settings/defaults";
import { mergeSettings } from "@/lib/settings/schema";
import { loadSettings, saveSettings } from "@/lib/settings/storage";
import type { Settings, Shortcut } from "@/lib/settings/types";
import {
  createShortcut,
  loadShortcuts,
  saveShortcuts,
} from "@/lib/shortcuts/storage";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageSubscribe } from "@/lib/storage";
import { loadWeather, type WeatherSnapshot } from "@/lib/weather/client";

export function NewTabApp() {
  const [saved, setSaved] = useState<Settings>(DEFAULT_SETTINGS);
  const [draft, setDraft] = useState<Settings | null>(null);
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([]);
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherStatus, setWeatherStatus] = useState("Loading…");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"paint" | "profile">("paint");
  const [shortcutOpen, setShortcutOpen] = useState(false);
  const [siteName, setSiteName] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [shortcutError, setShortcutError] = useState("");
  const [widget, setWidget] = useState<ToolId | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "info" | "ok" | "err" }>({
    msg: "",
    type: "info",
  });
  const searchRef = useRef<HTMLInputElement>(null);
  const settingsFabRef = useRef<HTMLButtonElement>(null);
  const addShortcutRef = useRef<HTMLButtonElement>(null);
  const toastTimer = useRef<number | null>(null);

  const settings = draft ?? saved;
  const engine = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;
  const hour = now?.getHours() ?? 12;

  function showToast(msg: string, type: "info" | "ok" | "err" = "info") {
    setToast({ msg, type });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast({ msg: "", type: "info" }), 2200);
  }

  useEffect(() => {
    void Promise.all([loadSettings(), loadShortcuts()]).then(([nextSettings, nextShortcuts]) => {
      setSaved(nextSettings);
      setShortcuts(nextShortcuts);
    });
    return storageSubscribe(
      [STORAGE_KEYS.settings, STORAGE_KEYS.shortcuts],
      (changes) => {
        if (STORAGE_KEYS.settings in changes) {
          setSaved(mergeSettings(DEFAULT_SETTINGS, (changes[STORAGE_KEYS.settings] || {}) as Partial<Settings>));
        }
        if (STORAGE_KEYS.shortcuts in changes) {
          setShortcuts(Array.isArray(changes[STORAGE_KEYS.shortcuts]) ? (changes[STORAGE_KEYS.shortcuts] as Shortcut[]) : []);
        }
      },
    );
  }, []);

  useEffect(() => {
    applyTheme(settings);
  }, [settings]);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timeout = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadWeather(settings.city)
      .then((snapshot) => {
        if (cancelled) return;
        setWeather(snapshot);
        setWeatherStatus(
          snapshot.city ? `${snapshot.label} · ${snapshot.city}` : snapshot.label,
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setWeather(null);
        setWeatherStatus(error instanceof Error ? error.message : "Weather unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, [settings.city]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setWidget(null);
        if (settingsOpen) {
          setDraft(null);
          setSettingsOpen(false);
          settingsFabRef.current?.focus();
        }
        if (shortcutOpen) {
          setShortcutOpen(false);
          addShortcutRef.current?.focus();
        }
      }
      if (
        event.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(
          (document.activeElement as HTMLElement | null)?.tagName || "",
        )
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [settingsOpen, shortcutOpen]);

  const greeting = useMemo(
    () => greetingText(settings.greetingStyle, settings.name, hour),
    [settings.greetingStyle, settings.name, hour],
  );

  async function persistShortcuts(next: Shortcut[]) {
    setShortcuts(next);
    await saveShortcuts(next);
  }

  function closeShortcutModal() {
    setShortcutOpen(false);
    addShortcutRef.current?.focus();
  }

  function saveShortcut() {
    const created = createShortcut(siteName, siteUrl);
    if (!created) {
      setShortcutError("Enter a name and an http(s) URL.");
      return;
    }
    void persistShortcuts([...shortcuts, created]);
    setSiteName("");
    setSiteUrl("");
    closeShortcutModal();
  }

  function openSettings() {
    setDraft({ ...saved });
    setSettingsTab("paint");
    setSettingsOpen(true);
  }

  function closeSettings() {
    setDraft(null);
    setSettingsOpen(false);
    settingsFabRef.current?.focus();
  }

  return (
    <>
      <BackgroundLayers showOrbs={settings.showOrbs} showDecor={settings.showDecor} />
      <CanvasBackground enabled={settings.showCanvas} />
      <SettingsFab buttonRef={settingsFabRef} onClick={openSettings} />
      <QuickLinks
        shortcuts={shortcuts}
        addButtonRef={addShortcutRef}
        onAdd={() => {
          setShortcutError("");
          setShortcutOpen(true);
        }}
        onRemove={(id) => {
          void persistShortcuts(shortcuts.filter((item) => item.id !== id));
        }}
      />
      <SearchHero
        greeting={greeting}
        tagline={settings.tagline}
        engine={engine}
        searchRef={searchRef}
      />
      <InfoPanel
        now={now}
        weather={weather}
        weatherStatus={weatherStatus}
        onOpenTool={setWidget}
      />
      <ShortcutModal
        open={shortcutOpen}
        name={siteName}
        url={siteUrl}
        error={shortcutError}
        onName={setSiteName}
        onUrl={setSiteUrl}
        onSave={saveShortcut}
        onClose={closeShortcutModal}
      />
      <ToolModal toolId={widget} onToast={showToast} onClose={() => setWidget(null)} />
      <SettingsModal
        open={settingsOpen}
        draft={draft ?? saved}
        tab={settingsTab}
        onTab={setSettingsTab}
        onChange={(patch) => setDraft((prev) => mergeSettings(prev ?? saved, patch))}
        onSave={async () => {
          const next = mergeSettings(saved, draft ?? saved);
          await saveSettings(next);
          setSaved(next);
          setDraft(null);
          setSettingsOpen(false);
          showToast("Settings saved", "ok");
        }}
        onReset={async () => {
          await saveSettings(DEFAULT_SETTINGS);
          setSaved({ ...DEFAULT_SETTINGS });
          setDraft({ ...DEFAULT_SETTINGS });
          showToast("Reset to defaults", "ok");
        }}
        onClose={closeSettings}
      />
      <Toast message={toast.msg} type={toast.type} />
    </>
  );
}
