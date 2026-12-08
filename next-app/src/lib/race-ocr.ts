// แปลงข้อความที่อ่านได้จากภาพหน้าต่างแข่งล่าบอส เป็นเวลาของบอสแต่ละตัว (ฟังก์ชันล้วน)
import type { Boss } from "@/data/types";
import type { TimeKind } from "./quick-entry";
import { nameKey, namesOf, RACE_BOSSES } from "./race-names";
import { spawnFromClock, spawnFromMinutesLeft } from "./timer";

export interface RaceRow {
  boss: Boss;
  kind: TimeKind;
  spawnAt: number;
  /** เวลานาฬิกาไม่ตรงกับ "(in N min)" ในแถวเดียวกัน: ภาพเก่าหรืออ่านผิด */
  doubtful: boolean;
}

export interface RaceReading {
  rows: RaceRow[];
  /** แถวที่ดูเป็นแถวบอสแต่อ่านไม่ได้แน่ชัด */
  unread: string[];
}

/** "Spawns 23:11" */
const CLOCK = /(?:^|[^\d:.])([01]?\d|2[0-3]) ?[:;.] ?([0-5]\d)(?![\d%])/;
/** "Time left 5 min", "เหลือ 24 นาที" (หน่วยท้ายมักอ่านเพี้ยน จึงไม่บังคับ) */
const MINUTES_LEFT = /(?:le[ft]{2}|เหลื?อ)\D{0,4}(\d{1,2})(?!\d)/i;
const IN_MINUTES = /\(\s*(?:in|อีก)\D{0,3}(\d{1,3})/i;
const LOOKS_LIKE_ROW = /ranks|racing|spawns|\bmin\b|ันดับ|นาที|แข่/i;

/** ความคล้ายขั้นต่ำ และต้องทิ้งห่างอันดับสองเท่านี้ */
const MIN_SCORE = 0.6;
const MIN_MARGIN = 0.08;

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const swap = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, swap);
    }
    previous = current;
  }
  return previous[b.length];
}

function similarity(candidate: string, name: string): number {
  const text = nameKey(candidate);
  const full = nameKey(name);
  if (text.length < 3 || !full) return 0;

  // หุ่นแต่ละตัวต่างกันแค่เลข เลขต้องตรงเป๊ะ
  const number = /\d+/.exec(full)?.[0];
  if (number && /(\d+)\D*$/.exec(text)?.[1] !== number) return 0;

  // เกมตัดชื่อยาวด้วย "..." จึงเทียบแค่ช่วงต้นของชื่อ
  const truncated = /\.{2,}\s*$/.test(candidate) && text.length >= 10 && full.length > text.length;
  const target = truncated ? full.slice(0, text.length) : full;
  return 1 - editDistance(text, target) / Math.max(text.length, target.length);
}

/** รูปแบบที่ช่องชื่ออาจถูกอ่านมา: มีเศษจากไอคอนนำหน้า หรือติดกับช่องเลเวล */
function variants(segment: string): string[] {
  const text = segment.trim();
  const beforeLevel = text.split(/\s+(?:L?[vV]|เบ)\s?\d/)[0];
  return [text, beforeLevel].flatMap((v) => [v, v.replace(/^\S{1,3}\s+/, "")]);
}

function matchName(segments: readonly string[]): Boss | null {
  const candidates = segments.flatMap(variants);
  const [best, next] = RACE_BOSSES.map((boss) => ({
    boss,
    score: Math.max(0, ...namesOf(boss).flatMap((name) => candidates.map((c) => similarity(c, name)))),
  })).sort((a, b) => b.score - a.score);
  return best.score >= MIN_SCORE && best.score - next.score >= MIN_MARGIN ? best.boss : null;
}

/** หุ่นในโรงหุ่นใต้วิหาร (หุ่นหมายเลข 1 อยู่ที่อื่น) */
const WORKSHOP_PUPPETS = RACE_BOSSES.filter((b) => /^Puppet No\. [2-6]$/.test(b.en));
/** ช่องชื่อที่ลงท้ายด้วยเลขหุ่น (ต้องมีตัวอักษรนำ ไม่ใช่เลขเดี่ยว ๆ จากไอคอน) */
const NUMBERED_NAME = /[A-Za-zก-๎]\D*([1-6])$/;

/**
 * "หุ่นที่ 5" สั้นมากจนมักถูกอ่านเพี้ยนเป็นคำอื่น (เช่น "Kun 5")
 * จึงให้ช่องสถานที่ยืนยันว่าเป็นโรงหุ่นชั้นไหน แล้วเอาเลขจากช่องชื่อ
 */
function matchPuppet(segments: readonly string[]): Boss | null {
  let number: string | undefined;
  for (const segment of segments) {
    const boss = WORKSHOP_PUPPETS.find((b) => b.en.endsWith(` ${number}`));
    // similarity บังคับเลขชั้นให้ตรง จึงกันกรณีอ่านเลขหุ่นผิดชั้น
    if (boss && [boss.maps[0].th, boss.maps[0].en].some((map) => similarity(segment, map) >= MIN_SCORE)) return boss;
    number = NUMBERED_NAME.exec(segment.trim())?.[1] ?? number;
  }
  return null;
}

function findTime(line: string): { kind: TimeKind; value: string; index: number } | null {
  const clock = CLOCK.exec(line);
  if (clock) return { kind: "clock", value: `${clock[1]}:${clock[2]}`, index: clock.index };
  const left = MINUTES_LEFT.exec(line);
  if (left) return { kind: "left", value: left[1], index: left.index };
  return null;
}

/** takenAt = ตอนที่แคปภาพ (ใช้คิดจาก "เหลือ N นาที") */
export function readRaceText(text: string, takenAt: number): RaceReading {
  const rows = new Map<string, RaceRow>();
  const unread: string[] = [];

  for (const raw of text.split("\n")) {
    const line = raw.normalize("NFKC").trim();
    const time = findTime(line);
    if (!time) continue;

    // คอลัมน์ถูกคั่นด้วยช่องว่างหลายตัว ชื่อบอสอยู่ก่อนช่องเวลาเสมอ
    const segments = line.slice(0, time.index).split(/\s{2,}/);
    const boss = matchName(segments) ?? matchPuppet(segments);
    const spawnAt =
      time.kind === "clock" ? spawnFromClock(time.value, takenAt) : spawnFromMinutesLeft(time.value, takenAt);
    if (!boss || spawnAt === null) {
      if (LOOKS_LIKE_ROW.test(line)) unread.push(line.replace(/\s+/g, " "));
      continue;
    }

    const expected = IN_MINUTES.exec(line);
    const doubtful =
      time.kind === "clock" && expected !== null && Math.abs((spawnAt - takenAt) / 60_000 - Number(expected[1])) > 3;
    if (!rows.has(boss.id)) rows.set(boss.id, { boss, kind: time.kind, spawnAt, doubtful });
  }

  const found = [...rows.values()];
  // เวลาในภาพไม่ลงกับตอนที่ถือว่าแคป (เช่นวางภาพเก่า) แถว "เหลือ N นาที" ก็เชื่อไม่ได้ด้วย
  if (found.some((r) => r.doubtful)) for (const row of found) row.doubtful ||= row.kind === "left";

  return { rows: found, unread };
}

/** แถวที่รอผู้ใช้กดบันทึก */
export interface PendingRow extends RaceRow {
  include: boolean;
  /** เวลาของภาพที่แถวนี้มาจาก */
  takenAt: number;
}

/** รวมแถวจากภาพใหม่เข้ารายการ; แถวที่ไม่น่าเชื่อจะไม่ติ๊กไว้ให้ */
export function mergeRows(current: readonly PendingRow[], rows: readonly RaceRow[], takenAt: number): PendingRow[] {
  const fresh = rows.map((row) => {
    const old = current.find((c) => c.boss.id === row.boss.id);
    // สองภาพให้เวลาของบอสตัวเดียวกันไม่ตรงกัน: ให้ผู้ใช้ตัดสิน
    const doubtful = row.doubtful || (old !== undefined && Math.abs(old.spawnAt - row.spawnAt) > 2 * 60_000);
    const skippedByUser = old !== undefined && !old.include && !old.doubtful;
    return { ...row, takenAt, doubtful, include: !doubtful && !skippedByUser };
  });
  return [...current.filter((c) => !fresh.some((f) => f.boss.id === c.boss.id)), ...fresh];
}
