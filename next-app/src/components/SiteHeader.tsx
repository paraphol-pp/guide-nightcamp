"use client";

import { useEffect } from "react";
import { setLang, useLang } from "@/lib/lang-store";
import { TEXT, type Lang } from "@/lib/text";
import TimeEntry from "./TimeEntry";

const LANGUAGES: readonly (readonly [Lang, string])[] = [
  ["th", "ไทย"],
  ["en", "EN"],
];

export default function SiteHeader({ total, withMap }: { total: number; withMap: number }) {
  const lang = useLang();
  const t = TEXT[lang];

  // ให้ฟอนต์ การตัดคำ และโปรแกรมอ่านจอ ตรงกับภาษาที่เลือก
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <header className="top rise">
      {/* React ย้ายไปไว้ใน <head> ให้เอง (ไม่ใส่ title ใน metadata ไม่งั้น Next เขียนทับกลับ) */}
      <title>{t.pageTitle}</title>
      <div>
        <div className="mono-label">Night Camp · Boss Locator</div>
        <h1>{t.header.heading}</h1>
      </div>
      <p className="sub">{t.header.intro(total, withMap)}</p>
      <TimeEntry />
      <div className="chips" role="group" aria-label="ภาษา / Language">
        {LANGUAGES.map(([id, label]) => (
          <button key={id} type="button" className="chip" lang={id} aria-pressed={lang === id} onClick={() => setLang(id)}>
            {label}
          </button>
        ))}
      </div>
      <span className="pill">
        <span className="dot" />
        {t.header.pill}
      </span>
    </header>
  );
}
