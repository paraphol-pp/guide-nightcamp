import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { mergeRows, readRaceText } from "./race-ocr";
import { formatClock, ROUND_MINUTES } from "./timer";

// ข้อความใน __fixtures__/ocr คือผลอ่านจริงของ tesseract จากภาพแคปหน้าต่างแข่งล่าบอส (1–8 อังกฤษ, 10 ไทย)
const fixture = (name: string) =>
  readFileSync(fileURLToPath(new URL(`./__fixtures__/ocr/${name}.txt`, import.meta.url)), "utf8");

const EVENING = new Date(2026, 11, 8, 23, 10).getTime();
const AFTER_MIDNIGHT = new Date(2026, 11, 9, 0, 46).getTime();

/** แถวที่อ่านได้ ในรูป [บอส, "เหลือ N" หรือเวลาเกิด] */
function read(name: string, takenAt: number) {
  const { rows } = readRaceText(fixture(name), takenAt);
  return rows.map((r) => {
    const left = ROUND_MINUTES - Math.round((takenAt - r.spawnAt) / 60_000);
    return [r.boss.id, r.kind === "left" ? left : formatClock(r.spawnAt)];
  });
}

const ENGLISH: Record<string, [string, number | string][]> = {
  "1": [["waterfall_queen", 5], ["lava_dragon", 1], ["sb_puppet1", 7], ["ant_queen", 26], ["sb_raven", 24], ["dragon_mother", 5], ["falk", 2]],
  "2": [["bartho", 1], ["sb_nocturne", 26], ["harlock", 17], ["sb_halvard", 25], ["sb_gareth", 7], ["orla", 19], ["oswin", 4]],
  "3": [["silas", 26], ["sb_ignis", "23:11"], ["sb_puppet3", "23:14"], ["merrick", "23:15"], ["crypt_lord", "23:15"], ["sb_vosse", "23:19"], ["drakos", "23:19"]],
  "4": [["sb_puppet4", "23:19"], ["sb_puppet6", "23:19"], ["sb_aurel", "23:22"], ["nyx", "23:26"], ["bat_king", "23:27"], ["sb_ivy", "23:29"], ["mushking", "23:34"]],
  "5": [["sb_candle", "23:35"], ["selene", "23:36"], ["inga", "23:36"], ["sb_gorm", "23:36"], ["poison_heart", "23:37"], ["elwin", "23:39"], ["sb_aldric", "23:39"]],
  "6": [["sb_puppet2", "23:42"], ["talon", "23:42"], ["iris", "23:43"], ["sb_quill", "23:43"], ["sb_morrow", "23:46"], ["victor", "23:46"], ["rook", "23:51"]],
  "7": [["casper", "23:51"], ["rowan", "23:52"], ["lyria", "23:52"], ["scorpion_king", "23:53"], ["sb_lumen3", "23:57"], ["sb_severin", "00:02"], ["cassian", "00:11"]],
  "8": [["pip", "00:11"], ["hundred_string", "00:15"], ["sb_puppet5", "00:25"]],
};

describe("ภาพภาษาอังกฤษ: ครบทั้ง 52 บอส ถูกทั้งชื่อและเวลา", () => {
  it.each(Object.entries(ENGLISH))("ภาพ %s", (name, expected) => {
    expect(read(name, EVENING)).toEqual(expected);
    const { rows, unread } = readRaceText(fixture(name), EVENING);
    expect(unread).toEqual([]);
    expect(rows.filter((r) => r.doubtful)).toEqual([]);
  });
});

describe("ภาพภาษาไทย", () => {
  it("อ่านได้ 7 แถวที่เห็นเต็ม แถวที่โดนตัดครึ่งไม่เดา", () => {
    expect(read("10", AFTER_MIDNIGHT)).toEqual([
      ["oswin", 24],
      ["sb_puppet3", 16],
      ["sb_nocturne", 13],
      ["sb_raven", 5],
      ["sb_gareth", 22],
      ["dragon_mother", 6],
      ["sb_puppet5", 9],
    ]);
  });
});

describe("ความระวัง", () => {
  const row = (name: string, status: string) => `  ${name}          Lv 90  @ Somewhere        ${status}      Ranks`;

  it("หุ่นที่อ่านเลขไม่ออก: ไม่เดาว่าตัวไหน", () => {
    const result = readRaceText(row("Puppet No. l", "Racing Time left 7 min"), EVENING);
    expect(result.rows).toEqual([]);
    expect(result.unread).toHaveLength(1);
  });

  const workshop = (name: string, place: string) =>
    `๑   ${name}                          เบ92 @ ${place}                 กําลังแข่ง เหลือ 9 นาที                ดูอันดับ`;

  // ผลอ่านจริงในเบราว์เซอร์ของแถว "หุ่นที่ 5" (ภาพครอบหน้าต่าง และภาพเต็มจอ)
  it.each([
    ["Kun 5", "โรงหุ่นใต้วิหาร du 2 - โต๊ะช่าง"],
    ["Rui 5", "โรจหุ่นใต้วิหาร ชัน 2 - โต๊ะช่าง"],
  ])("ชื่อหุ่นถูกอ่านเป็น %s: ใช้โรงหุ่นชั้นนั้นกับเลขแทน", (name, place) => {
    expect(readRaceText(workshop(name, place), EVENING).rows.map((r) => r.boss.id)).toEqual(["sb_puppet5"]);
  });

  it("เลขหุ่นไม่ตรงกับชั้น: ไม่เดา", () => {
    expect(readRaceText(workshop("Kun 3", "โรงหุ่นใต้วิหาร du 2 - โต๊ะช่าง"), EVENING).rows).toEqual([]);
  });

  it("ชื่อที่ไม่ใช่บอส: ไม่จับคู่", () => {
    expect(readRaceText(row("Completely Unrelated Words", "Spawns 23:30 (in 20 min)"), EVENING).rows).toEqual([]);
  });

  it("นาทีเกินรอบแข่ง: ไม่บันทึก", () => {
    expect(readRaceText(row("Ant Queen", "Racing Time left 75 min"), EVENING).rows).toEqual([]);
  });

  it("เวลาไม่ตรงกับ (in N min) เช่นวางภาพเก่า: ติดธงให้ตรวจ", () => {
    const [read] = readRaceText(row("Ant Queen", "Spawns 23:11 (in 1 min)"), EVENING + 20 * 60_000).rows;
    expect(read.doubtful).toBe(true);
  });

  it("ภาพเก่า: แถวเหลือ N นาทีในภาพเดียวกันก็ติดธงด้วย", () => {
    const text = [row("Ant Queen", "Spawns 23:11 (in 1 min)"), row("Bat King", "Racing Time left 9 min")].join("\n");
    expect(readRaceText(text, EVENING + 20 * 60_000).rows.map((r) => r.doubtful)).toEqual([true, true]);
    expect(readRaceText(text, EVENING).rows.map((r) => r.doubtful)).toEqual([false, false]);
  });

  it("บอสซ้ำในภาพเดียว: เก็บแถวแรก", () => {
    const text = [row("Ant Queen", "Racing Time left 9 min"), row("Ant Queen", "Racing Time left 2 min")].join("\n");
    expect(readRaceText(text, EVENING).rows).toHaveLength(1);
  });

  it("หัวหน้าต่างและข้อความอื่นไม่นับเป็นแถว", () => {
    const text = "Boss Race every channel at once - 30 min a round - Spawns every 60-120 min\nParty score 60% 25% 15%";
    expect(readRaceText(text, EVENING)).toEqual({ rows: [], unread: [] });
  });
});

describe("รวมแถวจากหลายภาพ", () => {
  const at = (minutes: number) => readRaceText(`  Ant Queen      Racing Time left ${minutes} min`, EVENING).rows;
  const first = mergeRows([], at(9), EVENING);

  it("ภาพแรก: ติ๊กไว้ให้", () => {
    expect(first.map((r) => [r.include, r.doubtful])).toEqual([[true, false]]);
  });

  it("ภาพหลังเวลาตรงกัน: เหลือแถวเดียว ยังติ๊กอยู่", () => {
    expect(mergeRows(first, at(9), EVENING).map((r) => [r.include, r.doubtful])).toEqual([[true, false]]);
  });

  it("ภาพหลังเวลาไม่ตรงกัน: ติดธง ไม่ติ๊กให้", () => {
    expect(mergeRows(first, at(2), EVENING).map((r) => [r.include, r.doubtful])).toEqual([[false, true]]);
  });

  it("ผู้ใช้เอาติ๊กออกเอง: ภาพถัดไปไม่ติ๊กกลับ", () => {
    const skipped = first.map((r) => ({ ...r, include: false }));
    expect(mergeRows(skipped, at(9), EVENING)[0].include).toBe(false);
  });

  it("แถวที่น่าสงสัยจากภาพเดียว: ไม่ติ๊กให้", () => {
    const old = readRaceText("  Ant Queen      Spawns 23:11 (in 1 min)", EVENING + 20 * 60_000).rows;
    expect(mergeRows([], old, EVENING + 20 * 60_000)[0].include).toBe(false);
  });
});
