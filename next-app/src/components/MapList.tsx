import { Fragment, type ReactNode } from "react";
import { MAP_BY_TH } from "@/data";
import type { Boss, GameMap } from "@/data/types";
import { clean, mapHit, norm } from "@/lib/search";

interface Props {
  boss: Boss;
  mapIndex: number;
  query: string;
  onPick: (index: number) => void;
}

/** บรรทัดรายละเอียดของแมพ: ทางเข้าดันเจี้ยน และย่าน (ไฮไลต์ย่านที่ตรงกับคำค้น) */
function details(map: GameMap, term: string): ReactNode[] {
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
    const entrance = MAP_BY_TH.get(map.via)?.en;
    lines.push(`ดันเจี้ยน เข้าจากช่อง ${map.via}${entrance ? ` / ${entrance}` : ""}`);
  }
  if (map.zones.length) lines.push(<>ย่าน: {zones(map.zones)}</>);
  if (map.zonesEn.length) lines.push(<>Zones: {zones(map.zonesEn)}</>);
  return lines;
}

/** ปุ่มเลือกแมพที่บอสเกิดได้ และรายละเอียดของแมพที่เลือก */
export default function MapList({ boss, mapIndex, query, onPick }: Props) {
  const term = norm(clean(query));
  const selected = boss.maps[mapIndex];
  const multiple = boss.maps.length > 1;

  return (
    <section>
      <h3>{multiple ? `แมพที่บอสตัวนี้เกิดได้ (${boss.maps.length}) · กดเพื่อดูวงแดง` : "แมพที่บอสเกิด"}</h3>
      <div className={boss.maps.length > 6 ? "maps many" : "maps"}>
        {boss.maps.map((map, i) => (
          <button
            key={map.id}
            type="button"
            className={term && mapHit(map, term) ? "mp-btn found" : "mp-btn"}
            aria-pressed={i === mapIndex}
            title={`${map.th} / ${map.en}`}
            onClick={() => onPick(i)}
          >
            <span className="n">{i + 1}</span>
            <span className="t">{map.th}</span>
          </button>
        ))}
      </div>
      <div className="spot-info">
        {details(selected, term).map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
      {multiple && (
        <p className="spot-hint">บอสตัวนี้ไม่ได้อยู่ที่เดียว พิมพ์ชื่อย่านจากหน้าต่าง “แข่งล่าบอส” เว็บจะเลือกช่องให้</p>
      )}
    </section>
  );
}
