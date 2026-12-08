import { describe, expect, it } from "vitest";
import race from "./__fixtures__/race-window.json";
import { parseQuickEntry } from "./quick-entry";
import { formatClock, ROUND_MINUTES } from "./timer";

const NOW = new Date(2026, 11, 9, 0, 0).getTime();

/** สรุปผลให้อ่านง่าย: [บอส, "เหลือ N" หรือเวลาเกิด] หรือสถานะ */
function parse(input: string) {
  const entry = parseQuickEntry(input, NOW);
  if (entry.status !== "ok") return entry.status;
  const left = ROUND_MINUTES - Math.round((NOW - entry.spawnAt) / 60_000);
  return [entry.boss.id, entry.kind === "left" ? left : formatClock(entry.spawnAt)];
}

describe("พิมพ์เร็ว: ชื่อหรือสถานที่ + เวลา", () => {
  it.each([
    ["ออสวิน 24", ["oswin", 24]],
    ["หุ่นที่ 5 00:25", ["sb_puppet5", "00:25"]],
    ["หุ่น 5 9", ["sb_puppet5", 9]],
    ["หุ่น 1 9", ["sb_puppet1", 9]],
    ["puppet 3 2314", ["sb_puppet3", "23:14"]],
    ["Ignis 911", ["sb_ignis", "09:11"]],
    ["Puppet No. 6 23.19", ["sb_puppet6", "23:19"]],
    ["orla เหลือ 19 นาที", ["orla", 19]],
    ["Ignis 23:11", ["sb_ignis", "23:11"]],
    ["กาเรธ 22 min", ["sb_gareth", 22]],
    ["old lumen 00:30", ["sb_lumen3", "00:30"]],
    ["Lake Island 13", ["sb_nocturne", 13]],
    ["Lake Island area 13", ["orla", 13]],
    ["ผาหินแดง 22", ["sb_gareth", 22]],
    ["ย่านหนองพิษป่าชายเลน 24", ["oswin", 24]],
    ["Catacombs F2 · King's Chamber 23:15", ["crypt_lord", "23:15"]],
  ])("%s", (input, expected) => {
    expect(parse(input)).toEqual(expected);
  });

  it.each(race)("ชื่อเต็มจากหน้าต่างเกม: $name", ({ boss, name }) => {
    expect(parse(`${name} 00:30`)).toEqual([boss, "00:30"]);
  });
});

describe("พิมพ์เร็ว: ยังบันทึกไม่ได้", () => {
  it.each([
    ["", "empty"],
    ["ออสวิน", "no-time"],
    ["หุ่นที่ 5", "no-time"],
    ["puppet 5", "no-time"],
    ["หุ่น 5", "no-time"],
    ["ออสวิน 45", "bad-time"],
    ["ออสวิน 99:99", "bad-time"],
    ["zzzz 12", "unknown"],
  ])("%j -> %s", (input, status) => {
    expect(parse(input)).toBe(status);
  });

  it("ชื่อกว้างเกินไป: ให้เลือกจากตัวเลือก ไม่เดา", () => {
    const entry = parseQuickEntry("king 12", NOW);
    expect(entry.status).toBe("ambiguous");
    if (entry.status !== "ambiguous") return;
    expect(entry.candidates.map((b) => b.id)).toEqual(expect.arrayContaining(["bat_king", "crypt_lord", "mushking"]));
  });

  it("บอสที่ไม่มีแมพ (ไม่อยู่ในหน้าต่างแข่ง) ไม่ถูกเลือก", () => {
    expect(parse("baphomet 12")).toBe("unknown");
  });
});
