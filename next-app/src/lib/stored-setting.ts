// ค่าที่ผู้ใช้เลือกและจำไว้ใน localStorage (หน้า static ที่สร้างไว้ล่วงหน้าใช้ serverValue)
import { useSyncExternalStore } from "react";

export function storedSetting<T extends string>(key: string, values: readonly T[], fallback: () => T, serverValue: T) {
  const listeners = new Set<() => void>();
  let cache: T | null = null;

  function read(): T {
    if (cache) return cache;
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(key);
    } catch {
      // เบราว์เซอร์ปิด storage ไว้
    }
    cache = values.find((value) => value === saved) ?? fallback();
    return cache;
  }

  function set(value: T): void {
    cache = value;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // จำไม่ได้ก็ยังสลับได้จนกว่าจะปิดหน้า
    }
    listeners.forEach((notify) => notify());
  }

  function subscribe(notify: () => void) {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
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

  const use = (): T => useSyncExternalStore(subscribe, read, () => serverValue);

  return { set, use };
}
