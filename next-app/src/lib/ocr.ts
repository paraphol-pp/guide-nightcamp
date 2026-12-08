// อ่านข้อความจากภาพในเบราว์เซอร์ด้วย tesseract.js
// ไฟล์ทั้งหมดอยู่ใน public/ocr (ไม่โหลดจากเว็บภายนอก) และภาพไม่ถูกส่งออกจากเครื่อง
import type { Worker } from "tesseract.js";
import { largestBrightBox, type Box } from "./window-crop";

/** ความกว้างที่ใช้หาหน้าต่าง */
const SAMPLE_WIDTH = 640;
/** ครอปเฉพาะเมื่อพื้นขาวกินพื้นที่ภาพอย่างน้อยเท่านี้ */
const MIN_WINDOW_AREA = 0.1;
/** ตัวหนังสือในเกมเล็ก ขยายภาพก่อนอ่านให้กว้างประมาณนี้ (ไม่เกิน 3 เท่า) */
const TARGET_WIDTH = 2700;

let worker: Promise<Worker> | null = null;

async function startWorker(): Promise<Worker> {
  const { createWorker, OEM, PSM } = await import("tesseract.js");
  const dir = new URL("ocr", window.location.href).href;
  const probe = await fetch(`${dir}/worker.min.js`, { method: "HEAD" });
  if (!probe.ok) throw new Error("ไม่พบไฟล์ตัวอ่านภาพ (public/ocr) ให้ปิดแล้วเปิด npm run dev ใหม่");

  const started = await new Promise<Worker>((resolve, reject) => {
    createWorker(["tha", "eng"], OEM.LSTM_ONLY, {
      workerPath: `${dir}/worker.min.js`,
      corePath: dir,
      langPath: dir,
      // ถ้าไม่ดักตรงนี้ ไลบรารีจะค้างเงียบเมื่อโหลดไฟล์ภาษาไม่สำเร็จ
      errorHandler: (error) => reject(new Error(String(error))),
    }).then(resolve, reject);
  });
  await started.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK, preserve_interword_spaces: "1" });
  return started;
}

function draw(source: ImageBitmap, from: Box, width: number, height: number, filter = "none") {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("เบราว์เซอร์นี้อ่านภาพไม่ได้");
  context.imageSmoothingQuality = "high";
  context.filter = filter;
  context.drawImage(source, from.x, from.y, from.width, from.height, 0, 0, width, height);
  return { canvas, context };
}

/** กรอบของหน้าต่างในภาพ (พิกัดของภาพจริง); ไม่เจอชัด ๆ ก็ใช้ทั้งภาพ */
function findWindow(image: ImageBitmap): Box {
  const whole = { x: 0, y: 0, width: image.width, height: image.height };
  const ratio = Math.min(1, SAMPLE_WIDTH / image.width);
  const width = Math.max(1, Math.round(image.width * ratio));
  const height = Math.max(1, Math.round(image.height * ratio));
  const { context } = draw(image, whole, width, height);

  const box = largestBrightBox(context.getImageData(0, 0, width, height).data, width, height);
  if (!box || box.width * box.height < width * height * MIN_WINDOW_AREA) return whole;

  const x = Math.max(0, Math.floor(box.x / ratio) - 4);
  const y = Math.max(0, Math.floor(box.y / ratio) - 4);
  return {
    x,
    y,
    width: Math.min(image.width - x, Math.ceil(box.width / ratio) + 8),
    height: Math.min(image.height - y, Math.ceil(box.height / ratio) + 8),
  };
}

export async function readImageText(file: Blob): Promise<string> {
  worker ??= startWorker().catch((error: unknown) => {
    worker = null; // ให้ลองใหม่ได้
    throw error;
  });
  const ready = await worker;

  const image = await createImageBitmap(file);
  const box = findWindow(image);
  const scale = Math.max(1, Math.min(3, TARGET_WIDTH / box.width));
  const { canvas } = draw(image, box, Math.round(box.width * scale), Math.round(box.height * scale), "grayscale(1)");
  image.close();

  const { data } = await ready.recognize(canvas);
  return data.text;
}
