export type RegionId = "woods" | "south" | "high" | "north" | "bell";
export type MapKind = "field" | "dungeon";

/** รูปแบบดิบของแมพ (เหมือน data.js เดิม) */
export type RawMap = readonly [
  id: string,
  th: string,
  level: string,
  kind: MapKind,
  region: RegionId,
  x: number,
  y: number,
  zones: string,
  via: string,
];

/** รูปแบบดิบของบอส (เหมือน data.js เดิม) */
export type RawBoss = readonly [
  id: string,
  en: string,
  th: string,
  level: number,
  respawnSeconds: number | null,
  story: 0 | 1,
  mapIndexes: readonly number[],
];

export interface GameMap {
  id: string;
  th: string;
  en: string;
  lv: string;
  kind: MapKind;
  region: RegionId;
  /** ตำแหน่งบนแผนที่ในวิกิ (%) */
  x: number;
  y: number;
  zones: readonly string[];
  zonesEn: readonly string[];
  /** แมพสนามที่ใช้เข้าดันเจี้ยน (ชื่อไทย) */
  via: string;
}

export interface Boss {
  id: string;
  en: string;
  th: string;
  lv: number;
  /** เวลาเกิดใหม่ตามวิกิ (วินาที) */
  rs: number | null;
  story: 0 | 1;
  maps: readonly GameMap[];
  region: RegionId | null;
  regions: readonly RegionId[];
}

export interface Region {
  /** ชื่อแท็บในแผนที่ของเกม */
  tab: string;
  en: string;
  cls: string;
  img: string;
  w: number;
  h: number;
  /** จุดอ้างอิง: (x%, y%) ในวิกิ ตรงกับพิกเซล (px, py) บนภาพ */
  ref: readonly [x: number, y: number, px: number, py: number];
  /** พิกเซลต่อ 1% */
  sx: number;
  sy: number;
  /** รัศมีวงแดง */
  rx: number;
  ry: number;
}

export interface ZoomShot {
  img: string;
  w: number;
  h: number;
  x: number;
  y: number;
  rx: number;
  ry: number;
}
