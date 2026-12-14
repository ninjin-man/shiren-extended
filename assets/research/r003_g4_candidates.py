# R003-G4 original research candidates, 2026-12-14 23:17 JST.
# Not approved production assets. Requires Pillow.
from PIL import Image
from pathlib import Path
import hashlib
P=dict(k='#211d24',o='#33292d',d='#543a30',b='#815437',m='#af7947',l='#dbad63',h='#f3d694',n='#24333e',s='#435567',t='#657f89',u='#99b2b3',v='#d0ded5',w='#fff0c5',r='#522b37',R='#894048',T='#c16558',H='#e79b79',a='#695c52',A='#a18c70',B='#d1b89a',C='#f3d4b0',g='#34433b',G='#537157',J='#8aa064',E='#c2cc8b')
MAPS = """shield 32 32 bfaa7e8e0c68d186ee64405600bac1bc7f05d1f9e424e501817898550d520198
-
-
14:kkkk
11:kkmllllbkk
8:kkmllhhllmmmbbkk
5:kkhllhllllmmmmmbbbbkkk
4:khllllmmmmmmmmmmmmbbbbdk
4:khknnnnnnnnnnnnnnnnnnkbk
4:khknssssttttttttssnnnkbk
4:khkstuuuuuuuttttttssnkbk
4:khkstuuuuuukktttttssnkbk
4:khkstuuuuukllkttttssnkbk
4:khkstuuuuklhhbktttssnkbk
4:klkstuuuklhhlbbktssnnkbk
4:klkstuuklhhllmbbkssnnkbk
4:klkstuuuklhhlmbktssnnkbk
4:klkstuuuuklhmbkttssnnkbk
4:klkstuuuuukmbktttssnnkbk
4:klkstuuuuuukkttttssnnkbk
5:klksttttttttttttsnnkbk
5:klksttttttttttttsnnkbk
6:kmksttttttttttsnnkbk
7:kmksttttttttsnnkbk
8:kmksttttttsnnkbk
9:kmkstttsssnkdk
10:kmksttssnkdk
11:kmkstsnkdk
12:kmksnkdk
13:kmmdbk
14:kmbk
15:kk
-

flask 16 16 f87fcb8eaa94a4a826f5aca1dbbf9082ffccfdbbbd0f19a0a153ce526cb93b08
-
6:kmmk
5:khllmk
5:kdbbdk
6:kuk
6:kvk
5:kvutk
4:kvuuutk
3:kvurRtttk
3:kvRHHTRtk
3:kvRHHRTsk
3:kuTRTTrrk
3:ktTRrrrsk
4:krrrrsk
5:kkkkk
-

porter_front 24 32 6eb1250ca6e37d300a53034058d9ae808b9e10b20f9e880fa56a72ef8837c840
-
-
9:kkkkkk
7:kkmmmmkk
6:kmlhhllmmk
5:kmlhhllllmmk
5:klhlllmmmbmk
5:kllmmmbbbdmk
5:kkdddbbddddk
6:kACCCBBBAk
6:kCCkCCkCAk
6:kCCCCCCBAk
7:kABBrBAk
8:kAAAdk
6:kkssnnttkkk
5:ksutttnttstsk
4:ksutttnnttsttsk
3:ksusttnnnttttssk
3:kBdssnndnnsttBBk
3:kCAsnnkmmknstBAk
3:kAAnnkhlmbknnAAk
4:kkkknkhllbknkkk
6:knskhllmbksnk
6:ksskmlmbdksnk
6:ksskkdddksnk
7:ksnnnnnnsnk
7:kssnk.knssk
7:kssnk.knssk
6:knnnk.knnnnk
6:kAAAk.kAAAdk
6:kkkkk.kkkkkk
-

porter_side 24 32 fa08f392046ff751bd81ee6fd62d13001cbce5dec69ee1f500828a1dd2cea14b
-
-
9:kkkkkk
7:kkmmmmkk
6:kmlhhllmmk
5:kmlhhllllmmk
5:klhlllmmmbmk
5:kllmmmbbbdmk
5:kkdddbbddddk
6:kAACCCCBAk
6:kABCCCkCAk
7:kBBCCCCCAk
7:kABBBBAk
8:kAAAdk
6:kkssnnttkkk
5:kmmbdnttutsk
4:kmlmbdnntuutsk
4:kmlmbdnnttttsk
4:kmlmbdnnstttBBk
4:kmmbdknnnttBCAk
4:kbddkhnnnsBAAk
5:kkkkhlmbknkkk
7:khlmbdksnk
7:kmlmbdksnk
7:kkdddksnnk
8:knnnnnnsk
7:kssnnkssk
6:kssnk.knssk
6:knnnk..knnnk
6:kAAAk..kAAAdk
6:kkkkk..kkkkkk
-"""
def main():
    out=Path('r003_g4_candidates')
    out.mkdir(exist_ok=True)
    for block in MAPS.strip().split('\n\n'):
        header,*rows=block.splitlines()
        name,w,h,digest=header.split()
        w,h=int(w),int(h)
        assert len(rows)==h
        im=Image.new('RGBA',(w,h))
        for y,row in enumerate(rows):
            if row=='-':continue
            x,r=row.split(':')
            x=int(x)
            assert x+len(r)<=w
            for j,c in enumerate(r):
                if c!='.':im.putpixel((x+j,y),tuple(bytes.fromhex(P[c][1:]))+(255,))
        assert hashlib.sha256(im.tobytes()).hexdigest()==digest, name
        im.save(out/(name+'.png'))
        print(name, im.size, digest)
if __name__=='__main__':main()
