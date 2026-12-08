import { describe, expect, it } from "vitest";
import { BOSSES, MAPS } from "@/data";
import { REGIONS } from "@/data/regions";
import { bossName, bossSubName, entranceName, mapName, regionName, respawnText } from "./display";
import { defaultLang, TEXT } from "./text";

const THAI = /[฀-๿]/;

/** ทุกข้อความในพจนานุกรม (ข้อที่เป็นฟังก์ชันเรียกด้วยค่าตัวอย่าง) */
function strings(node: unknown, path = ""): [string, string][] {
  if (typeof node === "string") return [[path, node]];
  if (typeof node === "function") return [[path, String((node as (...a: number[]) => string)(1, 2, 3))]];
  return Object.entries(node as object).flatMap(([key, value]) => strings(value, path ? `${path}.${key}` : key));
}

describe("ภาษาอังกฤษไม่มีภาษาไทยหลุด", () => {
  it("ข้อความของหน้าเว็บ", () => {
    expect(strings(TEXT.en).filter(([, text]) => THAI.test(text) || !text)).toEqual([]);
  });

  it("มีข้อความครบเท่าภาษาไทย", () => {
    expect(strings(TEXT.en).map(([path]) => path)).toEqual(strings(TEXT.th).map(([path]) => path));
  });

  it("ชื่อบอส แมพ ย่าน ภูมิภาค และเวลาเกิดใหม่", () => {
    const shown = [
      ...BOSSES.flatMap((b) => [bossName(b, "en"), bossSubName(b, "en"), respawnText(b, "en")]),
      ...MAPS.flatMap((m) => [mapName(m, "en"), ...m.zonesEn]),
      ...Object.values(REGIONS).map((r) => regionName(r, "en")),
      ...MAPS.filter((m) => m.via).map((m) => entranceName(m.via, "en")),
    ];
    expect(shown.filter((text) => THAI.test(text))).toEqual([]);
  });

  it("ทุกแมพมีชื่ออังกฤษ", () => {
    expect(MAPS.filter((m) => !m.en).map((m) => m.id)).toEqual([]);
  });
});

describe("ภาษาเริ่มต้นตามเบราว์เซอร์", () => {
  it.each([
    [["th-TH", "en-US"], "th"],
    [["en-US", "th"], "th"],
    [["en-US", "en"], "en"],
    [["ja-JP"], "en"],
    [[], "en"],
  ])("%j -> %s", (languages, expected) => {
    expect(defaultLang(languages)).toBe(expected);
  });
});

describe("ภาษาไทยยังแสดงเหมือนเดิม", () => {
  const ignis = BOSSES.find((b) => b.id === "sb_ignis")!;

  it("ชื่อไทยเป็นหลัก มีชื่ออังกฤษกำกับ", () => {
    expect([bossName(ignis, "th"), bossSubName(ignis, "th"), respawnText(ignis, "th")]).toEqual([
      "อิกนิส ผู้ป้อนไฟ",
      "Ignis, the Fire Feeder",
      "1 ชม.",
    ]);
  });
});
