"use client";

import { useMemo, useRef, useState } from "react";
import { BOSSES } from "@/data";
import { searchBosses, selectAfterSearch, type RegionFilter, type SearchResult, type Selection } from "@/lib/search";
import BossDetail from "./BossDetail";
import BossList from "./BossList";
import RegionChips from "./RegionChips";
import SearchBox from "./SearchBox";
import TimerBoard from "./TimerBoard";

/** จอที่พอจะแสดงทั้งหน้าโดยไม่เลื่อน (ต้องตรงกับ media query ใน globals.css) */
const ONE_SCREEN = "(min-width: 1000px) and (min-height: 560px)";

export default function BossFinder() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RegionFilter>("all");
  const [selection, setSelection] = useState<Selection>({ bossId: BOSSES[0].id, mapIndex: 0 });
  const detail = useRef<HTMLElement>(null);

  const results = useMemo(() => searchBosses(BOSSES, query, filter), [query, filter]);
  const selected = results.find((r) => r.boss.id === selection.bossId)?.boss;

  /** จอเล็ก (มือถือ) รายละเอียดอยู่ใต้รายการ จึงเลื่อนลงไปให้ */
  function showDetailOnSmallScreen() {
    if (window.matchMedia(ONE_SCREEN).matches) return;
    requestAnimationFrame(() => detail.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function search(nextQuery: string, nextFilter: RegionFilter, followBest: boolean) {
    const nextResults = searchBosses(BOSSES, nextQuery, nextFilter);
    setQuery(nextQuery);
    setFilter(nextFilter);
    setSelection((previous) => selectAfterSearch(nextResults, previous, nextQuery, followBest));
  }

  function pickBoss(result: SearchResult) {
    setSelection({ bossId: result.boss.id, mapIndex: Math.max(result.focus, 0) });
    showDetailOnSmallScreen();
  }

  function openTimedBoss(bossId: string) {
    setQuery("");
    setFilter("all");
    setSelection({ bossId, mapIndex: 0 });
    showDetailOnSmallScreen();
  }

  return (
    <main className="layout">
      {/* DOM: ค้นหา+รายการมาก่อน (มือถือเรียงบนลงล่าง) ส่วนจอกว้าง CSS ย้ายไปคอลัมน์ขวา */}
      <aside className="side">
        <SearchBox value={query} onChange={(value) => search(value, filter, true)} />
        <RegionChips value={filter} onChange={(value) => search(query, value, false)} />
        <TimerBoard onPick={openTimedBoss} />
        <BossList
          results={results}
          total={BOSSES.length}
          query={query}
          selectedId={selection.bossId}
          onPick={pickBoss}
        />
      </aside>
      <section ref={detail} className="stage" aria-live="polite">
        {selected && (
          <BossDetail
            boss={selected}
            mapIndex={selection.mapIndex}
            query={query}
            onPickMap={(mapIndex) => setSelection((previous) => ({ ...previous, mapIndex }))}
          />
        )}
      </section>
    </main>
  );
}
