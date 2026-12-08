import { useRef, useState, type FormEvent } from "react";
import { BOSSES } from "@/data";
import type { Boss } from "@/data/types";
import { bossName } from "@/lib/display";
import { useLang } from "@/lib/lang-store";
import { parseQuickEntry, type TimeKind } from "@/lib/quick-entry";
import { TEXT, type Text } from "@/lib/text";
import { formatClock, ROUND_MINUTES } from "@/lib/timer";
import { setTimer, useNow, useTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

const timeText = (quick: Text["quick"], kind: TimeKind, spawnAt: number, now: number) =>
  kind === "clock"
    ? quick.clock(formatClock(spawnAt))
    : quick.left(ROUND_MINUTES - Math.round((now - spawnAt) / 60_000));

function problemText(quick: Text["quick"], status: "empty" | "no-time" | "bad-time" | "unknown"): string {
  if (status === "empty") return quick.help(ROUND_MINUTES);
  if (status === "no-time") return quick.noTime(ROUND_MINUTES);
  if (status === "bad-time") return quick.badTime(ROUND_MINUTES);
  return quick.unknown;
}

/** พิมพ์ต่อกันได้หลายตัวโดยไม่ต้องกดเลือกบอสก่อน */
export default function QuickEntryForm() {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const timers = useTimers();
  const now = useNow();
  const lang = useLang();
  const { quick } = TEXT[lang];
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
          placeholder={quick.placeholder}
          aria-label={quick.label}
          autoComplete="off"
          spellCheck={false}
        />
      </form>

      <div className="quick-preview" aria-live="polite">
        {entry.status === "ok" ? (
          <span>
            <b>{bossName(entry.boss, lang)}</b> · {timeText(quick, entry.kind, entry.spawnAt, now)} · {quick.pressEnter}
          </span>
        ) : entry.status === "ambiguous" ? (
          <>
            <span>{quick.which(timeText(quick, entry.kind, entry.spawnAt, now))}</span>
            <div className="chips">
              {entry.candidates.map((boss) => (
                <button key={boss.id} type="button" className="chip" onClick={() => save(boss, entry.spawnAt)}>
                  {bossName(boss, lang)}
                </button>
              ))}
            </div>
          </>
        ) : (
          problemText(quick, entry.status)
        )}
      </div>

      {recent.length > 0 && (
        <ul className="entry-list" aria-label={quick.saved}>
          {recent.map((boss) => (
            <li key={boss.id}>
              <b>{bossName(boss, lang)}</b>
              <TimerText spawnAt={timers[boss.id]} />
              <button type="button" className="chip" onClick={() => setTimer(boss.id, null)}>
                {quick.remove}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
