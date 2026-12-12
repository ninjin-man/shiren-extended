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
  putSlots(c.getContext('2d'),lit?withFire(lightSlots(slots),settings,fire):slots,palettes[settings.pal]);
  if(lit) enchantCanvas(c.getContext('2d'),DATA.guardRoots[settings.typ]);return c;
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
 water:{name:'水・雫刃',typ:'great',width:1,length:1,guard:5,pal:'ice',reach:.97,gem:3.6,
   colors:['245b7e','22769a','118fa7','37bcbe','89e5d6','e3fff4'],
   // A pinched throat opens into a single drop, with a broken surface reflection.
   profile(u){return .48+.52*Math.sin(Math.min(1,u/.72)*Math.PI/2)**2;},
   mark(u,q,w){const side=q/w,crest=-.62+.72*Math.sin(u*6.6-.65);
     if(Math.abs(side-crest)<.23 && u>.16 && u<.78) return u>.46 && u<.66?5:4;
     return side<crest?3:side>crest+.76?0:side>crest+.36?1:2;}},
 ice:{name:'氷・氷晶',typ:'great',width:1,length:2,guard:9,pal:'ice',reach:.98,gem:3,
   colors:['244574','487aaf','70abd1','a8daed','d4f3ff','f7ffff'],
   // One crystal has a wide shoulder and long planes converging at its point.
   profile(u){return u<.24?.52+2*u:1-(u-.24)*.73;},
   mark(u,q,w){const ridge=(-.38+.38*u)*w;
     if(Math.abs(q-ridge)<.65) return 5;
     if(q<ridge) return u-.15*q/w<.32?3:4;
     return q/w>1.24-1.05*u?3:q/w>.48-u*.18?0:2;}},
 wind:{name:'風・翼紋',typ:'long',width:1,length:2,guard:6,pal:'steel',reach:.86,gem:2.7,
   colors:['1f504e','287669','379b7e','69bc8b','a8df9c','e4f5c8'],
   mark(u,q,w){const phase=(u*2.75)%1;
     if(Math.abs(q+.55*w)<.75) return 2;
     if(phase>.83) return -1;
     const d=q/w-(phase*1.75-.82);
     return Math.abs(d)<.30?5:Math.abs(d)<.8?(d<0?2:3):-1;}},
 thunder:{name:'雷・一閃',typ:'great',width:1,length:2,guard:6,pal:'steel',reach:.94,gem:3.4,
   colors:['273747','394b5b','967339','e4a630','ffdc4e','fff9d1'],
   // A single hooked flash. The short middle stroke reverses direction along the axis.
   mark(u,q,w){
     const x=q/Math.max(1,w),points=[[-.68,0],[.72,.60],[-.58,.44],[.47,1]];
     let distance=Infinity;
     for(let i=1;i<points.length;i++){
       const [ax,ay]=points[i-1],[bx,by]=points[i];
       const dx=(bx-ax)*w,dy=(by-ay)*34,px=(x-ax)*w,py=(u-ay)*34;
       const k=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy)));
       distance=Math.min(distance,Math.hypot(px-k*dx,py-k*dy));
     }
     return distance<.70?5:distance<1.42?4:distance<1.85?3:x<-.64?1:0;}},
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
  const maxWidth=Math.max(...widths.values());
  const offset=model.offset??23;
  const end=root+(top-root)*model.reach;
  return base.map((v,i)=>{
    if (!v) return 0;
    const {t,q}=cells[i],r=Math.abs(q);
    if(model.profile && t>root+1){
      const u=(t-root)/(top-root);
      const limit=Math.max(1.4,maxWidth*model.profile(u));
      if(r>limit+.5) return 0;
      if(r>=limit-.8) return offset+(q<0?4:0);
    }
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
    const section=model.profile?Math.min(widths.get(t)||0,maxWidth*model.profile(Math.max(0,(t-root)/(top-root)))):widths.get(t)||0;
    const width=Math.min((model.channel??section)*taper,section-1.1);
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

// Distances are in diagonal lattice units. Each spell shapes the crest of
// the aura independently of its colour and the silhouette beneath it.
const spells={
  flame:{name:'炎',colors:['ad3023','ef5422','ff9c31','ffe573','fffad6'],crest:p=>p<.67?p/.67:(1-p)/.33},
  water:{name:'水',colors:['125c96','158ec1','37cad8','95f2ef','eaffff']},
  ice:{name:'氷・吹雪',colors:['39598d','628bc9','94c4ee','c8ecff','ffffff']},
  wind:{name:'風',colors:['217666','3eab8c','6bdda1','bcffca','f4ffe0']},
  thunder:{name:'雷',colors:['b66b1a','ed9820','ffca33','fff284','ffffe6'],crest:p=>p<.72?p/.72:(1-p)/.28},
  earth:{name:'土',colors:['7e422c','ae6634','da9142','f0c473','ffe9b7']},
  rock:{name:'岩・黒曜',colors:['151322','30273c','614057','81869e','aeb6ce','dce6fa','ffffff','b07739','f3b23f','fff69f']}
};
const auraLevels=[
  {name:'微弱',span:.43,height:1.6,base:0,peaks:2},
  {name:'通常',span:.85,height:4,base:1,peaks:3},
  {name:'覚醒',span:.96,height:6,base:2,peaks:3},
  {name:'暴走',span:1,height:9,base:2.4,peaks:4}
];
let spell='', intensity=2;
for(const [id,m] of Object.entries(spells)) $('spell').add(new Option(m.name,id));
$('spell').onchange=()=>{spell=$('spell').value;render();};
auraLevels.forEach(({name},i)=>{
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{intensity=i+1;render();};
  $('strength').append(button);
});
function syncAura(){
  $('spell').value=spell;
  $('strength').hidden=!spell;
  Array.from($('strength').children).forEach((b,i)=>b.setAttribute('aria-pressed',i+1===intensity));
}
// Powder follows slanted gusts that curl around the blade. The outer
// snow thins into streaks, with a denser white ridge crossing the steel.
function blizzard(t,q,d,start,length,solid){
  const limit=[.45,.68,.87,1][intensity-1];
  const pos=t-start;
  const grain=((t+32)*13+(q+33)*7+t*q*3)&7;
  const extent=[3,6,9,12][intensity-1];
  const bands=intensity===1?[.24]:intensity===2?[.2,.54]:[.17,.48,.76];
  let shade=-1;
  for(const [k,center] of bands.entries()){
    const drift=q*(k===1?.52:.68)+Math.sin(q*.42+k)*.94;
    const dist=Math.abs(pos-center*length-drift);
    const reach=extent*(k===1?1:k===0?.79:.63);
    if(d>reach+1 || dist>5) continue;
    const thickness=(.88+intensity*.58)*(1-.65*Math.max(d,0)/reach);
    if(solid && k!==1 && d<0 && intensity<4) continue;
    if(dist<thickness*.46) shade=Math.max(shade,4);
    else if(dist<thickness) shade=Math.max(shade,grain<3?2:3);
    else if(!solid && dist<thickness+1.5 && grain<5) shade=Math.max(shade,grain<2?1:2);
  }
  if(pos<limit*length && d===0) shade=Math.max(shade,grain<3?2:3);
  if(!solid && d===2 && pos<limit*length && intensity>=3) shade=Math.max(shade,1);
  return shade;
}

// Keep the metal's original border, relief and coloured inlays at every level.
function obsidian(t,q,d,start,length,half){
  if(d>=0 || t===start) return -1;
  const u=(t-start)/length;
  const flash=t-start-length*.61+q*.68;
  if(Math.abs(flash)<.9) return 6;
  if(Math.abs(flash)<2.1) return 4;
  const seam=q-half*.48*Math.sin(u*9-.8);
  if(intensity>=2 && Math.abs(seam)<.82 && (u<.38 || (u>.72 && intensity>=3)))
    return intensity===4?9:intensity===3?8:7;
  if(intensity===4 && u<.54 && Math.abs(q-half*.5+(u-.30)*18)<1) return 8;
  return q<0?1:0;
}

// Measure each cross-section locally. Averaging three slices damps the
// alternating one-pixel phase of the 45-degree lattice without losing taper.
function sectionRadius(bounds,t){
  let total=0,count=0;
  for(const k of [t-1,t,t+1]){
    const pair=bounds.get(k);
    if(pair){total+=(pair[1]-pair[0])/2;count++;}
  }
  return Math.max(1,total/count);
}
function windArcs(layer,solid,bounds,start,length,span){
  const turns=intensity>=3?3:2;
  for(let n=0;n<turns;n++){
    const side=n%2===0?-1:1;
    let previous=null;
    const steps=Math.ceil(length*span*3);
    for(let k=0;k<=steps;k++){
      const v=k/steps;
      const t=start+Math.round((n+v)*length*span/turns);
      const pair=bounds.get(t);
      if(!pair)continue;
      const radius=sectionRadius(bounds,t);
      const outward=Math.sin(Math.PI*v)*(1.5+radius*.41)*intensity*.58;
      const q=pair[side<0?0:1]+side*outward;
      const x=Math.round((31+t+q)/2),y=Math.round((31-t+q)/2);
      const shade=v<.25?1:v<.73?3:2;
      const paint=(a,b,c)=>{
        const i=atCell(a,b);
        if(i>=0 && !solid[i])layer[i]=c;
      };
      if(previous && previous.x!==x && previous.y!==y)paint(x,previous.y,1);
      paint(x,y,shade);
      previous={x,y};
    }
  }
}
// Trace the visible half-turn between two measured points on opposite edges.
function frontRibbon(front,reflection,solid,bounds,start,length,span){
  const wind=spell==='wind';
  const turns=wind && intensity>=3 ? 3 : 2;
  const anchor=(u,side)=>{
    const t=start+Math.round(length*span*u);
    const pair=bounds.get(t);
    if(!pair)return null;
    const q=pair[side]+(side===0?-2:2);
    return [(31+t+q)/2,(31-t+q)/2];
  };
  const a=anchor(wind ? .68/turns : .29,0);
  const b=anchor(wind?1.32/turns:.69,1);
  if(!a || !b)return;
  const steps=4*Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);
  const radius=sectionRadius(bounds,Math.round(start+length*span*.48));
  const width=Math.min(2.1,.52+.17*intensity+radius*.11);
  for(let k=0;k<=steps;k++){
    const u=k/steps;
    const bend=Math.sin(u*Math.PI*2)*(wind ? .55 : .9);
    const x=a[0]+(b[0]-a[0])*u+bend,y=a[1]+(b[1]-a[1])*u-bend;
    for(let py=Math.floor(y)-2;py<=Math.ceil(y)+2;py++){
      for(let px=Math.floor(x)-2;px<=Math.ceil(x)+2;px++){
        const i=atCell(px,py);
        if(i<0 || px-py<start)continue;
        const d=Math.hypot(px-x,py-y);
        if(solid[i] && d<width+1)reflection[i]=2;
        let shade=-1;
        if(wind && d<.95)shade=d<.47?2:0;
        if(spell==='water' && d<width)shade=d<width*.47?3:py<y?1:0;
        if(spell==='earth' && d<width){
          const grain=(px*7+py*13+px*py)&7;
          if(d<.8 || grain>3)shade=grain<3?0:grain<6?2:4;
        }
        front[i]=Math.max(front[i],shade);
      }
    }
  }
}
function wrapStream(layer,solid,bounds,start,length,front,reflection){
  const span=[.52,.72,.87,.98][intensity-1];
  frontRibbon(front,reflection,solid,bounds,start,length,span);
  if(spell==='wind')windArcs(layer,solid,bounds,start,length,span);
  for(const [i,{t,q,x,y}] of cells.entries()){
    if(!bounds.has(t))continue;
    const [left,right]=bounds.get(t);
    const u=(t-start)/(length*span);
    if(u>1)continue;
    const half=sectionRadius(bounds,t);
    const side=q<(left+right)/2?-1:1;
    const distance=side<0?left-q:q-right;
    const reach=Math.max(2.2,Math.min(8,(half*.47+1.55)*(.40+.32*intensity)));
    const grain=(x*23+y*47+x*y*7)&15;
    const phase=(u-distance/(length*4))*(spell==='wind'?1.32:1.05)+(side<0?0:.5);
    const swell=Math.max(0,Math.sin(phase*Math.PI*2));
    const taper=Math.min(1,(1-u)*6,u*10);
    if(solid[i]){
      if(distance===0 && swell>.25)reflection[i]=2;
      continue;
    }
    if(distance<=0 || spell==='wind')continue;
    const depth=distance-1;
    if(spell==='water'){
      const wave=(1.05+reach*swell)*taper;
      if(depth>wave)continue;
      const lip=wave-depth;
      layer[i]=lip<1.1?(swell>.72?4:3):lip<2.7?2:0;
      if(swell>.89 && depth<2 && intensity>=3)layer[i]=2;
    }else{
      const bank=(1.45+reach*(.52+.58*swell))*(1-u*.84);
      if(depth>bank+1 || (depth>bank-.65 && grain<8))continue;
      layer[i]=grain<4?0:grain<9?1:grain<13?2:3;
      if(depth<bank*.55 && swell>.7 && grain>8)layer[i]=4;
    }
  }
}
function enchantCanvas(context,root){
  if(!spell) return;
  const {colors,crest}=spells[spell],level=auraLevels[intensity-1];
  const image=context.getImageData(0,0,32,32);
  const solid=cells.map((_,i)=>Boolean(image.data[i*4+3]));
  const bounds=new Map();
  for(const [i,{t,q}] of cells.entries()){
    if(!solid[i] || t<root+2) continue;
    const limits=bounds.get(t)||[q,q];
    bounds.set(t,[Math.min(limits[0],q),Math.max(limits[1],q)]);
  }
  const start=Math.min(...bounds.keys()),length=Math.max(...bounds.keys())-start;
  if(!(length>0)) return;
  const layer=new Int8Array(1024).fill(-1);
  const rgb=colors.map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)));
  if(['water','wind','earth'].includes(spell)){
    const front=new Int8Array(1024).fill(-1);
    const reflection=new Int8Array(1024).fill(-1);
    wrapStream(layer,solid,bounds,start,length,front,reflection);
    // The original sword occludes the rear pass. Reflections tint only metal.
    for(let i=0;i<solid.length;i++){
      if(solid[i]){
        layer[i]=-1;
        const shade=reflection[i];
        if(shade>=0){
          const pixel=image.data.subarray(i*4,i*4+3);
          const tint=Math.max(...pixel)-Math.min(...pixel)>55 ? .08 : .28;
          for(let k=0;k<3;k++)pixel[k]=Math.round(pixel[k]*(1-tint)+rgb[shade][k]*tint);
        }
      }
      if(front[i]>=0)layer[i]=front[i];
    }
  }else for(const [i,{t,q}] of cells.entries()){
    if(!bounds.has(t)) continue;
    const u=(t-start)/length;

    const [left,right]=bounds.get(t);
    const back=q<(left+right)/2;
    const d=back?left-q:q-right;
    if(spell==='rock'){
      if(solid[i]) layer[i]=obsidian(t,q,d,start,length,sectionRadius(bounds,t));
      continue;
    }
    if(spell==='ice'){
      layer[i]=blizzard(t,q,d,start,length,solid[i]);
      continue;
    }
    if(u>level.span) continue;
    const drift=spell==='thunder' ? .50 : .72;
    const along=u-Math.max(0,d-1)*drift/length;
    if(along<0 && d>0) continue;
    const phase=Math.max(0,along)/level.span*level.peaks+(back?.08:.54);
    const p=phase%1;
    const scale=(back?[.76,1,.60,.91]:[.48,.87,1,.65])[Math.floor(phase)%4];
    const envelope=Math.min(1,(level.span-u)*7, .25+u*9);
    const width=(level.base+level.height*scale*crest(p))*envelope;
    if(solid[i]){
      if(d===0 && width>.5) layer[i]=width>4?4:2;
      else if(d<0 && d>=-2 && width>3){
        for(let k=0;k<3;k++) image.data[4*i+k]=Math.round(image.data[4*i+k]*.68+rgb[2][k]*.32);
      }
      // A narrow foreground sweep crosses the blade only at high power.
      if(intensity>=3 && u>.14 && u<.73 && Math.abs(t-start-length*.43+q*.42)<.8)
        layer[i]=q<=0?4:3;
      continue;
    }
    if(d<=0 || (d>width+1 && !(intensity===1 && d===2 && u>=.12 && u<=.26))) continue;
    const fraction=d/(width+1);
    let shade=fraction>.80?1:fraction>.48?2:3;
    if(spell==='thunder') shade=fraction>.76?1:fraction>.46?2:4;
    if(spell==='flame') shade=fraction>.71?0:fraction>.45?1:3;

    layer[i]=shade;
  }
  // Flood from the original silhouette; reject tips detached by quantisation.
  const reached=solid.slice(),queue=[];
  reached.forEach((v,i)=>{if(v)queue.push(i);});
  for(const i of queue){
    for(const j of guardNeighbors(i)){
      if(j>=0 && !reached[j] && layer[j]>=0){reached[j]=true;queue.push(j);}
    }
  }
  layer.forEach((shade,i)=>{
    if(shade<0 || !reached[i])return;
    if(solid[i] && ['rock','wind','water','earth'].includes(spell)){
      const pixel=image.data.subarray(i*4,i*4+3);
      const inlay=Math.max(...pixel)-Math.min(...pixel)>55;
      if(spell==='rock' && inlay) return;
      const opacity=[.56,.74,.87,.94][intensity-1];
      const amount=spell==='rock' ? [.24,.43,.63,.78][intensity-1] : opacity*(inlay ? .65 : 1);
      for(let k=0;k<3;k++) pixel[k]=Math.round(pixel[k]*(1-amount)+rgb[shade][k]*amount);
    }else{
      image.data.set(rgb[shade],4*i);
      image.data[4*i+3]=255;
    }
  });
  context.putImageData(image,0,0);
}
