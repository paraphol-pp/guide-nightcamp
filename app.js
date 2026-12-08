/* ---------- regions: tab name in the game, and how a wiki position (x%, y%) maps onto our cropped overview image ---------- */
var REGIONS={
  woods:{tab:'ป่ากองไฟ',en:'Campfire Woods',cls:'r-forest',img:'img/region-woods.jpg',w:893,h:548,ref:[45.2,50,402,295],sx:8.906,sy:5.95,rx:46,ry:34},
  south:{tab:'แดนใต้สีแดง',en:'Red South',cls:'r-south',img:'img/region-south.jpg',w:893,h:546,ref:[32,50,289,296],sx:8.92,sy:5.8,rx:56,ry:42},
  high:{tab:'ที่ราบสูง',en:'Highlands',cls:'r-high',img:'img/region-high.jpg',w:893,h:544,ref:[44,36.96,394,204],sx:9,sy:6,rx:56,ry:42},
  north:{tab:'ดินแดนเหนือ',en:'North',cls:'r-north',img:'img/region-north.jpg',w:893,h:548,ref:[36.29,57.45,327,338],sx:8.9,sy:5.9,rx:66,ry:48},
  bell:{tab:'เมืองหอระฆัง',en:'Bell Tower City',cls:'r-bell',img:'img/region-bell.jpg',w:893,h:548,ref:[30.8,60.43,275,358],sx:8.9,sy:5.95,rx:90,ry:64}
};
var REG_ORDER=['woods','south','high','north','bell'];
/* zoomed, labelled screenshots of single tiles (taken from the game) */
var ZOOM={
  marsh3:{img:'img/forest-fireflyfalls.jpg',w:895,h:548,x:283,y:335,rx:90,ry:66},
  farm2:{img:'img/forest-fireflyfalls.jpg',w:895,h:548,x:283,y:452,rx:90,ry:66},
  canyon:{img:'img/south-redcliff.jpg',w:896,h:552,x:289,y:298,rx:64,ry:48},
  road:{img:'img/north-emigrant.jpg',w:896,h:554,x:327,y:342,rx:72,ry:54},
  nroad:{img:'img/north-northpath.jpg',w:888,h:548,x:458,y:228,rx:90,ry:66},
  cliffmill:{img:'img/highland-windmill.jpg',w:897,h:552,x:446,y:493,rx:86,ry:58}
};
/* extra search words: the names seen in the game's race window may differ a little from the wiki */
var ALIAS={waterfall_queen:['ราชินีกบ','frog queen','waterfall queen','ราชินีน้ำตก'],sb_lumen3:['old lumen','lumen','lightkeeper','the last lightkeeper','ผู้จุดตะเกียง'],hundred_string:['ร้อยชั้น','ร้อยสาย','หุ่นร้อยสาย','puppet'],harlock:['harven','ฮาร์เวน','pumpkin patch','pumpkin farm','ไร่ฟักทอง'],sb_ignis:['ignis'],sb_gareth:['gareth'],rowan:['rowan'],elwin:['elwin']};
var NOMAP={sb_lumen3:1,aurelion:1,sb_aurel2:1,baphomet_root:1};

/* map bosses that the wiki leaves out of its boss list (found through the map pages) */
DATA.maps.push(["roots2","ถ้ำรากแม่พิษ B2 · หัวใจ","Lv 68–74 · Boss Lv 75","dungeon","south",20,89.13,"","รากต้นแม่พิษ"]);
DATA.bosses.push(["scorpion_king","Sand Scorpion King","ราชาแมงป่องทราย",80,null,0,[64]]);
DATA.bosses.push(["poison_heart","Heart of the Venom Mother","หัวใจต้นแม่พิษ",75,null,0,[134]]);
/* ---------- build the working lists ---------- */
var MAPS=DATA.maps.map(function(m){var e=EN[m[0]]||['',''];return{id:m[0],th:m[1],en:e[0],lv:m[2],kind:m[3],region:m[4],x:m[5],y:m[6],zones:m[7]?m[7].split('/'):[],zonesEn:e[1]?e[1].split('/'):[],via:m[8]}});
var BYTH={};MAPS.forEach(function(m){BYTH[m.th]=m});
var BOSSES=DATA.bosses.map(function(b){
  var maps=b[6].map(function(i){return MAPS[i]});
  var regs=[];maps.forEach(function(m){if(regs.indexOf(m.region)<0)regs.push(m.region)});
  return{id:b[0],en:b[1],th:b[2],lv:b[3],rs:b[4],story:b[5],maps:maps,region:regs[0]||null,regions:regs};
});
BOSSES.sort(function(a,b){return a.lv-b.lv||a.en.localeCompare(b.en)});
function bname(b){return b.th||b.en}
function norm(s){return String(s||'').toLowerCase().replace(/[\s·\-_.,()\/'’]/g,'').replace(/ย่าน/g,'')}
/* the game's English window writes places like "Primeval Forest area" */
function clean(q){return String(q||'').replace(/\s+area\s*$/i,'')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function pos(r,m){var R=REGIONS[r],f=R.ref;return{x:f[2]+(m.x-f[0])*R.sx,y:f[3]+(m.y-f[1])*R.sy}}

/* ---------- search ---------- */
function mapHit(m,t){
  if(norm(m.th).indexOf(t)>-1||norm(m.en).indexOf(t)>-1) return 'map';
  for(var i=0;i<m.zones.length;i++) if(norm(m.zones[i]).indexOf(t)>-1) return 'zone';
  for(var j=0;j<m.zonesEn.length;j++) if(norm(m.zonesEn[j]).indexOf(t)>-1) return 'zone';
  if(m.via&&norm(m.via).indexOf(t)>-1&&t.length>3) return 'via';
  return null;
}
/* returns null for no match, or {focus: index of the map the query pointed at (or -1)} */
function match(b,q,loose){
  q=clean(q);
  var n=norm(q); if(!n) return {focus:-1};
  var parts=String(q).toLowerCase().split(/[·,\n|]+/).map(norm).filter(function(x){return x.length>1});
  var terms=loose&&parts.length>1?parts:[n];
  var base=[b.en,b.th,'lv'+b.lv,String(b.lv)].concat(ALIAS[b.id]||[]).map(norm).filter(Boolean);
  var focus=-1,ok=false;
  terms.forEach(function(t){
    if(base.some(function(h){return h.indexOf(t)>-1||(t.length>3&&h.length>3&&h.indexOf('lv')!==0&&t.indexOf(h)>-1)})) ok=true;
    b.regions.forEach(function(r){var R=REGIONS[r];if(norm(R.tab).indexOf(t)>-1||norm(R.en).indexOf(t)>-1) ok=true});
    b.maps.forEach(function(m,i){ if(mapHit(m,t)){ok=true;if(focus<0)focus=i} });
  });
  return ok?{focus:focus}:null;
}

/* ---------- state ---------- */
var sel=null, selMap=0, filt='all';
var listEl=document.getElementById('list'), detEl=document.getElementById('detail'), qEl=document.getElementById('q'), box=document.querySelector('.search'), chipsEl=document.getElementById('chips'), countEl=document.getElementById('count');

function renderChips(){
  chipsEl.innerHTML='';
  var items=[['all','ทั้งหมด']].concat(REG_ORDER.map(function(r){return[r,REGIONS[r].tab]})).concat([['none','ยังไม่มีแมพ']]);
  items.forEach(function(it){
    var c=el('button','chip',esc(it[1]));c.type='button';c.setAttribute('aria-pressed',filt===it[0]);
    c.onclick=function(){filt=it[0];renderChips();renderList()};chipsEl.appendChild(c);
  });
}
function passFilter(b){
  if(filt==='all') return true;
  if(filt==='none') return !b.maps.length;
  return b.regions.indexOf(filt)>-1;
}

/* a pasted "Place B3 · Spot" line that matched nothing whole (the game cuts long names short, so the end may be a fragment):
   take the most specific piece (the last one), and keep the bosses that also sit in the region the earlier pieces point to */
function pieceSearch(q){
  var raw=String(q).split(/[·,\n|]+/).map(function(x){return clean(x.replace(/\s+[BF]\d+\s*$/i,'').trim())}).filter(function(x){return norm(x).length>1});
  var out=[];
  if(raw.length<2){ BOSSES.forEach(function(b){ if(!passFilter(b)) return; var m=match(b,q,true); if(m) out.push({b:b,m:m}) }); return out; }
  var last=raw[raw.length-1], nl=norm(last), earlier=raw.slice(0,-1).map(norm);
  /* maps that belong to the same "area" as the earlier pieces: every map listed by a boss that has a map those pieces hit */
  var regs={};
  BOSSES.forEach(function(b){ if(b.maps.some(function(m){return earlier.some(function(t){return mapHit(m,t)})})) b.maps.forEach(function(m){regs[m.id]=1}) });
  var cand=[];
  BOSSES.forEach(function(b){ if(!passFilter(b)) return; var m=match(b,last); if(m) cand.push({b:b,m:m,s:b.maps.some(function(m){return mapHit(m,nl)&&regs[m.id]})?1:0}) });
  if(cand.length){ var top=Math.max.apply(null,cand.map(function(c){return c.s})); return cand.filter(function(c){return c.s===top}); }
  BOSSES.forEach(function(b){ if(!passFilter(b)) return; var m=match(b,q,true); if(m) out.push({b:b,m:m}) });
  return out;
}

function renderList(keepFocus){
  var q=qEl.value, shown=[];
  BOSSES.forEach(function(b){ if(!passFilter(b)) return; var m=match(b,q); if(m) shown.push({b:b,m:m}) });
  /* a pasted line such as "Name · Place" may match nothing as a whole: then try each piece on its own */
  if(!shown.length&&q) shown=pieceSearch(q);
  countEl.textContent=shown.length+' / '+BOSSES.length+' บอส';
  listEl.innerHTML='';
  if(!shown.length){
    listEl.appendChild(el('div','empty','ไม่เจอที่ตรงกับ “'+esc(q)+'”<br>ลองพิมพ์สั้นลง เช่น ชื่อแมพคำเดียว หรือกดล้างตัวกรองภูมิภาคด้านบน'));
    detEl.innerHTML=''; return;
  }
  var cur=shown.filter(function(s){return sel&&s.b.id===sel.id})[0];
  if(!cur){ sel=shown[0].b; selMap=Math.max(shown[0].m.focus,0); cur=shown[0]; }
  else if(keepFocus!==true && cur.m.focus>-1 && q) selMap=cur.m.focus;
  shown.forEach(function(s){
    var b=s.b, c=el('button','card');
    c.type='button'; c.setAttribute('aria-pressed',b.id===sel.id);
    var tags=b.regions.map(function(r){return '<span class="tag '+REGIONS[r].cls+'">'+REGIONS[r].tab+'</span>'}).join(' ');
    var sub=b.th&&b.en?esc(b.en):'';
    var mp=b.maps.length?(b.maps.length===1?esc(b.maps[0].th):b.maps.length+' แมพ · เช่น '+esc(b.maps[0].th)):'ยังไม่มีแมพในวิกิ';
    c.innerHTML='<div class="row1"><span class="nm">'+esc(bname(b))+'</span><span class="lv">Lv '+b.lv+'</span></div>'+(sub?'<div style="margin-top:3px;font-size:13.5px;color:#d4d4d4;font-weight:500">'+sub+'</div>':'')+'<div class="mp">'+mp+'</div>'+(tags?'<div>'+tags+'</div>':'');
    c.onclick=function(){sel=b;selMap=Math.max(s.m.focus,0);renderList(true);if(window.innerWidth<860)detEl.scrollIntoView({behavior:'smooth',block:'start'})};
    listEl.appendChild(c);
  });
  renderDetail(sel,q);
}

/* ---------- detail ---------- */
function ring(cx,cy,rx,ry,cls){
  return '<ellipse class="ring2" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/>'+'<ellipse class="ring'+(cls?' '+cls:'')+'" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/>';
}
function respawnText(b){
  if(!b.rs) return 'ไม่มีข้อมูล';
  var m=b.rs/60; return m>=60?(m/60)+' ชม.':m+' นาที';
}
function renderDetail(b,q){
  var h='<div class="panel ticks rise">';
  h+='<div class="d-head"><div><div class="mono-label">Boss · Lv '+b.lv+(b.story?' · Story boss':'')+'</div><h2>'+esc(bname(b))+'</h2>'+(b.th&&b.en?'<div style="margin-top:5px;font-size:16px;color:#e5e5e5;font-weight:500">'+esc(b.en)+'</div>':'')+'</div>'+
     '<div class="badges">'+b.regions.map(function(r){return '<span class="tag '+REGIONS[r].cls+'" style="margin:0">'+REGIONS[r].tab+' · '+REGIONS[r].en+'</span>'}).join('')+'</div></div>';
  if(!b.maps.length){
    h+='<div class="note" style="margin-top:16px">วิกิยังไม่ระบุแมพของบอสตัวนี้ (อาจเป็นบอสกิจกรรมหรือบอสที่ยังไม่เปิดให้เล่น) ถ้าเห็นในหน้าต่าง “แข่งล่าบอส” แคปภาพมาให้ได้เลยครับ</div></div>';
    detEl.innerHTML=h; return;
  }
  var m=b.maps[Math.min(selMap,b.maps.length-1)], R=REGIONS[m.region];
  h+='<div class="facts">'+
     '<div class="fact"><span class="mono-label">แท็บในแผนที่</span><b>'+R.tab+'</b></div>'+
     '<div class="fact"><span class="mono-label">ช่องที่เลือก</span><b>'+esc(m.th)+'</b>'+(m.en?'<span style="display:block;margin-top:3px;font-size:12.5px;color:var(--muted)">'+esc(m.en)+'</span>':'')+'</div>'+
     '<div class="fact"><span class="mono-label">เลเวลของช่อง</span><b>'+esc(m.lv.replace(/ · .*/,''))+'</b></div>'+
     '<div class="fact"><span class="mono-label">เกิดใหม่ (ตามวิกิ)</span><b>'+respawnText(b)+'</b></div></div>';
  /* region overview, rings on every map of this boss; the chosen one is solid, the others dashed-dim */
  h+='<div class="shots"><figure><div class="mapbox"><img src="'+R.img+'" alt="แผนที่'+R.tab+'" width="'+R.w+'" height="'+R.h+'">'+
     '<svg viewBox="0 0 '+R.w+' '+R.h+'" preserveAspectRatio="none" aria-hidden="true">';
  b.maps.forEach(function(mm,i){
    if(mm.region!==m.region) return;
    var p=pos(mm.region,mm); if(i===selMap) return;
    h+=ring(p.x,p.y,R.rx,R.ry,'dim')+'<text class="bnum" x="'+(p.x-R.rx+10)+'" y="'+(p.y-R.ry+14)+'">'+(i+1)+'</text>';
  });
  var pp=pos(m.region,m);
  h+=ring(pp.x,pp.y,R.rx+4,R.ry+4,'')+'<text class="bnum" x="'+(pp.x-R.rx+6)+'" y="'+(pp.y-R.ry+10)+'">'+(selMap+1)+'</text>';
  h+='</svg></div><figcaption>แผนที่แท็บ “'+R.tab+'” · วงแดงทึบ = ช่องที่เลือก'+(b.maps.length>1?' · วงจาง = ช่องอื่นที่บอสตัวนี้เดินไปเกิดได้':'')+'</figcaption></figure>';
  var Z=ZOOM[m.id];
  if(Z) h+='<figure><div class="mapbox"><img src="'+Z.img+'" alt="ภาพซูมช่อง '+esc(m.th)+'" width="'+Z.w+'" height="'+Z.h+'"><svg viewBox="0 0 '+Z.w+' '+Z.h+'" preserveAspectRatio="none" aria-hidden="true">'+ring(Z.x,Z.y,Z.rx,Z.ry,'')+'</svg></div><figcaption>ภาพซูมจากเกม · ช่อง '+esc(m.th)+'</figcaption></figure>';
  h+='</div>';
  /* list of maps */
  h+='<h3>'+(b.maps.length>1?'แมพที่บอสตัวนี้เกิดได้ ('+b.maps.length+') · กดเพื่อดูวงแดงของช่องนั้น':'แมพที่บอสเกิด')+'</h3><div class="maps" id="maps"></div>';
  /* steps */
  h+='<h3>ไปยังไง ('+esc(m.th)+')</h3><ol class="steps">';
  h+='<li><span>เปิดแผนที่ (ปุ่ม <b>M</b>) แล้วเลือกแท็บ <b>'+R.tab+'</b></span></li>';
  if(m.kind==='dungeon'){
    h+='<li><span>หาช่อง <b>'+esc(m.via)+'</b> ตามวงบนภาพ (ช่องที่มีป้าย “ดันเจี้ยน”) แล้วคลิกที่ช่อง</span></li>'+
       '<li><span>กดปุ่มเหลือง <b>“นำทางไปที่นี่”</b> ไปที่ช่องนั้นก่อน แล้วเข้าทางดันเจี้ยนไปยัง <b>'+esc(m.th)+'</b></span></li>';
  }else{
    h+='<li><span>หาช่อง <b>'+esc(m.th)+'</b>'+(m.en?' / <b>'+esc(m.en)+'</b>':'')+' ตามวงบนภาพ แล้วคลิกที่ช่อง</span></li>'+
       '<li><span>กดปุ่มเหลือง <b>“นำทางไปที่นี่”</b> เกมจะวาร์ปและพาไปเอง (ค่าวาร์ปที่โชว์ขึ้นกับว่าตอนนั้นยืนอยู่ตรงไหน)</span></li>';
    if(m.zones.length) h+='<li><span>บอสจะอยู่ในย่านใดย่านหนึ่งของช่องนี้ (ดูชื่อย่านจากหน้าต่าง “แข่งล่าบอส”): <b>'+m.zones.map(esc).join(' · ')+'</b>'+(m.zonesEn.length?'<br><span style="color:var(--muted);font-size:13px">'+m.zonesEn.map(esc).join(' · ')+'</span>':'')+'</span></li>';
  }
  h+='</ol>';
  if(b.maps.length>1) h+='<div class="note blue">บอสตัวนี้ไม่ได้อยู่ที่เดียว หน้าต่าง “แข่งล่าบอส” จะบอกว่ารอบนี้อยู่ย่านไหน ให้พิมพ์ชื่อย่านนั้นในช่องค้นหาด้านบน เว็บจะเลือกช่องที่ตรงให้</div>';
  h+='</div>';
  detEl.innerHTML=h;
  var mp=document.getElementById('maps'), t=norm(clean(q));
  b.maps.forEach(function(mm,i){
    var hit=t&&mapHit(mm,t), r2=REGIONS[mm.region];
    var bt=el('button','mp-btn');bt.type='button';bt.setAttribute('aria-pressed',i===selMap);
    var zl=mm.zones.length?'ย่าน: '+mm.zones.map(function(z){return (hit==='zone'&&norm(z).indexOf(t)>-1)?'<span class="hit">'+esc(z)+'</span>':esc(z)}).join(' · '):'';
    var extra=mm.kind==='dungeon'?'ดันเจี้ยน เข้าจากช่อง '+esc(mm.via)+(BYTH[mm.via]&&BYTH[mm.via].en?' / '+esc(BYTH[mm.via].en):''):'';
    var zle=mm.zonesEn.length?'Zones: '+mm.zonesEn.map(function(z){return (hit==='zone'&&norm(z).indexOf(t)>-1)?'<span class="hit">'+esc(z)+'</span>':esc(z)}).join(' · '):'';
    bt.innerHTML='<span class="n">'+(i+1)+'</span><span><b>'+esc(mm.th)+'</b>'+(mm.en?' <span style="color:#d4d4d4;font-size:13px">/ '+esc(mm.en)+'</span>':'')+' <span style="color:var(--muted);font-size:12px">· '+r2.tab+' · '+esc(mm.lv.replace(/ · .*/,''))+'</span><small>'+[extra,zl,zle].filter(Boolean).join('<br>')+'</small></span>';
    bt.onclick=function(){selMap=i;renderDetail(b,qEl.value)};
    mp.appendChild(bt);
  });
}

qEl.addEventListener('input',function(){box.classList.toggle('has',!!qEl.value);renderList()});
document.getElementById('clr').onclick=function(){qEl.value='';box.classList.remove('has');renderList();qEl.focus()};
renderChips();
renderList();
