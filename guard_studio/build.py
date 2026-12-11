"""Precompute guards from shared profile data and material slots."""
from itertools import product
from pathlib import Path
import json
import hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import binary_erosion, binary_fill_holes, label

P = Path(__file__).resolve().parent
PROFILES = {
    'arc': [(0,-2,3),(3,-2,2),(6,-1,2),(9,0,3),(11,1,5),(12,3,5)],
    'wing': [(0,-3,4),(3,-2,3),(5,-1,2),(7,-2,2),(9,-4,1),(11,-5,-1),(12,-5,-3)],
    'diamond': [(0,-3,4),(3,-2,3),(5,-1,2),(7,-1,2),(9,-3,3),(11,-2,2),(12,0,1)],
}
PALETTES = {
    'brass': ['302b32','654535','a57342','d9a765','f5d38b','fff0ba'],
    'silver': ['252b40','41445e','66758b','9bafbc','d3e5dd','f5f4d5'],
    'oldgold': ['302735','5c3942','986047','c38b58','ebbb74','ffe5a0'],
}
NAMES = {'arc':'弧形', 'wing':'翼形', 'diamond':'菱端'}
DEFAULT_PALETTES = dict(zip(PROFILES, PALETTES))
Y, X = np.indices((32,32))
U, V = X-15, Y-15
R = abs(U)


def generate(family, width, curve, thick):
    if family not in PROFILES or width not in (0,1,2) or curve not in (0,1,2) or thick not in (0,1):
        raise ValueError('Unsupported settings')
    span = (10,12,14)[width]
    distance = R*12/span
    nodes = np.array(PROFILES[family])
    upper = np.interp(distance, nodes[:,0], nodes[:,1])
    lower = np.interp(distance, nodes[:,0], nodes[:,2])
    # Bend both faces together, keeping the terminal attached to the arm.
    bend = (curve-1)*2*np.clip((distance-3)/9,0,1)
    upper += bend
    lower += bend + thick*np.clip((12-distance)/6,0,1)
    mask = (R<=span)&(V>=upper)&(V<=lower)
    edge = mask & ~binary_erosion(mask)
    slots = np.zeros((32,32),np.uint8)
    slots[mask] = 3
    slots[mask&(V>(upper+lower)/2)] = 2
    slots[mask&(V<=upper+1)] = 5
    slots[mask&(V<=upper+2)&(V>upper+1)] = 4
    slots[edge] = 1
    slots[edge&(U<0)&(V<=upper+1)] = 4
    boss = mask&(abs(U)/3+abs(V-.5)/3.5<=1)
    slots[boss] = 3
    slots[boss&(U<0)] = 5
    slots[boss&(U>0)] = 2
    slots[boss&(U==0)&(V<=1)] = 6
    assert label(mask)[1]==1, (family,width,curve,thick,'disconnected')
    assert np.array_equal(binary_fill_holes(mask),mask)
    assert np.array_equal(mask[:,:31],np.fliplr(mask[:,:31]))
    assert not (mask[0].any() or mask[-1].any() or mask[:,0].any() or mask[:,-1].any())
    return slots


def rgba(slots, palette):
    colors = np.array([[0,0,0,0]]+[[*bytes.fromhex(c),255] for c in PALETTES[palette]],np.uint8)
    return Image.fromarray(colors[slots])


def build():
    maps = {}
    output = P/'png'
    output.mkdir(exist_ok=True)
    distinct = set()
    for family, width, curve, thick in product(PROFILES,range(3),range(3),range(2)):
        slots = generate(family,width,curve,thick)
        key = ':'.join(map(str,(family,width,curve,thick)))
        maps[key] = ''.join(map(str,slots.flatten()))
        distinct.add(slots.tobytes())
        for palette in PALETTES:
            rgba(slots,palette).save(output/f'{key.replace(":","_")}_{palette}.png')
    # Pixel hashes of the three user-evaluated PNGs.
    baseline_hashes = {
        'arc': '690121676f3860222e2e69c18704aeda4067f4b0783f67f15fc7ec625aa04640',
        'wing': 'a59de1d075894232fbf2a73dbbf46f8897bf9d6acf9514134e799e4eacd7f804',
        'diamond': 'a35f6185ba2d64e7700fa1abbd387c6b5ab13b2dcc40acd6103c341e99eae5c6',
    }
    for family, expected in baseline_hashes.items():
        actual = rgba(generate(family,1,1,0),DEFAULT_PALETTES[family])
        assert hashlib.sha256(actual.tobytes()).hexdigest() == expected
    payload = dict(maps=maps,palettes=PALETTES,defaults=DEFAULT_PALETTES)
    template = (P/'template.html').read_text()
    (P/'guard_studio.html').write_text(template.replace('/*DATA*/',json.dumps(payload,separators=(',',':'))))
    metrics = dict(settings=len(maps),unique_slot_maps=len(distinct),images=len(maps)*len(PALETTES))
    (P/'metrics.json').write_text(json.dumps(metrics,indent=2))
    board = Image.new('RGB',(390,545),'#17212d')
    draw = ImageDraw.Draw(board)
    font_path = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
    font = ImageFont.truetype(font_path,14)
    draw.text((12,6),'鍔の自動生成　3系統',font=ImageFont.truetype(font_path,22),fill='white')
    settings = [(1,1,0),(0,0,0),(2,2,1)]
    for row,family in enumerate(PROFILES):
        yy = 46+row*163
        draw.text((12,yy),NAMES[family]+'　基準／短く反る／長く厚い',font=font,fill='white')
        for col,setting in enumerate(settings):
            im = rgba(generate(family,*setting),DEFAULT_PALETTES[family])
            bg = Image.new('RGBA',(32,32),'#7c8999')
            bg.alpha_composite(im)
            xx=12+col*126
            board.paste(bg.resize((96,96),Image.Resampling.NEAREST),(xx,yy+27))
            board.paste(bg,(xx+64,yy+128))
    board.save(P/'comparison.png')
    print(metrics)

if __name__=='__main__':
    build()
