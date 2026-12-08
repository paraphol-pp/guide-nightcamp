// เก็บเวลาที่กรอกไว้ใน localStorage ของเบราว์เซอร์นี้ (ไม่มี backend)
import { useSyncExternalStore } from "react";
import { parseTimers, type Timers } from "./timer";

const KEY = "nightcamp-boss-timers";
const EMPTY: Timers = {};
const listeners = new Set<() => void>();
let cache: Timers | null = null;

function read(): Timers {
  if (cache) return cache;
  try {
    cache = parseTimers(window.localStorage.getItem(KEY), Date.now());
  } catch {
    cache = EMPTY; // เบราว์เซอร์ปิด storage ไว้
  }
  return cache;
}

/** ตั้ง (หรือลบเมื่อเป็น null) เวลาหลายตัวพร้อมกัน */
export function setTimers(changes: Readonly<Record<string, number | null>>): void {
  const next: Record<string, number> = { ...read() };
  for (const [bossId, spawnAt] of Object.entries(changes)) {
    if (spawnAt === null) delete next[bossId];
    else next[bossId] = spawnAt;
  }
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // เก็บไม่ได้ก็ยังใช้ได้จนกว่าจะปิดหน้า
  }
  listeners.forEach((notify) => notify());
}

export const setTimer = (bossId: string, spawnAt: number | null): void => setTimers({ [bossId]: spawnAt });

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    cache = null; // อีกแท็บแก้ค่า
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

function subscribeClock(notify: () => void) {
  const id = window.setInterval(notify, 500);
  return () => window.clearInterval(id);
}

export const useTimers = (): Timers => useSyncExternalStore(subscribe, read, () => EMPTY);

/** เวลาปัจจุบัน (ละเอียดระดับวินาที); 0 ระหว่างสร้างหน้า static */
export const useNow = (): number =>
  useSyncExternalStore(
    subscribeClock,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => 0,
  );
