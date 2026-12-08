import { Fragment, type CSSProperties } from "react";
import { REGIONS } from "@/data/regions";
import type { Boss } from "@/data/types";
import { bossName } from "@/lib/display";
import type { SearchResult } from "@/lib/search";
import { useTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

interface Props {
  results: readonly SearchResult[];
  total: number;
  query: string;
  selectedId: string | null;
  onPick: (result: SearchResult) => void;
}

function mapSummary({ maps }: Boss): string {
  if (!maps.length) return "ยังไม่มีแมพในวิกิ";
  return maps.length === 1 ? maps[0].th : `${maps.length} แมพ · เช่น ${maps[0].th}`;
}

export default function BossList({ results, total, query, selectedId, onPick }: Props) {
  const timers = useTimers();

  return (
    <div className="results rise" style={{ "--i": 2 } as CSSProperties}>
      <div className="mono-label" style={{ marginBottom: 6 }}>
        {`${results.length} / ${total} บอส`}
      </div>
      <section className="list" aria-label="รายชื่อบอส">
        {results.length === 0 && (
          <div className="empty">
            ไม่เจอที่ตรงกับ “{query}”<br />
            ลองพิมพ์สั้นลง เช่น ชื่อแมพคำเดียว หรือกดล้างตัวกรองภูมิภาคด้านบน
          </div>
        )}
        {results.map((result) => {
          const { boss } = result;
          return (
            <button
              key={boss.id}
              type="button"
              className="card"
              aria-pressed={boss.id === selectedId}
              onClick={() => onPick(result)}
            >
              <div className="row1">
                <span className="nm">{bossName(boss)}</span>
                <span className="lv">Lv {boss.lv}</span>
              </div>
              {boss.th && boss.en && (
                <div style={{ marginTop: 3, fontSize: 13.5, color: "#d4d4d4", fontWeight: 500 }}>{boss.en}</div>
              )}
              <div className="mp">{mapSummary(boss)}</div>
              {boss.regions.length > 0 && (
                <div>
                  {boss.regions.map((id, i) => (
                    <Fragment key={id}>
                      {i > 0 && " "}
                      <span className={`tag ${REGIONS[id].cls}`}>{REGIONS[id].tab}</span>
                    </Fragment>
                  ))}
                </div>
              )}
              {timers[boss.id] !== undefined && (
                <div className="card-time">
                  <TimerText spawnAt={timers[boss.id]} />
                </div>
              )}
            </button>
          );
        })}
      </section>
    </div>
  );
}
