import { describe, expect, it } from "vitest";
import { largestBrightBox, type Box } from "./window-crop";

/** ภาพพื้นมืด มีสี่เหลี่ยมขาวตามที่ให้ */
function image(width: number, height: number, whites: Box[]) {
  const data = new Uint8ClampedArray(width * height * 4).fill(40);
  for (const box of whites) {
    for (let y = box.y; y < box.y + box.height; y++) {
      data.fill(250, (y * width + box.x) * 4, (y * width + box.x + box.width) * 4);
    }
  }
  return data;
}

describe("หาพื้นขาวของหน้าต่าง", () => {
  it("เลือกก้อนใหญ่สุด ไม่สนจุดขาวเล็ก ๆ รอบ ๆ", () => {
    const window = { x: 10, y: 5, width: 40, height: 20 };
    const data = image(80, 40, [{ x: 0, y: 0, width: 3, height: 3 }, window, { x: 60, y: 30, width: 8, height: 4 }]);
    expect(largestBrightBox(data, 80, 40)).toEqual(window);
  });

  it("ไม่มีพื้นสว่างเลย", () => {
    expect(largestBrightBox(image(10, 10, []), 10, 10)).toBeNull();
  });
});
