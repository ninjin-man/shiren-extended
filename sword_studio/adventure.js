// Each commission names the two qualities the owner will notice on the journey.
const stories={
 letters:[
 ['渡し守の鈴','霧の朝は船首が揺れる。櫂を持つ手を空けたいから、腰で邪魔にならぬ短い一本を。濡れた手でも革なら握れそうだ。','dagger','grip','0','対岸から鈴が二度鳴った。霧の中、乗客の子がまねて小さな鈴を鳴らしたという。','舟の縁に柄が当たらず、片手で綱を取れました。'],
 ['雪下の標本','氷穴の天井には薄青い結晶が咲く。隙間に届く細身の剣を、結晶と似た色で仕立ててくれ。','rapier','pal','ice','封筒から六角形の押し花が落ちた。氷の花を紙に写した最初の標本だ。','細い先が結晶の裏まで届いた。氷色の地に赤い胞子まで見えたよ。'],
 ['祭りの影絵','夜店で影絵をするんだ。舞台の後ろまで届く長剣に、鳥が羽ばたくような翼の鍔をつけてくれる？','long','guard','7','小さな切り絵が同封されていた。月を背景に、鳥と旅人が並んでいる。','剣を傾けると翼の影が天幕を渡ったよ。子どもたちは総立ちだった。'],
 ['鐘楼の継承式','祖父の鐘が十年ぶりに鳴る。遠くの広場からも見える大剣を。朝日を拾う金色が祖父のお気に入りだった。','great','pal','gold','返礼は一枚の楽譜。末尾に「次に鐘が鳴ったら工房まで聞こえますように」とある。','大きな金色の面が光った瞬間、広場のみんなが鐘を見上げました。']
 ],
 reforge:[
 ['旅立ちの紐','父の長剣を持って旅に出るよ。刃に残る小さな傷も思い出だから残してほしい。手になじむ革と、父が好きだった鋼の色にしてくれる？','grip','0','pal','steel','峠の宿で最初の手紙を書いている。柄を握ると、家の扉の感触を思い出した。'],
 ['渡り鳥の銀','河原で拾った銀を持ってきた。渡り鳥を目印に谷を越えたんだ。翼の鍔にして、銀は川面みたいな氷色で仕上げたい。','guard','7','pal','ice','渡り鳥が北へ飛んだ。鍔をその空にかざして、谷を越えた日のことを話した。'],
 ['夜市の赤い布','妹が夜市で赤い革を選んだ。金と赤でまとめて、柄はこの革で巻きたい。昔の刃と新しい布、似合うかな。','pal','gold','grip','0','布を選んだ妹から、曲がった字で「にあう」と一行だけ届いた。'],
 ['帰郷の紋','明日は帰郷の日。家の門にある菱の紋を鍔に写したい。柄頭は滑らかな大粒に。刃についた最初の傷を、父に見せるよ。','guard','10','grip','1','家の前で父は剣をひと目見て「あのときの刃だ」と笑った。旅のあいだの姿を、工房の帳面に綴じよう。']
 ]
};
const keepsakes={
  letters:[
    ['渡し場へ何を添える？','鈴紐','船首に鈴を結ぶと、岸の子どもが音を頼りに手を振った。','木札','対岸の水深を木札に刻み、次の渡し守へ手渡した。'],
    ['標本に添える道具は？','黒い台紙','透き通った結晶の六本の筋まで写し取れた。','綿の小箱','氷が溶ける前に、結晶の粒を村の子に見せられた。'],
    ['影絵の幕に何を描く？','三日月','鳥の影が月を横切るたび拍手が湧いた。','木立','木の枝に影の鳥がとまり、泣いていた子が笑った。'],
    ['鐘の音を誰に届ける？','丘の羊飼い','丘の向こうから、小さな羊の鈴がこたえた。','下町の楽団','路地から笛が重なり、町じゅうがひとつの歌になった。']
  ],
  reforge:[
    ['古い柄巻きはどうする？','旅のお守りに','古い革を手首に結んで最初の峠を越えた。','工房に預ける','工房の柱に古い革が掛かり、帰る場所の印になった。'],
    ['余った銀で何を作る？','鳥の留め具','襟元の銀の鳥を見て、渡し守が道を教えてくれた。','銀のしおり','銀のしおりを挟んだ頁に、渡り鳥の列を描いた。'],
    ['余り布をどこへ結ぶ？','旅袋に','妹の布が揺れたおかげで、人混みでも旅袋を見失わなかった。','鞘口に','鞘に布が触れる音が、夜市の小太鼓に似ていた。'],
    ['帳面の最後に何を残す？','父の署名','震えた署名の隣に、持ち主と鍛冶屋も名を書いた。','家族の手形','三つの手形の真ん中に、剣を置いた白い跡が残った。']
  ]
};
function openAdventure() {
  const game=new URLSearchParams(location.search).get('game');
  if (!Object.hasOwn(stories,game)) return;
  const letters=game==='letters', title=letters?'冒険者の手紙':'一本の剣の旅';
  const chapters=stories[game], saveKey='sword-journal-v1-'+game;
  document.title=title+'｜剣工房';
  document.querySelector('main').hidden=true;
  const page=$('adventure');page.hidden=false;
  let log=[],draft=null,report=false;
  try {
    const saved=JSON.parse(localStorage.getItem(saveKey));
    if(saved && Array.isArray(saved.log) && saved.log.length<=chapters.length &&
       saved.log.every(e=>e && e.s && hasDesign(shapeKey(e.s)) && palettes[e.s.pal])) {
      log=saved.log;report=!!saved.report && log.length>0;
      if(saved.draft && hasDesign(shapeKey(saved.draft)) && palettes[saved.draft.pal]) draft=saved.draft;
    }
  } catch {}
  function save(){try{localStorage.setItem(saveKey,JSON.stringify({log,draft,report}));}catch{}}
  function el(tag,text,cls){
    const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;
  }
  function action(label,fn,primary=false){const b=el('button',label,primary?'primary':'');b.onclick=fn;return b;}
  function caption(s){return [typeNames[s.typ],fields[3][2][s.guard],fields[6][2][s.pal]].join('・');}
  function history(){
    const row=el('div',null,'strip');
    for(const [i,entry] of log.entries()){
      const item=el('div');item.append(swordIcon(entry.s),el('small',(i+1)+'章 '+entry.score+'/2'));row.append(item);
    }
    return row;
  }
  function show(){
    page.replaceChildren();
    const heading=el('header');const home=el('a','剣工房へ');home.href=location.pathname;
    heading.append(el('h1',title),home);page.append(heading);
    if(log.length===chapters.length && !report){
      const panel=el('section',null,'panel');
      panel.append(el('h2',letters?'四通の返書が揃った':'一振りの旅の記録'),history(),
        el('p','叶えた願い　'+log.reduce((n,e)=>n+e.score,0)+' / 8'));
      log.forEach((entry,i)=>panel.append(el('p',chapters[i][0]+'　'+caption(entry.s))));
      const other=el('a',letters?'一本の剣の旅を遊ぶ':'冒険者の手紙を遊ぶ');other.href='?game='+(letters?'reforge':'letters');
      panel.append(other,el('p'),action('もう一度はじめる',()=>{log=[];draft=null;save();show();}));page.append(panel);return;
    }
    const index=report?log.length-1:log.length, ch=chapters[index];
    page.append(el('small',(index+1)+' / '+chapters.length+' 章'),el('h2',ch[0]));
    if(report){
      const entry=log[index], paper=el('article',null,'paper');
      paper.append(el('strong',letters?'冒険者からの返書':'持ち主の旅日記'),el('p',letters?(entry.score===2?ch[6]+' '+ch[5]:ch[5]):ch[6]),
        el('p',entry.note),el('p',entry.memory||''));
      page.append(paper,history(),action(index===chapters.length-1?'工房の帳面を開く':'次の手紙を開く',()=>{report=false;draft=null;save();show();},true));return;
    }
    if(!draft) draft={...(!letters && log.length?log[log.length-1].s:starter('long'))};
    page.append(el('article',ch[1],'paper'));
    const bench=el('section',null,'panel'),preview=el('div',null,'strip'),description=el('p');
    function refresh(){preview.replaceChildren();
      if(!letters && log.length){const old=el('div');old.append(swordIcon(log.at(-1).s),el('small','前章'));preview.append(old);}
      const now=el('div');now.append(swordIcon(draft),el('small','今回'));preview.append(now);description.textContent=caption(draft);save();}
    bench.append(preview,description);
    const options={
      typ:typeNames,guard:{1:'弧形',7:'翼形',10:'菱端'},grip:{0:'革巻き',1:'平滑な柄頭'},pal:fields[6][2]
    };
    for(const [key,opts] of Object.entries(options)){
      if(!letters && key==='typ') continue;
      const group=el('fieldset');group.append(el('legend',({typ:'刃',guard:'鍔',grip:'柄',pal:'仕上げ'})[key]));
      const row=el('div',null,'strip');
      for(const [v,name] of Object.entries(opts)){
        const b=action(name,()=>{
          if(key==='typ') draft={...draft,typ:v,l:starter(v).l,w:starter(v).w,tip:starter(v).tip};
          else draft[key]=v;
          for(const btn of row.children) btn.setAttribute('aria-pressed',String(btn===b));refresh();
        });b.setAttribute('aria-pressed',String(draft[key]===v));row.append(b);
      }group.append(row);bench.append(group);
    }
    const review=el('div');
    function wishes(){
      return letters?[['typ',ch[2]], [ch[3],ch[4]]]:[[ch[2],ch[3]],[ch[4],ch[5]]];
    }
    bench.append(action('仕上がりを見せる',()=>{
      const feedback=wishes().map(([k,v])=>({ok:draft[k]===v,name:options[k][v]}));
      review.replaceChildren(el('p',feedback.map(f=>(f.ok?'✓ ':'◇ ')+f.name).join('　')),
        el('p',keepsakes[game][index][0]),...[1,3].map(pos=>action(keepsakes[game][index][pos]+'で送り出す',()=>{
          const hits=wishes().filter(([k,v])=>draft[k]===v).length;
          log.push({s:{...draft},memory:keepsakes[game][index][pos+1],score:hits,note:hits===2?'二つの願いが叶った。':hits===1?'ひとつの願いが叶った。もうひとつは、工房らしい仕立てになった。':'思いがけない仕立て。旅人は新しい姿を帳面に写した。'});
          draft=null;report=true;save();show();window.scrollTo(0,0);
        },true)));
      review.scrollIntoView({block:'nearest'});
    }),review);
    bench.addEventListener('click',e=>{if(e.target.closest('fieldset'))review.replaceChildren();});
    page.append(bench);refresh();
  }
  show();
}
