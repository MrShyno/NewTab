/* ============================================
   Personal New Tab — App (tools, settings, UI)
   ============================================ */

(function () {
    "use strict";

    const STORAGE_KEYS = {
        shortcuts: "shortcuts",
        settings: "nt_settings",
    };

    const PRESETS = {
        midnight: { bg: "#0a0a0c", accent: "#8b9cff", gradient: "radial-gradient(ellipse at 30% 20%, #1a1a28 0%, #0a0a0c 55%)" },
        ocean: { bg: "#061018", accent: "#4ecdc4", gradient: "radial-gradient(ellipse at 70% 30%, #0b2a3d 0%, #061018 55%)" },
        violet: { bg: "#0d0a14", accent: "#c084fc", gradient: "radial-gradient(ellipse at 40% 40%, #2a1848 0%, #0d0a14 55%)" },
        ember: { bg: "#120a08", accent: "#fb923c", gradient: "radial-gradient(ellipse at 60% 20%, #3d1810 0%, #120a08 55%)" },
        forest: { bg: "#08120c", accent: "#4ade80", gradient: "radial-gradient(ellipse at 30% 50%, #12301c 0%, #08120c 55%)" },
        rose: { bg: "#120810", accent: "#f472b6", gradient: "radial-gradient(ellipse at 50% 30%, #3a1528 0%, #120810 55%)" },
        slate: { bg: "#0c1016", accent: "#94a3b8", gradient: "radial-gradient(ellipse at 40% 20%, #1e2a3a 0%, #0c1016 55%)" },
        carbon: { bg: "#111111", accent: "#e5e5e5", gradient: "radial-gradient(ellipse at 50% 40%, #2a2a2a 0%, #111111 55%)" },
    };

    const SEARCH_ENGINES = {
        google: { action: "https://www.google.com/search", param: "q", placeholder: "Search Google…" },
        duckduckgo: { action: "https://duckduckgo.com/", param: "q", placeholder: "Search DuckDuckGo…" },
        bing: { action: "https://www.bing.com/search", param: "q", placeholder: "Search Bing…" },
        youtube: { action: "https://www.youtube.com/results", param: "search_query", placeholder: "Search YouTube…" },
    };

    const WMO = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Rime fog",
        51: "Light drizzle",
        53: "Drizzle",
        55: "Heavy drizzle",
        61: "Light rain",
        63: "Rain",
        65: "Heavy rain",
        71: "Light snow",
        73: "Snow",
        75: "Heavy snow",
        80: "Rain showers",
        81: "Rain showers",
        82: "Heavy showers",
        95: "Thunderstorm",
        96: "Thunderstorm",
        99: "Thunderstorm",
    };

    const DEFAULT_SETTINGS = {
        preset: "midnight",
        customBg: "#0a0a0c",
        useCustomBg: false,
        accent: "#8b9cff",
        bgImage: "",
        showCanvas: true,
        showOrbs: true,
        showDecor: true,
        canvasOpacity: 85,
        overlayDim: 45,
        name: "",
        tagline: "",
        city: "",
        greetingStyle: "auto",
        searchEngine: "google",
    };

    /* ---------- Utils ---------- */

    function loadSettings() {
        try {
            return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || "{}") };
        } catch {
            return { ...DEFAULT_SETTINGS };
        }
    }

    function saveSettings(s) {
        localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(s));
    }

    function $(sel, root = document) {
        return root.querySelector(sel);
    }

    function $$(sel, root = document) {
        return [...root.querySelectorAll(sel)];
    }

    function toast(msg, type = "info") {
        let el = $(".toast");
        if (!el) {
            el = document.createElement("div");
            el.className = "toast";
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.dataset.type = type;
        el.classList.add("show");
        clearTimeout(el._t);
        el._t = setTimeout(() => el.classList.remove("show"), 2200);
    }

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            toast("Copied", "ok");
            return true;
        } catch {
            toast("Copy failed", "err");
            return false;
        }
    }

    function hexToRgb(hex) {
        const h = hex.replace("#", "");
        const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
        const n = parseInt(full, 16);
        if (Number.isNaN(n)) return { r: 139, g: 156, b: 255 };
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }

    /* ---------- Settings apply ---------- */

    let settings = loadSettings();

    function applySettings(s) {
        settings = s;
        const root = document.documentElement;
        const preset = PRESETS[s.preset] || PRESETS.midnight;
        const bg = s.useCustomBg ? s.customBg : preset.bg;
        const accent = s.accent || preset.accent;
        const { r, g, b } = hexToRgb(accent);

        root.style.setProperty("--bg", bg);
        root.style.setProperty("--accent-rgb", `${r}, ${g}, ${b}`);
        root.style.setProperty("--accent", accent);
        root.style.setProperty("--overlay-dim", `${s.overlayDim / 100}`);

        document.body.style.background = s.useCustomBg
            ? bg
            : (preset.gradient || bg);

        const layer = $("#bgLayer");
        if (layer) {
            if (s.bgImage) {
                layer.style.backgroundImage = `url("${s.bgImage}")`;
                layer.classList.add("has-image");
            } else {
                layer.style.backgroundImage = "";
                layer.classList.remove("has-image");
            }
        }

        const canvas = $("#bgCanvas") || $(".canvas");
        if (canvas) {
            canvas.style.display = s.showCanvas ? "" : "none";
            document.documentElement.style.setProperty(
                "--canvas-opacity",
                String(s.canvasOpacity / 100)
            );
            // fade-in class (set once after first paint)
            requestAnimationFrame(() => canvas.classList.add("is-ready"));
        }

        const ambient = $(".ambient");
        if (ambient) ambient.style.display = s.showOrbs ? "" : "none";

        const decor = $(".decor");
        if (decor) decor.style.display = s.showDecor ? "" : "none";

        // Accent orbs
        const o1 = $(".orb-1");
        const o2 = $(".orb-2");
        if (o1) o1.style.background = `radial-gradient(circle, rgba(${r},${g},${b},0.22), transparent 70%)`;
        if (o2) o2.style.background = `radial-gradient(circle, rgba(${r},${g},${b},0.12), transparent 70%)`;

        applyGreeting();
        applySearchEngine();
        updateWeatherLabel();
    }

    function applyGreeting() {
        const name = (settings.name || "").trim();
        const tagline = (settings.tagline || "").trim();
        const hour = new Date().getHours();
        let base;

        if (settings.greetingStyle === "hello") base = "Hello";
        else if (settings.greetingStyle === "welcome") base = "Welcome";
        else if (settings.greetingStyle === "salam") base = "سلام";
        else {
            if (hour < 5) base = "Good night";
            else if (hour < 12) base = "Good morning";
            else if (hour < 17) base = "Good afternoon";
            else if (hour < 21) base = "Good evening";
            else base = "Good night";
        }

        const text = name ? `${base}, ${name}` : base;
        const el = $("#greetingText");
        const sub = $("#greetingSub");
        if (el) el.textContent = text;
        if (sub) {
            sub.textContent = tagline;
            sub.style.display = tagline ? "" : "none";
        }
    }

    function applySearchEngine() {
        const eng = SEARCH_ENGINES[settings.searchEngine] || SEARCH_ENGINES.google;
        const form = $(".search-form");
        const input = $("#searchInput") || form?.querySelector("input[name]");
        if (!form || !input) return;
        form.action = eng.action;
        input.name = eng.param;
        input.placeholder = eng.placeholder;
    }

    /* ---------- Clock ---------- */

    function updateTime() {
        const now = new Date();
        const timeEl = $("#time");
        const dateEl = $("#date");
        if (timeEl) {
            timeEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        }
        if (dateEl) {
            dateEl.textContent = now.toLocaleDateString([], {
                weekday: "long",
                month: "short",
                day: "numeric",
            });
        }
        // refresh greeting hour change
        if (settings.greetingStyle === "auto") applyGreeting();
    }

    setInterval(updateTime, 1000);
    updateTime();

    /* ---------- Weather ---------- */

    function updateWeatherLabel(desc) {
        const city = (settings.city || "").trim();
        const el = $("#weather-desc");
        if (!el) return;
        if (desc) {
            el.dataset.base = desc;
            el.textContent = city ? `${desc} · ${city}` : desc;
        } else if (el.dataset.base) {
            el.textContent = city ? `${el.dataset.base} · ${city}` : el.dataset.base;
        }
    }

    function loadWeather() {
        const tempEl = $("#weather-temp");
        const descEl = $("#weather-desc");
        if (!navigator.geolocation) {
            if (descEl) descEl.textContent = "Location unavailable";
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
                )
                    .then((r) => r.json())
                    .then((data) => {
                        const cw = data.current_weather;
                        if (!cw) throw new Error("no data");
                        if (tempEl) tempEl.textContent = `${Math.round(cw.temperature)}°C`;
                        const desc = WMO[cw.weathercode] || "Current weather";
                        updateWeatherLabel(desc);
                    })
                    .catch(() => {
                        if (descEl) descEl.textContent = "Weather unavailable";
                    });
            },
            () => {
                if (descEl) descEl.textContent = "Allow location for weather";
            }
        );
    }

    /* ---------- Shortcuts ---------- */

    const shortcutsContainer = $("#shortcuts");
    const shortcutModal = $("#shortcutModal");
    const siteNameInput = $("#siteName");
    const siteUrlInput = $("#siteUrl");
    let shortcuts = [];

    try {
        shortcuts = JSON.parse(localStorage.getItem(STORAGE_KEYS.shortcuts) || "[]");
    } catch {
        shortcuts = [];
    }

    function renderShortcuts() {
        if (!shortcutsContainer) return;
        shortcutsContainer.innerHTML = "";
        shortcuts.forEach((item, index) => {
            const a = document.createElement("a");
            a.href = item.url;
            a.className = "shortcut";
            a.textContent = item.name;
            a.target = "_self";
            a.style.animationDelay = `${0.45 + index * 0.06}s`;
            a.title = "Right-click to remove";
            a.addEventListener("contextmenu", (e) => {
                e.preventDefault();
                a.style.transition = "opacity 0.25s ease, transform 0.25s ease";
                a.style.opacity = "0";
                a.style.transform = "translateX(-12px)";
                setTimeout(() => {
                    shortcuts.splice(index, 1);
                    persistShortcuts();
                }, 220);
            });
            shortcutsContainer.appendChild(a);
        });
    }

    function persistShortcuts() {
        localStorage.setItem(STORAGE_KEYS.shortcuts, JSON.stringify(shortcuts));
        renderShortcuts();
    }

    $("#addShortcutBtn")?.addEventListener("click", () => {
        shortcutModal?.classList.add("show");
        setTimeout(() => siteNameInput?.focus(), 50);
    });
    $("#closeModal")?.addEventListener("click", () => shortcutModal?.classList.remove("show"));
    shortcutModal?.addEventListener("click", (e) => {
        if (e.target === shortcutModal) shortcutModal.classList.remove("show");
    });
    $("#saveShortcut")?.addEventListener("click", () => {
        const name = siteNameInput?.value.trim();
        let url = siteUrlInput?.value.trim();
        if (!name || !url) return;
        if (!/^https?:\/\//i.test(url)) url = "https://" + url;
        shortcuts.push({ name, url });
        persistShortcuts();
        if (siteNameInput) siteNameInput.value = "";
        if (siteUrlInput) siteUrlInput.value = "";
        shortcutModal?.classList.remove("show");
    });
    [siteNameInput, siteUrlInput].forEach((input) => {
        input?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") $("#saveShortcut")?.click();
        });
    });

    /* ---------- Tools modal ---------- */

    const bigModal = $("#bigWidgetModal");
    const bigModalBody = $("#bigModalBody");
    const bigModalTitle = $("#bigModalTitle");

    function openBigModal() {
        bigModal?.classList.add("show");
    }

    /** @type {SignalRTester | null} */
    let signalRTester = null;

    function closeBigModal() {
        if (signalRTester) {
            signalRTester.disconnect(false);
            signalRTester = null;
        }
        bigModal?.classList.remove("show");
        if (bigModalBody) bigModalBody.innerHTML = "";
    }

    $("#closeBigModal")?.addEventListener("click", closeBigModal);
    bigModal?.addEventListener("click", (e) => {
        if (e.target === bigModal) closeBigModal();
    });

    $$(".widget-btn").forEach((btn) => {
        btn.addEventListener("click", () => openWidget(btn.dataset.widget));
    });

    function openWidget(type) {
        openBigModal();
        if (type === "json") renderJsonTool();
        if (type === "translate") renderTranslateTool();
        if (type === "spotify") renderSpotifyTool();
        if (type === "signalr") renderSignalRTool();
    }

    /* ===== JSON Tool ===== */

    function renderJsonTool() {
        if (!bigModalTitle || !bigModalBody) return;
        bigModalTitle.textContent = "JSON Formatter";
        bigModalBody.innerHTML = `
            <div class="tool-layout">
                <div class="tool-toolbar">
                    <button type="button" class="tool-btn" id="jsonFormat">Format</button>
                    <button type="button" class="tool-btn" id="jsonMinify">Minify</button>
                    <button type="button" class="tool-btn" id="jsonValidate">Validate</button>
                    <button type="button" class="tool-btn" id="jsonCopy">Copy</button>
                    <button type="button" class="tool-btn ghost" id="jsonClear">Clear</button>
                </div>
                <textarea id="jsonInput" class="tool-textarea mono" placeholder='{"hello": "world"}' spellcheck="false"></textarea>
                <div class="tool-status" id="jsonStatus">Paste JSON to format, minify, or validate</div>
            </div>
        `;

        const input = $("#jsonInput");
        const status = $("#jsonStatus");

        function setStatus(msg, ok) {
            if (!status) return;
            status.textContent = msg;
            status.dataset.state = ok === true ? "ok" : ok === false ? "err" : "";
        }

        function parse() {
            const raw = input.value.trim();
            if (!raw) throw new Error("Empty input");
            return JSON.parse(raw);
        }

        $("#jsonFormat")?.addEventListener("click", () => {
            try {
                input.value = JSON.stringify(parse(), null, 2);
                setStatus("Formatted · valid JSON", true);
            } catch (e) {
                setStatus("Invalid JSON: " + e.message, false);
            }
        });

        $("#jsonMinify")?.addEventListener("click", () => {
            try {
                input.value = JSON.stringify(parse());
                setStatus("Minified · valid JSON", true);
            } catch (e) {
                setStatus("Invalid JSON: " + e.message, false);
            }
        });

        $("#jsonValidate")?.addEventListener("click", () => {
            try {
                const obj = parse();
                const keys = obj && typeof obj === "object" ? Object.keys(obj).length : 0;
                const type = Array.isArray(obj) ? `array[${obj.length}]` : typeof obj;
                setStatus(`Valid ${type}${keys && !Array.isArray(obj) ? ` · ${keys} keys` : ""}`, true);
            } catch (e) {
                setStatus("Invalid JSON: " + e.message, false);
            }
        });

        $("#jsonCopy")?.addEventListener("click", () => {
            if (!input.value.trim()) return toast("Nothing to copy", "err");
            copyText(input.value);
        });

        $("#jsonClear")?.addEventListener("click", () => {
            input.value = "";
            setStatus("Cleared", null);
        });
    }

    /* ===== Translate Tool ===== */

    function renderTranslateTool() {
        if (!bigModalTitle || !bigModalBody) return;
        bigModalTitle.textContent = "Translator (FA ↔ EN)";
        bigModalBody.innerHTML = `
            <div class="tool-layout">
                <div class="tool-toolbar">
                    <button type="button" class="tool-btn" id="trFaEn">FA → EN</button>
                    <button type="button" class="tool-btn" id="trEnFa">EN → FA</button>
                    <button type="button" class="tool-btn" id="trSwap">Swap</button>
                    <button type="button" class="tool-btn" id="trCopy">Copy result</button>
                </div>
                <textarea id="textInput" class="tool-textarea" placeholder="متن فارسی یا English text…"></textarea>
                <textarea id="textOutput" class="tool-textarea" placeholder="Translation…" readonly></textarea>
                <div class="tool-status" id="trStatus">Powered by MyMemory (free, no key)</div>
            </div>
        `;

        const input = $("#textInput");
        const output = $("#textOutput");
        const status = $("#trStatus");

        async function doTranslate(pair) {
            const q = input.value.trim();
            if (!q) {
                status.textContent = "Enter some text first";
                status.dataset.state = "err";
                return;
            }
            status.textContent = "Translating…";
            status.dataset.state = "";
            output.value = "";

            try {
                // MyMemory free API — 500 chars soft limit per request
                const chunk = q.slice(0, 480);
                const url =
                    "https://api.mymemory.translated.net/get?q=" +
                    encodeURIComponent(chunk) +
                    "&langpair=" +
                    encodeURIComponent(pair);
                const res = await fetch(url);
                if (!res.ok) throw new Error("Network " + res.status);
                const data = await res.json();
                const translated = data?.responseData?.translatedText;
                if (!translated) throw new Error(data?.responseDetails || "No result");
                // MyMemory sometimes returns QUERY LENGTH LIMIT MESSAGE as text
                if (/QUERY LENGTH LIMIT/i.test(translated)) {
                    throw new Error("Text too long — try a shorter phrase");
                }
                output.value = translated + (q.length > 480 ? "\n\n…(truncated for free API limit)" : "");
                status.textContent = `Done · ${pair.replace("|", " → ")}`;
                status.dataset.state = "ok";
            } catch (e) {
                status.textContent = "Failed: " + e.message;
                status.dataset.state = "err";
                // Offline / CORS fallback: open Google Translate
                output.value = "";
            }
        }

        $("#trFaEn")?.addEventListener("click", () => doTranslate("fa|en"));
        $("#trEnFa")?.addEventListener("click", () => doTranslate("en|fa"));
        $("#trSwap")?.addEventListener("click", () => {
            const a = input.value;
            input.value = output.value;
            output.value = a;
        });
        $("#trCopy")?.addEventListener("click", () => {
            if (!output.value.trim()) return toast("Nothing to copy", "err");
            copyText(output.value);
        });
    }

    /* ===== Spotify Tool ===== */

    function parseSpotifyUrl(raw) {
        const text = (raw || "").trim();
        // spotify:track:id
        const uri = text.match(/^spotify:(track|album|playlist|artist|episode|show):([a-zA-Z0-9]+)/i);
        if (uri) {
            return { type: uri[1].toLowerCase(), id: uri[2], url: `https://open.spotify.com/${uri[1].toLowerCase()}/${uri[2]}` };
        }
        // https://open.spotify.com/track/id?...
        const web = text.match(/open\.spotify\.com\/(track|album|playlist|artist|episode|show)\/([a-zA-Z0-9]+)/i);
        if (web) {
            return { type: web[1].toLowerCase(), id: web[2], url: `https://open.spotify.com/${web[1].toLowerCase()}/${web[2]}` };
        }
        return null;
    }

    function renderSpotifyTool() {
        if (!bigModalTitle || !bigModalBody) return;
        bigModalTitle.textContent = "Spotify";
        bigModalBody.innerHTML = `
            <div class="tool-layout">
                <div class="tool-toolbar">
                    <input type="text" id="spotifyLink" class="tool-input" placeholder="Paste Spotify link or URI…" />
                    <button type="button" class="tool-btn primary" id="spotifyLoad">Load</button>
                </div>
                <div class="spotify-result" id="spotifyResult">
                    <p class="tool-empty">Paste a track, album, playlist, or artist link to preview and open it.</p>
                </div>
                <div class="tool-status" id="spStatus">Embeds &amp; metadata via Spotify oEmbed</div>
            </div>
        `;

        const linkInput = $("#spotifyLink");
        const result = $("#spotifyResult");
        const status = $("#spStatus");

        async function loadSpotify() {
            const parsed = parseSpotifyUrl(linkInput.value);
            if (!parsed) {
                status.textContent = "Invalid Spotify link or URI";
                status.dataset.state = "err";
                return;
            }

            status.textContent = "Loading…";
            status.dataset.state = "";
            result.innerHTML = `<div class="tool-loading">Fetching info…</div>`;

            let meta = null;
            try {
                const res = await fetch(
                    "https://open.spotify.com/oembed?url=" + encodeURIComponent(parsed.url)
                );
                if (res.ok) meta = await res.json();
            } catch {
                /* embed still works without meta */
            }

            const title = meta?.title || `${parsed.type} · ${parsed.id}`;
            const thumb = meta?.thumbnail_url || "";
            const provider = meta?.provider_name || "Spotify";
            const embedH = parsed.type === "track" || parsed.type === "episode" ? 152 : 352;

            result.innerHTML = `
                <div class="spotify-card">
                    ${thumb ? `<img class="spotify-thumb" src="${thumb}" alt="" />` : ""}
                    <div class="spotify-meta">
                        <div class="spotify-type">${parsed.type}</div>
                        <div class="spotify-title">${escapeHtml(title)}</div>
                        <div class="spotify-provider">${escapeHtml(provider)}</div>
                        <div class="spotify-actions">
                            <a class="tool-btn primary" href="${parsed.url}" target="_blank" rel="noopener">Open in Spotify</a>
                            <button type="button" class="tool-btn" id="spCopyLink">Copy link</button>
                            <button type="button" class="tool-btn" id="spCopyUri">Copy URI</button>
                        </div>
                    </div>
                </div>
                <iframe
                    class="spotify-embed"
                    src="https://open.spotify.com/embed/${parsed.type}/${parsed.id}?utm_source=generator&theme=0"
                    height="${embedH}"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    title="Spotify embed"
                ></iframe>
            `;

            $("#spCopyLink")?.addEventListener("click", () => copyText(parsed.url));
            $("#spCopyUri")?.addEventListener("click", () =>
                copyText(`spotify:${parsed.type}:${parsed.id}`)
            );

            status.textContent = "Ready";
            status.dataset.state = "ok";
        }

        $("#spotifyLoad")?.addEventListener("click", loadSpotify);
        linkInput?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") loadSpotify();
        });
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    /* ===== SignalR Tester ===== */

    const SIGNALR_RS = "\x1e";
    const SIGNALR_STORAGE = "nt_signalr_last";

    class SignalRTester {
        constructor({ onLog, onState }) {
            this.ws = null;
            this.connected = false;
            this.invocationId = 0;
            this.buffer = "";
            this.onLog = onLog;
            this.onState = onState;
            this._pingTimer = null;
            this._manualClose = false;
        }

        setState(state, detail) {
            this.onState?.(state, detail);
        }

        log(dir, tag, body, cls) {
            this.onLog?.({
                dir,
                tag,
                body: typeof body === "string" ? body : JSON.stringify(body, null, 2),
                cls: cls || dir,
                time: new Date(),
            });
        }

        async connect({ hubUrl, accessToken, transport }) {
            this.disconnect(false);
            this._manualClose = false;
            this.setState("connecting");

            const base = hubUrl.replace(/\/$/, "");
            this.log("sys", "NEGOTIATE", `POST ${base}/negotiate?negotiateVersion=1`);

            const headers = { "Content-Type": "text/plain;charset=UTF-8" };
            if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

            let negotiate;
            try {
                const res = await fetch(`${base}/negotiate?negotiateVersion=1`, {
                    method: "POST",
                    headers,
                });
                const text = await res.text();
                if (!res.ok) {
                    throw new Error(`Negotiate ${res.status}: ${text.slice(0, 200)}`);
                }
                negotiate = JSON.parse(text);
                this.log("in", "NEGOTIATE", negotiate, "in");
            } catch (e) {
                this.setState("error");
                this.log("err", "ERROR", e.message || String(e), "err");
                throw e;
            }

            if (negotiate.error) {
                this.setState("error");
                this.log("err", "ERROR", negotiate.error, "err");
                throw new Error(negotiate.error);
            }

            // Prefer WebSockets
            const available = (negotiate.availableTransports || []).map((t) => t.transport);
            const wantWs = transport !== "longPolling";
            if (wantWs && available.length && !available.includes("WebSockets")) {
                this.log(
                    "sys",
                    "WARN",
                    `Server transports: ${available.join(", ") || "unknown"} — trying WebSocket anyway`
                );
            }

            // Azure SignalR returns absolute `url`; self-hosted uses the hub URL.
            let wsUrl = negotiate.url || base;
            try {
                const asHttp = wsUrl
                    .replace(/^ws:/i, "http:")
                    .replace(/^wss:/i, "https:");
                const u = new URL(asHttp, base);
                u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
                // Strip negotiate leftovers if any
                u.pathname = u.pathname.replace(/\/negotiate\/?$/i, "");
                wsUrl = u.toString().replace(/\/$/, "");
            } catch {
                if (wsUrl.startsWith("http://")) wsUrl = "ws://" + wsUrl.slice(7);
                else if (wsUrl.startsWith("https://")) wsUrl = "wss://" + wsUrl.slice(8);
            }

            const token = negotiate.connectionToken || negotiate.connectionId;
            const join = wsUrl.includes("?") ? "&" : "?";
            if (token && !/[?&]id=/.test(wsUrl)) {
                wsUrl += `${join}id=${encodeURIComponent(token)}`;
            }
            if (accessToken && !/[?&]access_token=/.test(wsUrl)) {
                wsUrl += `${wsUrl.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(accessToken)}`;
            }

            this.log("sys", "WS", `Connecting ${wsUrl.replace(/access_token=[^&]+/, "access_token=***")}`);

            await new Promise((resolve, reject) => {
                let settled = false;
                try {
                    this.ws = new WebSocket(wsUrl);
                } catch (e) {
                    this.setState("error");
                    this.log("err", "ERROR", e.message, "err");
                    reject(e);
                    return;
                }

                this.ws.binaryType = "arraybuffer";

                this.ws.onopen = () => {
                    this.log("sys", "WS", "Socket open — sending handshake");
                    // JSON protocol handshake
                    this.ws.send(`{"protocol":"json","version":1}${SIGNALR_RS}`);
                };

                this.ws.onmessage = (ev) => {
                    const raw =
                        typeof ev.data === "string"
                            ? ev.data
                            : new TextDecoder().decode(ev.data);
                    this._onRaw(raw, resolve, reject, () => {
                        if (!settled) {
                            settled = true;
                            resolve();
                        }
                    });
                };

                this.ws.onerror = () => {
                    this.log("err", "WS", "WebSocket error", "err");
                    if (!settled) {
                        settled = true;
                        this.setState("error");
                        reject(new Error("WebSocket error"));
                    }
                };

                this.ws.onclose = (ev) => {
                    this.connected = false;
                    this._clearPing();
                    const reason = ev.reason || `code ${ev.code}`;
                    this.log("sys", "WS", `Closed · ${reason}`);
                    if (!this._manualClose) this.setState(ev.code === 1000 ? "idle" : "error");
                    else this.setState("idle");
                    if (!settled) {
                        settled = true;
                        reject(new Error("WebSocket closed before handshake: " + reason));
                    }
                };
            });
        }

        _onRaw(raw, _resolve, _reject, onHandshakeOk) {
            this.buffer += raw;
            const parts = this.buffer.split(SIGNALR_RS);
            this.buffer = parts.pop() || "";

            for (const part of parts) {
                if (!part) continue;

                // Empty handshake response `{}`
                if (part === "{}") {
                    this.connected = true;
                    this.setState("connected");
                    this.log("in", "HANDSHAKE", "{}", "in");
                    this.log("sys", "READY", "SignalR JSON protocol ready");
                    this._startPing();
                    onHandshakeOk?.();
                    continue;
                }

                let msg;
                try {
                    msg = JSON.parse(part);
                } catch {
                    this.log("in", "RAW", part, "in");
                    continue;
                }

                this._handleMessage(msg);
            }
        }

        _handleMessage(msg) {
            const type = msg.type;
            // 1 Invocation (server → client)
            if (type === 1) {
                this.log(
                    "in",
                    "INVOKE",
                    {
                        target: msg.target,
                        arguments: msg.arguments,
                        invocationId: msg.invocationId,
                    },
                    "in"
                );
                return;
            }
            // 2 StreamItem
            if (type === 2) {
                this.log("in", "STREAM", msg, "in");
                return;
            }
            // 3 Completion
            if (type === 3) {
                this.log(
                    "in",
                    msg.error ? "RESULT-ERR" : "RESULT",
                    msg,
                    msg.error ? "err" : "in"
                );
                return;
            }
            // 6 Ping
            if (type === 6) {
                this.log("in", "PING", "{}", "ping");
                // reply ping
                try {
                    this.ws?.send(`{"type":6}${SIGNALR_RS}`);
                } catch {
                    /* ignore */
                }
                return;
            }
            // 7 Close
            if (type === 7) {
                this.log("in", "CLOSE", msg, msg.error ? "err" : "sys");
                this.disconnect(false);
                return;
            }

            this.log("in", `TYPE-${type ?? "?"}`, msg, "in");
        }

        _startPing() {
            this._clearPing();
            // client keep-alive every 15s
            this._pingTimer = setInterval(() => {
                if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
                try {
                    this.ws.send(`{"type":6}${SIGNALR_RS}`);
                    this.log("out", "PING", "{}", "ping");
                } catch {
                    /* ignore */
                }
            }, 15000);
        }

        _clearPing() {
            if (this._pingTimer) {
                clearInterval(this._pingTimer);
                this._pingTimer = null;
            }
        }

        invoke(method, args, invocationId) {
            if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.connected) {
                throw new Error("Not connected");
            }
            const id = invocationId || String(++this.invocationId);
            const payload = {
                type: 1,
                invocationId: id,
                target: method,
                arguments: args,
            };
            const wire = JSON.stringify(payload) + SIGNALR_RS;
            this.ws.send(wire);
            this.log("out", "INVOKE", payload, "out");
            return id;
        }

        /** Fire-and-forget (no invocationId) */
        send(method, args) {
            if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.connected) {
                throw new Error("Not connected");
            }
            const payload = {
                type: 1,
                target: method,
                arguments: args,
            };
            this.ws.send(JSON.stringify(payload) + SIGNALR_RS);
            this.log("out", "SEND", payload, "out");
        }

        disconnect(manual = true) {
            this._manualClose = manual;
            this._clearPing();
            this.connected = false;
            if (this.ws) {
                try {
                    if (this.ws.readyState === WebSocket.OPEN) {
                        this.ws.send(`{"type":7}${SIGNALR_RS}`);
                    }
                    this.ws.close();
                } catch {
                    /* ignore */
                }
                this.ws = null;
            }
            this.buffer = "";
            if (manual) {
                this.setState("idle");
                this.log("sys", "DISC", "Disconnected");
            }
        }
    }

    function loadSignalRPrefs() {
        try {
            return JSON.parse(localStorage.getItem(SIGNALR_STORAGE) || "{}");
        } catch {
            return {};
        }
    }

    function saveSignalRPrefs(data) {
        localStorage.setItem(SIGNALR_STORAGE, JSON.stringify(data));
    }

    function renderSignalRTool() {
        if (!bigModalTitle || !bigModalBody) return;
        bigModalTitle.textContent = "SignalR Tester";

        const prefs = loadSignalRPrefs();

        bigModalBody.innerHTML = `
            <div class="tool-layout">
                <div class="signalr-form">
                    <div class="signalr-field full">
                        <label for="srHub">Hub endpoint URL</label>
                        <input id="srHub" type="url" placeholder="https://localhost:5001/hubs/chat" value="${escapeHtml(prefs.hubUrl || "")}" />
                    </div>
                    <div class="signalr-field full">
                        <label for="srToken">Access token (optional Bearer)</label>
                        <input id="srToken" type="password" placeholder="JWT / access token" value="${escapeHtml(prefs.token || "")}" autocomplete="off" />
                    </div>
                    <div class="signalr-field">
                        <label for="srMethod">Invoke method</label>
                        <input id="srMethod" type="text" placeholder="SendMessage" value="${escapeHtml(prefs.method || "")}" />
                    </div>
                    <div class="signalr-field">
                        <label for="srTransport">Transport</label>
                        <select id="srTransport">
                            <option value="webSockets">WebSockets</option>
                        </select>
                    </div>
                    <div class="signalr-field full">
                        <label for="srArgs">Arguments (JSON array)</label>
                        <input id="srArgs" type="text" placeholder='["user", "hello"]' value="${escapeHtml(prefs.args || "[]")}" />
                    </div>
                </div>

                <div class="signalr-status-row">
                    <span class="signalr-badge" id="srBadge" data-state="idle">Disconnected</span>
                    <div class="tool-toolbar" style="margin:0">
                        <button type="button" class="tool-btn primary" id="srConnect">Connect</button>
                        <button type="button" class="tool-btn" id="srDisconnect" disabled>Disconnect</button>
                        <button type="button" class="tool-btn" id="srInvoke" disabled>Invoke</button>
                        <button type="button" class="tool-btn" id="srSend" disabled>Send (no id)</button>
                        <button type="button" class="tool-btn ghost" id="srClear">Clear log</button>
                        <button type="button" class="tool-btn ghost" id="srCopyLog">Copy log</button>
                    </div>
                </div>

                <div class="signalr-log" id="srLog" aria-live="polite"></div>
                <div class="tool-status" id="srStatus">Negotiate → WebSocket → JSON protocol · live socket messages below</div>
            </div>
        `;

        const logEl = $("#srLog");
        const badge = $("#srBadge");
        const status = $("#srStatus");
        const btnConnect = $("#srConnect");
        const btnDisconnect = $("#srDisconnect");
        const btnInvoke = $("#srInvoke");
        const btnSend = $("#srSend");
        const lines = [];

        function setConnectedUi(on) {
            if (btnConnect) btnConnect.disabled = on;
            if (btnDisconnect) btnDisconnect.disabled = !on;
            if (btnInvoke) btnInvoke.disabled = !on;
            if (btnSend) btnSend.disabled = !on;
        }

        function setBadge(state) {
            if (!badge) return;
            badge.dataset.state = state;
            const labels = {
                idle: "Disconnected",
                connecting: "Connecting…",
                connected: "Connected",
                error: "Error",
            };
            badge.textContent = labels[state] || state;
        }

        function appendLog(entry) {
            if (!logEl) return;
            const d = entry.time;
            const time =
                d.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                }) +
                "." +
                String(d.getMilliseconds()).padStart(3, "0");
            const row = document.createElement("div");
            row.className = `signal-line ${entry.cls || entry.dir}`;
            row.innerHTML = `<span class="sig-time">${escapeHtml(time)}</span><span class="sig-tag">${escapeHtml(entry.tag)}</span><span class="sig-body">${escapeHtml(entry.body)}</span>`;
            logEl.appendChild(row);
            logEl.scrollTop = logEl.scrollHeight;
            lines.push(`[${time}] ${entry.tag} ${entry.body}`);
            // cap DOM nodes
            while (logEl.children.length > 400) logEl.removeChild(logEl.firstChild);
        }

        signalRTester = new SignalRTester({
            onLog: appendLog,
            onState: (state) => {
                setBadge(state);
                setConnectedUi(state === "connected");
                if (status) {
                    if (state === "connected") {
                        status.textContent = "Connected · incoming hub messages appear in the log";
                        status.dataset.state = "ok";
                    } else if (state === "connecting") {
                        status.textContent = "Negotiating / opening socket…";
                        status.dataset.state = "";
                    } else if (state === "error") {
                        status.textContent = "Connection failed — check URL, CORS, and token";
                        status.dataset.state = "err";
                    } else {
                        status.textContent = "Disconnected";
                        status.dataset.state = "";
                    }
                }
            },
        });

        function persistFields() {
            saveSignalRPrefs({
                hubUrl: $("#srHub")?.value.trim() || "",
                token: $("#srToken")?.value || "",
                method: $("#srMethod")?.value.trim() || "",
                args: $("#srArgs")?.value.trim() || "[]",
            });
        }

        function parseArgs() {
            const raw = ($("#srArgs")?.value || "[]").trim() || "[]";
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) throw new Error("Arguments must be a JSON array");
            return parsed;
        }

        btnConnect?.addEventListener("click", async () => {
            const hubUrl = $("#srHub")?.value.trim();
            if (!hubUrl) {
                toast("Enter hub URL", "err");
                return;
            }
            persistFields();
            try {
                await signalRTester.connect({
                    hubUrl,
                    accessToken: $("#srToken")?.value.trim() || "",
                    transport: $("#srTransport")?.value || "webSockets",
                });
            } catch {
                /* already logged */
            }
        });

        btnDisconnect?.addEventListener("click", () => {
            signalRTester?.disconnect(true);
        });

        btnInvoke?.addEventListener("click", () => {
            try {
                const method = $("#srMethod")?.value.trim();
                if (!method) throw new Error("Method name required");
                const args = parseArgs();
                persistFields();
                signalRTester.invoke(method, args);
            } catch (e) {
                appendLog({
                    dir: "err",
                    tag: "ERROR",
                    body: e.message || String(e),
                    cls: "err",
                    time: new Date(),
                });
                toast(e.message || "Invoke failed", "err");
            }
        });

        btnSend?.addEventListener("click", () => {
            try {
                const method = $("#srMethod")?.value.trim();
                if (!method) throw new Error("Method name required");
                const args = parseArgs();
                persistFields();
                signalRTester.send(method, args);
            } catch (e) {
                appendLog({
                    dir: "err",
                    tag: "ERROR",
                    body: e.message || String(e),
                    cls: "err",
                    time: new Date(),
                });
                toast(e.message || "Send failed", "err");
            }
        });

        $("#srClear")?.addEventListener("click", () => {
            if (logEl) logEl.innerHTML = "";
            lines.length = 0;
        });

        $("#srCopyLog")?.addEventListener("click", () => {
            if (!lines.length) return toast("Log is empty", "err");
            copyText(lines.join("\n"));
        });

        appendLog({
            dir: "sys",
            tag: "HELP",
            body: "Enter hub URL (e.g. https://host/hubs/name) → Connect. Server pushes show as INVOKE. Use Invoke to call a hub method.",
            cls: "sys",
            time: new Date(),
        });
    }

    /* ---------- Settings UI ---------- */

    const settingsModal = $("#settingsModal");

    function openSettings() {
        fillSettingsForm();
        settingsModal?.classList.add("show");
        switchTab("paint");
    }

    function closeSettings() {
        settingsModal?.classList.remove("show");
    }

    function fillSettingsForm() {
        const s = settings;
        const set = (id, val, prop = "value") => {
            const el = $(id);
            if (el) el[prop] = val;
        };
        set("#customBg", s.customBg);
        set("#customBgHex", s.customBg);
        set("#accentColor", s.accent);
        set("#accentHex", s.accent);
        set("#bgImageUrl", s.bgImage || "");
        set("#showCanvas", s.showCanvas, "checked");
        set("#showOrbs", s.showOrbs, "checked");
        set("#showDecor", s.showDecor, "checked");
        set("#canvasOpacity", s.canvasOpacity);
        set("#overlayDim", s.overlayDim);
        set("#userName", s.name || "");
        set("#userTagline", s.tagline || "");
        set("#userCity", s.city || "");
        set("#searchEngine", s.searchEngine || "google");

        const cov = $("#canvasOpacityVal");
        const odv = $("#overlayDimVal");
        if (cov) cov.textContent = s.canvasOpacity + "%";
        if (odv) odv.textContent = s.overlayDim + "%";

        $$("#paintPresets .paint-swatch").forEach((btn) => {
            btn.classList.toggle(
                "active",
                !s.useCustomBg && btn.dataset.preset === (s.preset || "midnight")
            );
        });
        $$("#greetingStyle .chip").forEach((chip) => {
            chip.classList.toggle("active", chip.dataset.style === s.greetingStyle);
        });
    }

    function readSettingsForm() {
        const activePreset = $("#paintPresets .paint-swatch.active");
        const activeStyle = $("#greetingStyle .chip.active");
        return {
            ...settings,
            preset: activePreset?.dataset.preset || settings.preset || "midnight",
            useCustomBg: !activePreset,
            customBg: $("#customBg")?.value || settings.customBg,
            accent: $("#accentColor")?.value || settings.accent,
            bgImage: ($("#bgImageUrl")?.value || "").trim(),
            showCanvas: !!$("#showCanvas")?.checked,
            showOrbs: !!$("#showOrbs")?.checked,
            showDecor: !!$("#showDecor")?.checked,
            canvasOpacity: Number($("#canvasOpacity")?.value ?? 85),
            overlayDim: Number($("#overlayDim")?.value ?? 45),
            name: ($("#userName")?.value || "").trim(),
            tagline: ($("#userTagline")?.value || "").trim(),
            city: ($("#userCity")?.value || "").trim(),
            greetingStyle: activeStyle?.dataset.style || "auto",
            searchEngine: $("#searchEngine")?.value || "google",
        };
    }

    function switchTab(name) {
        $$(".settings-tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
        $$(".settings-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-" + name));
    }

    $("#openSettings")?.addEventListener("click", openSettings);
    $("#closeSettings")?.addEventListener("click", closeSettings);
    settingsModal?.addEventListener("click", (e) => {
        if (e.target === settingsModal) closeSettings();
    });

    $$(".settings-tab").forEach((tab) => {
        tab.addEventListener("click", () => switchTab(tab.dataset.tab));
    });

    // Paint presets
    $$("#paintPresets .paint-swatch").forEach((btn) => {
        btn.addEventListener("click", () => {
            $$("#paintPresets .paint-swatch").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            const p = PRESETS[btn.dataset.preset];
            if (p) {
                const accent = $("#accentColor");
                const accentHex = $("#accentHex");
                if (accent) accent.value = p.accent;
                if (accentHex) accentHex.value = p.accent;
            }
            // live preview
            const draft = readSettingsForm();
            draft.useCustomBg = false;
            draft.preset = btn.dataset.preset;
            applySettings(draft);
        });
    });

    // Color pickers sync
    function bindColorPair(pickerId, hexId, onChange) {
        const picker = $(pickerId);
        const hex = $(hexId);
        picker?.addEventListener("input", () => {
            if (hex) hex.value = picker.value;
            // deselect presets when custom bg changes
            if (pickerId === "#customBg") {
                $$("#paintPresets .paint-swatch").forEach((b) => b.classList.remove("active"));
            }
            onChange?.();
        });
        hex?.addEventListener("change", () => {
            let v = hex.value.trim();
            if (!v.startsWith("#")) v = "#" + v;
            if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                if (picker) picker.value = v;
                hex.value = v;
                if (pickerId === "#customBg") {
                    $$("#paintPresets .paint-swatch").forEach((b) => b.classList.remove("active"));
                }
                onChange?.();
            }
        });
    }

    const livePreview = () => {
        const draft = readSettingsForm();
        // if no preset active, treat as custom bg
        if (!$("#paintPresets .paint-swatch.active")) draft.useCustomBg = true;
        applySettings(draft);
    };

    bindColorPair("#customBg", "#customBgHex", livePreview);
    bindColorPair("#accentColor", "#accentHex", livePreview);

    $("#canvasOpacity")?.addEventListener("input", (e) => {
        const v = e.target.value;
        const lab = $("#canvasOpacityVal");
        if (lab) lab.textContent = v + "%";
        livePreview();
    });
    $("#overlayDim")?.addEventListener("input", (e) => {
        const v = e.target.value;
        const lab = $("#overlayDimVal");
        if (lab) lab.textContent = v + "%";
        livePreview();
    });

    ["#showCanvas", "#showOrbs", "#showDecor", "#bgImageUrl"].forEach((id) => {
        $(id)?.addEventListener("change", livePreview);
        $(id)?.addEventListener("input", livePreview);
    });

    $$("#greetingStyle .chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            $$("#greetingStyle .chip").forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");
            livePreview();
        });
    });

    $("#userName")?.addEventListener("input", livePreview);
    $("#userTagline")?.addEventListener("input", livePreview);
    $("#userCity")?.addEventListener("input", livePreview);
    $("#searchEngine")?.addEventListener("change", livePreview);

    $("#saveSettings")?.addEventListener("click", () => {
        const next = readSettingsForm();
        saveSettings(next);
        applySettings(next);
        toast("Settings saved", "ok");
        closeSettings();
    });

    $("#resetSettings")?.addEventListener("click", () => {
        settings = { ...DEFAULT_SETTINGS };
        saveSettings(settings);
        applySettings(settings);
        fillSettingsForm();
        toast("Reset to defaults", "ok");
    });

    /* ---------- Global keys ---------- */

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeBigModal();
            closeSettings();
            shortcutModal?.classList.remove("show");
        }
        // / focuses search when not typing in an input
        if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
            e.preventDefault();
            $("#searchInput")?.focus();
        }
    });

    /* ---------- Init ---------- */

    applySettings(settings);
    renderShortcuts();
    loadWeather();
})();
