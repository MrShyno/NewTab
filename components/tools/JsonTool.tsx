"use client";

import { useEffect, useState } from "react";
import { JsonTree } from "@/components/tools/JsonTree";
import type { ToolProps } from "@/components/tools/types";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { copyText, readClipboard } from "@/lib/clipboard";
import {
  formatJson,
  inspectJson,
  jsonErrorMessage,
  minifyJson,
  parseJson,
} from "@/lib/tools/json";
import { STORAGE_KEYS } from "@/lib/storage/keys";
import { storageGet, storageSet } from "@/lib/storage";

type JsonPrefs = { value: string; indent: 2 | 4; sortKeys: boolean };

export function JsonTool({ onToast }: ToolProps) {
  const [value, setValue] = useState("");
  const [indent, setIndent] = useState<2 | 4>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [view, setView] = useState<"text" | "tree">("text");
  const [status, setStatus] = useState("Paste JSON, then format, minify, or inspect.");
  const [state, setState] = useState<"ok" | "err" | "">("");
  const [tree, setTree] = useState<unknown>(null);

  useEffect(() => {
    void storageGet<JsonPrefs>(STORAGE_KEYS.jsonTool).then((prefs) => {
      if (!prefs) return;
      setValue(prefs.value || "");
      setIndent(prefs.indent === 4 ? 4 : 2);
      setSortKeys(Boolean(prefs.sortKeys));
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void storageSet(STORAGE_KEYS.jsonTool, { value, indent, sortKeys });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [value, indent, sortKeys]);

  function run(action: "format" | "minify" | "validate") {
    try {
      const parsed = parseJson(value);
      if (action === "format") setValue(formatJson(value, indent, sortKeys));
      if (action === "minify") setValue(minifyJson(value, sortKeys));
      const info = inspectJson(parsed);
      setTree(parsed);
      setStatus(
        `${action === "validate" ? "Valid" : action === "format" ? "Formatted" : "Minified"} · ${info.type} · ${info.keys} keys · ${info.bytes} bytes · depth ${info.depth}`,
      );
      setState("ok");
    } catch (error) {
      setTree(null);
      setStatus(jsonErrorMessage(error));
      setState("err");
    }
  }

  return (
    <div className="tool-layout">
      <div className="tool-toolbar">
        <Button variant="tool" onClick={() => run("format")}>
          Format
        </Button>
        <Button variant="tool" onClick={() => run("minify")}>
          Minify
        </Button>
        <Button variant="tool" onClick={() => run("validate")}>
          Validate
        </Button>
        <Button
          variant="tool"
          onClick={async () => {
            try {
              setValue(await readClipboard());
              onToast("Pasted", "ok");
            } catch {
              onToast("Clipboard read failed", "err");
            }
          }}
        >
          Paste
        </Button>
        <Button
          variant="tool"
          onClick={async () => {
            if (!value.trim()) {
              onToast("Nothing to copy", "err");
              return;
            }
            try {
              await copyText(value);
              onToast("Copied", "ok");
            } catch {
              onToast("Copy failed", "err");
            }
          }}
        >
          Copy
        </Button>
        <Button
          variant="toolGhost"
          onClick={() => {
            setValue("");
            setTree(null);
            setStatus("Cleared");
            setState("");
          }}
        >
          Clear
        </Button>
        <label className="tool-inline">
          Indent
          <Select
            variant="tool"
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value) === 4 ? 4 : 2)}
          >
            <option value={2}>2</option>
            <option value={4}>4</option>
          </Select>
        </label>
        <label className="tool-inline">
          <input
            type="checkbox"
            checked={sortKeys}
            onChange={(e) => setSortKeys(e.target.checked)}
          />
          Sort keys
        </label>
        <Button
          variant={view === "tree" ? "toolPrimary" : "tool"}
          onClick={() => {
            try {
              setTree(parseJson(value));
              setView((current) => (current === "tree" ? "text" : "tree"));
            } catch (error) {
              setStatus(jsonErrorMessage(error));
              setState("err");
            }
          }}
        >
          {view === "tree" ? "Text" : "Tree"}
        </Button>
      </div>
      {view === "tree" && tree !== null ? (
        <div className="json-tree">
          <JsonTree value={tree} />
        </div>
      ) : (
        <Textarea
          mono
          placeholder='{"hello": "world"}'
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              run("format");
            }
          }}
        />
      )}
      <div className="tool-status" data-state={state}>
        {status} · Ctrl+Enter formats
      </div>
    </div>
  );
}
