import type { Region, RegionId, ZoomShot } from "./types";

// ชื่อแท็บในเกม และวิธีแปลงตำแหน่ง (x%, y%) จากวิกิลงบนภาพภูมิภาคที่ครอปไว้
export const REGIONS: Readonly<Record<RegionId, Region>> = {
  woods: {"tab":"ป่ากองไฟ","en":"Campfire Woods","cls":"r-forest","img":"img/region-woods.jpg","w":893,"h":548,"ref":[45.2,50,402,295],"sx":8.906,"sy":5.95,"rx":46,"ry":34},
  south: {"tab":"แดนใต้สีแดง","en":"Red South","cls":"r-south","img":"img/region-south.jpg","w":893,"h":546,"ref":[32,50,289,296],"sx":8.92,"sy":5.8,"rx":56,"ry":42},
  high: {"tab":"ที่ราบสูง","en":"Highlands","cls":"r-high","img":"img/region-high.jpg","w":893,"h":544,"ref":[44,36.96,394,204],"sx":9,"sy":6,"rx":56,"ry":42},
  north: {"tab":"ดินแดนเหนือ","en":"North","cls":"r-north","img":"img/region-north.jpg","w":893,"h":548,"ref":[36.29,57.45,327,338],"sx":8.9,"sy":5.9,"rx":66,"ry":48},
  bell: {"tab":"เมืองหอระฆัง","en":"Bell Tower City","cls":"r-bell","img":"img/region-bell.jpg","w":893,"h":548,"ref":[30.8,60.43,275,358],"sx":8.9,"sy":5.95,"rx":90,"ry":64},
};

export const REGION_ORDER: readonly RegionId[] = ["woods","south","high","north","bell"];

// ภาพซูมพร้อมป้ายของบางช่อง (แคปจากเกม) key = id ของแมพ
export const ZOOM: Readonly<Record<string, ZoomShot>> = {
  marsh3: {"img":"img/forest-fireflyfalls.jpg","w":895,"h":548,"x":283,"y":335,"rx":90,"ry":66},
  farm2: {"img":"img/forest-fireflyfalls.jpg","w":895,"h":548,"x":283,"y":452,"rx":90,"ry":66},
  canyon: {"img":"img/south-redcliff.jpg","w":896,"h":552,"x":289,"y":298,"rx":64,"ry":48},
  road: {"img":"img/north-emigrant.jpg","w":896,"h":554,"x":327,"y":342,"rx":72,"ry":54},
  nroad: {"img":"img/north-northpath.jpg","w":888,"h":548,"x":458,"y":228,"rx":90,"ry":66},
  cliffmill: {"img":"img/highland-windmill.jpg","w":897,"h":552,"x":446,"y":493,"rx":86,"ry":58},
};
