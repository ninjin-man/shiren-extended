function defaultLamp() { return {enabled:false,x:4,y:4,section:'flat'}; }
let lamp=defaultLamp();
function designSlots(s) {
  const key=shapeKey(s);
  if (DATA.variants[key]) return decodeSlots(DATA.variants[key]);
  const slots=decodeSlots(DATA.variants[shapeKey({...s,guard:0})]);
  applySlotPatch(slots,DATA.guardPatches[key]);
  return slots;
}
function syncLamp() {
  const active=mode==='new' && lamp.enabled;
  $('lampOn').checked=active;
  $('large').classList.toggle('active',active);
  $('sectionShape').value=lamp.section;
  $('lampPin').hidden=!active;
  $('lampPin').style.left=(lamp.x+.5)*100/32+'%';
  $('lampPin').style.top=(lamp.y+.5)*100/32+'%';
}
function lightSlots(slots) {
  if (!lamp.enabled) return slots;
  const steps={blade:[6,5,4,3],metal:[8,9,10,11],grip:[12,13,14,15]};
  return slots.map((slot,i)=>{
    if (slot<3 || slot>15) return slot;
    const {x,y,q}=cells[i];
    const metal=slot>=7 && slot<=11;
    let nx=Math.sign(q)*.65, ny=nx, relief=.55;
    const ramp=metal?steps.metal:slot>=12?steps.grip:steps.blade;
    if (metal) {
      const height=(xx,yy)=>{const v=slots[atCell(xx,yy)];return Number(v>=7&&v<=11);};
      nx=height(x-1,y)-height(x+1,y); ny=height(x,y-1)-height(x,y+1);
      if (slot===7 && (!nx&&!ny || (lamp.x-x)*nx+(lamp.y-y)*ny<=0)) return 7;
      const slope=lamp.section==='ridge'?1:lamp.section==='round'?.55:.18;
      nx+=slope*Math.sign(q); ny+=slope*Math.sign(q);
      relief=lamp.section==='flat'?.85:.6;
    }
    const dx=lamp.x-x,dy=lamp.y-y;
    const diffuse=(dx*nx+dy*ny+9*relief)/(Math.hypot(dx,dy,9)*Math.hypot(nx,ny,relief));
    const detail=slot>=12?(slot-13)*.27:metal?(slot-9)*.13:0;
    const level=Math.round(1+detail+diffuse*2.2*Math.min(1,20/Math.hypot(dx,dy,1)));
    return ramp[Math.max(0,Math.min(3,level))];
  });
}
$('lampOn').onchange=()=>{lamp.enabled=$('lampOn').checked;showDesign();};
$('sectionShape').onchange=()=>{lamp.section=$('sectionShape').value;lamp.enabled=true;showDesign();};
function aimLamp(e) {
  const rect=$('large').getBoundingClientRect();
  const coord=n=>Math.max(0,Math.min(31,Math.floor(n*32)));
  lamp.x=coord((e.clientX-rect.left)/rect.width);
  lamp.y=coord((e.clientY-rect.top)/rect.height);
  render();
}
$('large').onpointerdown=e=>{
  if (!lamp.enabled || mode==='reference') return;
  $('large').setPointerCapture(e.pointerId);aimLamp(e);
};
$('large').onpointermove=e=>{if ($('large').hasPointerCapture(e.pointerId)) aimLamp(e);};
function swordIcon(settings,guard=null,lit=false) {
  const c=document.createElement('canvas');c.width=c.height=32;c.className='checker';
  const slots=guard?composeCustom(settings,guard).slots:designSlots(settings);
  putSlots(c.getContext('2d'),lit?withFire(lightSlots(slots),settings,fire):slots,palettes[settings.pal]);return c;
}
function bendGuard(source,amount) {
  const pixels=new Set();
  for (const i of source.pixels) {
    const {x,y,q}=cells[i],shift=Math.round(amount*Math.max(0,Math.abs(q)-3)/10);
    const j=atCell(x+shift,y-shift);
    if (!canEditGuard(j)) return null;
    pixels.add(j);
  }
  return {mirror:source.mirror,pixels};
}
$('variants').onclick=()=>{
  const box=$('proposals');box.replaceChildren();
  const base=state(),seen=new Set([swordIcon(base,customGuard,true).toDataURL()]);
  const blade=$('lockBlade').checked,guard=$('lockGuard').checked,grip=$('lockGrip').checked;
  const keys=[...Object.keys(DATA.variants),...Object.keys(DATA.guardPatches)].filter(k=>k.startsWith(type+':'));
  for(let n=0;n<220 && box.childElementCount<3;n++) {
    const parts=keys[Math.floor(Math.random()*keys.length)].split(':').slice(1);
    const s={...base};shapeFields.forEach((k,i)=>{
      if (!(k==='grip'?grip:k==='guard'?guard||customGuard:blade)) s[k]=parts[i];
    });
    let g=customGuard;
    if (g && !guard) {g=bendGuard(g,[-2,-1,1,2][n%4]);if (!g) continue;}
    if (!hasDesign(shapeKey(s)) || (g && composeCustom(s,g).error)) continue;
    const image=swordIcon(s,g,true),sig=image.toDataURL();if(seen.has(sig)) continue;
    seen.add(sig);const b=buttonFor('variant','採用 '+(box.childElementCount+1),image);
    b.onclick=()=>{setState(s);customGuard=g;undoGuard=null;showDesign();};box.append(b);
  }
  if (!box.childElementCount) box.textContent='異なる候補がありません。固定をひとつ外してみてください。';
};

// The source, channel and tip closure share the blade's diagonal coordinates.
const fireProfiles={
  thread:{name:'細い火筋',typ:'long',guard:7,width:1,channel:1.25,reach:.87,gem:3.4},
  river:{name:'封じた炎',typ:'great',guard:8,width:2,channel:3.35,reach:.90,gem:4.1},
  jewel:{name:'紅玉の火',typ:'long',guard:10,width:2,channel:2.4,reach:.56,gem:4.9}
};
let fire=null;
const emberColors=['671e24','a92622','e4411f','ff8929','ffda60','fff2b2'].map(
  hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)).concat(255)
);
for(const palette of Object.values(palettes)) palette.push(...emberColors);
function withFire(base,s,id) {
  if (!id) return base;
  const model=fireProfiles[id],root=DATA.guardRoots[s.typ];
  const widths=new Map();let top=root,bottom=root;
  base.forEach((v,i)=>{
    if (!v) return;
    const {t,q}=cells[i];top=Math.max(top,t);bottom=Math.min(bottom,t);
    if(t>=root-2) widths.set(t,Math.max(widths.get(t)||0,Math.abs(q)));
  });
  const end=root+(top-root)*model.reach;
  return base.map((v,i)=>{
    if (!v) return 0;
    const {t,q}=cells[i],r=Math.abs(q);
    // Cut a socket into the front of the guard and retain its metal bezel.
    const jewelDepth=Math.abs(t-root+3)/model.gem+r/(model.gem+.5);
    if(jewelDepth<=1) {
      if(jewelDepth>.72) return q<=0?11:9;
      if(q===0 && t===root-3+1) return 28;
      return t<root-4 ? 23 : q>0 ? 24 : 25;
    }
    if(t<=bottom+3 && r<=1) return t===bottom?7:25;
    if(t<root-2 || t>=end) return v;
    const progress=(t-root+2)/(end-root+2);
    const taper=Math.min(1,(1-progress)*5);
    const width=Math.min(model.channel*taper,(widths.get(t)||0)-1.1);
    if(width<=0 || r>width) return v;
    const path=Math.sin(progress*Math.PI*3.7)*width*.49;
    const dist=Math.abs(q-path);
    if (dist<.6 && (progress<.22 || progress>.52 && progress<.69)) return 28;
    if (dist<.86) return 27;
    if (dist<1.5) return 26;
    return q<path?24:25;
  });
}
function fireSettings(id){
  const m=fireProfiles[id];
  return {...starter(m.typ),l:'2',w:String(m.width),guard:String(m.guard),grip:'0',deco:'0',pal:'gold'};
}
function syncFire(){
  for(const b of $('fireChoices').children)
    b.setAttribute('aria-pressed',String(mode==='new' && b.dataset.choice===fire));
  $('removeFire').hidden=!(fire && mode==='new');
}
for(const [id,m] of Object.entries(fireProfiles)){
  const s=fireSettings(id),c=document.createElement('canvas');
  c.width=c.height=32;c.className='checker';
  putSlots(c.getContext('2d'),withFire(designSlots(s),s,id),palettes[s.pal]);
  const b=buttonFor(id,m.name,c);
  b.onclick=()=>{fire=id;customGuard=null;undoGuard=null;setState(s);showDesign();
    $('preview').scrollIntoView({block:'start'});};
  $('fireChoices').append(b);
}
$('removeFire').onclick=()=>{fire=null;showDesign();};
