// ลอจิกค้นหา (ฟังก์ชันล้วน ไม่แตะ DOM) ย้ายมาจาก app.js
import { ALIAS } from "@/data/aliases";
import { REGIONS } from "@/data/regions";
import type { Boss, GameMap, RegionId } from "@/data/types";

export type RegionFilter = "all" | RegionId | "none";
export type HitKind = "map" | "zone" | "via";

export interface Match {
  boss: Boss;
  /** ลำดับแมพของบอสที่คำค้นชี้ถึง, -1 = ไม่ได้ชี้แมพไหน */
  focus: number;
}

export interface SearchResult extends Match {
  /** ความตรงกับ "Location" ในหน้าต่างแข่งล่าบอส: 2 = ตรงทั้งแมพและชนิดบอส, 1 = ตรงแค่แมพ, 0 = อื่น ๆ */
  rank: number;
}

export interface Selection {
  bossId: string | null;
  mapIndex: number;
}

const SEPARATORS = /[·,\n|]+/;
const ELLIPSIS = /\s*(\.{2,}|…)\s*$/;
const FLOOR_AT_END = /\s+[BF]\d+\s*$/i;
const FLOOR_IN_MIDDLE = /(\s[BF]\d+)\s+(?=\S)/i;

export function norm(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\s·\-_.,()/'’…]/g, "")
    .replace(/ย่าน/g, "");
}

/** หน้าต่างเกมภาษาอังกฤษเขียนสถานที่แบบ "Primeval Forest area" และตัดชื่อยาวด้วย "..." */
export function clean(query: string): string {
  return query.replace(ELLIPSIS, "").replace(/\s+area\s*$/i, "");
}

export function mapHit(map: GameMap, term: string): HitKind | null {
  if (norm(map.th).includes(term) || norm(map.en).includes(term)) return "map";
  if (map.zones.some((z) => norm(z).includes(term))) return "zone";
  if (map.zonesEn.some((z) => norm(z).includes(term))) return "zone";
  if (map.via && term.length > 3 && norm(map.via).includes(term)) return "via";
  return null;
}

/** คืน null ถ้าไม่ตรง; loose = แยกคำค้นเป็นชิ้นแล้วตรงชิ้นไหนก็ได้ */
export function matchBoss(boss: Boss, query: string, loose = false): Match | null {
  const q = clean(query);
  const whole = norm(q);
  if (!whole) return { boss, focus: -1 };

  const parts = q
    .toLowerCase()
    .split(SEPARATORS)
    .map(norm)
    .filter((p) => p.length > 1);
  const terms = loose && parts.length > 1 ? parts : [whole];
  const names = [boss.en, boss.th, `lv${boss.lv}`, String(boss.lv), ...(ALIAS[boss.id] ?? [])].map(norm).filter(Boolean);

  let focus = -1;
  let ok = false;
  for (const term of terms) {
    const nameHit = names.some(
      (n) => n.includes(term) || (term.length > 3 && n.length > 3 && !n.startsWith("lv") && term.includes(n)),
    );
    const regionHit = boss.regions.some((r) => norm(REGIONS[r].tab).includes(term) || norm(REGIONS[r].en).includes(term));
    if (nameHit || regionHit) ok = true;
    boss.maps.forEach((map, i) => {
      if (!mapHit(map, term)) return;
      ok = true;
      if (focus < 0) focus = i;
    });
  }
  return ok ? { boss, focus } : null;
}

export function passFilter(boss: Boss, filter: RegionFilter): boolean {
  if (filter === "all") return true;
  if (filter === "none") return boss.maps.length === 0;
  return boss.regions.includes(filter);
}

/** แยก "ชื่อพื้นที่ B3 · ชื่อจุด" เป็นชิ้น (รองรับกรณีพิมพ์โดยไม่มี "·") */
export function splitPieces(query: string): string[] {
  let parts = query.split(SEPARATORS);
  if (parts.length < 2) parts = query.replace(FLOOR_IN_MIDDLE, "$1·").split("·");
  return parts.map((p) => clean(p.replace(FLOOR_AT_END, "").trim())).filter((p) => norm(p).length > 1);
}

function matchAll(bosses: readonly Boss[], query: string, loose = false): Match[] {
  return bosses.map((b) => matchBoss(b, query, loose)).filter((m): m is Match => m !== null);
}

/**
 * ใช้เมื่อค้นทั้งบรรทัดแล้วไม่เจอ (เกมตัดชื่อยาวท้ายบรรทัด):
 * ยึดชิ้นท้ายสุด แล้วเก็บบอสที่อยู่ในพื้นที่เดียวกับชิ้นก่อนหน้า
 */
function pieceSearch(all: readonly Boss[], allowed: readonly Boss[], query: string): Match[] {
  const pieces = splitPieces(query);
  if (pieces.length < 2) return matchAll(allowed, query, true);

  const last = pieces[pieces.length - 1];
  const lastTerm = norm(last);
  const earlier = pieces.slice(0, -1).map(norm);

  const nearby = new Set<string>();
  for (const boss of all) {
    if (boss.maps.some((m) => earlier.some((t) => mapHit(m, t)))) boss.maps.forEach((m) => nearby.add(m.id));
  }

  const candidates = matchAll(allowed, last).map((match) => ({
    match,
    score: match.boss.maps.some((m) => mapHit(m, lastTerm) && nearby.has(m.id)) ? 1 : 0,
  }));
  if (!candidates.length) return matchAll(allowed, query, true);

  const top = Math.max(...candidates.map((c) => c.score));
  return candidates.filter((c) => c.score === top).map((c) => c.match);
}

/** บอสที่ตรงกับคำค้น เรียงตามเลเวล (เหมือนเว็บเดิม) */
export function findBosses(bosses: readonly Boss[], query: string, filter: RegionFilter = "all"): Match[] {
  const allowed = bosses.filter((b) => passFilter(b, filter));
  const found = matchAll(allowed, query);
  if (found.length || !query) return found;
  return pieceSearch(bosses, allowed, query);
}

/**
 * หน้าต่างแข่งล่าบอส: "X area" = บอสสนามที่เดินเกิดหลายแมพ, "X" เฉย ๆ = บอสที่อยู่จุดเดียว
 * ภาษาไทยใช้คำนำหน้า "ย่าน" (ยกเว้นแมพที่ชื่อขึ้นต้นด้วย "ย่าน" อยู่แล้ว)
 */
export function isAreaQuery(bosses: readonly Boss[], query: string): boolean {
  const q = query.replace(ELLIPSIS, "").trim();
  if (/\sarea$/i.test(q)) return true;
  return q.startsWith("ย่าน") && !bosses.some((b) => b.maps.some((m) => m.th === q));
}

function locationRank(bosses: readonly Boss[], query: string): (boss: Boss) => number {
  const whole = norm(clean(query.trim()));
  const isExactly = (m: GameMap) => norm(m.en) === whole || norm(m.th) === whole;

  let isTarget: (m: GameMap) => boolean = isExactly;
  if (!bosses.some((b) => b.maps.some(isExactly))) {
    const pieces = splitPieces(query);
    if (pieces.length < 2) return () => 0;
    const last = norm(pieces[pieces.length - 1]);
    isTarget = (m) => norm(m.en).startsWith(last) || norm(m.th).startsWith(last);
  }

  const roaming = isAreaQuery(bosses, query);
  return (boss) => {
    if (!whole || !boss.maps.some(isTarget)) return 0;
    return boss.maps.length > 1 === roaming ? 2 : 1;
  };
}

/** findBosses + ดันบอสที่ตรงกับ Location ในเกมขึ้นก่อน (ลำดับที่เหลือคงเดิม) */
export function searchBosses(bosses: readonly Boss[], query: string, filter: RegionFilter = "all"): SearchResult[] {
  const rank = locationRank(bosses, query);
  return findBosses(bosses, query, filter)
    .map((match) => ({ ...match, rank: rank(match.boss) }))
    .sort((a, b) => b.rank - a.rank);
}

/**
 * เลือกบอส/แมพใหม่หลังผลค้นหาเปลี่ยน
 * - ตัวที่เลือกอยู่ยังอยู่ในผล: คงไว้ (เลื่อนไปแมพที่คำค้นชี้ถึง)
 * - followBest (ตอนพิมพ์): ถ้าคำค้นชี้ถึงบอสตัวอื่นชัดกว่า ให้ย้ายไปตัวนั้น
 */
export function selectAfterSearch(
  results: readonly SearchResult[],
  previous: Selection,
  query: string,
  followBest: boolean,
): Selection {
  const [best] = results;
  if (!best) return previous;

  const current = results.find((r) => r.boss.id === previous.bossId);
  if (!current || (followBest && best.rank > current.rank)) {
    return { bossId: best.boss.id, mapIndex: Math.max(best.focus, 0) };
  }
  if (query && current.focus > -1) return { bossId: previous.bossId, mapIndex: current.focus };
  return previous;
}
