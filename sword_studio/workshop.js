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
// Each motif uses blade-relative coordinates; the border is reserved for steel.
const elements={
 water:{name:'水・潮流',typ:'long',width:2,length:1,guard:4,pal:'ice',reach:.93,gem:3.3,
   colors:['174c78','196798','218cb3','41bada','9eeef1','e2ffff'],
   mark(u,q,w){const d=Math.abs(q-Math.sin(u*7.2-.4)*w*.48);
     return d<.7?4:d<1.55?3:q<0?1:2;}},
 ice:{name:'氷・霜晶',typ:'long',width:2,length:2,guard:9,pal:'ice',reach:.96,gem:3.2,
   colors:['45447b','6866a4','799dd8','9bc8e8','cceafa','ffffff'],
   mark(u,q,w){const r=Math.abs(q),branch=(u*3.1%1)*w*1.7;
     if(r<.75) return 5;
     if(Math.abs(r-branch)<1.05) return q<0?5:4;
     return r<branch?(q<0?2:1):0;}},
 wind:{name:'風・翼紋',typ:'long',width:1,length:2,guard:6,pal:'steel',reach:.86,gem:2.7,
   colors:['1f504e','287669','379b7e','69bc8b','a8df9c','e4f5c8'],
   mark(u,q,w){const phase=(u*2.75)%1;
     if(Math.abs(q+.55*w)<.75) return 2;
     if(phase>.83) return -1;
     const d=q/w-(phase*1.75-.82);
     return Math.abs(d)<.30?5:Math.abs(d)<.8?(d<0?2:3):-1;}},
 thunder:{name:'雷・稲妻',typ:'great',width:0,length:2,guard:11,pal:'dark',reach:.95,gem:3,
   colors:['4c365b','73506e','b77841','edaf41','ffdc66','fff5ad'],
   mark(u,q,w){const phase=u*3.1%1;
     const path=phase<.76?-1+phase*2.6:1-(phase-.76)*8.3;
     const d=Math.abs(q-path*w*.76);
     return d<.85?5:d<1.65?4:d<2.4?2:0;}},
 earth:{name:'土・地層',typ:'dagger',width:2,length:1,guard:3,pal:'gold',reach:.89,gem:3.6,
   colors:['67412f','8b5134','a86d40','c88d50','dfb578','f3d39a'],
   mark(u,q,w){const band=(u*2.65+.14*(q/w)**2)%1;
     return band<.16?4:band<.39?3:band<.69?2:0;}},
 rock:{name:'岩・石稜',typ:'great',width:2,length:1,guard:10,pal:'steel',reach:.9,gem:4.3,
   colors:['393d50','50596a','687486','9198a2','b3bcbf','dbe1dc'],
   mark(u,q,w){const seam=u<.52 ? (.25-u)*w*2.3 : (u-.76)*w*3;
     if(Math.abs(q-seam)<.6) return 0;
     if(q<seam) return u+q/w*.18<.47?4:2;
     return u-q/w*.25>.46?3:1;}}
};
Object.assign(fireProfiles,elements);
for(const m of Object.values(elements)){
  m.offset=palettes.steel.length;
  const ramp=m.colors.map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)).concat(255));
  for(const palette of Object.values(palettes)) palette.push(...ramp);
}

function withFire(base,s,id) {
  if (!id) return base;
  const model=fireProfiles[id],root=DATA.guardRoots[s.typ];
  const widths=new Map();let top=root,bottom=root;
  base.forEach((v,i)=>{
    if (!v) return;
    const {t,q}=cells[i];top=Math.max(top,t);bottom=Math.min(bottom,t);
    if(t>=root-2) widths.set(t,Math.max(widths.get(t)||0,Math.abs(q)));
  });
  const offset=model.offset??23;
  const end=root+(top-root)*model.reach;
  return base.map((v,i)=>{
    if (!v) return 0;
    const {t,q}=cells[i],r=Math.abs(q);
    // Cut a socket into the front of the guard and retain its metal bezel.
    const jewelDepth=Math.abs(t-root+3)/model.gem+r/(model.gem+.5);
    if(jewelDepth<=1) {
      if(jewelDepth>.72) return q<=0?11:9;
      if(q===0 && t===root-3+1) return offset+5;
      return offset+(t<root-4?0:q>0?1:2);
    }
    if(t<=bottom+3 && r<=1) return t===bottom?7:offset+2;
    if(t<root-2 || t>=end) return v;
    const progress=(t-root+2)/(end-root+2);
    const taper=Math.min(1,(1-progress)*5);
    const width=Math.min((model.channel??(widths.get(t)||0))*taper,(widths.get(t)||0)-1.1);
    if(width<=0 || r>width) return v;
    if(model.mark){
      const shade=model.mark(progress,q,width);
      return shade<0?v:offset+shade;
    }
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
  return {...starter(m.typ),l:String(m.length??2),w:String(m.width),guard:String(m.guard),grip:'0',deco:'0',pal:m.pal??'gold'};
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
