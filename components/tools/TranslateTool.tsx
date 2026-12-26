"use client";

import { useEffect, useState } from "react";
import type { ToolProps } from "@/components/tools/types";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { copyText } from "@/lib/clipboard";
import { fetchJson } from "@/lib/http";
import { isExtensionRuntime } from "@/lib/runtime";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageGet, storageSet } from "@/lib/storage";
import {
  chunkTextByBytes,
  decodeHtmlEntities,
  detectLanguage,
  resolveSourceLang,
  TRANSLATE_LANGS,
  type TranslateLang,
} from "@/lib/tools/translate";

type TranslateResponse = {
  responseData?: { translatedText?: string };
  responseDetails?: string;
  responseStatus?: number | string;
  quotaFinished?: boolean;
};

type TranslatePrefs = {
  input: string;
  source: TranslateLang;
  target: Exclude<TranslateLang, "auto">;
};

async function translateChunk(text: string, pair: string): Promise<string> {
  const query =
    "q=" + encodeURIComponent(text) + "&langpair=" + encodeURIComponent(pair);
  const url = isExtensionRuntime()
    ? `https://api.mymemory.translated.net/get?${query}`
    : `/api/translate?${query}`;
  let data: TranslateResponse;
  try {
    data = await fetchJson<TranslateResponse>(url);
  } catch {
    data = await fetchJson<TranslateResponse>(
      `https://api.mymemory.translated.net/get?${query}`,
    );
  }
  if (data.quotaFinished) throw new Error("Daily translation quota reached");
  const translated = data.responseData?.translatedText;
  if (!translated) throw new Error(data.responseDetails || "No result");
  if (/QUERY LENGTH LIMIT/i.test(translated)) {
    throw new Error("A chunk was too long for the free API");
  }
  return decodeHtmlEntities(translated);
}

export function TranslateTool({ onToast }: ToolProps) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [source, setSource] = useState<TranslateLang>("auto");
  const [target, setTarget] = useState<Exclude<TranslateLang, "auto">>("fa");
  const [status, setStatus] = useState("Auto-detects Persian/English, then translates in chunks.");
  const [state, setState] = useState<"ok" | "err" | "">("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void storageGet<TranslatePrefs>(STORAGE_KEYS.translateTool).then((prefs) => {
      if (!prefs) return;
      setInput(prefs.input || "");
      setSource(prefs.source || "auto");
      setTarget(prefs.target || "fa");
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void storageSet(STORAGE_KEYS.translateTool, { input, source, target });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [input, source, target]);

  async function doTranslate() {
    const q = input.trim();
    if (!q) {
      setStatus("Enter some text first");
      setState("err");
      return;
    }
    const from = resolveSourceLang(q, source);
    if (from === target) {
      setStatus("Source and target languages are the same");
      setState("err");
      return;
    }
    setBusy(true);
    setStatus("Translating…");
    setState("");
    setOutput("");
    try {
      const chunks = chunkTextByBytes(q);
      const parts: string[] = [];
      for (const chunk of chunks) {
        parts.push(await translateChunk(chunk, `${from}|${target}`));
      }
      setOutput(parts.join(""));
      setStatus(
        `Done · ${from} → ${target}${source === "auto" ? " · detected" : ""} · ${chunks.length} chunk${chunks.length > 1 ? "s" : ""}`,
      );
      setState("ok");
    } catch (error) {
      setStatus(`Failed: ${error instanceof Error ? error.message : "error"}`);
      setState("err");
    } finally {
      setBusy(false);
    }
  }

  const detected = input.trim() ? detectLanguage(input) : null;

  return (
    <div className="tool-layout">
      <div className="tool-toolbar">
        <label className="tool-inline">
          From
          <Select
            variant="tool"
            value={source}
            onChange={(e) => setSource(e.target.value as TranslateLang)}
          >
            <option value="auto">Auto</option>
            {TRANSLATE_LANGS.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </Select>
        </label>
        <Button
          variant="tool"
          onClick={() => {
            const nextSource = target;
            const nextTarget =
              source === "auto" ? detectLanguage(output || input) : source;
            setSource(nextSource);
            setTarget(nextTarget);
            setInput(output);
            setOutput(input);
          }}
        >
          Swap
        </Button>
        <label className="tool-inline">
          To
          <Select
            variant="tool"
            value={target}
            onChange={(e) =>
              setTarget(e.target.value as Exclude<TranslateLang, "auto">)
            }
          >
            {TRANSLATE_LANGS.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </Select>
        </label>
        <Button
          variant="toolPrimary"
          disabled={busy}
          onClick={() => void doTranslate()}
        >
          {busy ? "Translating…" : "Translate"}
        </Button>
        <Button
          variant="tool"
          onClick={async () => {
            if (!output.trim()) {
              onToast("Nothing to copy", "err");
              return;
            }
            try {
              await copyText(output);
              onToast("Copied", "ok");
            } catch {
              onToast("Copy failed", "err");
            }
          }}
        >
          Copy result
        </Button>
      </div>
      <Textarea
        placeholder="متن فارسی یا English text…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            void doTranslate();
          }
        }}
      />
      <Textarea placeholder="Translation…" readOnly value={output} />
      <div className="tool-status" data-state={state}>
        {status}
        {detected && source === "auto" ? ` · looks like ${detected}` : ""}
        {` · ${input.trim().length} chars · Ctrl+Enter`}
      </div>
    </div>
  );
}
