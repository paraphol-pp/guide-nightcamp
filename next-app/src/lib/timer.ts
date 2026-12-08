// จับเวลาแข่งล่าบอสจากค่าที่ผู้ใช้กรอกเอง (ฟังก์ชันล้วน) เว็บไม่ได้อ่านข้อมูลจากเกม

/** จากหัวหน้าต่าง "Boss Race": 30 min a round · Spawns every 60–120 min */
export const ROUND_MINUTES = 30;
export const GAP_MINUTES = { min: 60, max: 120 } as const;

const MINUTE = 60_000;
/** เวลาที่เก่ากว่านี้ถูกลบทิ้งตอนเปิดเว็บ */
const KEEP_MS = 12 * 60 * MINUTE;

/** เวลาเกิด (epoch ms) ของบอสแต่ละตัว */
export type Timers = Readonly<Record<string, number>>;

export type TimerStatus =
  | { phase: "racing"; remaining: number }
  | { phase: "waiting"; remaining: number }
  | { phase: "next"; from: number; to: number }
  | { phase: "expired" };

/** "23:11" หรือ "2311" -> วันเวลาที่ใกล้ตอนนี้ที่สุด (รองรับข้ามเที่ยงคืน) */
export function spawnFromClock(text: string, now: number): number | null {
  const parts = /^\s*(\d{1,2})\s*[:.]?\s*(\d{2})\s*$/.exec(text);
  if (!parts) return null;
  const hours = Number(parts[1]);
  const minutes = Number(parts[2]);
  if (hours > 23 || minutes > 59) return null;

  const candidates = [-1, 0, 1].map((dayOffset) => {
    const date = new Date(now);
    date.setDate(date.getDate() + dayOffset);
    date.setHours(hours, minutes, 0, 0);
    return date.getTime();
  });
  return candidates.reduce((best, c) => (Math.abs(c - now) < Math.abs(best - now) ? c : best));
}

/** จากสถานะ "Racing · Time left N min" ในเกม */
export function spawnFromMinutesLeft(text: string, now: number): number | null {
  const left = Number(text.trim());
  if (!Number.isInteger(left) || left < 1 || left > ROUND_MINUTES) return null;
  // ตัดเศษวินาทีให้ตรงกับนาฬิกาที่แสดง ไม่งั้นกรอก 26 จะขึ้น 26:01
  return Math.floor(now / 1000) * 1000 - (ROUND_MINUTES - left) * MINUTE;
}

export function timerStatus(spawnAt: number, now: number): TimerStatus {
  if (now < spawnAt) return { phase: "waiting", remaining: spawnAt - now };
  const roundEnd = spawnAt + ROUND_MINUTES * MINUTE;
  if (now < roundEnd) return { phase: "racing", remaining: roundEnd - now };
  const to = spawnAt + GAP_MINUTES.max * MINUTE;
  if (now < to) return { phase: "next", from: spawnAt + GAP_MINUTES.min * MINUTE, to };
  return { phase: "expired" };
}

/** ค่าสำหรับเรียงรายการ: กำลังแข่ง -> ใกล้เกิด -> รอบถัดไป -> หมดอายุ */
export function timerOrder(spawnAt: number, now: number): number {
  const status = timerStatus(spawnAt, now);
  if (status.phase === "next") return status.from;
  return status.phase === "expired" ? Number.MAX_SAFE_INTEGER : spawnAt;
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

export function formatClock(time: number): string {
  const date = new Date(time);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

/** อ่านค่าจาก localStorage: ทิ้งค่าที่เสียหรือเก่าเกินไป */
export function parseTimers(text: string | null, now: number): Timers {
  try {
    const data: unknown = JSON.parse(text ?? "{}");
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return Object.fromEntries(
      Object.entries(data).filter(
        (entry): entry is [string, number] => Number.isFinite(entry[1]) && now - (entry[1] as number) < KEEP_MS,
      ),
    );
  } catch {
    return {};
  }
}
