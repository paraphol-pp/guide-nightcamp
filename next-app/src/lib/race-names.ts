// ชื่อบอสที่ใช้จับคู่กับข้อความที่ผู้ใช้พิมพ์ หรือที่อ่านได้จากภาพ (ฟังก์ชันล้วน)
import { BOSSES } from "@/data";
import type { Boss } from "@/data/types";

/** บอสที่อยู่ในหน้าต่างแข่งล่าบอส (คือบอสที่มีแมพ) */
export const RACE_BOSSES: readonly Boss[] = BOSSES.filter((b) => b.maps.length > 0);

/** ชื่อที่ต่างจากในข้อมูล: ชื่อที่หน้าต่างเกมใช้ และชื่อเรียกที่ควรพิมพ์เจอ */
const OTHER_NAMES: Readonly<Record<string, readonly string[]>> = {
  sb_lumen3: ["Old Lumen, the Last Lightkeeper"],
  sb_puppet1: ["หุ่นที่ 1"],
};

export function namesOf(boss: Boss): readonly string[] {
  return [boss.en, boss.th, ...(OTHER_NAMES[boss.id] ?? [])];
}

/**
 * ตัดช่องว่าง เครื่องหมาย และวรรณยุกต์ไทย (ตัวอ่านภาพมักทำหล่น)
 * NFKC ทำให้ "ำ" กับ "ํา" เป็นรูปเดียวกัน
 */
export function nameKey(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u0E47-\u0E4C]/g, "")
    .replace(/[^a-z0-9\u0E00-\u0E7F]/g, "");
}
