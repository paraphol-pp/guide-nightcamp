import { useEffect, useRef, useState } from "react";
import { REGION_ART } from "@/data/region-art";
import { REGIONS, ZOOM } from "@/data/regions";
import type { Boss, GameMap } from "@/data/types";
import { bossName, bossSubName, entranceName, mapName, regionName, respawnText, shortLevel } from "@/lib/display";
import { useLang, useText } from "@/lib/lang-store";
import { TEXT } from "@/lib/text";
import BossTimer from "./BossTimer";
import FullscreenButton from "./FullscreenButton";
import InfoPanel from "./InfoPanel";
import MapList from "./MapList";
import RegionMap, { ZoomFigure } from "./RegionMap";
import Rich from "./Rich";

/** ชื่อยาวเกินนี้ใช้ตัวอักษรเล็กลง เพื่อให้อยู่ในบรรทัดเดียว */
const LONG_NAME = 32;

let preloaded: HTMLImageElement[] | undefined;

/** โหลดภาพแผนที่ไว้ล่วงหน้า (และถือไว้ไม่ให้ถูกทิ้ง) เปลี่ยนภูมิภาคแล้วภาพขึ้นได้ทันที */
function preloadMaps() {
  preloaded ??= [...Object.values(REGION_ART), ...Object.values(ZOOM)].map(({ img }) => {
    const image = new Image();
    image.src = img;
    return image;
  });
}

interface Props {
  boss: Boss;
  mapIndex: number;
  query: string;
  onPickMap: (index: number) => void;
}

function RouteSteps({ map }: { map: GameMap }) {
  const lang = useLang();
  const { route } = TEXT[lang];
  const name = mapName(map, lang);
  const steps = [
    route.openMap(regionName(REGIONS[map.region], lang)),
    ...(map.kind === "dungeon"
      ? [route.clickEntrance(entranceName(map.via, lang)), route.enterDungeon(name)]
      : [route.clickSpot(name), route.travel]),
  ];

  return (
    <section>
      <h3>{route.heading}</h3>
      <ol className="steps">
        {steps.map((step) => (
          <li key={step}>
            <span>
              <Rich text={step} />
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Facts({ boss, map }: { boss: Boss; map: GameMap }) {
  const lang = useLang();
  const { detail } = TEXT[lang];

  return (
    <div className="facts">
      <div className="fact">
        <span className="mono-label">{detail.mapTab}</span>
        <b>{regionName(REGIONS[map.region], lang)}</b>
      </div>
      <div className="fact spot">
        <span className="mono-label">{detail.spot}</span>
        <div className="spot-name">
          <b title={mapName(map, lang)}>{mapName(map, lang)}</b>
          {lang === "th" && map.en && (
            <span className="fact-sub" title={map.en}>
              {map.en}
            </span>
          )}
        </div>
      </div>
      <div className="fact">
        <span className="mono-label">{detail.spotLevel}</span>
        <b>{shortLevel(map.lv)}</b>
      </div>
      <div className="fact">
        <span className="mono-label">{detail.respawn}</span>
        <b>{respawnText(boss, lang)}</b>
      </div>
    </div>
  );
}

/** แผนที่ใหญ่ด้านซ้าย + แผงรายชื่อแมพและวิธีไปด้านขวา */
function MapSection({ boss, mapIndex, query, onPickMap }: Props) {
  const map = boss.maps[mapIndex];
  const { detail } = useText();
  /** id ของแมพที่กำลังดูภาพซูม: เปลี่ยนแมพแล้วกลับมาเป็นภาพภูมิภาคเอง */
  const [zoomedId, setZoomedId] = useState<string | null>(null);
  const zoomed = zoomedId === map.id;
  const mapArea = useRef<HTMLDivElement>(null);

  const actions = (
    <>
      {ZOOM[map.id] && (
        <button type="button" className="chip" onClick={() => setZoomedId(zoomed ? null : map.id)}>
          {zoomed ? detail.back : detail.zoom}
        </button>
      )}
      <FullscreenButton target={mapArea} />
    </>
  );

  return (
    <div className="d-body">
      <div ref={mapArea} className="d-map">
        {zoomed ? (
          <ZoomFigure map={map} action={actions} />
        ) : (
          <RegionMap boss={boss} mapIndex={mapIndex} action={actions} />
        )}
      </div>
      <InfoPanel>
        <MapList boss={boss} mapIndex={mapIndex} query={query} onPick={onPickMap} />
        <RouteSteps map={map} />
      </InfoPanel>
    </div>
  );
}

export default function BossDetail(props: Props) {
  const { boss } = props;
  const mapIndex = Math.min(props.mapIndex, Math.max(boss.maps.length - 1, 0));
  const map: GameMap | undefined = boss.maps[mapIndex];
  const lang = useLang();
  const name = bossName(boss, lang);
  const subName = bossSubName(boss, lang);

  useEffect(preloadMaps, []);

  // .rise เล่นแค่ตอนกล่องนี้ถูกสร้าง: เปลี่ยนบอสหรือแมพแล้วเปลี่ยนเฉพาะเนื้อหา กล่องไม่กะพริบ
  return (
    <div className="panel ticks rise detail">
      <div className="d-head">
        <div className="d-title">
          <div className="badges">
            <span className="mono-label">
              Boss · Lv {boss.lv}
              {boss.story ? " · Story boss" : ""}
            </span>
            {boss.regions.map((id) => (
              <span key={id} className={`tag ${REGIONS[id].cls}`}>
                {lang === "th" ? REGIONS[id].tab : REGIONS[id].en}
                {lang === "th" && <span className="tag-en"> · {REGIONS[id].en}</span>}
              </span>
            ))}
          </div>
          <h2 className={name.length > LONG_NAME ? "long" : undefined} title={name}>
            {name}
          </h2>
          {subName && (
            <div className="d-en" title={subName}>
              {subName}
            </div>
          )}
        </div>
        {map && <BossTimer key={boss.id} bossId={boss.id} />}
        {map && <Facts boss={boss} map={map} />}
      </div>

      {map ? (
        <MapSection {...props} mapIndex={mapIndex} />
      ) : (
        <div className="note">{TEXT[lang].detail.noMapNote}</div>
      )}
    </div>
  );
}
