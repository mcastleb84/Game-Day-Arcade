// Spot the Difference: two pictures side by side, tap what's different.
// Built-in pictures are drawn from the arcade's scenes (word-scenes.js). "My photo" uses the player's own photo as the backdrop; the photo itself is never altered.
// Every picture is 400 units wide; H is its height in the same units. A difference is {x,y,r}: its center and how big it is.
(()=>{
const $=id=>document.getElementById(id);
const K=GDKit('spot'),MISSES=7,HINTS=2;
const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const split=s=>{try{return [...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(s)].map(x=>x.segment).filter(x=>x.trim());}catch(e){return [...s].filter(x=>x.trim()&&!/[\u200d\ufe0f]/.test(x));}};

// Level -> settings. More differences (3 up to 10), a busier picture, and size and tilt changes that get smaller. No top level.
function settings(L){return {
  diffs:Math.min(10,2+L),items:Math.min(30,11+L*2),
  grow:Math.max(1.3,1.75-L*.05),tilt:Math.max(28,80-L*5),
  kinds:L<2?['gone','swap','color']:L<4?['gone','swap','color','size']:['gone','swap','color','size','tilt','detail']};}

/* ---------- things drawn by hand, so their colors and details can change ---------- */
const COLORS=['#e53935','#fdd835','#1e88e5','#2e9e4f','#8e24aa','#ffffff','#fb8c00'];
const lum=h=>{const n=parseInt(h.slice(1),16);return .3*(n>>16&255)+.59*(n>>8&255)+.11*(n&255);};
const ol='stroke="#1b2333" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
// each is drawn about 100 units tall around 0,0: c = color, d = one detail is left out
const PROPS={
  balloon:(c,d)=>'<path d="M0 26 Q-8 38 2 50" fill="none" '+ol+'/><ellipse cy="-12" rx="31" ry="37" fill="'+c+'" '+ol+'/>'+(d?'':'<path d="M-28 -12 H28" stroke="#1b2333" stroke-width="16"/>'),
  kite:(c,d)=>'<path d="M0 -48 L34 -10 L0 34 L-34 -10Z" fill="'+c+'" '+ol+'/>'+(d?'':'<path d="M0 -48 L34 -10 H0Z M0 34 L-34 -10 H0Z" fill="#1b2333"/>')+'<path d="M0 34 Q14 42 2 50" fill="none" '+ol+'/>',
  star:(c,d)=>'<path d="M0 -46 L13 -15 L46 -13 L20 8 L29 41 L0 22 L-29 41 L-20 8 L-46 -13 L-13 -15Z" fill="'+c+'" '+ol+'/>'+(d?'':'<circle cy="2" r="15" fill="#1b2333"/>'),
  gift:(c,d)=>'<rect x="-36" y="-20" width="72" height="62" rx="4" fill="'+c+'" '+ol+'/><path d="M-7 -20 h14 v62 h-14Z" fill="#1b2333"/>'+(d?'':'<path d="M0 -20 Q-30 -48 -24 -24 Q-18 -18 0 -20 Q30 -48 24 -24 Q18 -18 0 -20Z" fill="#ffd34a" '+ol+'/>'),
  flower:(c,d)=>'<path d="M0 0 V46" stroke="#256b35" stroke-width="7"/>'+(d?'':'<path d="M0 44 Q42 40 42 6 Q6 10 0 44Z" fill="#2e9e4f" '+ol+'/>')+[0,60,120,180,240,300].map(a=>'<ellipse cy="-20" rx="11" ry="16" transform="translate(0 -14) rotate('+a+')" fill="'+c+'" '+ol+'/>').join('')+'<circle cy="-14" r="10" fill="#6b3f1d"/>',
  house:(c,d)=>'<rect x="-34" y="-8" width="68" height="52" fill="'+c+'" '+ol+'/><path d="M-44 -6 L0 -46 L44 -6Z" fill="#7a3b2a" '+ol+'/><rect x="-24" y="14" width="18" height="30" fill="#3a2a20"/>'+(d?'':'<rect x="6" y="8" width="20" height="18" fill="#9fdcff" '+ol+'/>'),
  mushroom:(c,d)=>'<path d="M-13 4 Q-18 44 0 44 Q18 44 13 4Z" fill="#f4e6cf" '+ol+'/><path d="M-44 6 Q-40 -42 0 -42 Q40 -42 44 6Z" fill="'+c+'" '+ol+'/>'+(d?'':'<circle cx="-18" cy="-12" r="8" fill="#1b2333"/><circle cx="6" cy="-24" r="8" fill="#1b2333"/><circle cx="23" cy="-6" r="7" fill="#1b2333"/>'),
  ball:(c,d)=>'<circle r="38" fill="'+c+'" '+ol+'/>'+(d?'':'<path d="M-37 -9 Q0 12 37 -9 V9 Q0 30 -37 9Z" fill="#1b2333"/>'),
  fish:(c,d)=>'<path d="M22 0 L46 -24 V24Z" fill="'+c+'" '+ol+'/><ellipse cx="-6" rx="36" ry="25" fill="'+c+'" '+ol+'/><circle cx="-24" cy="-6" r="5" fill="#1b2333"/>'+(d?'':'<path d="M-8 -25 Q4 0 -8 25 L8 22 Q18 0 8 -22Z" fill="#1b2333"/>'),
  planet:(c,d)=>'<circle r="30" fill="'+c+'" '+ol+'/>'+(d?'':'<ellipse rx="47" ry="11" fill="none" stroke="#1b2333" stroke-width="10" transform="rotate(-18)"/><ellipse rx="47" ry="11" fill="none" stroke="#ffe9a8" stroke-width="5" transform="rotate(-18)"/>')
};
const SUBJECTS=['Animals','Fruit','Space','Weather','Music','Ocean','Jobs','Countries','Nature','Vehicles','Garden','Birds','Bugs','Dinosaurs','Travel','Movies','Christmas','Holidays','Sports','Football'];
const PHOTO_THINGS='🦋🐞🐶🐱🐸🍕🍩🍉🚗🚀⚓🎸🎁🧸🦖🐙🌵🍄👑🎩🏆🍔🐢🦀';
const MORE_SKY='🎈🐦🦋✈️🚁';
const FLOATS={Ocean:['fish','star','ball'],Space:['planet','star']};
// too alike to swap for one another, or round enough that a tilt can't be seen
const ALIKE=['🌟⭐✨💫','👩‍🚀👨‍🚀','⛈️🌧️🌩️🌦️🌤️⛅☁️🌨️','✈️🛩️','🐦🕊️🦅🦜','🌲🎄🌳','🐋🐳','🐟🐠🐡🦈🐬','🎵🎶🎼','🌼🌻🌸','🎆🎇','🐆🦓','🚕🚓🚑🚌🚒🚚🛻','🦌🐐','🎉🎊','🍎🍑🍊🍏','🐊🦕','👩‍⚕️👨‍🏫👩‍✈️👨‍🍳👩‍🌾👷👨‍🔬👩‍🎨👨‍🚒👩‍⚖️🧑‍💼👨‍🎤','🎟️🎫','🏯⛩️'].map(split);
const ROUND=new Set(split('🌕🌑🌍🪐⚽🏀🎾⚾🏐🧭🌟⭐✨💫❄️☀️🌸🌼🌻🍊🥥🫐🍏🍑🕸️🐚🛞🎶💨🪸🔔🌪️'));
const alike=(a,b)=>a===b||ALIKE.some(g=>g.includes(a)&&g.includes(b));

/* ---------- making a pair of pictures ---------- */
let P=null,recent=[];   // P: {type,H,diffs:[{x,y,r,found}],...}
// Each real still life has carefully positioned object regions. These are
// photographed objects, not randomly positioned emoji. Masked hue and tone
// changes retain original highlights, shadows, and textures.
const REAL_SCENES=[
  [[100,35,78,28],[120,340,91,58],[530,149,43,85],[450,344,55,52],[293,405,41,43],[541,449,58,39],[120,449,57,18],[392,464,45,17,1],[194,512,34,18],[459,526,29,19],[85,547,39,20]],
  [[548,77,39,45,1],[64,239,45,40],[140,386,36,35],[212,363,26,32],[279,343,26,32],[346,374,30,28],[205,514,70,25],[302,405,17,16],[485,422,52,21],[585,557,32,34]],
  [[150,87,42,19],[350,96,27,26],[43,32,26,24],[279,195,43,35],[111,230,47,30],[137,348,38,41],[244,372,34,36],[323,379,25,26],[399,344,27,40],[487,275,43,56],[477,472,42,47]],
  [[390,97,64,67],[168,143,59,18],[330,230,23,19],[588,196,22,44],[72,366,31,17],[233,335,56,21,1],[366,451,60,48],[102,447,29,35],[231,481,35,36],[194,531,37,37],[76,555,32,30,1]],
  [[36,135,22,125],[278,222,37,34],[502,145,24,29],[564,354,24,43],[78,324,42,28],[221,382,37,22],[263,329,24,40],[446,362,53,14,1]],
  [[136,167,83,54],[78,281,23,38],[468,214,40,35],[571,247,38,56],[494,321,16,40],[158,342,32,22,1],[589,397,30,19],[360,95,32,33]],
  [[70,244,25,40],[252,197,58,37],[158,299,19,19],[206,294,17,19],[249,294,17,19],[296,295,18,19],[573,286,28,42],[453,47,25,49]],
  [[112,76,38,32],[57,240,36,20],[140,265,54,19],[249,225,23,27],[483,265,24,24],[580,165,39,48],[377,35,30,30],[144,192,49,16]]
];
// Free foreground spaces on the four tabletop pictures, in 400-unit coordinates.
const PROP_SLOTS=[[],[],[],[],[[77,329,64],[193,304,58],[310,319,63],[204,369,50]],[[78,312,60],[185,281,53],[309,330,67],[178,365,49]],[[75,303,57],[180,270,55],[307,305,64],[193,363,51]],[[74,309,61],[184,271,55],[305,320,65],[193,363,51]]];
let realBag=[];
for(let i=0;i<REAL_SCENES.length;i++)GDReal.image('scene-'+i);
for(let i=0;i<9;i++)GDReal.image('prop-'+i);
function makeRealPair(){
 if(!realBag.length){const old=shuffle([0,1,2,3]),fresh=shuffle([4,5,6,7]);realBag=old.flatMap((v,i)=>[v,fresh[i]]);}
 const id=realBag.pop(),count=settings(K.level).diffs;
 const spots=shuffle(PROP_SLOTS[id].slice()).slice(0,Math.min(4,count-1)),props=shuffle(Array.from({length:9},(_,i)=>i));
 const diffs=spots.map(([x,y,z],i)=>{
   const kind=i===0?'gone':i===1?'swap':i===2?'size':'swap';
   let a={id:props.pop(),z},b=kind==='gone'?null:kind==='size'?{id:a.id,z:z*.62}:{id:props.pop(),z};
   if(Math.random()<.5)[a,b]=[b,a];
   return {x,y,r:Math.max(20,z*.52),z,a,b,kind,found:false};
 });
 diffs.push(...shuffle(REAL_SCENES[id].slice()).slice(0,count-diffs.length).map(([x,y,rx,ry,tone])=>({
  x:x*400/627,y:y*400/627,rx:rx*400/627,ry:ry*400/627,r:Math.max(17,Math.max(rx,ry)*400/627),
  angle:pick([85,135,180,230,275]),tone:!!tone,second:Math.random()<.5,kind:'color',found:false
 })));
 P={type:'real',H:400,scene:id,diffs};
}
function realObjects(second){
 return P.diffs.filter(d=>['gone','swap','size'].includes(d.kind)).map(d=>{
   const item=second?d.b:d.a;if(!item)return '';
   const z=item.z,base=d.y+d.z/2,x=d.x,y=base-z;
   return '<ellipse cx="'+x+'" cy="'+(base-1)+'" rx="'+(z*.35)+'" ry="'+(z*.075)+'" fill="#23170f" opacity=".27"/><image href="'+GDReal.url('prop-'+item.id)+'" x="'+(x-z/2)+'" y="'+y+'" width="'+z+'" height="'+z+'" preserveAspectRatio="xMidYMax meet"/>';
 }).join('');
}
// Recolor the object pixels rather than painting a colored circle over a photo.
// A soft color-selective region keeps the original lighting, highlights and shape.
const photoPairs=new WeakMap(),waitingPhotos=new WeakSet();
function hsv(r,g,b){
 r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 let h=d===0?0:mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;
 return [h*60,mx?d/mx:0,mx];
}
function rgb(h,s,v){
 const k=n=>(n+h/60)%6,f=n=>255*(v-v*s*Math.max(0,Math.min(k(n),4-k(n),1)));
 return [f(5),f(3),f(1)];
}
function realSvg(second){
 const im=GDReal.image('scene-'+P.scene),url=GDReal.url('scene-'+P.scene),pair=P;
 if(!GDReal.ready(im)){
   if(!waitingPhotos.has(pair)){waitingPhotos.add(pair);im.addEventListener('load',()=>{if(P===pair)show();},{once:true});}
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><image href="'+url+'" width="400" height="400"/>'+realObjects(second)+'</svg>';
 }
 let saved=photoPairs.get(P);
 if(!saved){
   const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
   const original=g.getImageData(0,0,w,h),src=original.data;
   saved=[false,true].map(side=>{
     const frame=g.createImageData(w,h),out=frame.data;out.set(src);
     for(const d of P.diffs){
       if((d.kind&&d.kind!=='color')||d.second!==side)continue;
       const x=d.x*w/400,y=d.y*h/400,rx=d.rx*w/400*1.55,ry=d.ry*h/400*1.55;
       // Sample a small patch at the center to infer the object's original color.
       let sumX=0,sumY=0,weight=0,sSum=0,vSum=0,n=0;
       const nr=Math.max(3,Math.min(rx,ry)*.19);
       for(let py=Math.max(0,Math.round(y-nr));py<Math.min(h,y+nr);py++)for(let px=Math.max(0,Math.round(x-nr));px<Math.min(w,x+nr);px++){
         const j=(py*w+px)*4,[hh,ss,vv]=hsv(src[j],src[j+1],src[j+2]);const wt=ss*ss*(.3+vv);
         sumX+=Math.cos(hh*Math.PI/180)*wt;sumY+=Math.sin(hh*Math.PI/180)*wt;weight+=wt;sSum+=ss;vSum+=vv;n++;
       }
       const ref=(Math.atan2(sumY,sumX)*180/Math.PI+360)%360,refS=sSum/Math.max(1,n),refV=vSum/Math.max(1,n);
       // Expand the region to cover the entire object, but only alter pixels
       // with compatible color, avoiding nearby props and backgrounds.
       for(let py=Math.max(0,Math.floor(y-ry));py<Math.min(h,Math.ceil(y+ry));py++)for(let px=Math.max(0,Math.floor(x-rx));px<Math.min(w,Math.ceil(x+rx));px++){
         const radial=Math.hypot((px-x)/rx,(py-y)/ry);if(radial>=1)continue;
         const j=(py*w+px)*4,[hh,ss,vv]=hsv(src[j],src[j+1],src[j+2]);
         const dist=Math.abs((hh-ref+540)%360-180),edge=Math.min(1,(1-radial)*6);
         const hueWeight=Math.max(0,Math.min(1,(55-dist)/35))*Math.max(0,Math.min(1,(ss-.08)/.17));
         const toneWeight=Math.max(0,Math.min(1,(.30-Math.abs(vv-refV))/.16))*Math.max(0,Math.min(1,(.43-Math.abs(ss-refS))/.22));
         const a=edge*(d.tone||refS<.16?toneWeight:hueWeight);
         if(a<.02)continue;
         const tint=d.tone||refS<.16?rgb((ref+d.angle)%360,Math.max(.28,ss),Math.min(1,vv*.94+.08)):rgb((hh+d.angle)%360,ss,Math.min(1,vv*(d.angle>200?1.06:1)));
         for(let k=0;k<3;k++)out[j+k]=Math.round(src[j+k]*(1-a)+tint[k]*a);
       }
     }
     g.putImageData(frame,0,0);return c.toDataURL('image/jpeg',.94);
   });
   photoPairs.set(P,saved);
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" aria-hidden="true"><image href="'+saved[second?1:0]+'" width="400" height="400"/>'+realObjects(second)+'</svg>';
}
function makePair(photo){
 if(!photo){makeRealPair();return;}

  const S=settings(K.level),sub=pick(SUBJECTS.filter(s=>!recent.includes(s))),H=photo?photo.H:800;
  recent.push(sub);if(recent.length>8)recent.shift();
  const float=photo?['balloon','kite','star','gift','flower','mushroom','ball','house','fish']:FLOATS[sub],info=GDScene.subjects[sub],seed=1+rand(500);
  const tops={savanna:480,hills:540,orchard:560,garden:550,forest:570,jungle:595,snow:600,beach:570,city:570,world:600,stage:560,stadium:530};
  const top=float?20:tops[info.set]||560;
  const ground=photo?split(PHOTO_THINGS):split(info.ground),sky=[...new Set([...split(info.sky||''),...split(MORE_SKY)])];
  // places things can go: a loose grid, so nothing covers anything else
  const cells=(y0,y1,zone)=>{const rows=Math.max(1,Math.floor((y1-y0)/84)),h=(y1-y0)/rows,o=[];
    for(let r=0;r<rows;r++)for(let c=0;c<4;c++)o.push({x:6+c*97+48.5,y:y0+h*(r+.5),max:Math.min(94,h),zone});return shuffle(o);};
  let spots;
  if(float)spots=cells(top,H-15,'f').slice(0,S.items);
  else{const g=cells(top,792,'g'),s=cells(24,top-20,'s'),ng=Math.min(g.length,Math.ceil(S.items*.55));spots=g.slice(0,ng).concat(s.slice(0,S.items-ng));}
  const bags={};
  const draw=(k,list)=>{if(!bags[k]||!bags[k].length)bags[k]=shuffle(list.slice());return bags[k].pop();};
  const items=spots.map((s,i)=>{
    const z=s.max*(.74+Math.random()*.16),slack=(s.max-z)/2;
    const it={x:Math.round(s.x+(Math.random()*2-1)*slack),y:Math.round(s.y+(Math.random()*2-1)*slack),z:Math.round(z),max:s.max,zone:s.zone};
    if(i%5<2){it.p=draw('p'+s.zone,float||(s.zone==='g'?['gift','flower','house','mushroom','ball']:['balloon','kite','star']));it.c=pick(COLORS);}
    else it.e=draw(s.zone,s.zone==='s'?sky:ground);
    return it;
  });
  // choose what changes, mixing the kinds
  const can={gone:()=>true,size:()=>true,swap:i=>!!i.e,color:i=>!!i.p,detail:i=>!!i.p,tilt:i=>i.e?!ROUND.has(i.e):!['ball','flower','star','planet'].includes(i.p)};
  const diffs=[],free=shuffle(items.slice());let bag=[];
  while(diffs.length<S.diffs&&free.length){
    if(!bag.length)bag=shuffle(S.kinds.slice());
    const kind=bag.pop(),at=free.findIndex(can[kind]);if(at<0)continue;
    const it=free.splice(at,1)[0],b={...it};
    if(kind==='gone')b.off=1;
    else if(kind==='swap'){const o=(it.zone==='s'?sky:ground).filter(e=>!alike(e,it.e));if(!o.length){free.push(it);continue;}b.e=pick(o);}
    else if(kind==='color')b.c=pick(COLORS.filter(c=>Math.abs(lum(c)-lum(it.c))>55));
    else if(kind==='detail')b.d=1;
    else if(kind==='size'){it.z=Math.round(it.max*.9/S.grow);b.z=Math.round(it.max*.9);}
    else if(kind==='tilt')b.t=(Math.random()<.5?-1:1)*S.tilt;
    // the odd one out can be in either picture
    if(Math.random()<.5){it.b=b;}else{const a={...it};Object.keys(it).forEach(k=>delete it[k]);Object.assign(it,b);it.b=a;}
    diffs.push({x:it.x,y:it.y,r:Math.max(30,it.max*.52),kind,found:false});
  }
  P={type:photo?'photo':'scene',H,sub,seed,items,diffs};
}
function drawThing(i){
  if(i.off)return '';
  const t='translate('+i.x+' '+i.y+') rotate('+(i.t||0)+')';
  if(i.p)return '<g transform="'+t+' scale('+(i.z/100).toFixed(3)+')">'+PROPS[i.p](i.c,i.d)+'</g>';
  return '<text transform="'+t+'" y="'+(i.z*.33).toFixed(1)+'" font-size="'+(i.z*.9).toFixed(1)+'" text-anchor="middle">'+i.e+'</text>';
}
function sceneSvg(second){
  if(P.type==='real')return realSvg(second);
  const things=P.items.map(i=>drawThing(second&&i.b?i.b:i)).join(''),emoji='<g font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">'+things+'</g></svg>';
  if(P.type==='photo')return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 '+P.H+'"><image href="'+photo.url+'" width="400" height="'+P.H+'" preserveAspectRatio="none"/>'+emoji;
  const s=GDScene.build(P.sub,P.seed).svg,cut=s.indexOf('<g font-family="Apple');   // keep the backdrop, place our own things
  return s.slice(0,cut)+emoji;
}

/* ---------- the player's own photo ---------- */
let photo=null;
function readPhoto(file){
  return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{URL.revokeObjectURL(u);
      const ar=Math.min(.8,Math.max(.5,im.naturalWidth/im.naturalHeight)),W=640,H=Math.round(W/ar);
      const s=Math.max(W/im.naturalWidth,H/im.naturalHeight),c=document.createElement('canvas');c.width=W;c.height=H;
      const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);
      g.drawImage(im,(W-im.naturalWidth*s)/2,(H-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);ok({url:c.toDataURL('image/jpeg',.85),H:Math.round(400/ar)});};
    im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('bad image'));};im.src=u;});
}

/* ---------- playing ---------- */
let missLeft=MISSES,hints=HINTS,over=false,mode='scene',scale=1;
const T=GDTimer('spot',{mount:$('board'),what:'each pair of pictures',onUp:()=>lose("TIME'S UP",'The yellow circles show what you missed. That one doesn\'t count, so try a new pair.')});
T.live(()=>!over);
function hud(){
  $('found').textContent=P.diffs.filter(d=>d.found).length+' / '+P.diffs.length;$('left').textContent=missLeft;
  $('btn').disabled=!over&&!hints;$('btn').textContent=over?'NEXT PAIR':hints?'HINT ('+hints+')':'NO HINTS LEFT';
  $('mode').textContent=mode==='photo'?'🖼️ PICTURES':'📷 MY PHOTO';
}
function show(){
  const pa=$('pa'),pb=$('pb');
  pa.innerHTML=sceneSvg(false);pb.innerHTML=sceneSvg(true);
  resize();P.diffs.forEach(d=>{if(d.found)mark(d);});hud();
}
function resize(){
  if(!P)return;const st=$('stage'),pair=$('pair');
  const side=Math.min((st.clientWidth-8)/2,st.clientHeight*400/P.H),stack=Math.min(st.clientWidth,(st.clientHeight-8)*200/P.H);
  const vertical=P.type==='real'&&stack>side*1.12;pair.style.flexDirection=vertical?'column':'row';
  const w=Math.max(80,Math.floor(vertical?stack:side));scale=w/400;
  for(const id of ['pa','pb']){$(id).style.width=w+'px';$(id).style.height=Math.round(P.H*scale)+'px';}
}
function mark(d,cls){for(const id of ['pa','pb']){const m=document.createElement('div');m.className='mark'+(cls?' '+cls:'');
  // percentages, so circles stay put when the screen turns
  m.style.left=d.x/4+'%';m.style.top=d.y/P.H*100+'%';m.style.width=d.r/2+'%';m.style.aspectRatio='1';$(id).appendChild(m);}}
function clearHints(){document.querySelectorAll('.mark.hint').forEach(m=>m.remove());}
function start(){
  makePair(mode==='photo'?photo:null);
  missLeft=MISSES;hints=HINTS;over=false;K.hideBanner();show();T.start();
}
function tap(e){
  if(over||window.GD_PAUSED||!$('intro').hidden)return;
  const b=e.currentTarget.getBoundingClientRect(),x=(e.clientX-b.left-e.currentTarget.clientLeft)*400/e.currentTarget.clientWidth,y=(e.clientY-b.top-e.currentTarget.clientTop)*P.H/e.currentTarget.clientHeight;
  let hit=null,near=1e9;
  for(const d of P.diffs){const q=Math.hypot(d.x-x,d.y-y);if((q<Math.max(d.r,22/scale)||(P.type==='real'&&d.rx&&d.ry&&Math.hypot((d.x-x)/(1.55*d.rx),(d.y-y)/(1.55*d.ry))<1))&&q<near){near=q;hit=d;}}
  if(hit){
    if(hit.found)return;
    hit.found=true;clearHints();mark(hit);
    if(P.diffs.every(d=>d.found)){hud();return win();}
    K.tone(660,.1);hud();return;
  }
  missLeft--;K.tone(180,.12);hud();
  const m=document.createElement('div');m.className='miss';m.textContent='✕';m.style.left=e.clientX-b.left+'px';m.style.top=e.clientY-b.top+'px';e.currentTarget.appendChild(m);setTimeout(()=>m.remove(),900);
  if(missLeft<=0)lose('OUT OF MISSES','The yellow circles show what you missed. Try a new pair.');
}
$('pa').addEventListener('pointerdown',tap);$('pb').addEventListener('pointerdown',tap);
function win(){
  over=true;T.stop();const n=P.diffs.length,up=K.win();
  if(up)K.banner('LEVEL '+K.level+'!','You won 10. Next up: '+settings(K.level).diffs+' differences in a busier picture.','up');
  else K.banner('FOUND ALL '+n+'!',(K.PER-K.done)+' more to reach level '+(K.level+1)+'.','',2600);
  hud();
}
function lose(h,p){if(over)return;over=true;T.stop();clearHints();K.lose();P.diffs.forEach(d=>{if(!d.found)mark(d,'missed');});K.banner(h,p,'lost',3200);hud();}
$('btn').addEventListener('click',()=>{
  if(over)return start();
  if(!hints||window.GD_PAUSED||!$('intro').hidden)return;
  hints--;clearHints();mark(pick(P.diffs.filter(d=>!d.found)),'hint');K.tone(520,.1);hud();
});
$('mode').addEventListener('click',()=>{if(!$('intro').hidden)return;if(mode==='photo'){mode='scene';start();}else $('file').click();});
$('file').addEventListener('change',async()=>{
  const f=$('file').files[0];$('file').value='';if(!f)return;
  try{photo=await readPhoto(f);mode='photo';start();}
  catch(e){K.banner("CAN'T OPEN THAT",'Try a different photo.','lost',2600);}
});
$('introGo').addEventListener('click',()=>{$('intro').hidden=true;K.tone(.0001,.01);});
addEventListener('resize',resize);
start();

// Save / continue: keeps these exact pictures and what you've found. Your own photos are never saved.
window.GD_SAVE={
  get(){if(over||P.type==='photo')return null;return {lv:K.level,dn:K.done,p:P,missLeft,hints};},
  describe(d){return 'Level '+d.lv+' · '+d.p.diffs.filter(x=>x.found).length+' of '+d.p.diffs.length+' differences found';},
  load(d){K.restore(d.lv,d.dn);P=d.p;if(P.type==='real')lastReal=P.scene;missLeft=d.missLeft;hints=d.hints;over=false;mode='scene';$('intro').hidden=true;K.hideBanner();show();T.start();}
};
})();

