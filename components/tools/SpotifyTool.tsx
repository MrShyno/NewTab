"use client";

import { useEffect, useState } from "react";
import type { ToolProps } from "@/components/tools/types";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { copyText, readClipboard } from "@/lib/clipboard";
import { fetchJson } from "@/lib/http";
import { isExtensionRuntime } from "@/lib/runtime";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageGet, storageSet } from "@/lib/storage";
import {
  parseSpotifyUrl,
  spotifySearchUrl,
  type SpotifyResource,
} from "@/lib/tools/spotify";

type OEmbed = {
  title?: string;
  thumbnail_url?: string;
  provider_name?: string;
};

type HistoryItem = SpotifyResource & { title: string };

type SpotifyPrefs = {
  lastLink: string;
  history: HistoryItem[];
};

export function SpotifyTool({ onToast }: ToolProps) {
  const [link, setLink] = useState("");
  const [status, setStatus] = useState("Paste a Spotify link, URI, or search phrase.");
  const [state, setState] = useState<"ok" | "err" | "">("");
  const [parsed, setParsed] = useState<SpotifyResource | null>(null);
  const [meta, setMeta] = useState<OEmbed | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    void storageGet<SpotifyPrefs>(STORAGE_KEYS.spotifyTool).then((prefs) => {
      if (!prefs) return;
      setHistory(Array.isArray(prefs.history) ? prefs.history.slice(0, 6) : []);
      if (prefs.lastLink) {
        setLink(prefs.lastLink);
        void load(prefs.lastLink, prefs.history || []);
      }
    });
    // Restore the last preview once when the tool opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function persist(nextLink: string, nextHistory: HistoryItem[]) {
    await storageSet(STORAGE_KEYS.spotifyTool, {
      lastLink: nextLink,
      history: nextHistory.slice(0, 6),
    });
  }

  async function load(raw = link, currentHistory = history) {
    const next = parseSpotifyUrl(raw);
    if (!next) {
      if (raw.trim()) {
        setStatus("Not a Spotify link. Use Search to look it up on Spotify.");
        setState("err");
      } else {
        setStatus("Paste a Spotify link or URI");
        setState("err");
      }
      setParsed(null);
      return;
    }

    setLoading(true);
    setStatus("Loading…");
    setState("");
    setParsed(next);
    setLink(raw);

    let nextMeta: OEmbed | null = null;
    try {
      const oembed = `https://open.spotify.com/oembed?url=${encodeURIComponent(next.url)}`;
      const url = isExtensionRuntime()
        ? oembed
        : `/api/spotify/oembed?url=${encodeURIComponent(next.url)}`;
      try {
        nextMeta = await fetchJson<OEmbed>(url);
      } catch {
        nextMeta = await fetchJson<OEmbed>(oembed);
      }
    } catch {
      nextMeta = null;
    }

    setMeta(nextMeta);
    const item: HistoryItem = {
      ...next,
      title: nextMeta?.title || `${next.type} · ${next.id}`,
    };
    const nextHistory = [item, ...currentHistory.filter((entry) => entry.url !== item.url)].slice(0, 6);
    setHistory(nextHistory);
    await persist(next.url, nextHistory);
    setLoading(false);
    setStatus("Ready");
    setState("ok");
  }

  const title = meta?.title || (parsed ? `${parsed.type} · ${parsed.id}` : "");
  const embedH = parsed?.type === "track" || parsed?.type === "episode" ? 152 : 352;

  return (
    <div className="tool-layout">
      <div className="tool-toolbar">
        <Input
          variant="tool"
          placeholder="Paste Spotify link, URI, or search…"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (parseSpotifyUrl(text)) {
              e.preventDefault();
              setLink(text);
              void load(text);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") void load();
          }}
        />
        <Button variant="toolPrimary" onClick={() => void load()}>
          Load
        </Button>
        <Button
          variant="tool"
          onClick={async () => {
            try {
              const text = await readClipboard();
              setLink(text);
              await load(text);
            } catch {
              onToast("Clipboard read failed", "err");
            }
          }}
        >
          Paste
        </Button>
        <a
          className="tool-btn"
          href={spotifySearchUrl(
            parseSpotifyUrl(link) ? meta?.title || "music" : link || "music",
          )}
          target="_blank"
          rel="noopener noreferrer"
        >
          Search
        </a>
      </div>

      {history.length ? (
        <div className="spotify-history">
          {history.map((item) => (
            <Chip
              key={item.url}
              onClick={() => {
                setLink(item.url);
                void load(item.url);
              }}
            >
              {item.title}
            </Chip>
          ))}
        </div>
      ) : null}

      <div className="spotify-result">
        {!parsed && !loading ? (
          <p className="tool-empty">
            Paste a track, album, playlist, or artist. The last preview is restored next time.
          </p>
        ) : null}
        {loading ? <div className="tool-loading">Fetching info…</div> : null}
        {parsed && !loading ? (
          <>
            <div className="spotify-card">
              {meta?.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="spotify-thumb" src={meta.thumbnail_url} alt="" />
              ) : null}
              <div className="spotify-meta">
                <div className="spotify-type">{parsed.type}</div>
                <div className="spotify-title">{title}</div>
                <div className="spotify-provider">{meta?.provider_name || "Spotify"}</div>
                <div className="spotify-actions">
                  <a
                    className="tool-btn primary"
                    href={parsed.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Spotify
                  </a>
                  <Button
                    variant="tool"
                    onClick={async () => {
                      await copyText(parsed.url);
                      onToast("Copied", "ok");
                    }}
                  >
                    Copy link
                  </Button>
                  <Button
                    variant="tool"
                    onClick={async () => {
                      await copyText(`spotify:${parsed.type}:${parsed.id}`);
                      onToast("Copied", "ok");
                    }}
                  >
                    Copy URI
                  </Button>
                </div>
              </div>
            </div>
            <iframe
              className="spotify-embed"
              src={`https://open.spotify.com/embed/${parsed.type}/${parsed.id}?utm_source=generator&theme=0`}
              height={embedH}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              title="Spotify embed"
            />
          </>
        ) : null}
      </div>
      <div className="tool-status" data-state={state}>
        {status}
      </div>
    </div>
  );
}
