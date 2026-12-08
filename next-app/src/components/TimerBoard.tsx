import { BOSSES } from "@/data";
import { bossName } from "@/lib/display";
import { timerOrder } from "@/lib/timer";
import { useNow, useTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

/** บอสที่จับเวลาไว้ เรียงตามความเร่งด่วน (ไม่แสดงถ้ายังไม่ได้จับเวลา) */
export default function TimerBoard({ onPick }: { onPick: (bossId: string) => void }) {
  const timers = useTimers();
  const now = useNow();
  const tracked = BOSSES.filter((b) => timers[b.id] !== undefined).sort(
    (a, b) => timerOrder(timers[a.id], now) - timerOrder(timers[b.id], now),
  );
  if (!tracked.length) return null;

  return (
    <section className="board" aria-label="บอสที่จับเวลาไว้">
      <span className="mono-label">จับเวลาไว้</span>
      {tracked.map((boss) => (
        <button key={boss.id} type="button" className="chip" onClick={() => onPick(boss.id)}>
          <b>{bossName(boss)}</b> <TimerText spawnAt={timers[boss.id]} />
        </button>
      ))}
    </section>
  );
}
