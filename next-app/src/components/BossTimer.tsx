import { useState, type FormEvent } from "react";
import { GAP_MINUTES, ROUND_MINUTES, spawnFromClock, spawnFromMinutesLeft } from "@/lib/timer";
import { setTimer, useTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

/** กรอกเวลาที่เห็นในหน้าต่างแข่งล่าบอส แล้วนับถอยหลังให้ */
export default function BossTimer({ bossId }: { bossId: string }) {
  const spawnAt = useTimers()[bossId];
  const [clock, setClock] = useState("");
  const [left, setLeft] = useState("");
  const [error, setError] = useState("");

  function save(event: FormEvent, time: number | null, problem: string) {
    event.preventDefault();
    if (time === null) return setError(problem);
    setTimer(bossId, time);
    setClock("");
    setLeft("");
    setError("");
  }

  return (
    <div className="timer">
      <div className="mono-label">
        เวลาบอส · แข่ง {ROUND_MINUTES} นาที · เกิดทุก {GAP_MINUTES.min}–{GAP_MINUTES.max} นาที
      </div>
      {spawnAt !== undefined && (
        <div className="timer-now">
          <b>
            <TimerText spawnAt={spawnAt} />
          </b>
          <button type="button" className="chip" onClick={() => setTimer(bossId, null)}>
            ล้างเวลา
          </button>
        </div>
      )}
      <div className="timer-forms">
        <form onSubmit={(e) => save(e, spawnFromClock(clock, Date.now()), "ใส่เวลาแบบ 23:11")}>
          <label>
            เกิดเวลา
            <input inputMode="numeric" placeholder="23:11" value={clock} onChange={(e) => setClock(e.target.value)} />
          </label>
          <button type="submit" className="chip">
            จับเวลา
          </button>
        </form>
        <form
          onSubmit={(e) =>
            save(e, spawnFromMinutesLeft(left, Date.now()), `ใส่จำนวนนาที 1–${ROUND_MINUTES}`)
          }
        >
          <label>
            กำลังแข่ง เหลือ
            <input inputMode="numeric" placeholder="26" value={left} onChange={(e) => setLeft(e.target.value)} />
            นาที
          </label>
          <button type="submit" className="chip">
            จับเวลา
          </button>
        </form>
      </div>
      {error && (
        <div className="timer-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
