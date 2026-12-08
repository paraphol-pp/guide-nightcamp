// เทียบข้อมูลและผลค้นหากับเว็บเดิม (data.js, data-en.js, app.js ในโฟลเดอร์แม่)
// ถ้าลบไฟล์เดิมทิ้งแล้ว ชุดนี้จะถูกข้ามไป
import { existsSync, readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { BOSSES, MAPS } from "@/data";
import { ALIAS } from "@/data/aliases";
import { REGIONS, REGION_ORDER, ZOOM } from "@/data/regions";
import type { Boss } from "@/data/types";
import { findBosses, searchBosses, type RegionFilter } from "./search";

const file = (name: string) => new URL(`../../../${name}`, import.meta.url);
const hasOriginal = ["data.js", "data-en.js", "app.js"].every((f) => existsSync(file(f)));

interface Original {
  MAPS: unknown;
  BOSSES: Boss[];
  REGIONS: unknown;
  REG_ORDER: unknown;
  ZOOM: unknown;
  ALIAS: unknown;
  filt: string;
  match(boss: Boss, query: string): { focus: number } | null;
  passFilter(boss: Boss): boolean;
  pieceSearch(query: string): { b: Boss; m: { focus: number } }[];
}

function loadOriginal(): Original {
  const element = () => ({
    innerHTML: "",
    textContent: "",
    value: "",
    setAttribute() {},
    appendChild() {},
    addEventListener() {},
  });
  const context = createContext({
    document: { getElementById: element, querySelector: element, createElement: element },
    window: { innerWidth: 1200 },
  });
  for (const name of ["data.js", "data-en.js", "app.js"]) runInContext(readFileSync(file(name), "utf8"), context);
  return context as unknown as Original;
}

/** ค่าจาก vm เป็นคนละ realm: แปลงเป็น JSON ก่อนเทียบ */
const plain = (value: unknown) => JSON.parse(JSON.stringify(value));

describe.skipIf(!hasOriginal)("ตรงกับเว็บเดิม", () => {
  const original = hasOriginal ? loadOriginal() : (undefined as unknown as Original);

  it("ข้อมูลทุกค่าเหมือนเดิม", () => {
    expect(plain(MAPS)).toEqual(plain(original.MAPS));
    expect(plain(BOSSES)).toEqual(plain(original.BOSSES));
    expect(plain({ REGIONS, REGION_ORDER, ZOOM, ALIAS })).toEqual(
      plain({
        REGIONS: original.REGIONS,
        REGION_ORDER: original.REG_ORDER,
        ZOOM: original.ZOOM,
        ALIAS: original.ALIAS,
      }),
    );
  });

  it("ผลค้นหาเหมือนเดิมสำหรับชื่อบอส แมพ ย่าน ภูมิภาค เลเวล และคำที่พิมพ์ไม่ครบ", () => {
    const words = new Set<string>(["", "x", "zzzz", "puppet", "frog queen", "Rowan · Migrant Road"]);
    for (const b of BOSSES) [b.en, b.th, `Lv ${b.lv}`, String(b.lv), `${b.en} · ${b.maps[0]?.en ?? "?"}`].forEach((w) => words.add(w));
    for (const m of MAPS) [m.th, m.en, m.via, ...m.zones, ...m.zonesEn, `ย่าน${m.th}`, `${m.en} area`].forEach((w) => words.add(w));
    for (const r of Object.values(REGIONS)) [r.tab, r.en].forEach((w) => words.add(w));
    for (const w of [...words]) [3, 6, 11].forEach((n) => words.add(w.slice(0, n)));

    // ตัวกรองภูมิภาคเทียบแค่บางคำ (ทุกคำที่ 10) ให้เทสต์ไม่ช้า
    const filters: RegionFilter[] = ["all", "woods", "high", "bell", "none"];
    const sample = [...words].filter((_, i) => i % 10 === 0);
    const differences: string[] = [];
    let compared = 0;
    for (const filter of filters) {
      original.filt = filter;
      for (const query of filter === "all" ? words : sample) {
        let expected = original.BOSSES.filter((b) => original.passFilter(b)).flatMap((b) => {
          const m = original.match(b, query);
          return m ? [`${b.id}:${m.focus}`] : [];
        });
        if (!expected.length && query) expected = original.pieceSearch(query).map((s) => `${s.b.id}:${s.m.focus}`);

        const actual = findBosses(BOSSES, query, filter).map((r) => `${r.boss.id}:${r.focus}`);
        const ranked = searchBosses(BOSSES, query, filter).map((r) => `${r.boss.id}:${r.focus}`);
        compared++;
        // การจัดอันดับใหม่สลับลำดับได้ แต่ห้ามเพิ่มหรือตัดผลลัพธ์
        if (actual.join() !== expected.join() || [...ranked].sort().join() !== [...expected].sort().join()) {
          differences.push(`[${filter}] "${query}": เดิม ${expected.join()} / ใหม่ ${actual.join()}`);
        }
      }
    }
    expect(differences.slice(0, 10)).toEqual([]);
    expect(compared).toBeGreaterThan(4000); // กันชุดคำค้นว่างโดยไม่รู้ตัว
  }, 60_000);
});
