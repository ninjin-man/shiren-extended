// Authored pixels use the long sword's anchor. Other weapons translate the
// same 45-degree lattice by an integer number of pixels along the blade.
const EDITOR_ROOT = -11;
const CELL_COUNT = 1024;
const editorCanvas = $('guardCanvas');
const editorCtx = editorCanvas.getContext('2d');
const editorPreview = $('guardPreview').getContext('2d');
const cells = Array.from({length:CELL_COUNT}, (_, i) => {
  const x = i % 32, y = i >> 5;
  return {x, y, t:x-y, q:x+y-31};
});
let customGuard = null;
let undoGuard = null;

function atCell(x, y) {
  return x >= 0 && x < 32 && y >= 0 && y < 32 ? y * 32 + x : -1;
}

function translateGuard(i, root) {
  const {x, y} = cells[i];
  const shift = (root - EDITOR_ROOT) / 2;
  return atCell(x + shift, y - shift);
}

function mirrorGuard(i) {
  const {x, y} = cells[i];
  return atCell(31-y, 31-x);
}

function flipGuard(i) {
  const {x, y} = cells[i];
  const center = EDITOR_ROOT - 2;
  return atCell(y + center, x - center);
}

function canEditGuard(i) {
  if (i < 0 || i >= CELL_COUNT) return false;
  const {t, q} = cells[i];
  return Math.abs(t - (EDITOR_ROOT - 2)) <= 9 && Math.abs(q) <= 15
    && [i, flipGuard(i)].every(index => index >= 0 &&
      Object.values(DATA.guardRoots).every(root => translateGuard(index, root) >= 0));
}

const editCells = cells.filter((_,i) => canEditGuard(i));
const editFrame = {
  x:Math.min(...editCells.map(cell=>cell.x)),
  y:Math.min(...editCells.map(cell=>cell.y)),
  right:Math.max(...editCells.map(cell=>cell.x)),
  bottom:Math.max(...editCells.map(cell=>cell.y))
};
editorCanvas.width = editFrame.right-editFrame.x+1;
editorCanvas.height = editFrame.bottom-editFrame.y+1;
editorCanvas.style.aspectRatio = editorCanvas.width + '/' + editorCanvas.height;

function guardFromJSON(candidate) {
  if (!candidate || typeof candidate.mirror !== 'boolean' ||
      !Array.isArray(candidate.pixels) || candidate.pixels.length > CELL_COUNT ||
      !candidate.pixels.every(i => Number.isInteger(i) && canEditGuard(i))) {
    throw new Error('Invalid guard');
  }
  return {mirror:candidate.mirror, pixels:new Set(candidate.pixels)};
}

function guardJSON() {
  return {mirror:customGuard.mirror, pixels:[...customGuard.pixels].sort((a,b) => a-b)};
}

function decodeSlots(encoded) {
  const slots = new Uint8Array(CELL_COUNT);
  let index = 0;
  for (const char of atob(encoded)) {
    const byte = char.charCodeAt(0);
    const end = index + (byte >> 5) + 1;
    slots.fill(byte & 31, index, end);
    index = end;
  }
  return slots;
}

function applySlotPatch(slots, id) {
  const bytes = atob(DATA.patchData[id]);
  for (let i = 0; i < bytes.length; i += 2) {
    const change = bytes.charCodeAt(i) | (bytes.charCodeAt(i+1) << 8);
    slots[change >> 5] = change & 31;
  }
}

function guardNeighbors(i) {
  const {x, y} = cells[i];
  return [atCell(x-1,y),atCell(x+1,y),atCell(x,y-1),atCell(x,y+1)];
}

function walkGuard(solid, seed, value) {
  const visited = new Set(seed);
  const queue = [...seed];
  for (let cursor = 0; cursor < queue.length; cursor++) {
    for (const i of guardNeighbors(queue[cursor])) {
      if (i < 0 || visited.has(i) || solid[i] !== value) continue;
      visited.add(i);
      queue.push(i);
    }
  }
  return visited.size;
}

// Shade exposed metal from the editable silhouette. Keep the rear edge
// in shadow and use the front bevel as the visible face of thin wings.
function shadeGuardMetal(arm, solid, index, edge) {
  const {x, y, q} = cells[index];
  const front = [atCell(x+1,y), atCell(x,y-1)];
  const rear = [atCell(x-1,y), atCell(x,y+1)];
  const frontExposed = front.some(i => i < 0 || !solid[i]);
  const rearExposed = rear.some(i => i < 0 || !solid[i]);
  if (frontExposed && !rearExposed) return q < 0 ? 11 : 10;
  if (edge) {
    // A one-pixel-wide ridge can face both directions on the raster.
    // Leave isolated tips dark and light runs that have adjacent guard metal.
    const ridge = front.some(i => arm[i]) && rear.some(i => arm[i]);
    return frontExposed && ridge ? (q < 0 ? 10 : 9) : 7;
  }
  const underBevel = front.some(i => arm[i] &&
    guardNeighbors(i).some(j => j < 0 || !solid[j]));
  if (underBevel) return q < 0 ? 10 : 9;
  const nearRear = rear.some(i => arm[i] &&
    guardNeighbors(i).some(j => j < 0 || !solid[j]));
  return nearRear ? 8 : 9;
}

function composeCustom(settings, guard) {
  const key = shapeKey({...settings, guard:0});
  const body = decodeSlots(DATA.variants[key]);
  const [bodyPatch, insidePatch] = DATA.editorBodies[key];
  applySlotPatch(body, bodyPatch);
  const inside = body.slice();
  applySlotPatch(inside, insidePatch);
  const root = DATA.guardRoots[settings.typ];
  const arm = new Uint8Array(CELL_COUNT);
  for (const index of guard.pixels) arm[translateGuard(index, root)] = 1;
  const solid = arm.map((pixel,i) => pixel || Number(body[i] !== 0));
  const first = solid.indexOf(1);
  const outside = cells.flatMap(({x,y},i) =>
    !solid[i] && (x===0 || x===31 || y===0 || y===31) ? [i] : []
  );
  const total = solid.reduce((n,v) => n+v,0);
  const error = walkGuard(solid,[first],1) !== total ? '鍔の一部が剣から離れています。'
    : walkGuard(solid,outside,0) !== CELL_COUNT-total ? '剣の輪郭に閉じた穴があります。' : '';
  const slots = body.slice();
  for (let i=0; i<CELL_COUNT; i++) {
    if (!solid[i]) continue;
    const {t,q} = cells[i];
    const edge = guardNeighbors(i).some(j => j<0 || !solid[j]);
    if (body[i] && (!arm[i] || t>=root || Math.abs(q)<=2)) {
      slots[i] = edge ? body[i] : inside[i];
    } else if (arm[i]) {
      slots[i] = shadeGuardMetal(arm,solid,i,edge);
    }
  }
  return {slots, error};
}

function putSlots(context, slots, palette) {
  const image = context.createImageData(32,32);
  slots.forEach((slot,i) => image.data.set(palette[slot],i*4));
  context.putImageData(image,0,0);
}

function drawGuardEditor(settings, slots, error) {
  $('guardEditor').hidden = !customGuard;
  if (!customGuard) return;
  const side = $('editSide').value;
  $('mirrorGuard').setAttribute('aria-pressed',customGuard.mirror);
  $('mirrorGuard').textContent = '自動反映 ' + (customGuard.mirror ? 'オン' : 'オフ');
  $('undoGuard').disabled = !undoGuard;
  $('guardError').textContent = error;
  $('saveGuard').disabled = !!error;
  editorCtx.clearRect(0,0,32,32);
  const root = DATA.guardRoots[settings.typ];
  for(let i=0;i<CELL_COUNT;i++) {
    if (!canEditGuard(i)) continue;
    const {x,y,q}=cells[i];
    const world = translateGuard(i,root);
    const selected = side==='left' ? q<=0 : q>=0;
    const slot = slots[world];
    const drawn = customGuard.pixels.has(i)
      && slot >= 7 && slot <= 11;
    editorCtx.fillStyle = drawn ? '#' + DATA.palettes[settings.pal][slot-1]
      : slot ? '#52637a' : selected ? '#344a5c' : '#192635';
    editorCtx.fillRect(x-editFrame.x,y-editFrame.y,1,1);
  }
  putSlots(editorPreview,slots,palettes[settings.pal]);
}

function changeGuard(action) {
  if (!customGuard) return;
  undoGuard = guardJSON();
  action(customGuard.pixels);
  showDesign();
}

$('editGuard').onclick = () => {
  if (customGuard) { $('guardEditor').scrollIntoView({block:'nearest'}); return; }
  const settings = state();
  const seed = decodeSlots(DATA.editorSeeds[[settings.typ,settings.w,settings.guard].join(':')]);
  const root = DATA.guardRoots[settings.typ];
  customGuard = {mirror:true,pixels:new Set(cells.flatMap((_,i) =>
    canEditGuard(i) && seed[translateGuard(i,root)] ? [i] : []
  ))};
  undoGuard = null;
  showDesign();
  $('guardEditor').scrollIntoView({block:'nearest'});
};
$('usePresetGuard').onclick = () => { customGuard=null; undoGuard=null; showDesign(); };
$('editSide').onchange = showDesign;
$('mirrorGuard').onclick = () => changeGuard(() => { customGuard.mirror = !customGuard.mirror; });
function moveGuardRegion(direction) {
  const point = Number($('guardPoint').value);
  const side = $('editSide').value;
  const selected = [...customGuard.pixels].filter(i => {
    const {q} = cells[i];
    return (side==='left' ? q<0 : q>0) && Math.abs(Math.abs(q)-point)<=2;
  });
  const moves = selected.map(i => [i,atCell(cells[i].x+direction,cells[i].y-direction)]);
  if (!moves.length || moves.some(([,i]) => !canEditGuard(i))) {
    $('guardError').textContent = 'この範囲を移動できません。ドット編集で形を調整できます。';
    return;
  }
  changeGuard(pixels => {
    const reflect = customGuard.mirror;
    for (const [i] of moves) {
      pixels.delete(i);
      if (reflect) pixels.delete(mirrorGuard(i));
    }
    for (const [,i] of moves) {
      pixels.add(i);
      if (reflect) pixels.add(mirrorGuard(i));
    }
  });
}
$('guardPointUp').onclick = () => moveGuardRegion(1);
$('guardPointDown').onclick = () => moveGuardRegion(-1);
$('flipGuard').onclick = () => changeGuard(pixels => {
  const previous = [...pixels];
  pixels.clear();
  for (const i of previous) pixels.add(flipGuard(i));
});
$('mergeGuard').onclick = () => changeGuard(pixels => {
  const side = $('editSide').value;
  for (const i of [...pixels]) {
    if (side==='left' ? cells[i].q>0 : cells[i].q<0) pixels.add(mirrorGuard(i));
  }
});
$('undoGuard').onclick = () => {
  if (!undoGuard) return;
  customGuard = guardFromJSON(undoGuard);
  undoGuard = null;
  showDesign();
};

let drawing = null;
function pointerCell(event) {
  const rect = editorCanvas.getBoundingClientRect();
  const x = Math.floor((event.clientX-rect.left)*editorCanvas.width/rect.width);
  const y = Math.floor((event.clientY-rect.top)*editorCanvas.height/rect.height);
  if (x<0 || x>=editorCanvas.width || y<0 || y>=editorCanvas.height) return -1;
  return atCell(x+editFrame.x,y+editFrame.y);
}

function drawGuardStroke(event) {
  const i = pointerCell(event);
  if (i<0) return;
  const start = cells[drawing.previous] || cells[i];
  const end = cells[i];
  const distance = Math.max(1,Math.abs(end.x-start.x),Math.abs(end.y-start.y));
  const side = $('editSide').value;
  for (let step=0;step<=distance;step++) {
    const x = Math.round(start.x+(end.x-start.x)*step/distance);
    const y = Math.round(start.y+(end.y-start.y)*step/distance);
    const cell = atCell(x,y);
    if (!canEditGuard(cell) || (side==='left' ? cells[cell].q>0 : cells[cell].q<0)) continue;
    const targets = customGuard.mirror ? [cell,mirrorGuard(cell)] : [cell];
    for (const target of targets) {
      if (drawing.add) customGuard.pixels.add(target); else customGuard.pixels.delete(target);
    }
  }
  drawing.previous = i;
  showDesign();
}

editorCanvas.onpointerdown = event => {
  if (!customGuard || drawing || event.button!==0) return;
  undoGuard = guardJSON();
  drawing = {id:event.pointerId,add:$('guardBrush').value==='add',previous:-1};
  editorCanvas.setPointerCapture(event.pointerId);
  drawGuardStroke(event);
};
editorCanvas.onpointermove = event => { if (drawing?.id===event.pointerId) drawGuardStroke(event); };
editorCanvas.onlostpointercapture = () => { drawing=null; };

const guardLibraryKey = 'sword-studio-custom-guards-v1';
function savedGuards() {
  try {
    const entries = JSON.parse(localStorage.getItem(guardLibraryKey) || '[]');
    return Array.isArray(entries) ? entries : [];
  } catch { return []; }
}
function refreshGuardLibrary() {
  const list = $('savedGuard');
  list.replaceChildren(new Option('保存した鍔を選ぶ',''));
  savedGuards().forEach(({name},i)=>list.add(new Option(name,String(i))));
}
$('saveGuard').onclick = () => {
  const name = $('guardName').value.trim();
  if (!name) { $('guardMessage').textContent='鍔の名前を入力してください。'; return; }
  try {
    const entries = savedGuards().filter(entry=>entry.name!==name);
    entries.unshift({name,guard:guardJSON()});
    localStorage.setItem(guardLibraryKey,JSON.stringify(entries));
    refreshGuardLibrary();
    $('guardMessage').textContent='鍔を保存しました。';
  } catch { $('guardMessage').textContent='端末に保存できませんでした。設計JSONを使ってください。'; }
};
$('savedGuard').onchange = () => {
  const value = $('savedGuard').value;
  if (!value) return;
  $('savedGuard').value = '';
  try {
    const saved = savedGuards()[Number(value)];
    customGuard = guardFromJSON(saved.guard);
    undoGuard = null;
    $('guardName').value = saved.name;
    showDesign();
  } catch { $('guardMessage').textContent='保存した鍔を読み込めませんでした。'; }
};
refreshGuardLibrary();
