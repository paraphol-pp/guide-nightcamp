import type { CSSProperties } from "react";
import { REGIONS, REGION_ORDER } from "@/data/regions";
import type { RegionFilter } from "@/lib/search";

const ITEMS: readonly (readonly [RegionFilter, string])[] = [
  ["all", "ทั้งหมด"],
  ...REGION_ORDER.map((id) => [id, REGIONS[id].tab] as const),
  ["none", "ยังไม่มีแมพ"],
];

interface Props {
  value: RegionFilter;
  onChange: (value: RegionFilter) => void;
}

export default function RegionChips({ value, onChange }: Props) {
  return (
    <div className="chips rise" style={{ "--i": 1 } as CSSProperties} role="group" aria-label="กรองตามภูมิภาค">
      {ITEMS.map(([id, label]) => (
        <button key={id} type="button" className="chip" aria-pressed={value === id} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
