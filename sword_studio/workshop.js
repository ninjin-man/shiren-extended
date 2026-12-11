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
  putSlots(c.getContext('2d'),lit?lightSlots(slots):slots,palettes[settings.pal]);return c;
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
