import type { CSSProperties } from "react";
import { REGIONS, REGION_ORDER } from "@/data/regions";
import { regionName } from "@/lib/display";
import { useLang } from "@/lib/lang-store";
import type { RegionFilter } from "@/lib/search";
import { TEXT } from "@/lib/text";

interface Props {
  value: RegionFilter;
  onChange: (value: RegionFilter) => void;
}

export default function RegionChips({ value, onChange }: Props) {
  const lang = useLang();
  const { filter } = TEXT[lang];
  const items: (readonly [RegionFilter, string])[] = [
    ["all", filter.all],
    ...REGION_ORDER.map((id) => [id, regionName(REGIONS[id], lang)] as const),
    ["none", filter.none],
  ];

  return (
    <div className="chips rise" style={{ "--i": 1 } as CSSProperties} role="group" aria-label={filter.label}>
      {items.map(([id, label]) => (
        <button key={id} type="button" className="chip" aria-pressed={value === id} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
