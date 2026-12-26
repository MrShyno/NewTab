import { Chip, ChipRow } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { GreetingStyle, SearchEngineId, Settings } from "@/lib/settings/types";

const GREETINGS: Array<[GreetingStyle, string]> = [
  ["auto", "Auto (time-based)"],
  ["hello", "Hello"],
  ["welcome", "Welcome"],
  ["salam", "سلام"],
];

type Props = {
  draft: Settings;
  onChange: (patch: Partial<Settings>) => void;
};

export function ProfilePane({ draft, onChange }: Props) {
  return (
    <div className="settings-pane active" role="tabpanel">
      <Field label="Display name" htmlFor="userName">
        <Input
          id="userName"
          maxLength={40}
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </Field>
      <Field label="Tagline / bio" htmlFor="userTagline">
        <Input
          id="userTagline"
          maxLength={80}
          value={draft.tagline}
          onChange={(e) => onChange({ tagline: e.target.value })}
        />
      </Field>
      <Field label="City (for weather)" htmlFor="userCity">
        <Input
          id="userCity"
          maxLength={40}
          placeholder="e.g. Tehran"
          value={draft.city}
          onChange={(e) => onChange({ city: e.target.value })}
        />
      </Field>
      <Field label="Greeting style">
        <ChipRow>
          {GREETINGS.map(([style, label]) => (
            <Chip
              key={style}
              active={draft.greetingStyle === style}
              onClick={() => onChange({ greetingStyle: style })}
            >
              {label}
            </Chip>
          ))}
        </ChipRow>
      </Field>
      <Field label="Search engine" htmlFor="searchEngine">
        <Select
          id="searchEngine"
          value={draft.searchEngine}
          onChange={(e) =>
            onChange({ searchEngine: e.target.value as SearchEngineId })
          }
        >
          <option value="google">Google</option>
          <option value="duckduckgo">DuckDuckGo</option>
          <option value="bing">Bing</option>
          <option value="youtube">YouTube</option>
        </Select>
      </Field>
    </div>
  );
}
