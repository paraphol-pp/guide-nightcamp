import type { ReactNode } from "react";
import { useText } from "@/lib/lang-store";
import { storedSetting } from "@/lib/stored-setting";

const setting = storedSetting("nightcamp-map-info", ["open", "closed"], () => "open", "open");

/** แผงด้านข้างที่สไลด์ย่อ/ขยายได้บนจอคอม (จอมือถือแสดงเนื้อหาเสมอ) */
export default function InfoPanel({ children }: { children: ReactNode }) {
  const open = setting.use() === "open";
  const { panel } = useText();

  return (
    <aside className={open ? "d-info" : "d-info closed"} aria-label={panel.title}>
      <button
        type="button"
        className="info-toggle"
        aria-expanded={open}
        aria-controls="map-info"
        onClick={() => setting.set(open ? "closed" : "open")}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d={open ? "M15 3v18M8 9l3 3-3 3" : "M15 3v18M10 15l-3-3 3-3"} />
        </svg>
        <span className="info-title">{panel.title}</span>
        <span className="info-action">{open ? panel.collapse : panel.expand}</span>
      </button>
      <div id="map-info" className="info-body">
        {children}
      </div>
    </aside>
  );
}
