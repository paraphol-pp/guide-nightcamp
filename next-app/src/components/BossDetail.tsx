import { useLayoutEffect, useRef, useState } from "react";
import { REGIONS, ZOOM } from "@/data/regions";
import type { Boss, GameMap } from "@/data/types";
import { bossName, respawnText, shortLevel } from "@/lib/display";
import BossTimer from "./BossTimer";
import MapList from "./MapList";
import RegionMap, { ZoomFigure } from "./RegionMap";

interface Props {
  boss: Boss;
  mapIndex: number;
  query: string;
  onPickMap: (index: number) => void;
}

function RouteSteps({ map }: { map: GameMap }) {
  return (
    <section>
      <h3>ไปยังไง</h3>
      <ol className="steps">
        <li>
          <span>
            เปิดแผนที่ (ปุ่ม <b>M</b>) แล้วเลือกแท็บ <b>{REGIONS[map.region].tab}</b>
          </span>
        </li>
        {map.kind === "dungeon" ? (
          <>
            <li>
              <span>
                คลิกช่อง <b>{map.via}</b> ตามวงบนภาพ (มีป้าย “ดันเจี้ยน”)
              </span>
            </li>
            <li>
              <span>
                กด <b>“นำทางไปที่นี่”</b> แล้วเข้าทางดันเจี้ยนไปยัง <b>{map.th}</b>
              </span>
            </li>
          </>
        ) : (
          <>
            <li>
              <span>
                คลิกช่อง <b>{map.th}</b> ตามวงบนภาพ
              </span>
            </li>
            <li>
              <span>
                กดปุ่มเหลือง <b>“นำทางไปที่นี่”</b> เกมจะวาร์ปและพาไปเอง
              </span>
            </li>
          </>
        )}
      </ol>
    </section>
  );
}

function Facts({ boss, map }: { boss: Boss; map: GameMap }) {
  return (
    <div className="facts">
      <div className="fact">
        <span className="mono-label">แท็บในแผนที่</span>
        <b>{REGIONS[map.region].tab}</b>
      </div>
      <div className="fact">
        <span className="mono-label">ช่องที่เลือก</span>
        <b>{map.th}</b>
        {map.en && <span className="fact-sub">{map.en}</span>}
      </div>
      <div className="fact">
        <span className="mono-label">เลเวลของช่อง</span>
        <b>{shortLevel(map.lv)}</b>
      </div>
      <div className="fact">
        <span className="mono-label">เกิดใหม่ (ตามวิกิ)</span>
        <b>{respawnText(boss)}</b>
      </div>
    </div>
  );
}

/** แผนที่ใหญ่ด้านซ้าย + เวลา แมพ และวิธีไปด้านขวา */
function MapSection({ boss, mapIndex, query, onPickMap }: Props) {
  const map = boss.maps[mapIndex];
  /** id ของแมพที่กำลังดูภาพซูม: เปลี่ยนแมพแล้วกลับมาเป็นภาพภูมิภาคเอง */
  const [zoomedId, setZoomedId] = useState<string | null>(null);
  const zoomed = zoomedId === map.id;

  const zoomToggle = ZOOM[map.id] && (
    <button type="button" className="chip" onClick={() => setZoomedId(zoomed ? null : map.id)}>
      {zoomed ? "กลับไปแผนที่ภูมิภาค" : "ดูภาพซูม"}
    </button>
  );

  return (
    <div className="d-body">
      <div className="d-map">
        {zoomed ? (
          <ZoomFigure map={map} action={zoomToggle} />
        ) : (
          <RegionMap boss={boss} mapIndex={mapIndex} action={zoomToggle} />
        )}
      </div>
      <div className="d-info">
        <BossTimer key={boss.id} bossId={boss.id} />
        <MapList boss={boss} mapIndex={mapIndex} query={query} onPick={onPickMap} />
        <RouteSteps map={map} />
      </div>
    </div>
  );
}

export default function BossDetail(props: Props) {
  const { boss } = props;
  const mapIndex = Math.min(props.mapIndex, Math.max(boss.maps.length - 1, 0));
  const map: GameMap | undefined = boss.maps[mapIndex];
  const panel = useRef<HTMLDivElement>(null);

  // เฟดเข้าใหม่เฉพาะตอนเปลี่ยนบอสหรือแมพ (เล่นแอนิเมชันซ้ำโดยไม่สร้าง DOM ใหม่ โฟกัสคีย์บอร์ดจึงไม่หลุด)
  useLayoutEffect(() => {
    panel.current?.getAnimations().forEach((animation) => {
      animation.cancel();
      animation.play();
    });
  }, [boss.id, mapIndex]);

  return (
    <div ref={panel} className="panel ticks rise detail">
      <div className="d-head">
        <div>
          <div className="badges">
            <span className="mono-label">
              Boss · Lv {boss.lv}
              {boss.story ? " · Story boss" : ""}
            </span>
            {boss.regions.map((id) => (
              <span key={id} className={`tag ${REGIONS[id].cls}`}>
                {REGIONS[id].tab} · {REGIONS[id].en}
              </span>
            ))}
          </div>
          <h2>{bossName(boss)}</h2>
          {boss.th && boss.en && <div className="d-en">{boss.en}</div>}
        </div>
        {map && <Facts boss={boss} map={map} />}
      </div>

      {map ? (
        <MapSection {...props} mapIndex={mapIndex} />
      ) : (
        <div className="note">
          วิกิยังไม่ระบุแมพของบอสตัวนี้ (อาจเป็นบอสกิจกรรมหรือบอสที่ยังไม่เปิดให้เล่น) ถ้าเห็นในหน้าต่าง “แข่งล่าบอส”
          แคปภาพมาให้ได้เลยครับ
        </div>
      )}
    </div>
  );
}
