// ข้อความบนหน้าเว็บทั้งสองภาษา (type ของ th บังคับให้ en มีครบทุกข้อ)
// ใน string: **ตัวหนา** และ `ปุ่มคีย์บอร์ด` (แสดงผลด้วย components/Rich)

export type Lang = "th" | "en";

/** ครั้งแรกที่เปิด: เบราว์เซอร์ที่ไม่มีภาษาไทยในรายการเลย (ผู้เล่นต่างชาติ) ให้เป็นอังกฤษ */
export const defaultLang = (browserLanguages: readonly string[]): Lang =>
  browserLanguages.some((l) => l.toLowerCase().startsWith("th")) ? "th" : "en";

const th = {
  pageTitle: "Night Camp · บอสเกิดที่ไหน",
  header: {
    heading: "บอสตัวนี้เกิดที่แมพไหน?",
    intro: (total: number, withMap: number) =>
      `พิมพ์ชื่อบอส หรือชื่อแมพ/ย่านที่เห็นในหน้าต่าง “แข่งล่าบอส” แล้วดูวงแดงบนแผนที่ได้เลย (ข้อมูล ${total} บอสจากวิกิเกม มีแมพแล้ว ${withMap} ตัว)`,
    pill: "ไม่ยุ่งกับตัวเกม",
  },
  footer: {
    disclaimer: "**เว็บแฟนเมดที่ไม่เป็นทางการ ไม่เกี่ยวข้องกับทีมพัฒนาเกม** · ภาพและชื่อทั้งหมดเป็นของทีมงาน Night Camp",
    about: "เกี่ยวกับเว็บนี้",
    source:
      "ข้อมูลบอส แมพ และชื่อไทยมาจากวิกิของเกม (season SS2 v0.2, อัปเดต 30 พ.ย. 2026) ส่วนตำแหน่งวงแดงคำนวณจากตำแหน่งแมพในวิกิแล้ววางบนภาพแคปแผนที่ของเกม เว็บนี้ไม่ต่อกับตัวเกม ไม่ดูหน้าจอเอง และไม่ควบคุมตัวละคร ถ้าคุณวางภาพแคป ภาพจะถูกอ่านในเบราว์เซอร์ของคุณเท่านั้น ไม่ถูกส่งไปไหน",
    usage:
      "บอสสนามส่วนใหญ่เดินเกิดได้หลายแมพในแถบเดียวกัน หน้าต่าง “แข่งล่าบอส” จะบอกว่ารอบนี้อยู่ย่านไหน ให้พิมพ์ชื่อย่านนั้นเพื่อดูว่าอยู่ช่องไหน · เวลาบอสมาจากที่คุณกรอกหรือวางภาพเอง เก็บไว้ในเบราว์เซอร์นี้เท่านั้น · ข้อมูลในเกมอาจเปลี่ยนตามอัปเดต",
  },
  search: {
    placeholder: "เช่น อิกนิส, กังหันลมร้างริมผา, ทางลงไร่ฟักทอง, Lv 68",
    label: "ค้นหาบอสหรือแมพ",
    clear: "ล้างคำค้น",
    hint: "ค้นได้จากชื่อบอส (ไทย/อังกฤษ), ชื่อแมพ, ชื่อย่านย่อย, ภูมิภาค หรือเลเวล · มีคำว่า “ย่าน” นำหน้าก็หาเจอ",
  },
  filter: { label: "กรองตามภูมิภาค", all: "ทั้งหมด", none: "ยังไม่มีแมพ" },
  list: {
    label: "รายชื่อบอส",
    count: (shown: number, total: number) => `${shown} / ${total} บอส`,
    noMatch: (query: string) => `ไม่เจอที่ตรงกับ “${query}”`,
    tryShorter: "ลองพิมพ์สั้นลง เช่น ชื่อแมพคำเดียว หรือกดล้างตัวกรองภูมิภาคด้านบน",
    noMap: "ยังไม่มีแมพในวิกิ",
    manyMaps: (count: number, first: string) => `${count} แมพ · เช่น ${first}`,
  },
  detail: {
    mapTab: "แท็บในแผนที่",
    spot: "ช่องที่เลือก",
    spotLevel: "เลเวลของช่อง",
    respawn: "เกิดใหม่ (ตามวิกิ)",
    noData: "ไม่มีข้อมูล",
    hours: (n: number) => `${n} ชม.`,
    minutes: (n: number) => `${n} นาที`,
    zoom: "ดูภาพซูม",
    back: "กลับไปแผนที่ภูมิภาค",
    noMapNote:
      "วิกิยังไม่ระบุแมพของบอสตัวนี้ (อาจเป็นบอสกิจกรรมหรือบอสที่ยังไม่เปิดให้เล่น) ถ้าเห็นในหน้าต่าง “แข่งล่าบอส” แคปภาพมาให้ได้เลยครับ",
  },
  route: {
    heading: "ไปยังไง",
    openMap: (tab: string) => `เปิดแผนที่ (ปุ่ม **M**) แล้วเลือกแท็บ **${tab}**`,
    clickEntrance: (via: string) => `คลิกช่อง **${via}** ตามวงบนภาพ (มีป้าย “ดันเจี้ยน”)`,
    enterDungeon: (name: string) => `กด **“นำทางไปที่นี่”** แล้วเข้าทางดันเจี้ยนไปยัง **${name}**`,
    clickSpot: (name: string) => `คลิกช่อง **${name}** ตามวงบนภาพ`,
    travel: "กดปุ่มเหลือง **“นำทางไปที่นี่”** เกมจะวาร์ปและพาไปเอง",
  },
  panel: {
    title: "รายละเอียดแมพ",
    collapse: "ย่อ",
    expand: "ขยาย",
  },
  maps: {
    many: (count: number) => `แมพที่บอสตัวนี้เกิดได้ (${count}) · กดเพื่อดูวงแดง`,
    one: "แมพที่บอสเกิด",
    dungeon: (via: string) => `ดันเจี้ยน เข้าจากช่อง ${via}`,
    hint: "บอสตัวนี้ไม่ได้อยู่ที่เดียว พิมพ์ชื่อย่านจากหน้าต่าง “แข่งล่าบอส” เว็บจะเลือกช่องให้",
  },
  figure: {
    alt: (tab: string) => `แผนที่${tab}`,
    caption: "วงทึบ = ช่องที่เลือก",
    others: "วงจาง = ช่องอื่น",
    fullscreen: "เต็มจอ",
    exitFullscreen: "ออกจากเต็มจอ (Esc)",
    zoomAlt: (name: string) => `ภาพซูมช่อง ${name}`,
    zoomCaption: (name: string) => `ภาพซูมจากเกม · ช่อง ${name}`,
  },
  timer: {
    title: (round: number, min: number, max: number) => `แข่ง ${round} นาที · เกิดทุก ${min}–${max} นาที`,
    spawnsAt: "เกิดเวลา",
    racingLeft: "กำลังแข่ง เหลือ",
    unit: "นาที",
    start: "จับเวลา",
    clear: "ล้างเวลา",
    badClock: "ใส่เวลาแบบ 23:11",
    badMinutes: (round: number) => `ใส่จำนวนนาที 1–${round}`,
    waiting: (countdown: string, clock: string) => `เกิดในอีก ${countdown} (${clock})`,
    racing: (countdown: string) => `กำลังแข่ง เหลือ ${countdown}`,
    next: (from: string, to: string) => `รอบถัดไปประมาณ ${from}–${to}`,
    expired: "เวลาเก่าแล้ว ดูในเกมอีกครั้ง",
    board: "จับเวลาไว้",
    boardLabel: "บอสที่จับเวลาไว้",
  },
  entry: {
    open: "ใส่เวลาบอส",
    methods: "วิธีใส่เวลา",
    quickTab: "พิมพ์เร็ว",
    imageTab: "วางภาพแคป",
    close: "ปิด",
  },
  quick: {
    placeholder: "เช่น ออสวิน 24 หรือ หุ่น 5 00:25",
    label: "ชื่อบอสและเวลา",
    help: (round: number) =>
      `พิมพ์ชื่อบอสหรือสถานที่ เว้นวรรค ตามด้วยเวลา แล้วกด Enter (1–${round} = นาทีที่เหลือ, 23:11 = เวลาเกิด)`,
    noTime: (round: number) => `ใส่เวลาต่อท้าย: นาทีที่เหลือ (1–${round}) หรือเวลาเกิดแบบ 23:11`,
    badTime: (round: number) => `เวลาไม่ถูกต้อง: นาทีที่เหลือต้องเป็น 1–${round} หรือเวลาเกิดแบบ 23:11`,
    unknown: "ไม่พบบอสหรือสถานที่นี้",
    left: (minutes: number) => `กำลังแข่ง เหลือ ${minutes} นาที`,
    clock: (clock: string) => `เกิดเวลา ${clock}`,
    pressEnter: "กด Enter เพื่อบันทึก",
    which: (time: string) => `หมายถึงตัวไหน? (${time})`,
    saved: "บันทึกแล้ว",
    remove: "ลบ",
  },
  shot: {
    how: "กด `Win`+`Shift`+`S` ครอบหน้าต่าง “แข่งล่าบอส” ในเกม แล้วกด `Ctrl`+`V` ที่นี่",
    alternative: "หรือคลิกเพื่อเลือกไฟล์ภาพ / ลากไฟล์มาวาง · ภาพถูกอ่านในเครื่องคุณ ไม่ถูกส่งไปไหน",
    reading: (count: number) => `กำลังอ่านภาพ ${count} ภาพ… (ครั้งแรกใช้เวลาโหลดสักครู่)`,
    noRows: "ไม่เจอแถวบอสในภาพ ลองครอบเฉพาะหน้าต่าง “แข่งล่าบอส” ให้ชัด",
    failed: (reason: string) => `อ่านภาพไม่สำเร็จ: ${reason}`,
    missingFiles: "ไม่พบไฟล์ตัวอ่านภาพ (public/ocr) ให้ปิดแล้วเปิด npm run dev ใหม่",
    noCanvas: "เบราว์เซอร์นี้อ่านภาพไม่ได้",
    results: "ผลที่อ่านได้",
    countedFrom: (clock: string) => `นับจากภาพเวลา ${clock}`,
    doubtful: "ตรวจเวลาอีกที",
    save: (count: number) => `บันทึกเวลา ${count} ตัว`,
    clear: "ล้างรายการ",
    review: "ตรวจชื่อและเวลาเทียบกับเกมก่อนบันทึก · แถว “ตรวจเวลาอีกที” ไม่ได้ติ๊กไว้ให้",
    unread: (count: number) => `อ่านไม่ออก ${count} แถว (ใส่เองในแท็บพิมพ์เร็วได้)`,
    saved: (count: number) => `บันทึกเวลาแล้ว ${count} ตัว`,
  },
};

export type Text = typeof th;

const en: Text = {
  pageTitle: "Night Camp · Where do bosses spawn?",
  header: {
    heading: "Which map is this boss on?",
    intro: (total, withMap) =>
      `Type a boss, map or area from the Boss Race window, then find the red circle. (${total} wiki bosses, ${withMap} mapped)`,
    pill: "Never touches the game",
  },
  footer: {
    disclaimer: "**Unofficial fan site, not affiliated with the game's developers** · All images and names belong to the Night Camp team",
    about: "About this site",
    source:
      "Boss, map and name data come from the game's wiki (season SS2 v0.2, updated 30 Nov 2026). The red circles are worked out from map positions in the wiki and drawn on screenshots of the in-game map. This site does not connect to the game, does not watch your screen and does not control your character. A screenshot you paste is read in your own browser and sent nowhere.",
    usage:
      "Most field bosses can spawn on several maps in the same stretch. The Boss Race window says which area it is this round; type that area to find the tile · Boss times are the ones you type or paste, kept only in this browser · Game data may change with updates.",
  },
  search: {
    placeholder: "e.g. Ignis, Whistlewind Cliff, Pumpkin Patch area, Lv 68",
    label: "Search bosses or maps",
    clear: "Clear search",
    hint: "Search by boss name, map, area, region or level · you can paste a location as the game shows it",
  },
  filter: { label: "Filter by region", all: "All", none: "No map yet" },
  list: {
    label: "Bosses",
    count: (shown, total) => `${shown} / ${total} bosses`,
    noMatch: (query) => `Nothing matches “${query}”`,
    tryShorter: "Try fewer words, such as a single map name, or reset the region filter above",
    noMap: "No map in the wiki yet",
    manyMaps: (count, first) => `${count} maps · e.g. ${first}`,
  },
  detail: {
    mapTab: "Map tab",
    spot: "Selected tile",
    spotLevel: "Tile level",
    respawn: "Respawn (per wiki)",
    noData: "No data",
    hours: (n) => `${n} h`,
    minutes: (n) => `${n} min`,
    zoom: "Zoom in",
    back: "Back to region map",
    noMapNote:
      "The wiki does not list a map for this boss yet (it may be an event boss, or not open yet). If you see it in the Boss Race window, a screenshot would help.",
  },
  route: {
    heading: "How to get there",
    openMap: (tab) => `Open the map (**M**), tab **${tab}**`,
    clickEntrance: (via) => `Click the circled **${via}** tile (dungeon)`,
    enterDungeon: (name) => `Travel there, then enter the dungeon to **${name}**`,
    clickSpot: (name) => `Click the circled **${name}** tile`,
    travel: "Press the yellow travel button; the game takes you there",
  },
  panel: {
    title: "Map details",
    collapse: "Collapse",
    expand: "Expand",
  },
  maps: {
    many: (count) => `Spawn maps (${count}) · click to circle`,
    one: "Where it spawns",
    dungeon: (via) => `Dungeon, entered from the ${via} tile`,
    hint: "This boss moves around. Type the area from the Boss Race window and the tile is picked for you.",
  },
  figure: {
    alt: (tab) => `${tab} map`,
    caption: "Solid = selected",
    others: "Faint = other tiles",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen (Esc)",
    zoomAlt: (name) => `Close-up of ${name}`,
    zoomCaption: (name) => `In-game close-up · ${name}`,
  },
  timer: {
    title: (round, min, max) => `${round} min race · every ${min}–${max} min`,
    spawnsAt: "Spawns at",
    racingLeft: "Time left",
    unit: "min",
    start: "Start",
    clear: "Clear time",
    badClock: "Enter a time like 23:11",
    badMinutes: (round) => `Enter 1–${round} minutes`,
    waiting: (countdown, clock) => `Spawns in ${countdown} (${clock})`,
    racing: (countdown) => `Racing, ${countdown} left`,
    next: (from, to) => `Next round around ${from}–${to}`,
    expired: "Old time, check the game again",
    board: "Tracking",
    boardLabel: "Bosses being timed",
  },
  entry: {
    open: "Add boss times",
    methods: "How to add times",
    quickTab: "Quick type",
    imageTab: "Paste screenshot",
    close: "Close",
  },
  quick: {
    placeholder: "e.g. Oswin 24 or Puppet 5 00:25",
    label: "Boss name and time",
    help: (round) =>
      `Type a boss or place, a space, then the time, and press Enter (1–${round} = minutes left, 23:11 = spawn time)`,
    noTime: (round) => `Add the time at the end: minutes left (1–${round}) or a spawn time like 23:11`,
    badTime: (round) => `Not a valid time: minutes left must be 1–${round}, or a spawn time like 23:11`,
    unknown: "No boss or place by that name",
    left: (minutes) => `racing, ${minutes} min left`,
    clock: (clock) => `spawns at ${clock}`,
    pressEnter: "press Enter to save",
    which: (time) => `Which one? (${time})`,
    saved: "Saved",
    remove: "Delete",
  },
  shot: {
    how: "Press `Win`+`Shift`+`S`, capture the Boss Race window in the game, then press `Ctrl`+`V` here",
    alternative: "Or click to choose an image, or drag one in · it is read on your machine and sent nowhere",
    reading: (count) => `Reading ${count} image(s)… (the first time takes a moment to load)`,
    noRows: "No boss rows found. Capture just the Boss Race window, sharp and uncovered.",
    failed: (reason) => `Could not read the image: ${reason}`,
    missingFiles: "The screenshot reader files are missing (public/ocr). Restart npm run dev.",
    noCanvas: "This browser cannot read images",
    results: "Rows read",
    countedFrom: (clock) => `counted from the ${clock} image`,
    doubtful: "check this time",
    save: (count) => `Save ${count} time(s)`,
    clear: "Clear list",
    review: "Compare names and times with the game before saving · “check this time” rows are left unticked",
    unread: (count) => `${count} row(s) could not be read (add them with Quick type)`,
    saved: (count) => `Saved ${count} time(s)`,
  },
};

export const TEXT: Readonly<Record<Lang, Text>> = { th, en };
