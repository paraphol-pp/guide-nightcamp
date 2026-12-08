// ช่องพิมพ์เร็ว: "ชื่อบอสหรือสถานที่ เวลา" เช่น "ออสวิน 24" หรือ "หุ่น 5 00:25" (ฟังก์ชันล้วน)
import { ALIAS } from "@/data/aliases";
import type { Boss } from "@/data/types";
import { nameKey, namesOf, RACE_BOSSES } from "./race-names";
import { searchBosses } from "./search";
import { spawnFromClock, spawnFromMinutesLeft } from "./timer";

/** left = "กำลังแข่ง เหลือ N นาที", clock = "เกิดเวลา HH:MM" */
export type TimeKind = "left" | "clock";

export type QuickEntry =
  | { status: "empty" | "no-time" | "bad-time" | "unknown" }
  | { status: "ok"; boss: Boss; kind: TimeKind; spawnAt: number }
  | { status: "ambiguous"; candidates: Boss[]; kind: TimeKind; spawnAt: number };

/** ตัวเลข 1–2 หลัก = นาทีที่เหลือ, 3 หลักขึ้นไปหรือมี ":" = เวลาเกิด */
const TIME_AT_END = /\s(\d{1,2}[:.]\d{2}|\d{1,4})\s*(?:นาที|น\.|mins?|m)?$/i;
/** คำประกอบที่อาจพิมพ์ติดมาก่อนเวลา */
const FILLER = /(?:^|\s)(?:เหลือ|อีก|เกิด|เวลา|left|spawns?|at)$/i;
const MAX_CANDIDATES = 8;

/** หาจากชื่อบอสอย่างเดียว: ตรงทั้งชื่อ หรือทุกคำที่พิมพ์อยู่ในชื่อเดียวกัน */
function findByName(text: string): Boss[] {
  const whole = nameKey(text);
  if (!whole) return [];
  const exact = RACE_BOSSES.filter((b) => namesOf(b).some((n) => nameKey(n) === whole));
  if (exact.length) return exact;

  const words = text.split(/\s+/).map(nameKey).filter(Boolean);
  return RACE_BOSSES.filter((boss) =>
    [...namesOf(boss), ...(ALIAS[boss.id] ?? [])].some((name) => {
      const key = nameKey(name);
      return words.every((word) => key.includes(word));
    }),
  );
}

/** ตัวเดียว = มั่นใจ, หลายตัว = ต้องให้ผู้ใช้เลือก, ว่าง = ไม่เจอ */
export function findRaceBoss(text: string): Boss[] {
  if (!nameKey(text)) return [];
  const byName = findByName(text);
  if (byName.length) return byName;

  // ไม่ตรงชื่อ ลองเป็นสถานที่
  const [first, second, ...rest] = searchBosses(RACE_BOSSES, text);
  if (!first) return [];
  if (!second || first.rank > second.rank) return [first.boss];
  return [first, second, ...rest].map((r) => r.boss);
}

export function parseQuickEntry(input: string, now: number): QuickEntry {
  const text = input.trim();
  if (!text) return { status: "empty" };

  const match = TIME_AT_END.exec(text);
  if (!match) return { status: "no-time" };
  let name = text.slice(0, match.index).trim();
  while (FILLER.test(name)) name = name.replace(FILLER, "").trim();

  const bosses = findRaceBoss(name);
  // เลขท้ายอาจเป็นส่วนของชื่อ เช่น "หุ่นที่ 5" ที่ยังไม่ได้ใส่เวลา
  if (bosses.length !== 1 && findByName(text).length === 1) return { status: "no-time" };

  const token = match[1];
  const kind: TimeKind = token.length > 2 ? "clock" : "left";
  const spawnAt = kind === "clock" ? spawnFromClock(token, now) : spawnFromMinutesLeft(token, now);
  if (spawnAt === null) return { status: "bad-time" };

  if (!bosses.length) return { status: "unknown" };
  if (bosses.length === 1) return { status: "ok", boss: bosses[0], kind, spawnAt };
  return { status: "ambiguous", candidates: bosses.slice(0, MAX_CANDIDATES), kind, spawnAt };
}
