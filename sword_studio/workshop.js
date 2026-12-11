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

// Positions are fractions of the actual blade length. Distances are measured
// outward from the nearest cutting edge, so every stroke grows from the metal.
const spells={
  flame:{name:'炎',colors:['af3528','f2792b','ffe77b'],strokes:[
    [[.04,0],[.20,3],[.30,5],[.37,3]],[[.23,0],[.39,2],[.53,5],[.63,4]],[[.59,0],[.74,3],[.86,4]]]},
  water:{name:'水',colors:['167397','3fc5d1','cffaf0'],strokes:[
    [[.05,0],[.15,2],[.30,4],[.46,4],[.61,2],[.69,0]],[[.52,0],[.69,2],[.83,3],[.92,2],[.89,1]]]},
  ice:{name:'氷',colors:['558bb8','a1d7ec','f0fbff'],strokes:[
    [[.15,0],[.21,3],[.35,5],[.27,1]],[[.43,0],[.50,3],[.65,6],[.54,1]],[[.72,0],[.79,2],[.88,3]]]},
  wind:{name:'風',colors:['528f78','8bd3af','e1f4cd'],strokes:[
    [[.04,0],[.16,2],[.33,3],[.46,2],[.55,0]],[[.64,0],[.75,2],[.90,3],[1,3]]]},
  thunder:{name:'雷',colors:['c28428','ffd348','ffffd7'],strokes:[
    [[.04,0],[.36,5],[.30,2],[.67,5],[.61,2],[.96,0]],[[.36,5],[.50,7],[.58,7]]]},
  earth:{name:'土',colors:['855334','c58a4b','f1cd85'],strokes:[
    [[.06,0],[.13,2],[.26,3],[.31,1]],[[.33,0],[.43,1],[.56,3],[.63,2]],[[.68,0],[.77,2],[.84,1]]]},
  rock:{name:'岩',colors:['556074','90979e','c8c6b8'],strokes:[
    [[.12,0],[.11,2],[.19,4],[.29,3],[.30,0]],[[.46,0],[.47,3],[.54,5],[.64,4],[.66,0]],[[.72,0],[.77,2],[.85,1]]]}
};
let spell='';
for(const [id,m] of Object.entries(spells)) $('spell').add(new Option(m.name,id));
$('spell').onchange=()=>{spell=$('spell').value;render();};
function enchantCanvas(context,root){
  if(!spell) return;
  const {colors,strokes}=spells[spell];
  const src=context.getImageData(0,0,32,32),edge=new Map();
  for(const {x,y,t,q} of cells){
    if(t<root+2 || !src.data[4*(32*y+x)+3]) continue;
    edge.set(t,Math.min(edge.get(t)??Infinity,q));
  }
  const sections=[...edge.keys()].sort((a,b)=>a-b);
  if(sections.length<2) return;
  function point([u,d]){
    const t=sections[Math.round(u*(sections.length-1))],q=edge.get(t)-d*1.6;
    return [Math.round((31+t+q)/2),Math.round((31-t+q)/2)];
  }
  function dot(x,y,shade){
    if(x<0||x>31||y<0||y>31)return;
    context.fillStyle='#'+colors[shade];context.fillRect(x,y,1,1);
  }
  // Wet film, frost or reflected light follows the metal itself between anchors.
  for(let n=0;n<sections.length;n++){
    const u=n/(sections.length-1), t=sections[n], q=edge.get(t);
    if(u>.94 || (u>.40 && u<.49) || (u>.74 && u<.81)) continue;
    const x=(31+t+q)/2,y=(31-t+q)/2;
    dot(x,y,u<.14?2:0);
    if(spell==='water' && u>.25 && u<.47) dot(x+1,y,1);
  }
  for(const stroke of strokes){
    let [x,y]=point(stroke[0]);
    dot(x,y,1);
    for(let j=1;j<stroke.length;j++){
      const [tx,ty]=point(stroke[j]),dx=tx-x,dy=ty-y;
      const steps=Math.max(1,Math.abs(dx),Math.abs(dy)),sx=x,sy=y;
      for(let k=1;k<=steps;k++){
        const nx=sx+Math.round(dx*k/steps),ny=sy+Math.round(dy*k/steps);
        // Bridge diagonal steps with one pixel, including the first contact.
        if(nx!==x && ny!==y) dot(nx,y,spell==='thunder'?1:0);
        const shade=(j===stroke.length-1 || (spell==='thunder' && j%2))?2:1;
        if(spell==='rock' || spell==='ice' || spell==='earth'){
          const boundary=edge.get(nx-ny);
          // Fill the space back to its socket; stones and crystals have solid bases.
          if(boundary!==undefined){
            let fx=nx,fy=ny;
            while(fx+fy-31<boundary){
              dot(fx,fy,0);
              if((fx+fy)%2===0)fx++;else fy++;
            }
          }
        }
        dot(nx,ny,shade);
        if(['rock','ice','flame','earth'].includes(spell) && j<stroke.length-1) dot(nx,ny+1,0);
        [x,y]=[nx,ny];
      }
    }
  }
}
