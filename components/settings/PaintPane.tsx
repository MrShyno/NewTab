import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { normalizeHex } from "@/lib/color";
import { PRESETS } from "@/lib/settings/defaults";
import type { PresetId, Settings } from "@/lib/settings/types";

const PRESET_IDS = Object.keys(PRESETS) as PresetId[];

type Props = {
  draft: Settings;
  onChange: (patch: Partial<Settings>) => void;
};

export function PaintPane({ draft, onChange }: Props) {
  return (
    <div className="settings-pane active" role="tabpanel">
      <Field label="Background preset">
        <div className="paint-grid">
          {PRESET_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={`paint-swatch${
                !draft.useCustomBg && draft.preset === id ? " active" : ""
              }`}
              title={id}
              style={{
                background: `linear-gradient(145deg, ${PRESETS[id].bg}, ${PRESETS[id].accent}33)`,
              }}
              onClick={() =>
                onChange({
                  preset: id,
                  useCustomBg: false,
                  accent: PRESETS[id].accent,
                })
              }
            />
          ))}
        </div>
      </Field>

      <div className="settings-section settings-row">
        <div className="settings-field">
          <label className="settings-label" htmlFor="customBg">
            Custom solid color
          </label>
          <div className="color-row">
            <input
              type="color"
              id="customBg"
              value={draft.customBg}
              onChange={(e) =>
                onChange({ customBg: e.target.value, useCustomBg: true })
              }
            />
            <Input
              mono
              value={draft.customBg}
              maxLength={7}
              onChange={(e) => {
                const hex = normalizeHex(e.target.value);
                onChange({
                  customBg: hex || e.target.value,
                  useCustomBg: true,
                });
              }}
            />
          </div>
        </div>
        <div className="settings-field">
          <label className="settings-label" htmlFor="accentColor">
            Accent glow
          </label>
          <div className="color-row">
            <input
              type="color"
              id="accentColor"
              value={draft.accent}
              onChange={(e) => onChange({ accent: e.target.value })}
            />
            <Input
              mono
              value={draft.accent}
              maxLength={7}
              onChange={(e) => {
                const hex = normalizeHex(e.target.value);
                onChange({ accent: hex || e.target.value });
              }}
            />
          </div>
        </div>
      </div>

      <div className="settings-section settings-row">
        <div className="settings-field">
          <label className="settings-label" htmlFor="boxColor">
            Box color
          </label>
          <div className="color-row">
            <input
              type="color"
              id="boxColor"
              value={draft.boxColor}
              onChange={(e) => onChange({ boxColor: e.target.value })}
            />
            <Input
              mono
              value={draft.boxColor}
              maxLength={7}
              onChange={(e) => {
                const hex = normalizeHex(e.target.value);
                onChange({ boxColor: hex || e.target.value });
              }}
            />
          </div>
        </div>
        <div className="settings-field">
          <label className="settings-label" htmlFor="boxOpacity">
            Box opacity {draft.boxOpacity}%
          </label>
          <input
            type="range"
            id="boxOpacity"
            min={0}
            max={60}
            value={draft.boxOpacity}
            onChange={(e) => onChange({ boxOpacity: Number(e.target.value) })}
          />
        </div>
      </div>

      <Field
        label="Background image URL (optional)"
        htmlFor="bgImageUrl"
        hint="Only https image URLs are applied. Leave empty for color/gradient only."
      >
        <Input
          id="bgImageUrl"
          type="url"
          placeholder="https://… or leave empty"
          value={draft.bgImage}
          onChange={(e) => onChange({ bgImage: e.target.value })}
        />
      </Field>

      <div className="settings-section settings-row toggles">
        <Toggle
          label="Animated canvas"
          checked={draft.showCanvas}
          onChange={(showCanvas) => onChange({ showCanvas })}
        />
        <Toggle
          label="Ambient orbs"
          checked={draft.showOrbs}
          onChange={(showOrbs) => onChange({ showOrbs })}
        />
        <Toggle
          label="Decorations"
          checked={draft.showDecor}
          onChange={(showDecor) => onChange({ showDecor })}
        />
      </div>

      <Field label={`Canvas opacity ${draft.canvasOpacity}%`} htmlFor="canvasOpacity">
        <input
          type="range"
          id="canvasOpacity"
          min={10}
          max={100}
          value={draft.canvasOpacity}
          onChange={(e) => onChange({ canvasOpacity: Number(e.target.value) })}
        />
      </Field>

      <Field label={`Overlay dim ${draft.overlayDim}%`} htmlFor="overlayDim">
        <input
          type="range"
          id="overlayDim"
          min={0}
          max={80}
          value={draft.overlayDim}
          onChange={(e) => onChange({ overlayDim: Number(e.target.value) })}
        />
      </Field>
    </div>
  );
}
