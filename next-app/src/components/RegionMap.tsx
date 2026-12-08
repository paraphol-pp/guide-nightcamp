/* eslint-disable @next/next/no-img-element -- static export: ใช้ <img> ธรรมดา */
import { Fragment, type ReactNode } from "react";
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
}

/** ภาพ + ชั้น SVG ที่ย่อขยายพอดีกับพื้นที่ที่เหลือ (กรอบใช้สัดส่วนเดียวกันทุกภาพ กำหนดใน CSS) */
function Shot({ src, alt, width, height, children, caption, action }: ShotProps) {
  return (
    <figure>
      <div className="mapfit">
        <div className="mapbox">
          {/* key: เน็ตช้าก็ไม่มีวงแดงของแมพใหม่ทับภาพเก่า ส่วนภาพที่โหลดแล้ว decoding="sync" ให้ขึ้นพร้อมวงทันที */}
          <img key={src} src={src} alt={alt} width={width} height={height} decoding="sync" />
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
            {children}
          </svg>
        </div>
      </div>
      <figcaption>
        <span>{caption}</span>
        {action}
      </figcaption>
    </figure>
  );
}

/** แผนที่ภูมิภาคพร้อมวงแดง: ช่องที่เลือกเป็นวงทึบ ช่องอื่นของบอสตัวเดียวกันเป็นวงจาง */
export default function RegionMap({ boss, mapIndex, action }: { boss: Boss; mapIndex: number; action?: ReactNode }) {
  const map = boss.maps[mapIndex];
  const region = REGIONS[map.region];
  const selected = mapPosition(region, map);
  const lang = useLang();
  const { figure } = TEXT[lang];
  const tab = regionName(region, lang);

  return (
    <Shot
      src={region.img}
      alt={figure.alt(tab)}
      width={region.w}
      height={region.h}
      action={action}
      caption={
        <>
          {figure.caption(tab)}
          {boss.maps.length > 1 && figure.others}
        </>
      }
    >
      {boss.maps.map((other, i) => {
        if (other.region !== map.region || i === mapIndex) return null;
        const p = mapPosition(region, other);
        return (
          <Fragment key={other.id}>
            <Ring cx={p.x} cy={p.y} rx={region.rx} ry={region.ry} variant="dim" />
            <text className="bnum" x={p.x - region.rx + 10} y={p.y - region.ry + 14}>
              {i + 1}
            </text>
          </Fragment>
        );
      })}
      <Ring cx={selected.x} cy={selected.y} rx={region.rx + 4} ry={region.ry + 4} />
      <text className="bnum" x={selected.x - region.rx + 6} y={selected.y - region.ry + 10}>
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
