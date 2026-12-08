"use client";

import { useRef, useState } from "react";
import QuickEntryForm from "./QuickEntryForm";
import ScreenshotImport from "./ScreenshotImport";

type Tab = "type" | "image";

const TABS: readonly (readonly [Tab, string])[] = [
  ["type", "พิมพ์เร็ว"],
  ["image", "วางภาพแคป"],
];

/** ปุ่มและหน้าต่างใส่เวลาบอสหลายตัว; กด Ctrl+V เป็นภาพที่ไหนก็เปิดแท็บภาพให้ */
export default function TimeEntry() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>("type");

  function open(next: Tab) {
    setTab(next);
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    if (next === "type") requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>("[data-focus]")?.focus());
  }

  return (
    <>
      <button type="button" className="entry-btn" onClick={() => open(tab)}>
        ใส่เวลาบอส
      </button>
      <dialog
        ref={dialog}
        className="entry"
        aria-label="ใส่เวลาบอส"
        // คลิกพื้นมืดรอบกล่องเพื่อปิด
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="entry-box">
          <div className="entry-head">
            <div className="chips" role="group" aria-label="วิธีใส่เวลา">
              {TABS.map(([id, label]) => (
                <button key={id} type="button" className="chip" aria-pressed={tab === id} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="chip" onClick={() => dialog.current?.close()}>
              ปิด
            </button>
          </div>
          {/* ซ่อนแทนการถอดออก: สลับแท็บแล้วของที่ค้างไว้ไม่หาย */}
          <div hidden={tab !== "type"}>
            <QuickEntryForm />
          </div>
          <div hidden={tab !== "image"}>
            <ScreenshotImport onImage={() => open("image")} />
          </div>
        </div>
      </dialog>
    </>
  );
}
