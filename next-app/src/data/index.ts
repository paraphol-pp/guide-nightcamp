import { RAW_BOSSES } from "./bosses";
import { RAW_MAPS } from "./maps";
import { MAPS_EN } from "./maps-en";
import type { Boss, GameMap, RegionId } from "./types";

export const MAPS: readonly GameMap[] = RAW_MAPS.map(([id, th, lv, kind, region, x, y, zones, via]) => {
  const [en, zonesEn] = MAPS_EN[id] ?? ["", ""];
  return {
    id,
    th,
    en,
    lv,
    kind,
    region,
    x,
    y,
    zones: zones ? zones.split("/") : [],
    zonesEn: zonesEn ? zonesEn.split("/") : [],
    via,
  };
});

export const MAP_BY_TH: ReadonlyMap<string, GameMap> = new Map(MAPS.map((m) => [m.th, m]));

/** เรียงตามเลเวล แล้วตามชื่ออังกฤษ */
export const BOSSES: readonly Boss[] = RAW_BOSSES.map(([id, en, th, lv, rs, story, mapIndexes]) => {
  const maps = mapIndexes.map((i) => MAPS[i]);
  const regions: RegionId[] = [...new Set(maps.map((m) => m.region))];
  return { id, en, th, lv, rs, story, maps, region: regions[0] ?? null, regions };
}).sort((a, b) => a.lv - b.lv || a.en.localeCompare(b.en, "en"));
