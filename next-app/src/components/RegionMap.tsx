/* eslint-disable @next/next/no-img-element -- static export: ใช้ <img> ธรรมดา */
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { ART_WIDTH, REGION_ART, type RegionArt } from "@/data/region-art";
import { REGIONS, ZOOM } from "@/data/regions";
import type { Boss, GameMap } from "@/data/types";
import { mapName, mapPosition, regionName } from "@/lib/display";
import { useLang } from "@/lib/lang-store";
import { TEXT } from "@/lib/text";

interface RingProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  variant?: "dim";
}

function Ring({ variant, ...ellipse }: RingProps) {
  return (
    <>
      <ellipse className="ring2" {...ellipse} />
      <ellipse className={variant ? `ring ${variant}` : "ring"} {...ellipse} />
    </>
  );
}

interface ShotProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** วงที่วาดทับภาพ (พิกัดตามขนาดจริงของภาพ) */
  children: ReactNode;
  caption: ReactNode;
  action?: ReactNode;
  legend?: RegionArt["legend"];
}

/**
 * ภาพ + ชั้น SVG ในกรอบเดียวกัน: จอคอมกรอบกินพื้นที่ที่เหลือทั้งหมด
 * ภาพ (object-fit: contain) กับ SVG (meet) จัดกลางด้วยกติกาเดียวกัน วงจึงตรงกับภาพทุกขนาด
 */
function Shot({ src, alt, width, height, children, caption, action, legend }: ShotProps) {
  return (
    <figure className={legend && `legend-${legend}`}>
      <div className="mapfit">
        <div className="mapbox" style={{ "--ratio": width / height } as CSSProperties}>
          {/* key: เน็ตช้าก็ไม่มีวงแดงของแมพใหม่ทับภาพเก่า ส่วนภาพที่โหลดแล้ว decoding="sync" ให้ขึ้นพร้อมวงทันที */}
          <img key={src} src={src} alt={alt} width={width} height={height} decoding="sync" />
          <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            {children}
          </svg>
        </div>
      </div>
      <figcaption>
        <span>{caption}</span>
        <div className="map-actions">{action}</div>
      </figcaption>
    </figure>
  );
}

/** แผนที่ภูมิภาคพร้อมวงแดง: ช่องที่เลือกเป็นวงทึบ ช่องอื่นของบอสตัวเดียวกันเป็นวงจาง */
export default function RegionMap({ boss, mapIndex, action }: { boss: Boss; mapIndex: number; action?: ReactNode }) {
  const map = boss.maps[mapIndex];
  const region = REGIONS[map.region];
  const art = REGION_ART[map.region];
  const selected = mapPosition(art, map);
  const lang = useLang();
  const { figure } = TEXT[lang];
  const tab = regionName(region, lang);

  return (
    <Shot
      src={art.img}
      alt={figure.alt(tab)}
      width={ART_WIDTH}
      height={art.h}
      legend={art.legend}
      action={action}
      caption={
        <>
          {figure.caption}
          {boss.maps.length > 1 && <span className="legend-more">{figure.others}</span>}
        </>
      }
    >
      {boss.maps.map((other, i) => {
        if (other.region !== map.region || i === mapIndex) return null;
        const p = mapPosition(art, other);
        return (
          <Fragment key={other.id}>
            <Ring cx={p.x} cy={p.y} rx={art.rx} ry={art.ry} variant="dim" />
            <text className="bnum" x={p.x - art.rx + 10} y={p.y - art.ry + 14}>
              {i + 1}
            </text>
          </Fragment>
        );
      })}
      <Ring cx={selected.x} cy={selected.y} rx={art.rx + 4} ry={art.ry + 4} />
      <text className="bnum" x={selected.x - art.rx + 6} y={selected.y - art.ry + 10}>
        {mapIndex + 1}
      </text>
    </Shot>
  );
}

/** ภาพซูมจากเกม (มีเฉพาะบางช่อง) */
export function ZoomFigure({ map, action }: { map: GameMap; action?: ReactNode }) {
  const shot = ZOOM[map.id];
  const lang = useLang();
  if (!shot) return null;
  const { figure } = TEXT[lang];
  const name = mapName(map, lang);

  return (
    <Shot
      src={shot.img}
      alt={figure.zoomAlt(name)}
      width={shot.w}
      height={shot.h}
      action={action}
      caption={figure.zoomCaption(name)}
    >
      <Ring cx={shot.x} cy={shot.y} rx={shot.rx} ry={shot.ry} />
    </Shot>
  );
}
