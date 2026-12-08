import { useText } from "@/lib/lang-store";
import type { Text } from "@/lib/text";
import { formatClock, formatCountdown, timerStatus, type TimerStatus } from "@/lib/timer";
import { useNow } from "@/lib/timer-store";

function describe(status: TimerStatus, spawnAt: number, timer: Text["timer"]): string {
  switch (status.phase) {
    case "waiting":
      return timer.waiting(formatCountdown(status.remaining), formatClock(spawnAt));
    case "racing":
      return timer.racing(formatCountdown(status.remaining));
    case "next":
      return timer.next(formatClock(status.from), formatClock(status.to));
    case "expired":
      return timer.expired;
  }
}

/** สถานะเวลาที่นับถอยหลังสด (aria-live=off กันโปรแกรมอ่านจอประกาศทุกวินาที) */
export default function TimerText({ spawnAt }: { spawnAt: number }) {
  const now = useNow();
  const { timer } = useText();
  if (!now) return null;

  const status = timerStatus(spawnAt, now);
  return (
    <span className={`t-${status.phase}`} aria-live="off">
      {describe(status, spawnAt, timer)}
    </span>
  );
}
