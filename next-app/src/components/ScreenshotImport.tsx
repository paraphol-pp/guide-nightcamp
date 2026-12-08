import { useEffect, useEffectEvent, useRef, useState } from "react";
import { bossName } from "@/lib/display";
import { readImageText } from "@/lib/ocr";
import { mergeRows, readRaceText, type PendingRow } from "@/lib/race-ocr";
import { formatClock } from "@/lib/timer";
import { setTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

const images = (files: FileList | null | undefined) => [...(files ?? [])].filter((f) => f.type.startsWith("image/"));

/** วางภาพแคปหน้าต่างแข่งล่าบอส ให้เว็บอ่านชื่อและเวลา แล้วให้ผู้ใช้ตรวจก่อนบันทึก */
export default function ScreenshotImport({ onImage }: { onImage: () => void }) {
  const [rows, setRows] = useState<PendingRow[]>([]);
  const [unread, setUnread] = useState<string[]>([]);
  const [busy, setBusy] = useState(0);
  const [message, setMessage] = useState("");
  const queue = useRef(Promise.resolve());

  async function read(file: File) {
    try {
      // ภาพจากคลิปบอร์ดไม่มีเวลาแคปติดมา lastModified คือตอนวาง (ของไฟล์คือตอนบันทึกไฟล์)
      const takenAt = file.lastModified || Date.now();
      const reading = readRaceText(await readImageText(file), takenAt);
      setRows((current) => mergeRows(current, reading.rows, takenAt));
      setUnread((current) => [...current, ...reading.unread]);
      if (!reading.rows.length) setMessage("ไม่เจอแถวบอสในภาพ ลองครอบเฉพาะหน้าต่าง “แข่งล่าบอส” ให้ชัด");
    } catch (error) {
      setMessage(`อ่านภาพไม่สำเร็จ: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  function add(files: File[]) {
    if (!files.length) return;
    setMessage("");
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
    setMessage(`บันทึกเวลาแล้ว ${chosen.length} ตัว`);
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
          กด <kbd>Win</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> ครอบหน้าต่าง “แข่งล่าบอส” ในเกม แล้วกด <kbd>Ctrl</kbd>+
          <kbd>V</kbd> ที่นี่
        </b>
        <span>หรือคลิกเพื่อเลือกไฟล์ภาพ / ลากไฟล์มาวาง · ภาพถูกอ่านในเครื่องคุณ ไม่ถูกส่งไปไหน</span>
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
        {busy > 0 ? `กำลังอ่านภาพ ${busy} ภาพ… (ครั้งแรกใช้เวลาโหลดสักครู่)` : message}
      </div>

      {rows.length > 0 && (
        <>
          <ul className="entry-list" aria-label="ผลที่อ่านได้">
            {rows.map((row) => (
              <li key={row.boss.id}>
                <label>
                  <input type="checkbox" checked={row.include} onChange={() => toggle(row.boss.id)} />
                  <b>{bossName(row.boss)}</b>
                </label>
                <TimerText spawnAt={row.spawnAt} />
                {row.kind === "left" && <small>นับจากภาพเวลา {formatClock(row.takenAt)}</small>}
                {row.doubtful && <span className="doubt">ตรวจเวลาอีกที</span>}
              </li>
            ))}
          </ul>
          <div className="shot-actions">
            <button type="button" className="entry-btn" disabled={!chosen} onClick={save}>
              บันทึกเวลา {chosen} ตัว
            </button>
            <button type="button" className="chip" onClick={clear}>
              ล้างรายการ
            </button>
            <span>ตรวจชื่อและเวลาเทียบกับเกมก่อนบันทึก · แถว “ตรวจเวลาอีกที” ไม่ได้ติ๊กไว้ให้</span>
          </div>
        </>
      )}

      {unread.length > 0 && (
        <details className="unread">
          <summary>อ่านไม่ออก {unread.length} แถว (ใส่เองในแท็บพิมพ์เร็วได้)</summary>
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
