import { formatClock, formatCountdown, timerStatus, type TimerStatus } from "@/lib/timer";
import { useNow } from "@/lib/timer-store";

function describe(status: TimerStatus, spawnAt: number): string {
  switch (status.phase) {
    case "waiting":
      return `เกิดในอีก ${formatCountdown(status.remaining)} (${formatClock(spawnAt)})`;
    case "racing":
      return `กำลังแข่ง เหลือ ${formatCountdown(status.remaining)}`;
    case "next":
      return `รอบถัดไปประมาณ ${formatClock(status.from)}–${formatClock(status.to)}`;
    case "expired":
      return "เวลาเก่าแล้ว ดูในเกมอีกครั้ง";
  }
}

/** สถานะเวลาที่นับถอยหลังสด (aria-live=off กันโปรแกรมอ่านจอประกาศทุกวินาที) */
export default function TimerText({ spawnAt }: { spawnAt: number }) {
  const now = useNow();
  if (!now) return null;

  const status = timerStatus(spawnAt, now);
  return (
    <span className={`t-${status.phase}`} aria-live="off">
      {describe(status, spawnAt)}
    </span>
  );
}
