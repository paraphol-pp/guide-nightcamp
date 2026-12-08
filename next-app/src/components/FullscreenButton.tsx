import { useSyncExternalStore, type RefObject } from "react";
import { useText } from "@/lib/lang-store";

function subscribe(notify: () => void) {
  document.addEventListener("fullscreenchange", notify);
  return () => document.removeEventListener("fullscreenchange", notify);
}

/** ขยายแผนที่เต็มจอ (ปุ่มแสดงเฉพาะจอคอม; ออกด้วย Esc ได้) */
export default function FullscreenButton({ target }: { target: RefObject<HTMLElement | null> }) {
  const active = useSyncExternalStore(
    subscribe,
    () => document.fullscreenElement !== null,
    () => false,
  );
  const { figure } = useText();

  function toggle() {
    const request = document.fullscreenElement ? document.exitFullscreen() : target.current?.requestFullscreen();
    // เบราว์เซอร์ไม่ยอมให้เต็มจอ: อยู่หน้าเดิมต่อ
    request?.catch(() => {});
  }

  return (
    <button type="button" className="chip full-btn" onClick={toggle}>
      {active ? figure.exitFullscreen : figure.fullscreen}
    </button>
  );
}
