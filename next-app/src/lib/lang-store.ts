// ภาษาที่ผู้ใช้เลือก เก็บใน localStorage; หน้า static ที่สร้างไว้ล่วงหน้าเป็นภาษาไทยเสมอ
import { useSyncExternalStore } from "react";
import { defaultLang, TEXT, type Lang, type Text } from "./text";

const KEY = "nightcamp-lang";
const listeners = new Set<() => void>();
let cache: Lang | null = null;

function read(): Lang {
  if (cache) return cache;
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(KEY);
  } catch {
    // เบราว์เซอร์ปิด storage ไว้
  }
  cache = saved === "th" || saved === "en" ? saved : defaultLang(navigator.languages);
  return cache;
}

export function setLang(lang: Lang): void {
  cache = lang;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    // จำไม่ได้ก็ยังสลับได้จนกว่าจะปิดหน้า
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    cache = null;
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export const useLang = (): Lang => useSyncExternalStore(subscribe, read, () => "th" as const);

export const useText = (): Text => TEXT[useLang()];
