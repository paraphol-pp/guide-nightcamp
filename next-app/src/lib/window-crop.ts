// หาพื้นขาวของหน้าต่างในเกม เพื่อครอปก่อนอ่านข้อความ (กรณีแคปมาทั้งจอ)

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** กรอบของพื้นที่สว่างที่ต่อเนื่องกันและใหญ่ที่สุด; rgba = ข้อมูลจาก canvas getImageData */
export function largestBrightBox(rgba: Uint8ClampedArray, width: number, height: number, threshold = 215): Box | null {
  const size = width * height;
  const bright = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    const p = i * 4;
    bright[i] = rgba[p] >= threshold && rgba[p + 1] >= threshold && rgba[p + 2] >= threshold ? 1 : 0;
  }

  const stack = new Int32Array(size);
  let best: Box | null = null;
  let bestPixels = 0;

  for (let start = 0; start < size; start++) {
    if (!bright[start]) continue;
    let top = 0;
    let pixels = 0;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    const visit = (i: number) => {
      if (!bright[i]) return;
      bright[i] = 0;
      stack[top++] = i;
    };

    visit(start);
    while (top) {
      const i = stack[--top];
      const x = i % width;
      const y = (i - x) / width;
      pixels++;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      if (x > 0) visit(i - 1);
      if (x < width - 1) visit(i + 1);
      if (y > 0) visit(i - width);
      if (y < height - 1) visit(i + width);
    }

    if (pixels > bestPixels) {
      bestPixels = pixels;
      best = { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
    }
  }
  return best;
}
