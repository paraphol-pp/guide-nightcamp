import { useRef, useState, type FormEvent } from "react";
import { BOSSES } from "@/data";
import type { Boss } from "@/data/types";
import { bossName } from "@/lib/display";
import { parseQuickEntry, type TimeKind } from "@/lib/quick-entry";
import { formatClock, ROUND_MINUTES } from "@/lib/timer";
import { setTimer, useNow, useTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

const PROBLEMS = {
  empty: `พิมพ์ชื่อบอสหรือสถานที่ เว้นวรรค ตามด้วยเวลา แล้วกด Enter (1–${ROUND_MINUTES} = นาทีที่เหลือ, 23:11 = เวลาเกิด)`,
  "no-time": `ใส่เวลาต่อท้าย: นาทีที่เหลือ (1–${ROUND_MINUTES}) หรือเวลาเกิดแบบ 23:11`,
  "bad-time": `เวลาไม่ถูกต้อง: นาทีที่เหลือต้องเป็น 1–${ROUND_MINUTES} หรือเวลาเกิดแบบ 23:11`,
  unknown: "ไม่พบบอสหรือสถานที่นี้",
} as const;

const timeText = (kind: TimeKind, spawnAt: number, now: number) =>
  kind === "clock"
    ? `เกิดเวลา ${formatClock(spawnAt)}`
    : `กำลังแข่ง เหลือ ${ROUND_MINUTES - Math.round((now - spawnAt) / 60_000)} นาที`;

/** พิมพ์ต่อกันได้หลายตัวโดยไม่ต้องกดเลือกบอสก่อน */
export default function QuickEntryForm() {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const timers = useTimers();
  const now = useNow();
  const entry = parseQuickEntry(text, now);
  const recent = BOSSES.filter((b) => saved.includes(b.id) && timers[b.id] !== undefined).sort(
    (a, b) => saved.indexOf(a.id) - saved.indexOf(b.id),
  );

  function save(boss: Boss, spawnAt: number) {
    setTimer(boss.id, spawnAt);
    setSaved((ids) => [boss.id, ...ids.filter((id) => id !== boss.id)]);
    setText("");
    input.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const current = parseQuickEntry(text, Date.now());
    if (current.status === "ok") save(current.boss, current.spawnAt);
  }

  return (
    <div className="quick">
      <form onSubmit={submit}>
        <input
          ref={input}
          data-focus
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="เช่น ออสวิน 24 หรือ หุ่น 5 00:25"
          aria-label="ชื่อบอสและเวลา"
          autoComplete="off"
          spellCheck={false}
        />
      </form>

      <div className="quick-preview" aria-live="polite">
        {entry.status === "ok" ? (
          <span>
            <b>{bossName(entry.boss)}</b> · {timeText(entry.kind, entry.spawnAt, now)} · กด Enter เพื่อบันทึก
          </span>
        ) : entry.status === "ambiguous" ? (
          <>
            <span>หมายถึงตัวไหน? ({timeText(entry.kind, entry.spawnAt, now)})</span>
            <div className="chips">
              {entry.candidates.map((boss) => (
                <button key={boss.id} type="button" className="chip" onClick={() => save(boss, entry.spawnAt)}>
                  {bossName(boss)}
                </button>
              ))}
            </div>
          </>
        ) : (
          PROBLEMS[entry.status]
        )}
      </div>

      {recent.length > 0 && (
        <ul className="entry-list" aria-label="บันทึกแล้ว">
          {recent.map((boss) => (
            <li key={boss.id}>
              <b>{bossName(boss)}</b>
              <TimerText spawnAt={timers[boss.id]} />
              <button type="button" className="chip" onClick={() => setTimer(boss.id, null)}>
                ลบ
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
