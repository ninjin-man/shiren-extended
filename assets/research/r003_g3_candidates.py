"""R003-G3 original candidates, 2026-12-14 23:04 JST.
Research only. Not approved production assets. Each row is offset:pixel codes.
Usage: python r003_g3_candidates.py (requires Pillow).
"""
from PIL import Image
from pathlib import Path
from hashlib import sha256

P = {"k":"#211d1b","o":"#342925","d":"#4b362b","b":"#704a32","m":"#a76c3b","l":"#d6a45c","h":"#f4d594","n":"#232b37","s":"#384756","t":"#586f7b","u":"#849aa0","v":"#c6d7cf","w":"#f2ead7","r":"#502e32","R":"#85443d","T":"#bf6750","H":"#e6a17a","e":"#353e2e","f":"#536047","g":"#7e8657","j":"#b4b67b","a":"#78695b","A":"#a5957c","B":"#cfb99b","C":"#ead6b3"}
DATA = {
"sword": (32,32,"08976e8813100f2c930f1a73272d023225106e1316ef23ed038ecad146947dd3", """
-
15:k
14:kuk
14:kvk
13:kuutk
13:kvstk
12:kuvsttk
12:kvusttk
11:kvuunttsk
11:kwuunttsk
11:kwuunttuk
11:kvuunttuk
11:kvuunttuk
11:kvuunttsk
11:kvuunttsk
11:kvuunttsk
7:kk..kuutnttsk..kk
7:klk.kustnttsk.kmk
7:khmk.kutntsk.kmbk
8:khmkkukkkskkmbk
9:khmmkkvkkmmbk
10:kllmvuvmmmk
11:kkbttsbkk
14:kbk
14:kRk
14:kTk
14:krk
14:kTk
14:krk
13:klmbk
14:kkk
-
"""),
"lantern": (24,24,"b96e875bc9d7281de246e7cd6a1a9594b9c0095d9e42ff1b1e8cea804da53998", """
-
-
10:kkkkk
9:mllmbkk
8:mlm...bkk
8:lbm...bkk
8:kbkkkbkkk
9:bmmmhmb
6:kkhhhhhmmmmkk
5:kbhmmmmmmmmmmbk
5:ddddddddddddddd
4:krolhmmmobrrrrokk
4:krolhllmobTHTrokk
4:krolllhmobHHTTokk
4:krollhhloTHHHTTok
4:krolhhwhoHHHTTTok
4:krolhhhmoHHHTTrok
4:krrohhhmoHTTTTork
4:kkrommrrorTrrorkk
5:kdlllmmmmmmdddk
5:kkdddddddddddkk
6:kkkkkkkkkkkkk
-
-
"""),
"courier": (24,32,"a1e55ab5dc38c59b14d99c72e0f5f188e154aa9b87ee5fc12de9644d108e68ad", """
-
-
8:kkkkkkk
7:kkrrRrrrk
6:krRTHTTTRrrk
5:kkrTTRRRRTTRk
5:krRTRRRrRRrRr
5:krRRRRrddrRrkk
5:krRRRrCBBBArdk
5:krbrrCkBBBdAdk
6:kbrBBBBBCBAk
6:kblBBBCCBBAk
6:kkbABBBBbAdk
7:nndAAAAAdk
6:ntuudddddnnn
5:ntssstvtssttsnn
4:nussssssnlsstssnk
3:kssdnnnsnnnlnsttsn
3:ndBdmllmnmmmdnrrrnk
2:kkBBBdllmmmmmmoTTRrk
2:kdBBBdlmmmmmmboRhTrk
3:kdBdommmllmmooRRrrk
3:kdddddooldoobrrRrrk
4:kkbbbdddbbbbbbrk
5:kkbbbbbbbbbbkkk
5:ksussnnnnttnnk
4:kkusanknnntttnk
4:kaaannkkknnnnnk
5:nnnnkk.knnaaank
5:kkkkk..kknnnnk
13:kkkkkk
-
"""),
"marker": (32,32,"6494dd3e69ecde0c6f2c7306ecd54f193efa077e952a7c796671b2a7b66ee24e", """
-
-
-
12:kkkkkkkkk
11:ksssssssskk
11:svvvvuutsskk
10:ktuuuuvvttsssk
9:ktuuuuuuuuttssk
9:ktuuuusuuutttsk
9:ktuuuuunuutttsk
9:ktuussssnutttsk
9:ktuuvvvnuuuttsk
9:ktuuuusuuutttsk
9:kttvutuuuuttssk
9:ktuvutuuuuttssk
9:ktutuutsuuttssk
9:ktutuusuuuttssk
9:ktutuusuttttssk
9:kettttutttttosk
8:eefosstttttooaskk
8:gjfeeeoooooaaaaskk
7:ejfgffeaaaaaaaaaass
6:keggfeeeAaaaaaaaaaask
5:keeeBBBAAAAAAaaaaaeask
5:keaAAAAAAAAAdddegjfeesk
4:kseAAAbAAAAAaaaadjgffesk
4:ksssaAabbbbaaaaaefgeeek
5:kkssaaaaaaaaaaaasesskk
7:kssssssssssssskkkkk
8:kkkkkkkkkkkkk
-
-
""")
}

def main():
    out=Path("r003_g3_candidates")
    out.mkdir(exist_ok=True)
    for name,(w,h,digest,encoded) in DATA.items():
        rows=encoded.strip().splitlines()
        assert len(rows)==h
        im=Image.new("RGBA",(w,h))
        for y,line in enumerate(rows):
            if line=="-": continue
            offset, row=line.split(":")
            x=int(offset)
            assert x+len(row)<=w
            for i,c in enumerate(row):
                if c==".": continue
                v=P[c][1:]
                im.putpixel((x+i,y),tuple(int(v[j:j+2],16) for j in (0,2,4))+(255,))
        assert sha256(im.tobytes()).hexdigest()==digest,name
        im.save(out/(name+".png"))
        print(name, im.size, digest)
if __name__=="__main__": main()
