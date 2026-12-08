import { describe, expect, it } from "vitest";
import {
  formatClock,
  formatCountdown,
  parseTimers,
  spawnFromClock,
  spawnFromMinutesLeft,
  timerStatus,
} from "./timer";

const at = (hours: number, minutes: number, day = 8) => new Date(2026, 11, day, hours, minutes).getTime();
const MINUTE = 60_000;

describe("spawnFromClock", () => {
  it("รับ 23:11, 2311 และ 23.11", () => {
    for (const text of ["23:11", "2311", " 23.11 "]) expect(spawnFromClock(text, at(23, 0))).toBe(at(23, 11));
  });

  it("ข้ามเที่ยงคืนได้ทั้งสองทาง", () => {
    expect(spawnFromClock("00:02", at(23, 50))).toBe(at(0, 2, 9));
    expect(spawnFromClock("23:51", at(0, 5, 9))).toBe(at(23, 51, 8));
  });

  it("ค่าผิดคืน null", () => {
    for (const text of ["", "25:00", "12:75", "abc", "7"]) expect(spawnFromClock(text, at(12, 0))).toBeNull();
  });
});

describe("spawnFromMinutesLeft", () => {
  it("เหลือ 26 นาที = เกิดเมื่อ 4 นาทีก่อน", () => {
    expect(spawnFromMinutesLeft("26", at(23, 10))).toBe(at(23, 6));
  });

  it("เศษมิลลิวินาทีไม่ทำให้เกินค่าที่กรอก", () => {
    const now = at(23, 10) + 750;
    const status = timerStatus(spawnFromMinutesLeft("26", now)!, at(23, 10));
    expect(status).toEqual({ phase: "racing", remaining: 26 * MINUTE });
  });

  it("ต้องเป็น 1–30", () => {
    for (const text of ["", "0", "31", "2.5", "x"]) expect(spawnFromMinutesLeft(text, at(12, 0))).toBeNull();
  });
});

describe("timerStatus", () => {
  const spawn = at(23, 0);

  it("รอเกิด -> กำลังแข่ง 30 นาที -> รอบถัดไป 60–120 นาที -> หมดอายุ", () => {
    expect(timerStatus(spawn, spawn - 5 * MINUTE)).toEqual({ phase: "waiting", remaining: 5 * MINUTE });
    expect(timerStatus(spawn, spawn)).toEqual({ phase: "racing", remaining: 30 * MINUTE });
    expect(timerStatus(spawn, spawn + 30 * MINUTE)).toEqual({ phase: "next", from: at(0, 0, 9), to: at(1, 0, 9) });
    expect(timerStatus(spawn, spawn + 120 * MINUTE)).toEqual({ phase: "expired" });
  });
});

describe("แสดงผลและอ่านค่าที่เก็บ", () => {
  it("รูปแบบเวลา", () => {
    expect(formatCountdown(61_000)).toBe("1:01");
    expect(formatCountdown(3_600_000)).toBe("1:00:00");
    expect(formatClock(at(0, 2))).toBe("00:02");
  });

  it("ทิ้งค่าที่เสียหรือเก่าเกิน 12 ชั่วโมง", () => {
    const now = at(12, 0);
    const stored = JSON.stringify({ fresh: now, old: now - 13 * 60 * MINUTE, broken: "x" });
    expect(parseTimers(stored, now)).toEqual({ fresh: now });
    for (const text of [null, "not json", "[1]", "5"]) expect(parseTimers(text, now)).toEqual({});
  });
});
