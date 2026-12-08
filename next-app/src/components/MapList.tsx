import { Fragment, type ReactNode } from "react";
import { MAP_BY_TH } from "@/data";
import type { Boss, GameMap } from "@/data/types";
import { entranceName, mapName } from "@/lib/display";
import { useLang } from "@/lib/lang-store";
import { clean, mapHit, norm } from "@/lib/search";
import { TEXT, type Lang } from "@/lib/text";

interface Props {
  boss: Boss;
  mapIndex: number;
  query: string;
  onPick: (index: number) => void;
}

/** บรรทัดรายละเอียดของแมพ: ทางเข้าดันเจี้ยน และย่าน (ไฮไลต์ย่านที่ตรงกับคำค้น) */
function details(map: GameMap, term: string, lang: Lang): ReactNode[] {
  const zoneHit = term !== "" && mapHit(map, term) === "zone";
  const zones = (list: readonly string[]) =>
    list.map((zone, i) => (
      <Fragment key={zone}>
        {i > 0 && " · "}
        {zoneHit && norm(zone).includes(term) ? <span className="hit">{zone}</span> : zone}
      </Fragment>
    ));

  const lines: ReactNode[] = [];
  if (map.kind === "dungeon") {
    const english = MAP_BY_TH.get(map.via)?.en;
    const via = lang === "th" && english ? `${map.via} / ${english}` : entranceName(map.via, lang);
    lines.push(TEXT[lang].maps.dungeon(via));
  }
  // โหมดไทยแสดงย่านทั้งสองภาษา เพราะหน้าต่างเกมของแต่ละคนอาจตั้งภาษาต่างกัน
  if (lang === "th" && map.zones.length) lines.push(<>ย่าน: {zones(map.zones)}</>);
  if (map.zonesEn.length) lines.push(<>Zones: {zones(map.zonesEn)}</>);
  return lines;
}

/** ปุ่มเลือกแมพที่บอสเกิดได้ และรายละเอียดของแมพที่เลือก */
export default function MapList({ boss, mapIndex, query, onPick }: Props) {
  const lang = useLang();
  const { maps } = TEXT[lang];
  const term = norm(clean(query));
  const selected = boss.maps[mapIndex];
  const multiple = boss.maps.length > 1;

  return (
    <section>
      <h3>{multiple ? maps.many(boss.maps.length) : maps.one}</h3>
      <div className={boss.maps.length > 6 ? "maps many" : "maps"}>
        {boss.maps.map((map, i) => (
          <button
            key={map.id}
            type="button"
            className={term && mapHit(map, term) ? "mp-btn found" : "mp-btn"}
            aria-pressed={i === mapIndex}
            title={lang === "th" ? `${map.th} / ${map.en}` : mapName(map, lang)}
            onClick={() => onPick(i)}
          >
            <span className="n">{i + 1}</span>
            <span className="t">{mapName(map, lang)}</span>
          </button>
        ))}
      </div>
      <div className="spot-info">
        {details(selected, term, lang).map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
      {multiple && <p className="spot-hint">{maps.hint}</p>}
    </section>
  );
}
