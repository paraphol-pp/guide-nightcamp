import { useEffect, useEffectEvent, useRef, useState } from "react";
import { bossName } from "@/lib/display";
import { useLang } from "@/lib/lang-store";
import { readImageText } from "@/lib/ocr";
import { mergeRows, readRaceText, type PendingRow } from "@/lib/race-ocr";
import { TEXT, type Text } from "@/lib/text";
import { formatClock } from "@/lib/timer";
import { setTimers } from "@/lib/timer-store";
import Rich from "./Rich";
import TimerText from "./TimerText";

const images = (files: FileList | null | undefined) => [...(files ?? [])].filter((f) => f.type.startsWith("image/"));

/** เก็บเป็นชนิด ไม่เก็บเป็นข้อความ เพื่อให้สลับภาษาแล้วเปลี่ยนตาม */
type Message = { kind: "none" } | { kind: "noRows" } | { kind: "failed"; reason: string } | { kind: "saved"; count: number };

function messageText(shot: Text["shot"], message: Message): string {
  switch (message.kind) {
    case "none":
      return "";
    case "noRows":
      return shot.noRows;
    case "saved":
      return shot.saved(message.count);
    case "failed": {
      const known: Record<string, string> = { "missing-files": shot.missingFiles, "no-canvas": shot.noCanvas };
      return shot.failed(known[message.reason] ?? message.reason);
    }
  }
}

/** วางภาพแคปหน้าต่างแข่งล่าบอส ให้เว็บอ่านชื่อและเวลา แล้วให้ผู้ใช้ตรวจก่อนบันทึก */
export default function ScreenshotImport({ onImage }: { onImage: () => void }) {
  const [rows, setRows] = useState<PendingRow[]>([]);
  const [unread, setUnread] = useState<string[]>([]);
  const [busy, setBusy] = useState(0);
  const [message, setMessage] = useState<Message>({ kind: "none" });
  const queue = useRef(Promise.resolve());
  const lang = useLang();
  const { shot } = TEXT[lang];

  async function read(file: File) {
    try {
      // ภาพจากคลิปบอร์ดไม่มีเวลาแคปติดมา lastModified คือตอนวาง (ของไฟล์คือตอนบันทึกไฟล์)
      const takenAt = file.lastModified || Date.now();
      const reading = readRaceText(await readImageText(file), takenAt);
      setRows((current) => mergeRows(current, reading.rows, takenAt));
      setUnread((current) => [...current, ...reading.unread]);
      if (!reading.rows.length) setMessage({ kind: "noRows" });
    } catch (error) {
      setMessage({ kind: "failed", reason: error instanceof Error ? error.message : String(error) });
    }
  }

  function add(files: File[]) {
    if (!files.length) return;
    setMessage({ kind: "none" });
    setBusy((count) => count + files.length);
    for (const file of files) {
      // อ่านทีละภาพตามลำดับที่วาง
      queue.current = queue.current.then(() => read(file)).then(() => setBusy((count) => count - 1));
    }
  }

  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    const files = images(event.clipboardData?.files);
    if (!files.length) return; // วางข้อความตามปกติ
    event.preventDefault();
    onImage();
    add(files);
  });

  useEffect(() => {
    const listener = (event: ClipboardEvent) => onPaste(event);
    window.addEventListener("paste", listener);
    return () => window.removeEventListener("paste", listener);
  }, []);

  function clear() {
    setRows([]);
    setUnread([]);
  }

  function save() {
    const chosen = rows.filter((row) => row.include);
    setTimers(Object.fromEntries(chosen.map((row) => [row.boss.id, row.spawnAt])));
    clear();
    setMessage({ kind: "saved", count: chosen.length });
  }

  const toggle = (bossId: string) =>
    setRows((current) => current.map((r) => (r.boss.id === bossId ? { ...r, include: !r.include } : r)));
  const chosen = rows.filter((row) => row.include).length;

  return (
    <div className="shot">
      <label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          add(images(e.dataTransfer.files));
        }}
      >
        <b>
          <Rich text={shot.how} />
        </b>
        <span>{shot.alternative}</span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            add(images(e.target.files));
            e.target.value = "";
          }}
        />
      </label>

      <div className="shot-status" role="status">
        {busy > 0 ? shot.reading(busy) : messageText(shot, message)}
      </div>

      {rows.length > 0 && (
        <>
          <ul className="entry-list" aria-label={shot.results}>
            {rows.map((row) => (
              <li key={row.boss.id}>
                <label>
                  <input type="checkbox" checked={row.include} onChange={() => toggle(row.boss.id)} />
                  <b>{bossName(row.boss, lang)}</b>
                </label>
                <TimerText spawnAt={row.spawnAt} />
                {row.kind === "left" && <small>{shot.countedFrom(formatClock(row.takenAt))}</small>}
                {row.doubtful && <span className="doubt">{shot.doubtful}</span>}
              </li>
            ))}
          </ul>
          <div className="shot-actions">
            <button type="button" className="entry-btn" disabled={!chosen} onClick={save}>
              {shot.save(chosen)}
            </button>
            <button type="button" className="chip" onClick={clear}>
              {shot.clear}
            </button>
            <span>{shot.review}</span>
          </div>
        </>
      )}

      {unread.length > 0 && (
        <details className="unread">
          <summary>{shot.unread(unread.length)}</summary>
          <ul>
            {unread.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
