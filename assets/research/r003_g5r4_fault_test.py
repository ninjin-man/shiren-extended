"""R003-G5R-4 diagnostic experiment, 2026-12-15 00:00 JST.
Requires Pillow and NumPy. Known-fault test; not new production art.
The existing reviewed PNG bytes are loaded without editing the baselines.
"""
from pathlib import Path
from io import BytesIO
from collections import Counter
import base64, json, runpy
from PIL import Image
import numpy as np

ROOT=Path(__file__).resolve().parents[2]
def load(name):
    # Parse existing embedded dict without executing its restore script.
    import re
    text=(ROOT/"sword_studio"/"restore_baselines.py").read_text()
    pattern=r'["\x27]'+re.escape(name)+r'["\x27]\s*:\s*["\x27](iVBORw0KGgo[A-Za-z0-9+/=]+)["\x27]'
    match=re.search(pattern,text)
    assert match, name
    return np.array(Image.open(BytesIO(base64.b64decode(match[1]))).convert("RGBA"))
def stats(a,b):
    return {"changed":int(np.any(a!=b,axis=2).sum()),"mask_equal":bool(np.array_equal(a[:,:,3],b[:,:,3])),"histogram_equal":Counter(map(tuple,a.reshape(-1,4)))==Counter(map(tuple,b.reshape(-1,4)))}
def main():
    a,b=load("Q027_D1"),load("Q044")
    assert a.shape==b.shape==(32,32,4)
    y,x=np.indices(a.shape[:2]); t=x-y; q=x+y-31
    root=a.copy(); m=(t>=-8)&(t<=-7)&(abs(q)<=2)&(a[:,:,3]>0); root[m]=[41,47,60,255]
    flat=a.copy(); m=(t>=-6)&(t<=24)&(abs(q)<=2)&(a[:,:,3]>0); flat[m]=[117,145,165,255]
    scatter=b.copy()
    red=(b[:,:,0]>1.5*b[:,:,1].astype(float))&(b[:,:,3]>0)&(t>=-6)&(t<=22)&(abs(q)<=2)
    target=(t>=-6)&(t<=22)&(abs(q)>=3)&(abs(q)<=4)&(b[:,:,3]>0)&~red
    p=list(zip(*np.where(red))); z=list(zip(*np.where(target))); rng=np.random.default_rng(57); rng.shuffle(p);rng.shuffle(z)
    for u,v in zip(p,z):scatter[u],scatter[v]=b[v],b[u]
    cases=[("root_cut",a,root),("flat_blade",a,flat),("scattered_inlay",b,scatter)]
    out=Path("r003_g5r4_diagnostics");out.mkdir(exist_ok=True)
    results={}
    for n,ref,img in cases:
        results[n]=stats(ref,img)
        Image.fromarray(ref).save(out/(n+"_baseline.png"))
        Image.fromarray(img).save(out/(n+".png"))
    assert [v["changed"] for v in results.values()]==[5,62,104],results
    assert all(v["mask_equal"] for v in results.values())
    assert results["scattered_inlay"]["histogram_equal"]
    (out/"metrics.json").write_text(json.dumps(results,indent=2))
    print(results)
if __name__=="__main__":main()
