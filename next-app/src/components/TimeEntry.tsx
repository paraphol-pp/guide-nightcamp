"use client";

import { useRef, useState } from "react";
import { useText } from "@/lib/lang-store";
import QuickEntryForm from "./QuickEntryForm";
import ScreenshotImport from "./ScreenshotImport";

type Tab = "type" | "image";

/** ปุ่มและหน้าต่างใส่เวลาบอสหลายตัว; กด Ctrl+V เป็นภาพที่ไหนก็เปิดแท็บภาพให้ */
export default function TimeEntry() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>("type");
  const { entry } = useText();
  const tabs: readonly (readonly [Tab, string])[] = [
    ["type", entry.quickTab],
    ["image", entry.imageTab],
  ];

  function open(next: Tab) {
    setTab(next);
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    if (next === "type") requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>("[data-focus]")?.focus());
  }

  return (
    <>
      <button type="button" className="entry-btn" onClick={() => open(tab)}>
        {entry.open}
      </button>
      <dialog
        ref={dialog}
        className="entry"
        aria-label={entry.open}
        // คลิกพื้นมืดรอบกล่องเพื่อปิด
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="entry-box">
          <div className="entry-head">
            <div className="chips" role="group" aria-label={entry.methods}>
              {tabs.map(([id, label]) => (
                <button key={id} type="button" className="chip" aria-pressed={tab === id} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="chip" onClick={() => dialog.current?.close()}>
              {entry.close}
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
