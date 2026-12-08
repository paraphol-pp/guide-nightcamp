// ตัวช่วยแสดงผลและคำนวณตำแหน่งวงแดง (ฟังก์ชันล้วน)
import { MAP_BY_TH } from "@/data";
import { ENTRANCES_EN } from "@/data/maps-en";
import type { Boss, GameMap, Region } from "@/data/types";
import { TEXT, type Lang } from "./text";

export const bossName = (boss: Boss, lang: Lang): string =>
  lang === "en" ? boss.en || boss.th : boss.th || boss.en;

/** ชื่อรองใต้ชื่อหลัก: โหมดไทยแสดงชื่ออังกฤษกำกับ โหมดอังกฤษไม่ต้อง */
export const bossSubName = (boss: Boss, lang: Lang): string => (lang === "th" && boss.th ? boss.en : "");

export const mapName = (map: GameMap, lang: Lang): string => (lang === "en" ? map.en || map.th : map.th);

export const regionName = (region: Region, lang: Lang): string => (lang === "en" ? region.en : region.tab);

/** ชื่อช่องทางเข้าดันเจี้ยน (via เก็บเป็นชื่อไทย) */
export function entranceName(via: string, lang: Lang): string {
  if (lang === "th") return via;
  return MAP_BY_TH.get(via)?.en || ENTRANCES_EN[via] || via;
}

/** "Lv 16–22 · Secret dungeon" -> "Lv 16–22" */
export const shortLevel = (level: string): string => level.replace(/ · .*/, "");

export function respawnText(boss: Boss, lang: Lang): string {
  const { detail } = TEXT[lang];
  if (!boss.rs) return detail.noData;
  const minutes = boss.rs / 60;
  return minutes >= 60 ? detail.hours(minutes / 60) : detail.minutes(minutes);
}

/** แปลงตำแหน่ง (x%, y%) จากวิกิเป็นพิกเซลบนภาพภูมิภาค */
export function mapPosition(
  picture: Pick<Region, "ref" | "sx" | "sy">,
  map: Pick<GameMap, "x" | "y">,
): { x: number; y: number } {
  const [refX, refY, px, py] = picture.ref;
  return { x: px + (map.x - refX) * picture.sx, y: py + (map.y - refY) * picture.sy };
}
