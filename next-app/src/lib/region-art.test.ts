import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAPS } from "@/data";
import { ART_WIDTH, REGION_ART } from "@/data/region-art";
import { mapPosition } from "./display";

describe("ภาพแผนที่ชุดใหม่", () => {
  it("มีไฟล์ภาพครบทุกภูมิภาค", () => {
    for (const { img } of Object.values(REGION_ART)) expect(existsSync(`public/${img}`), img).toBe(true);
  });

  it("วงแดงของทุกแมพอยู่ในภาพทั้งวง", () => {
    for (const map of MAPS) {
      const art = REGION_ART[map.region];
      const { x, y } = mapPosition(art, map);
      // วงที่เลือกใหญ่กว่าวงปกติ 4 หน่วย
      expect(x - art.rx - 4, map.id).toBeGreaterThanOrEqual(0);
      expect(x + art.rx + 4, map.id).toBeLessThanOrEqual(ART_WIDTH);
      expect(y - art.ry - 4, map.id).toBeGreaterThanOrEqual(0);
      expect(y + art.ry + 4, map.id).toBeLessThanOrEqual(art.h);
    }
  });
});
