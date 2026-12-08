// คัดลอกไฟล์ตัวอ่านภาพจาก node_modules ไป public/ocr เพื่อให้เว็บเสิร์ฟเอง (ไม่พึ่ง CDN)
// รันอัตโนมัติก่อน npm run dev และ npm run build
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const target = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "ocr");
const packageDir = (name) => dirname(require.resolve(`${name}/package.json`));

const files = [
  join(packageDir("tesseract.js"), "dist", "worker.min.js"),
  // เบราว์เซอร์จะเลือกโหลดไฟล์เดียวตามความสามารถของเครื่อง
  ...["", "-simd", "-relaxedsimd"].map((kind) =>
    join(packageDir("tesseract.js-core"), `tesseract-core${kind}-lstm.wasm.js`),
  ),
  ...["eng", "tha"].map((lang) =>
    join(packageDir(`@tesseract.js-data/${lang}`), "4.0.0_best_int", `${lang}.traineddata.gz`),
  ),
];

mkdirSync(target, { recursive: true });
for (const file of files) copyFileSync(file, join(target, basename(file)));
console.log(`คัดลอกไฟล์ตัวอ่านภาพ ${files.length} ไฟล์ไป public/ocr`);
