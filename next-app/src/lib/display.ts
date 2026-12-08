// ตัวช่วยแสดงผลและคำนวณตำแหน่งวงแดง (ฟังก์ชันล้วน)
import type { Boss, GameMap, Region } from "@/data/types";

export const bossName = (boss: Boss): string => boss.th || boss.en;

/** "Lv 16–22 · Secret dungeon" -> "Lv 16–22" */
export const shortLevel = (level: string): string => level.replace(/ · .*/, "");

export function respawnText(boss: Boss): string {
  if (!boss.rs) return "ไม่มีข้อมูล";
  const minutes = boss.rs / 60;
  return minutes >= 60 ? `${minutes / 60} ชม.` : `${minutes} นาที`;
}

/** แปลงตำแหน่ง (x%, y%) จากวิกิเป็นพิกเซลบนภาพภูมิภาค */
export function mapPosition(region: Region, map: Pick<GameMap, "x" | "y">): { x: number; y: number } {
  const [refX, refY, px, py] = region.ref;
  return { x: px + (map.x - refX) * region.sx, y: py + (map.y - refY) * region.sy };
}
