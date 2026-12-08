import { useState, type FormEvent } from "react";
import { useText } from "@/lib/lang-store";
import { GAP_MINUTES, ROUND_MINUTES, spawnFromClock, spawnFromMinutesLeft } from "@/lib/timer";
import { setTimer, useTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

/** กรอกเวลาที่เห็นในหน้าต่างแข่งล่าบอส แล้วนับถอยหลังให้ */
export default function BossTimer({ bossId }: { bossId: string }) {
  const spawnAt = useTimers()[bossId];
  const { timer } = useText();
  const [clock, setClock] = useState("");
  const [left, setLeft] = useState("");
  const [error, setError] = useState<"clock" | "minutes" | null>(null);

  function save(event: FormEvent, time: number | null, problem: "clock" | "minutes") {
    event.preventDefault();
    if (time === null) return setError(problem);
    setTimer(bossId, time);
    setClock("");
    setLeft("");
    setError(null);
  }

  return (
    <div className="timer">
      <div className="mono-label">{timer.title(ROUND_MINUTES, GAP_MINUTES.min, GAP_MINUTES.max)}</div>
      {spawnAt !== undefined && (
        <div className="timer-now">
          <b>
            <TimerText spawnAt={spawnAt} />
          </b>
          <button type="button" className="chip" onClick={() => setTimer(bossId, null)}>
            {timer.clear}
          </button>
        </div>
      )}
      <div className="timer-forms">
        <form onSubmit={(e) => save(e, spawnFromClock(clock, Date.now()), "clock")}>
          <label>
            {timer.spawnsAt}
            <input inputMode="numeric" placeholder="23:11" value={clock} onChange={(e) => setClock(e.target.value)} />
          </label>
          <button type="submit" className="chip">
            {timer.start}
          </button>
        </form>
        <form onSubmit={(e) => save(e, spawnFromMinutesLeft(left, Date.now()), "minutes")}>
          <label>
            {timer.racingLeft}
            <input inputMode="numeric" placeholder="26" value={left} onChange={(e) => setLeft(e.target.value)} />
            {timer.unit}
          </label>
          <button type="submit" className="chip">
            {timer.start}
          </button>
        </form>
      </div>
      {error && (
        <div className="timer-error" role="alert">
          {error === "clock" ? timer.badClock : timer.badMinutes(ROUND_MINUTES)}
        </div>
      )}
    </div>
  );
}
