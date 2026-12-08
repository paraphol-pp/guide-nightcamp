import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // สร้างเป็นไฟล์ static ล้วน (โฟลเดอร์ out/) ไม่มี server หรือ API
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
