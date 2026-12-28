// Prime Suspect: study the picture, match the evidence to the lineup, and tap the right person.
// Every case is dealt fresh and checked so that exactly one person matches everything in the picture.
(()=>{
  const $=id=>document.getElementById(id),R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
  const mix=a=>{a=a.slice();for(let i=a.length;i>1;){const j=R(i--);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const load=k=>{try{return localStorage.getItem(k)}catch(e){return null}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const A=window.PSArt;

  /* ---------- colors ---------- */
  const SPILL={red:'#e02424',blue:'#2468e0',green:'#37b34a',yellow:'#ffd21f',pink:'#ff5fa8',purple:'#8a3fd1',orange:'#ff8420',black:'#26262b',brown:'#6b3a1c'};
  const TOPS={teal:'#35a79c',blue:'#2b5fc4',red:'#c2303f',green:'#7fa335',tan:'#e0a24e',purple:'#7d55b8',pink:'#e77fa6',gray:'#8a949e',orange:'#ec7a34'};
  const hexName=(o,h)=>Object.keys(o).find(k=>o[k]===h);

  /* ---------- the people ---------- */
  // skin, hair style, hair color, face, old, woman's face (lash), build, height, usual top style
  const SK=['#8a5230','#6d3f24','#f2c29b','#ffd9b8','#c98a57','#e0a878','#a8683c'];
  const CAST=[
    [0,'short','#c9ccd1','stache',1,0,28,.99,'zip'],[3,'bob','#33211a','none',0,1,23,.93,'zip'],[2,'side','#7a4526','beard',0,0,28,1.02,'zip'],
    [5,'spiky','#1f1a1c','none',0,0,25,1,'hoodie'],[3,'curly','#d3d6da','none',1,1,29,.92,'cardigan'],[1,'afro','#241815','none',0,1,24,.96,'cardigan'],
    [0,'braids','#1f1614','beard',0,0,27,1.02,'hoodie'],[2,'long','#e2b04a','none',0,1,23,.95,'zip'],[1,'bald','#3a2a22','beard',0,0,31,1.02,'polo'],
    [4,'pony','#3b231a','none',0,1,23,.94,'polo'],[6,'short','#1f1614','none',0,0,26,1.01,'suit'],[2,'bald','#c9ccd1','stache',1,0,31,.97,'cardigan'],
    [3,'bun','#a63f1f','none',0,1,24,.95,'cardigan'],[4,'short','#2a1c18','beard',0,0,30,.98,'polo'],[1,'bun','#8e9299','none',1,1,28,.92,'suit'],
    [5,'side','#1f1a1c','none',0,0,24,.99,'polo'],[6,'curly','#4a2718','none',0,1,26,.95,'hoodie'],[3,'spiky','#d9742b','none',0,0,24,1,'zip']
  ].map(([s,hair,hc,face,old,lash,build,ht,style],id)=>({id,skin:SK[s],hair,hc,face,old,lash,build,ht,style,brow:id%3===1,ear:lash&&id%2===0}));

  /* ---------- the places ---------- */
  const O=(skin,hair,hc,lash,top,apron,x)=>({skin:SK[skin],hair,hc,face:'none',lash,top,apron,...x});
  const TILE={floor:'tile',fl:['#f1e3c4','#d9c59c']},WOOD={floor:'wood',fl:['#d9a765','#b8843f']},GRASS={floor:'grass',fl:['#79c257','#55993a'],out:1};
  const THEMES=[
    {title:['WHO WRECKED','THE BAKERY?'],sign:'BAKERY',signC:'#a2432b',wall:'#fbe3cf',...TILE,counter:'#a9622f',shelf:['bread','cake','cookie','bread'],spill:'JAM',colors:['red','purple'],box:'jar',loot:['cookie'],big:'oven',owner:O(2,'bun','#6b3a22',1,'#e77fa6','#fff')},
    {title:['WHO TRASHED','THE TOY STORE?'],sign:'TOY STORE',signC:'#2b5fc4',wall:'#d8ecfb',...WOOD,counter:'#3f8fc0',shelf:['block','teddy','car','ball','duck'],spill:'SLIME',colors:['green','pink'],box:'box',loot:['car','duck','block'],big:'teddyBig',owner:O(0,'short','#1f1614',0,'#ffcf3f','#c2303f')},
    {title:['WHO RUINED','THE GARDEN SHOP?'],sign:'GARDEN SHOP',signC:'#2f7a3a',wall:'#e9f3d4',...TILE,counter:'#8a5a34',shelf:['pot','flower','pot','carrot'],spill:'DYE',colors:['blue','purple'],box:'basket',loot:['carrot','flower'],big:'plants',owner:O(3,'long','#d9742b',1,'#7fa335','#d9c59c')},
    {title:['WHO TORE UP','THE BARBERSHOP?'],sign:'BARBER',signC:'#c2303f',wall:'#dbe9ee',...TILE,fl:['#f4f4f0','#b9c3c8'],counter:'#5a3a2a',shelf:['bottle','spray','bottle','comb'],spill:'HAIR DYE',colors:['blue','red','purple'],box:'jar',loot:['comb'],big:'barber',owner:O(1,'bald','#2a1c18',0,'#2f3b4a','#c2303f',{face:'beard'})},
    {title:['WHO RUINED','THE ART STUDIO?'],sign:'ART STUDIO',signC:'#7d55b8',wall:'#f4e9f7',...WOOD,counter:'#7d5a9a',shelf:['brush','jar','pencil','bottle'],spill:'PAINT',colors:['yellow','red','blue','green','orange'],box:'jar',loot:['brush','pencil'],big:'easel',owner:O(4,'curly','#3b231a',1,'#35a79c','#f1d9a8')},
    {title:['WHO SMASHED UP','THE MUSIC STORE?'],sign:'MUSIC',signC:'#c2303f',wall:'#f9e2b8',...WOOD,counter:'#6d3f2a',shelf:['guitar','note','guitar','note'],spill:'SODA',colors:['orange','brown','red'],box:'basket',loot:['stick','note'],big:'drums',owner:O(5,'pony','#1f1a1c',1,'#7d55b8','#33363d')},
    {title:['WHO RAIDED','THE CANDY SHOP?'],sign:'CANDY',signC:'#e0458a',wall:'#ffe0ec',...TILE,fl:['#fff4f7','#f1c3d3'],counter:'#e77fa6',shelf:['jar','lollipop','jar','lollipop'],spill:'SYRUP',colors:['brown','green','red'],box:'jar',loot:['lollipop'],big:'candy',owner:O(6,'afro','#241815',1,'#8fd0f0','#fff')},
    {title:['WHO MESSED UP','THE LIBRARY?'],sign:'LIBRARY',signC:'#3a4f7a',wall:'#efe2c6',...WOOD,counter:'#7a4a2a',shelf:['book','book','book'],spill:'INK',colors:['black','blue','purple'],box:'box',loot:['pencil','book'],big:'ladder',owner:O(3,'curly','#d3d6da',1,'#7f6bb0','#e8dcc0',{old:1})},
    {title:['WHO WRECKED','THE PIZZA PLACE?'],sign:'PIZZA',signC:'#c2303f',wall:'#fff0d2',...TILE,fl:['#f7efe0','#d8a99a'],counter:'#b8432f',shelf:['pizza','shaker','bottle','pizza'],spill:'SAUCE',colors:['red','orange'],box:'box',loot:['shaker','pizza'],big:'oven',owner:O(5,'short','#1f1a1c',0,'#fff','#c2303f',{face:'stache'})},
    {title:['WHO HIT','THE SURF SHOP?'],sign:'SURF SHOP',signC:'#1f7fa8',wall:'#d2f1f3',...WOOD,fl:['#ecd6a4','#cfb173'],counter:'#38a0b8',shelf:['shell','shirt','star','bottle'],spill:'WAX',colors:['pink','yellow','green'],box:'basket',loot:['shell','star'],big:'surf',owner:O(4,'side','#e2b04a',0,'#ff8b3d','#fff')},
    {title:['WHO ROBBED','THE JEWELRY STORE?'],sign:'JEWELRY',signC:'#8a4f7d',wall:'#ecdff0',...TILE,fl:['#f5eef7','#cdb9d3'],counter:'#8a4f7d',shelf:['ring','crown','trophy','ring'],spill:'POLISH',colors:['purple','green','blue'],box:'box',loot:['ring'],big:'glasscase',owner:O(0,'bob','#1f1614',1,'#33363d','#c9b3d6')},
    {title:['WHO TRASHED','THE BIKE SHOP?'],sign:'BIKE SHOP',signC:'#2b5fc4',wall:'#e3e8ea',...TILE,fl:['#d9dde0','#aab3ba'],counter:'#4a5f73',shelf:['helmet','wrench','spray','helmet'],spill:'GREASE',colors:['black','green'],box:'box',loot:['wrench'],big:'bike',owner:O(2,'spiky','#7a4526',0,'#2b5fc4','#f0b43a')},
    // connections: nobody's in trouble, but who is tied to it?
    {link:1,title:['WHO LEFT','THE SECRET GIFTS?'],sign:'HAPPY HOLIDAYS',signC:'#c2303f',wall:'#e6f0dc',...WOOD,counter:'#8d4a34',shelf:['gift','teddy','gift','book'],spill:'GLITTER',colors:['yellow','green','red'],box:'box',loot:['bow'],big:'tree',owner:O(1,'braids','#241815',1,'#c2303f','#fff')},
    {link:1,title:['WHO SAVED','THE LOST DOG?'],sign:'WELCOME HOME',signC:'#2f7a3a',wall:'#bfe6fb',...GRASS,counter:'#c98a4c',shelf:['bone','bone'],spill:'BERRIES',colors:['purple','red'],box:'basket',loot:['bone'],big:'doghouse',owner:O(3,'side','#7a4526',0,'#35a79c','#f1d9a8')},
    {link:1,title:['WHO BAKED','THE SURPRISE CAKE?'],sign:'THE KITCHEN',signC:'#c2603f',wall:'#fff0d2',...TILE,counter:'#5f9a94',shelf:['cake','jar','bread','cake'],spill:'ICING',colors:['pink','blue','yellow'],box:'jar',loot:['whisk'],big:'fridge',owner:O(6,'short','#c9ccd1',0,'#ec7a34','#fff',{old:1,face:'stache'})},
    {link:1,title:['WHO PAINTED','THE MYSTERY PICTURE?'],sign:'GALLERY',signC:'#7d55b8',wall:'#f3ead9',...WOOD,counter:'#6a5a8a',shelf:['jar','brush','trophy','brush'],spill:'PAINT',colors:['orange','blue','green','red'],box:'jar',loot:['brush'],big:'easel',owner:O(5,'bun','#1f1a1c',1,'#2b5fc4','#f7d9e3')}
  ];
  // go through every place before any repeats
  function nextTheme(){
    let bag=[];try{bag=JSON.parse(load('ps-bag2')||'[]')}catch(e){}
    bag=Array.isArray(bag)?bag.filter(i=>THEMES[i]):[];
    if(!bag.length)bag=mix(THEMES.map((_,i)=>i));
    const i=bag.pop();keep('ps-bag2',JSON.stringify(bag));return i;
  }

  /* ---------- the evidence ---------- */
  const NAMES={cookie:'cookie',car:'toy car',duck:'rubber duck',block:'toy block',carrot:'carrot',flower:'flower',comb:'comb',brush:'paintbrush',pencil:'pencil',stick:'drumstick',note:'music note',lollipop:'lollipop',book:'book',shaker:'pepper shaker',pizza:'pizza slice',shell:'seashell',star:'starfish',ring:'ring',wrench:'wrench',bow:'red bow',bone:'dog bone',whisk:'whisk'};
  const HAIRN={short:'short hair',side:'short, swept hair',spiky:'spiky hair',afro:'a round afro',bald:'a bald head',bob:'a bob haircut',long:'long hair',bun:'a bun on top',pony:'a ponytail',curly:'big curls',braids:'long braids'};
  const an=w=>(/^[aeiou]/.test(w)?'an ':'a ')+w;
  // hint: said when you ask. why: said when it's solved. not: why somebody else is cleared
  const SAY={
    spill:v=>{const n=hexName(SPILL,v);return {hint:`Somebody stepped in the ${n} spill. Check everyone's legs.`,why:`Has the ${n} spill on one leg`,not:`no ${n} on the legs`}},
    loot:v=>({hint:`One ${NAMES[v]} is missing. Check everyone's pockets.`,why:`Has a ${NAMES[v]} in the pocket`,not:`no ${NAMES[v]} in the pocket`}),
    drop:v=>{const n=v.k==='glasses'?'glasses':v.k,t=v.k==='glasses';return {hint:`${t?'Those glasses were':`That ${n} was`} dropped on the way out. Anyone still wearing ${t?'some':'one'} is in the clear.`,why:`Dropped the ${n} on the floor`,not:t?'still wearing glasses':`still wearing ${an(n)}`}},
    mud:()=>({hint:'Muddy footprints lead away. Check everyone\'s shoes.',why:'Has mud on both shoes',not:'clean shoes'}),
    glass:()=>({hint:'Something got broken. Look for a bandaged hand.',why:'Has a bandage on one hand',not:'no bandage'}),
    scrap:v=>{const n=hexName(TOPS,v);return {hint:`A ${n} scrap is caught on the counter. Match it to a top.`,why:`Wears a ${n} top, like the scrap on the counter`,not:`top isn't ${n}`}},
    cctv:v=>({hint:'The camera caught a shadow. Match the shape of the hair.',why:`Has ${HAIRN[v]}, like the camera shadow`,not:"hair doesn't match the camera"})
  };
  const has={ // does person p match evidence value v?
    spill:(p,v)=>p.stain===v,loot:(p,v)=>p.pocket===v,drop:(p,v)=>!(p.wear&&p.wear.k===v.k),mud:p=>!!p.mud,glass:p=>!!p.band,scrap:(p,v)=>p.top===v,cctv:(p,v)=>p.hair===v
  };

  /* ---------- building a case ---------- */
  // shadows the camera can show, and the hair that would look the same in a shadow
  const ALIKE={afro:['afro','curly'],spiky:['spiky'],bald:['bald','short','side'],bun:['bun'],pony:['pony'],bob:['bob','long','braids']};
  const RULES=l=>({people:l<2?4:l<5?5:6,clues:l<2?2:l<4?3:l<7?4:5,tries:l<8?2:1,near:l>=4,tricks:l>=3});
  function build(level){
    const r=RULES(level),no=nextTheme(),t=THEMES[no],kinds=level<2?['spill','loot','drop','mud']:Object.keys(SAY);
    const lootKinds=Object.keys(NAMES);
    for(;;){
      const keys=mix(kinds).slice(0,r.clues);
      // always leave something on the floor to find
      if(!keys.includes('spill')&&!keys.includes('loot'))continue;
      const ev={};
      for(const k of keys)ev[k]=k==='spill'?SPILL[pick(t.colors)]:k==='loot'?pick(t.loot):k==='mud'||k==='glass'?1:k==='scrap'?pick(Object.values(TOPS)):k==='cctv'?pick(Object.keys(ALIKE)):
        {k:pick(keys.includes('cctv')?['glasses','scarf']:['cap','beanie','glasses','scarf']),c:pick(['#ffcf2e','#e0403f','#2f7fe0','#3fae5a'])};
      const cast=mix(CAST).slice(0,r.people),who=R(r.people);
      // who misses what: each clue has to clear somebody that no other clue does, as far as the lineup allows
      const order=mix(keys);let n=0;
      const dark=ev.spill&&['#26262b','#2468e0','#8a3fd1','#6b3a1c'].includes(ev.spill);
      const people=cast.map((c,i)=>{
        const miss=new Set();
        if(i!==who){miss.add(order[n++%order.length]);if(!r.near&&Math.random()<.45)miss.add(pick(keys));}
        const p={...c,pants:pick(dark?['#c8b48a','#b9c0c6','#d8c9a6']:['#3b5478','#4d4a4f','#5a6470','#2f4a68']),shoes:pick(['#3a3436','#f1efe9','#8f99a3','#b8432f']),sneak:R(2)};
        p.top=ev.scrap&&!miss.has('scrap')?ev.scrap:pick(Object.values(TOPS).filter(x=>x!==ev.scrap));
        if(ev.cctv)p.hair=!miss.has('cctv')?ev.cctv:ALIKE[ev.cctv].includes(p.hair)?pick(['bun','spiky','pony'].filter(h=>h!==ev.cctv)):p.hair;
        if(p.hair==='bald'&&p.lash)p.ear=1;
        const trick=q=>r.tricks&&Math.random()<q;
        p.stain=ev.spill&&!miss.has('spill')?ev.spill:trick(ev.spill?.6:.2)?pick(Object.values(SPILL).filter(x=>x!==ev.spill&&!(dark&&x==='#ffd21f'))):null;
        p.pocket=ev.loot&&!miss.has('loot')?ev.loot:trick(ev.loot?.6:.2)?pick(lootKinds.filter(x=>x!==ev.loot&&!t.loot.includes(x))):null;
        p.mud=ev.mud&&!miss.has('mud')?1:0;p.band=ev.glass&&!miss.has('glass')?1:0;
        const other=['cap','beanie','glasses','scarf'].filter(k=>!(ev.drop&&ev.drop.k===k)&&!(ev.cctv&&(k==='cap'||k==='beanie')));
        p.wear=ev.drop&&miss.has('drop')?{...ev.drop}:Math.random()<.22?{k:pick(other),c:pick(['#e0403f','#2f7fe0','#3fae5a','#8a5ac0'])}:null;
        return p;
      });
      const fit=people.filter(p=>keys.every(k=>has[k](p,ev[k])));
      if(fit.length!==1||fit[0]!==people[who])continue;
      return {v:2,no,ev,keys,people,who,out:[],tries:r.tries,wrong:0,hints:[],level};
    }
  }

  /* ---------- drawing ---------- */
  const heightRows=[["6'6\"",18],["6'0\"",50],["5'6\"",82],["5'0\"",114]];
  function lineup(c){
    const n=c.people.length,x0=34,w=(396-x0)/n,S=.80,base=240;
    let s='<rect x="-2" y="-2" width="404" height="254" fill="#fbeed3"/><rect x="-2" y="226" width="404" height="26" fill="#f0d6a2"/><path d="M0 218H400V226H0Z" fill="#cdbfa6"/>';
    s+=heightRows.map(([t,y])=>`<path d="M32 ${y}H396M32 ${y+16}H396" stroke="#1d1512" stroke-width="1" opacity=".55"/><text x="4" y="${y+4}" font-size="11" font-weight="700" fill="#1d1512">${t}</text>`).join('');
    s+=c.people.map((p,i)=>{
      const cx=x0+w*(i+.5),k=S*p.ht,out=c.out.includes(i),sx=Math.min(1,w/78);
      return `<g class="sus${out?' out':''}" data-i="${i}" tabindex="0" role="button" aria-label="Suspect ${i+1}${out?', ruled out':''}. Look closer"><rect x="${cx-w/2}" y="0" width="${w}" height="250" fill="#fff" fill-opacity="0"/>
        <g class="fig" transform="translate(${cx-60*k*sx} ${base-256*k}) scale(${k*sx} ${k})">${A.person(p)}</g>
        ${out?`<path class="x" d="M${cx-24} 70L${cx+24} 200M${cx+24} 70L${cx-24} 200"/>`:''}
        <circle cx="${cx}" cy="14" r="11.5" fill="#fff" stroke="#1d1512" stroke-width="2.4"/><text x="${cx}" y="19.5" text-anchor="middle" font-size="15.5" font-weight="700" fill="#1d1512">${i+1}</text></g>`;
    }).join('');
    return s;
  }
  const word=(t,cls,x,anchor)=>`<text class="ttl ${cls}" x="${x}" y="31" text-anchor="${anchor}">${t}</text>`;
  const wide=()=>{const b=$('poster').getBoundingClientRect();return b.width>b.height*1.25;};
  function poster(){
    const t=THEMES[C.no],W=wide(),ev={...C.ev};
    const pics=W?[[6,44],[414,44]]:[[6,44],[6,304]],vb=W?[820,304]:[412,560];
    $('poster').innerHTML=`<svg viewBox="0 0 ${vb[0]} ${vb[1]}" role="group" aria-label="${(t.title.join(' ')).toLowerCase()}"><rect width="${vb[0]}" height="${vb[1]}" fill="#fff6e3"/>
      <g id="ttl">${word(t.title[0],'a',0,'start')}${word(t.title[1],'b',0,'start')}</g>
      <svg x="${pics[0][0]}" y="${pics[0][1]}" width="400" height="250" viewBox="0 0 400 250" id="scene" role="button" tabindex="0" aria-label="The scene. Look closer">${A.scene({theme:t,ev})}${ring()}</svg>
      <svg x="${pics[1][0]}" y="${pics[1][1]}" width="400" height="250" viewBox="0 0 400 250" id="line">${lineup(C)}</svg>
      ${pics.map(p=>`<rect x="${p[0]}" y="${p[1]}" width="400" height="250" fill="none" stroke="#1d1512" stroke-width="3" pointer-events="none"/>`).join('')}</svg>`;
    fitTitle(vb[0]);
  }
  // the two halves of the title sit side by side and shrink to fit the page
  function fitTitle(W){
    const g=$('ttl');if(!g)return;const [a,b]=g.children,la=a.getComputedTextLength(),lb=b.getComputedTextLength(),gap=9,k=Math.min(1.25,(W-24)/(la+lb+gap));
    b.setAttribute('x',la+gap);g.setAttribute('transform',`translate(${(W-(la+lb+gap)*k)/2} ${22-20*k}) scale(${k})`);
  }
  const ring=()=>live?C.hints.map((k,i)=>{const s=A.SPOT[k];return `<ellipse class="ring${i===C.hints.length-1?' new':''}" cx="${s[0]}" cy="${s[1]}" rx="${s[2]}" ry="${Math.min(s[2],38)}"/>`;}).join(''):'';

  /* ---------- playing ---------- */
  const K=GDKit('ps');
  if(load('gd-time-ps')===null)keep('gd-time-ps','180');
  const T=GDTimer('ps',{mount:$('prog'),pill:true,what:'each case',onUp:()=>live&&finish(false,'Time ran out.')});
  T.live(()=>live);
  let C=null,live=false,at=-1;
  function start(){C=build(K.level);live=true;draw();T.start();}
  function draw(){K.hideBanner();closeAll();poster();note();hud();}
  function hud(){
    $('left').textContent=C.tries;
    const more=C.keys.length-C.hints.length;
    $('btn').textContent=!live?'NEXT CASE':more?'GET A HINT':'NO MORE HINTS';$('btn').disabled=live&&!more;
  }
  function note(){
    const k=C.hints[C.hints.length-1];
    $('note').textContent=live?(k?SAY[k](C.ev[k]).hint:'Find the '+C.keys.length+' pieces of evidence, then tap your suspect.'):'';
  }
  function closeAll(){$('file').hidden=$('zoom').hidden=$('res').hidden=true;at=-1;}
  const figure=p=>`<svg viewBox="0 -22 120 286" aria-hidden="true">${A.person(p)}</svg>`;
  function openFile(i){
    const n=C.people.length;at=(i+n)%n;const out=C.out.includes(at);
    $('fName').textContent='Suspect '+(at+1);$('fPic').innerHTML=figure(C.people[at]);
    $('fOut').textContent=out?'PUT BACK':'RULE OUT';$('fAcc').textContent=THEMES[C.no].link?'PICK #'+(at+1):'ACCUSE #'+(at+1);$('fAcc').disabled=out;
    $('zoom').hidden=true;$('file').hidden=false;
  }
  function openZoom(fx,fy){
    $('zPic').innerHTML=`<svg viewBox="0 0 400 250" aria-hidden="true">${A.scene({theme:THEMES[C.no],ev:C.ev})}${ring()}</svg>`;
    $('zoom').hidden=false;const z=$('zPic');z.scrollLeft=z.scrollWidth*fx-z.clientWidth/2;z.scrollTop=z.scrollHeight*fy-z.clientHeight/2;
  }
  function toggleOut(){
    const i=C.out.indexOf(at);
    if(i>=0)C.out.splice(i,1);else{C.out.push(at);K.tone(300,.07);}
    closeAll();poster();
  }
  function accuse(){
    const i=at;closeAll();
    if(i===C.who)return finish(true);
    C.tries--;C.wrong++;if(!C.out.includes(i))C.out.push(i);
    poster();hud();K.lose();
    if(!C.tries)return finish(false,'You\'re out of guesses.');
    const s=$('stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake');
    const k=C.keys.find(k=>!has[k](C.people[i],C.ev[k]));
    K.banner('Not #'+(i+1),'Look again: '+SAY[k](C.ev[k]).not+'. '+C.tries+(C.tries===1?' guess':' guesses')+' left.','lost',2600);
  }
  function finish(won,why){
    live=false;T.stop();closeAll();K.hideBanner();
    const p=C.people[C.who],link=THEMES[C.no].link,stars=!won?0:C.wrong?1:C.hints.length?2:3;
    const up=won?K.win():(K.lose(),false);
    $('rPic').innerHTML=figure({...p,mood:link?'happy':null});
    $('stars').innerHTML=won?'<b>'+'★'.repeat(stars)+'</b>'+'★'.repeat(3-stars):'';
    $('stars').setAttribute('aria-label',won?stars+' of 3 stars':'');
    $('rH').textContent=up?'Level '+K.level+'!':won?(link?'Mystery solved':'Case closed'):'Case gone cold';
    $('rP').textContent=(won?'':why+' ')+'It was suspect '+(C.who+1)+'.'+(up?' You moved up a level.':'');
    $('rWhy').innerHTML=C.keys.map(k=>'<li><b>✓</b>'+SAY[k](C.ev[k]).why+'</li>').join('');
    $('rNot').innerHTML=C.people.map((q,i)=>i===C.who?'':'<li><b>'+(i+1)+'</b>'+C.keys.filter(k=>!has[k](q,C.ev[k])).map(k=>SAY[k](C.ev[k]).not).join(', ').replace(/^./,c=>c.toUpperCase())+'</li>').join('');
    note();$('res').hidden=false;hud();
  }

  /* ---------- buttons ---------- */
  function tap(e){
    if(!live)return;
    const s=e.target.closest('.sus');if(s)return openFile(+s.dataset.i);
    const z=e.target.closest('#scene');if(!z)return;
    const b=z.querySelector('g').ownerSVGElement.getScreenCTM(),kb=e.type==='keydown';
    openZoom(kb?.5:(e.clientX-b.e)/b.a/400,kb?.5:(e.clientY-b.f)/b.d/250);
  }
  $('poster').addEventListener('click',tap);
  $('poster').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(e);}});
  $('fPrev').onclick=()=>openFile(at-1);$('fNext').onclick=()=>openFile(at+1);
  $('fX').onclick=closeAll;$('zX').onclick=closeAll;$('zPic').onclick=closeAll;
  $('fOut').onclick=toggleOut;$('fAcc').onclick=accuse;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&live)closeAll();});
  $('btn').onclick=()=>{
    if(!live)return start();
    const k=C.keys.find(k=>!C.hints.includes(k));if(!k)return;
    C.hints.push(k);K.tone(720,.08);closeAll();poster();note();hud();
  };
  $('introGo').onclick=()=>{$('intro').hidden=true;keep('ps-seen2','1');};
  if(load('ps-seen2'))$('intro').hidden=true;
  let was=null;new ResizeObserver(()=>{if(!C)return;const w=wide();if(w!==was){was=w;poster();}}).observe($('poster'));
  if(document.fonts)document.fonts.load('30px "Luckiest Guy"').then(()=>C&&poster()).catch(()=>{});

  // a case saved by the older, clue-reading version can't be opened here
  try{const s=JSON.parse(load('save-prime-suspect')||'null');if(s&&(!s.data||s.data.v!==2))localStorage.removeItem('save-prime-suspect');}catch(e){}
  const good=d=>d&&d.v===2&&THEMES[d.no]&&Array.isArray(d.people)&&Array.isArray(d.keys);
  window.GD_SAVE={
    get:()=>live&&(C.out.length||C.wrong||C.hints.length)?C:null,
    load:d=>{if(!good(d))return;C=d;live=true;draw();T.start();},
    describe:d=>good(d)?THEMES[d.no].title.join(' ')+' Level '+(d.level||1):'An earlier case'
  };
  if(/^(localhost|127\.)/.test(location.hostname))window.PS_TEST={build,has,THEMES,get C(){return C},show(c){C=c;live=true;draw();}};
  start();
})();
