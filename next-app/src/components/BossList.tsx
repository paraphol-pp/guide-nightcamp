import { Fragment, type CSSProperties } from "react";
import { REGIONS } from "@/data/regions";
import type { Boss } from "@/data/types";
import { bossName, bossSubName, mapName, regionName } from "@/lib/display";
import { useLang } from "@/lib/lang-store";
import type { SearchResult } from "@/lib/search";
import { TEXT, type Lang } from "@/lib/text";
import { useTimers } from "@/lib/timer-store";
import TimerText from "./TimerText";

interface Props {
  results: readonly SearchResult[];
  total: number;
  query: string;
  selectedId: string | null;
  onPick: (result: SearchResult) => void;
}

function mapSummary({ maps }: Boss, lang: Lang): string {
  const { list } = TEXT[lang];
  if (!maps.length) return list.noMap;
  const first = mapName(maps[0], lang);
  return maps.length === 1 ? first : list.manyMaps(maps.length, first);
}

export default function BossList({ results, total, query, selectedId, onPick }: Props) {
  const timers = useTimers();
  const lang = useLang();
  const { list } = TEXT[lang];

  return (
    <div className="results rise" style={{ "--i": 2 } as CSSProperties}>
      <div className="mono-label" style={{ marginBottom: 6 }}>
        {list.count(results.length, total)}
      </div>
      <section className="list" aria-label={list.label}>
        {results.length === 0 && (
          <div className="empty">
            {list.noMatch(query)}
            <br />
            {list.tryShorter}
          </div>
        )}
        {results.map((result) => {
          const { boss } = result;
          const subName = bossSubName(boss, lang);
          return (
            <button
              key={boss.id}
              type="button"
              className="card"
              aria-pressed={boss.id === selectedId}
              onClick={() => onPick(result)}
            >
              <div className="row1">
                <span className="nm">{bossName(boss, lang)}</span>
                <span className="lv">Lv {boss.lv}</span>
              </div>
              {subName && (
                <div style={{ marginTop: 3, fontSize: 13.5, color: "#d4d4d4", fontWeight: 500 }}>{subName}</div>
              )}
              <div className="mp">{mapSummary(boss, lang)}</div>
              {boss.regions.length > 0 && (
                <div>
                  {boss.regions.map((id, i) => (
                    <Fragment key={id}>
                      {i > 0 && " "}
                      <span className={`tag ${REGIONS[id].cls}`}>{regionName(REGIONS[id], lang)}</span>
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
