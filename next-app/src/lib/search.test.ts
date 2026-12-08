import { describe, expect, it } from "vitest";
import { BOSSES } from "@/data";
import race from "./__fixtures__/race-window.json";
import { searchBosses, selectAfterSearch, type Selection } from "./search";

const ids = (query: string) => searchBosses(BOSSES, query).map((r) => r.boss.id);

/** พิมพ์ทีละตัวอักษรเหมือนผู้ใช้ แล้วดูว่าสุดท้ายเลือกบอสตัวไหน */
function type(query: string): Selection {
  let selection: Selection = { bossId: BOSSES[0].id, mapIndex: 0 };
  for (let end = 1; end <= query.length; end++) {
    const typed = query.slice(0, end);
    selection = selectAfterSearch(searchBosses(BOSSES, typed), selection, typed, true);
  }
  return selection;
}

describe("ตัวอย่าง Location จากหน้าต่าง Boss Race", () => {
  it.each([
    ["Primeval Forest area", ["talon"]],
    ["Catacombs F2 · King's Chamber", ["crypt_lord"]],
    ["Whistlewind Cliff Plains B3 · Abandone", ["sb_ignis", "falk"]],
    ["Pumpkin Patch area", ["harlock"]],
  ])("%s", (query, expected) => {
    expect(ids(query)).toEqual(expected);
  });
});

describe("ทั้ง 52 แถวในหน้าต่าง Boss Race", () => {
  // จุดที่มีบอสหลายตัวใช้ร่วมกัน (หุ่นในโรงหุ่น) แยกจากชื่อสถานที่อย่างเดียวไม่ได้
  const sharing = (location: string) => race.filter((r) => r.location === location).map((r) => r.boss);

  it.each(race)("$location -> $boss อยู่บนสุด", ({ boss, location }) => {
    const group = sharing(location);
    expect(ids(location).slice(0, group.length).sort()).toEqual([...group].sort());
    expect(ids(location)).toContain(boss);
  });

  it.each(race)("ชื่อบอส $name", ({ boss, name }) => {
    expect(ids(name)[0]).toBe(boss);
  });

  it("เลเวลตรงกับข้อมูล", () => {
    for (const row of race) expect(BOSSES.find((b) => b.id === row.boss)?.lv, row.boss).toBe(row.level);
  });
});

describe("พิมพ์ไม่เป๊ะ", () => {
  it.each([
    ["Glowshroom Forest B3 · Forest Moon S…", "sb_raven"],
    ["Whistlewind Cliff Plains B3 · Abandone…", "sb_ignis"],
    ["Whistlewind Cliff Plains B3 Abandone", "sb_ignis"],
    ["Nightbloom Hill B2 Old Battlefield", "sb_ivy"],
    ["Primeval Forest B2 Giant Fern Gorge", "sb_gorm"],
    ["Temple District B2 Clock Tower Square", "sb_lumen3"],
    ["  lake island AREA  ", "orla"],
  ])("%s", (query, expected) => {
    expect(ids(query)[0]).toBe(expected);
  });
});

describe("ภาษาไทย", () => {
  it.each([
    ["อิกนิส", "sb_ignis"],
    ["ทางลงไร่ฟักทอง", "harlock"],
    ["ผาหินแดง", "sb_gareth"],
    ["ย่านผาหินแดง", "bartho"],
    ["ย่านวิหาร", "sb_severin"],
  ])("%s", (query, expected) => {
    expect(ids(query)[0]).toBe(expected);
  });
});

describe("แถวจากหน้าต่างแข่งล่าบอสภาษาไทย", () => {
  // จุดในโรงหุ่นมีบอสหลายตัวใช้ร่วมกัน จึงนับว่าถูกถ้าอยู่ในกลุ่มบนสุด
  it.each([
    ["ย่านหนองพิษป่าชายเลน", ["oswin"]],
    ["โรงหุ่นใต้วิหาร ชั้น 1 · ห้องขัง", ["sb_puppet2", "sb_puppet3"]],
    ["เกาะกลางทะเลสาบ", ["sb_nocturne"]],
    ["ป่าเห็ดเรืองแสง B3 · บ่อน้ำจันทร์กลางป่า", ["sb_raven"]],
    ["ผาหินแดง", ["sb_gareth"]],
    ["ทะเลสาบไข่มังกร", ["dragon_mother"]],
    ["โรงหุ่นใต้วิหาร ชั้น 2 · โต๊ะช่าง", ["sb_puppet4", "sb_puppet5", "sb_puppet6"]],
    ["เนินดอกไม้กลางคืน B2 · สนามรบเก่ากลางทุ่ง", ["sb_ivy"]],
  ])("%s", (query, group) => {
    expect(ids(query).slice(0, group.length).sort()).toEqual(group);
  });
});

describe("การเลือกบอสอัตโนมัติระหว่างพิมพ์", () => {
  it.each([
    ["Lake Island area", "orla"],
    ["Lake Island", "sb_nocturne"],
    ["Red Rock Cliffs area", "bartho"],
    ["Temple District area", "casper"],
  ])("%s -> %s", (query, expected) => {
    expect(type(query).bossId).toBe(expected);
  });

  it("ไม่เจออะไรเลย: คงตัวที่เลือกไว้", () => {
    const before = { bossId: "talon", mapIndex: 2 };
    expect(selectAfterSearch([], before, "zzzz", true)).toEqual(before);
  });

  it("กดชิปภูมิภาค: ไม่ดึงออกจากบอสที่ผู้ใช้กดเลือก", () => {
    const results = searchBosses(BOSSES, "Lake Island area", "high");
    const picked = { bossId: "sb_nocturne", mapIndex: 0 };
    expect(selectAfterSearch(results, picked, "Lake Island area", false).bossId).toBe("sb_nocturne");
  });
});
