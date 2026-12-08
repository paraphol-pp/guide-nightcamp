import type { Region, RegionId } from "./types";

/**
 * ภาพแผนที่ภูมิภาคที่ใช้แสดงจริง (พื้นหลังโปร่งใส ไม่มี UI ของเกม ตัดขอบพอดีช่อง)
 * ฟิลด์ img/w/h ใน regions.ts ยังเป็นภาพแคปชุดเดิมที่ตรงกับเว็บ static จึงไม่ได้แก้ค่า
 */
export type RegionArt = Pick<Region, "img" | "h" | "ref" | "sx" | "sy" | "rx" | "ry"> & {
  /** ใช้เมื่อมุมซ้ายล่างมีช่องแผนที่อยู่: วางคำอธิบายวงที่มุมว่างแทน */
  legend?: "top-left" | "bottom-right";
};

/** ระบบพิกัดของวงแดง: ทุกภาพกว้างเท่านี้ ส่วนสูง (h) ตามรูปทรงของภูมิภาค */
export const ART_WIDTH = 893;

export const REGION_ART: Readonly<Record<RegionId, RegionArt>> = {
  woods: { img: "img/map-woods.webp", h: 572, ref: [45.2, 50, 402.6, 285.8], sx: 9.153, sy: 5.935, rx: 44, ry: 30 },
  south: { img: "img/map-south.webp", h: 573, ref: [32, 50, 282.5, 286.7], sx: 9.111, sy: 6.079, rx: 56, ry: 41, legend: "bottom-right" },
  high: { img: "img/map-high.webp", h: 572, ref: [44, 36.96, 391.8, 206.8], sx: 9.112, sy: 6.062, rx: 56, ry: 40 },
  north: { img: "img/map-north.webp", h: 383, ref: [36.29, 57.45, 321.8, 237], sx: 9.093, sy: 6.089, rx: 65, ry: 47 },
  bell: { img: "img/map-bell.webp", h: 516, ref: [30.8, 60.43, 273.6, 319.1], sx: 9.007, sy: 5.846, rx: 93, ry: 66, legend: "top-left" },
};
