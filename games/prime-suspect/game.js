// Prime Suspect: read the clues, check everybody's file, and name the right person.
// Every case is built fresh: random lineup, random files, and a set of clues checked so that exactly one person fits.
(()=>{
  const $=id=>document.getElementById(id),R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)];
  const mix=a=>{a=a.slice();for(let i=a.length;i>1;){const j=R(i--);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const art=n=>'../../art/real/'+n+'.webp';
  const load=k=>{try{return localStorage.getItem(k)}catch(e){return null}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

  /* ---------- the people: what you can see in each photo ---------- */
  // name, hair, face, glasses, earrings, top color, what they're wearing
  const PEOPLE=[
    ['Rose','curly','none',1,1,'red','Dark red shirt'],['Mike','short','beard',0,0,'blue','Blue shirt'],
    ['Ray','short','mustache',1,0,'green','Olive green shirt'],['Keisha','curly','none',0,1,'yellow','Mustard yellow top'],
    ['Tony','short','beard',0,0,'gray','Dark gray shirt'],['Gloria','bun','none',0,1,'green','Dark green top'],
    ['Dre','braids','beard',0,1,'red','Red shirt'],['Linda','long','none',1,1,'blue','Blue shirt'],
    ['Earl','bald','beard',0,0,'brown','Brown shirt'],['Tanya','long','none',0,1,'pink','Hot pink shirt'],
    ['Marcus','short','beard',0,0,'blue','Teal blue shirt'],['Jess','bun','none',0,1,'purple','Purple shirt'],
    ['Luis','short','beard',0,0,'orange','Orange shirt'],['Nia','curly','none',0,1,'green','Mint green shirt'],
    ['Big Ron','bald','beard',0,0,'blue','Navy blue shirt'],['Mr. Grant','short','mustache',1,0,'gray','Dark gray suit']
  ].map(([name,hair,face,glasses,ear,color,wear],id)=>({id,name,hair,face,glasses:!!glasses,ear:!!ear,color,wear}));
  const HAIR={curly:'Curly hair',short:'Short hair',bun:'Hair in a bun',braids:'Long braids',long:'Long hair',bald:'Bald'};

  /* ---------- the files: dealt out fresh each case ---------- */
  const POOL={
    car:['red','blue','white','black'],
    hobby:['fishing','baking','gardening','guitar','bowling'],
    drink:['coffee','tea','orange juice','cola'],
    shoe:[8,9,10,11],
    hand:['right','right','left'],
    pet:['dog','cat','parrot','none'],
    spot:['the diner','the gym','the movies','home alone']
  };
  // What each clue says. y = it matches the person, n = it rules a group out.
  const SAY={
    hair:{y:v=>({curly:'A witness remembers curly hair.',short:'A witness remembers short hair.',bun:'A witness remembers hair tied up in a bun.',braids:'A witness remembers long braids.',long:'A long strand of hair was found at the scene.',bald:'A witness remembers a bald head.'})[v],
      n:v=>v==='bald'?'Hair was found on a hat, so the person is not bald.':'The person did not have '+({curly:'curly hair',short:'short hair',bun:'a bun',braids:'braids',long:'long hair'})[v]+'.'},
    face:{y:v=>({beard:'The camera caught someone with a beard.',mustache:'The camera caught a mustache with no beard.',none:'The camera shows no beard or mustache.'})[v],
      n:v=>({beard:'The camera shows no beard.',mustache:'It was not the person with just a mustache.',none:'The camera shows some facial hair.'})[v]},
    glasses:{y:v=>v?'A witness saw glasses.':'The person was not wearing glasses.'},
    ear:{y:v=>v?'The person wears earrings.':'The person does not wear earrings.'},
    color:{y:v=>'A '+v+' thread was snagged on the door.',n:v=>'The person was not wearing '+v+'.'},
    car:{y:v=>'A '+v+' car was seen pulling away.',n:v=>'The car outside was not '+v+'.'},
    hobby:{y:v=>({fishing:'A fishing hook was dropped at the scene.',baking:'There was a dusting of baking flour on the floor.',gardening:'Potting soil was tracked across the floor.',guitar:'A guitar pick was found under the table.',bowling:'A bowling alley score card fell out of a pocket.'})[v],
      n:v=>'The person has no interest in '+(v==='guitar'?'playing guitar':v)+'.'},
    drink:{y:v=>'A half-finished '+v+' was left behind.',n:v=>'The person never touches '+v+'.'},
    shoe:{y:v=>'A shoe print by the door is a size '+v+'.',n:v=>'The shoe print is not a size '+v+'.'},
    hand:{y:v=>'The handwriting on a note is '+v+'-handed.'},
    pet:{y:v=>({dog:'Dog hair was found on the rug.',cat:'Cat hair was found on the chair.',parrot:'A bright parrot feather was on the floor.',none:'The person has no pets.'})[v],
      n:v=>v==='none'?'The person has a pet at home.':'The person does not own a '+v+'.'},
    spot:{y:v=>({'the diner':'A diner receipt from that night was dropped.','the gym':'A gym pass from that night was dropped.','the movies':'A movie ticket from that night was dropped.','home alone':'The person spent that night home alone.'})[v],
      n:v=>v==='home alone'?'The person was out that night, not home.':'It was nobody who was at '+v+' that night.'}
  };

  /* ---------- the cases ---------- */
  // title, story, question, scene photo, evidence photo, solved line (who = name)
  const CASES={
    crime:[
      ['The Missing Watch','A silver pocket watch vanished from the library desk.','Who took it?','scene-7',6,'had the watch in a coat pocket the whole time.'],
      ['The Tip Jar Job','The café tip jar is gone. Only a red mug was left behind.','Who took it?','scene-1',0,'emptied the tip jar and ran out the back.'],
      ['The Perfume Heist','A rare bottle of perfume was swiped before the studio auction.','Who stole it?','scene-6',5,'smelled a little too good at the auction.'],
      ['Small Car, Big Theft','A collector’s prized model car was lifted right off the desk.','Who stole it?','scene-7',2,'tried to sell the model car online by midnight.'],
      ['The Great Pumpkin Grab','The prize pumpkin was rolled out of the garden show overnight.','Who took it?','scene-2',3,'was caught with half a pumpkin pie.'],
      ['The Gift Grabber','Someone snatched the biggest present from under the tree.','Who did it?','theme-2',7,'had the ribbon stuck to a shoe.'],
      ['Trouble at the Regatta','The beach club’s winning model boat sailed off its stand.','Who took it?','scene-0',8,'was found floating the boat in a bathtub.'],
      ['The Campsite Raid','The campground cash box was cleaned out while everyone slept.','Who robbed it?','scene-5',0,'hid the cash box in a sleeping bag.'],
      ['Robbed at the Front Desk','A traveler set down a bag for one minute. The watch inside is gone.','Who took it?','scene-3',6,'was one stamp away from leaving the country.'],
      ['The Recipe Robbery','Somebody climbed in the kitchen window and stole the secret recipe.','Who broke in?','scene-4',1,'dropped an apple climbing back out the window.'],
      ['The Fake Painting','The real painting was swapped for a copy, and the paint is still wet.','Who switched it?','scene-6',0,'still had wet paint on one sleeve.'],
      ['The Duck Ransom','The beach club mascot was kidnapped. The note asks for $5,000.','Who has the duck?','scene-0',4,'was keeping the duck in a very nice hotel.']
    ],
    link:[
      ['The Secret Gift','A gift showed up under the tree with no name on it.','Who left it?','theme-2',7,'wanted it to stay a surprise.'],
      ['Lost and Found','An old pocket watch turned up in the library. It belongs to one of them.','Whose watch is it?','scene-7',6,'got the watch from a grandfather.'],
      ['The Kind Stranger','Someone has been paying for everybody’s coffee all week.','Who is it?','scene-1',0,'just wanted to make people smile.'],
      ['The Record Pumpkin','The biggest pumpkin in the county was entered with no name.','Who grew it?','scene-2',3,'talked to that pumpkin every single morning.'],
      ['The Trail Hero','A stranger led two lost hikers back to camp, then slipped away.','Who was it?','scene-5',0,'didn’t think it was a big deal.'],
      ['The Missing Heir','A letter says one of these people inherits a house overseas.','Who is the heir?','scene-3',6,'never knew about the house, or the great aunt.'],
      ['The Mystery Artist','A beautiful painting was left on the easel, unsigned.','Who painted it?','scene-6',0,'had never shown anyone a painting before.'],
      ['The Boat Builder','This hand-carved boat was donated to the beach club in secret.','Who built it?','scene-0',8,'spent two years carving that boat.'],
      ['The Secret Chef','Someone cooked for the whole block and never said a word.','Who cooked it?','scene-4',1,'learned that recipe from a grandmother.'],
      ['The Duck Race','Somebody started the town’s famous rubber duck race years ago.','Who started it?','scene-0',4,'still keeps the first duck on a shelf.'],
      ['The Childhood Toy','A toy car with initials on the bottom was found in an old desk.','Whose toy was it?','scene-7',2,'lost that car at seven years old.'],
      ['The Perfumed Letter','A sweet letter arrived from overseas with no name signed.','Who wrote it?','scene-3',5,'has been working up the nerve for a year.']
    ]
  };
  // go through every case before any repeats
  function nextCase(kind){
    let bag=[];try{bag=JSON.parse(load('ps-bag-'+kind)||'[]')}catch(e){}
    bag=Array.isArray(bag)?bag.filter(i=>CASES[kind][i]):[];
    if(!bag.length)bag=mix(CASES[kind].map((_,i)=>i));
    const i=bag.pop();keep('ps-bag-'+kind,JSON.stringify(bag));return i;
  }

  /* ---------- building a case ---------- */
  const KEYS=Object.keys(SAY);
  const fits=(p,c)=>c.no?p[c.k]!==c.v:p[c.k]===c.v;
  const RULES=l=>({size:l<3?6:l<5?8:l<10?12:16,clues:l<2?3:l<5?4:5,tries:l<6?3:2,
    no:l<3?0:Math.min(.75,.2+l*.05),liar:l>=5&&(l>=8||Math.random()<.5)});
  function build(level,kind){
    const r=RULES(level);
    for(let guard=0;;guard++){
      const people=mix(PEOPLE).slice(0,r.size).map(p=>{const o={...p};for(const k in POOL)o[k]=pick(POOL[k]);return o;});
      const who=people[R(people.length)],others=people.filter(p=>p!==who);
      const clue=(k,truth)=>{
        const vals=[...new Set(people.map(p=>p[k]))].filter(v=>v!==who[k]);
        const no=!!SAY[k].n&&Math.random()<(truth?r.no:.3)&&vals.length>0;
        if(truth)return {k,no,v:no?pick(vals):who[k]};
        if(no)return {k,no,v:who[k]};
        return vals.length?{k,no:false,v:pick(vals)}:null;
      };
      let set=[];
      if(r.liar){
        const ks=mix(KEYS).slice(0,Math.min(7,r.clues+1+(guard>400?1:0))),bad=R(ks.length);
        set=ks.map((k,i)=>clue(k,i!==bad));
        if(set.includes(null))continue;
        set[bad].bad=true;
        // the answer misses only the mistaken clue; everyone else misses two or more
        if(others.some(p=>set.filter(c=>!fits(p,c)).length<2))continue;
      }else{
        let left=others;
        for(const k of mix(KEYS)){
          const c=clue(k,true),l2=left.filter(p=>fits(p,c));
          if(l2.length===left.length||(!l2.length&&set.length<r.clues-1))continue;
          set.push(c);left=l2;if(!left.length)break;
        }
        const n=set.length;
        if(left.length||n<r.clues||n>r.clues+(guard>300?2:0))continue;
      }
      set.forEach(c=>c.text=SAY[c.k][c.no?'n':'y'](c.v));
      return {kind,no:nextCase(kind),people,who:who.id,clues:set,shown:1,out:[],tries:r.tries,wrong:0,liar:r.liar,level};
    }
  }

  /* ---------- playing ---------- */
  const K=GDKit('ps');
  if(load('gd-time-ps')===null)keep('gd-time-ps','180');   // there's reading to do, so start with 3 minutes
  const T=GDTimer('ps',{mount:$('prog'),pill:true,what:'each case',onUp:()=>live&&finish(false,'Time ran out.')});
  T.live(()=>live);
  let mode=load('ps-mode');if(!['crime','link','mix'].includes(mode))mode='mix';
  let C=null,live=false,at=-1;
  const RANKS=['Rookie','Officer','Detective','Sergeant','Lieutenant','Captain','Inspector','Chief'];
  const P=id=>C.people.find(p=>p.id===id);
  const text=()=>CASES[C.kind][C.no];

  function start(){
    C=build(K.level,mode==='mix'?pick(['crime','link']):mode);
    live=true;draw();T.start();
  }
  function draw(){
    K.hideBanner();closeFile();$('res').hidden=true;
    const t=text();
    const big=C.people.length>8;$('stage').classList.toggle('big',big);
    $('title').textContent=t[0];$('story').textContent=big?t[2]:t[1]+' '+t[2];
    $('scene').style.backgroundImage='url("'+art(t[3])+'")';
    $('prop').src=art('prop-'+t[4]);$('prop').style.clipPath=[1,6,7,8].includes(t[4])?'':'inset(0 0 13% 0)';
    $('line').style.setProperty('--c',C.people.length<=6?3:4);
    $('line').innerHTML=C.people.map(p=>'<button type="button" class="sus" data-id="'+p.id+'"><img alt="" src="'+art('person-'+p.id)+'"><span>'+p.name+'</span></button>').join('');
    [...$('seg').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));
    marks();clues();hud();
  }
  function hud(){$('left').textContent=C.tries;$('rank').textContent=RANKS[Math.min(RANKS.length-1,K.level-1)];
    const more=C.clues.length-C.shown;
    $('btn').textContent=!live?'NEXT CASE':more?'GET A CLUE ('+more+' LEFT)':'NO MORE CLUES';$('btn').disabled=live&&!more;}
  function marks(){[...$('line').children].forEach(b=>{const o=C.out.includes(+b.dataset.id);b.classList.toggle('out',o);b.setAttribute('aria-label',P(+b.dataset.id).name+(o?', ruled out':'')+'. Open file');});}
  function clues(fresh){
    const more=C.clues.length-C.shown;
    $('clues').innerHTML=(C.liar?'<li class="warn"><b>!</b><span>One clue in this case is a mistake.</span></li>':'')+
      C.clues.slice(0,C.shown).map((c,i)=>'<li class="'+(fresh&&i===C.shown-1?'new':'')+'"><b>'+(i+1)+'</b><span>'+c.text+'</span></li>').join('')+
      (more?'<li class="lock"><b>?</b><span>'+more+(more===1?' more clue':' more clues')+' to find</span></li>':'');
    if(fresh)$('clues').scrollTop=1e4;
  }

  function openFile(i){
    at=(i+C.people.length)%C.people.length;const p=C.people[at],out=C.out.includes(p.id);
    const cap=s=>s[0].toUpperCase()+s.slice(1);
    const look=[HAIR[p.hair],p.face==='none'?'':p.face,p.glasses?'glasses':'',p.ear?'earrings':''].filter(Boolean).join(', ');
    $('fName').textContent=p.name;$('fImg').src=art('person-'+p.id);
    $('facts').innerHTML=[['Look',look],['Wearing',p.wear],['Car',cap(p.car)],['Hobby',cap(p.hobby)],['Drinks',cap(p.drink)],['Shoe',p.shoe],['Writes',cap(p.hand)+'-handed'],['Pet',cap(p.pet)],['That night',cap(p.spot)]]
      .map(r=>'<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>').join('');
    $('fOut').textContent=out?'PUT BACK':'RULE OUT';$('fAcc').textContent=(C.kind==='crime'?'ACCUSE ':'PICK ')+p.name.toUpperCase();
    $('fAcc').disabled=out;$('file').hidden=false;
  }
  function closeFile(){$('file').hidden=true;at=-1;}
  function toggleOut(){
    const p=C.people[at],i=C.out.indexOf(p.id);
    if(i>=0){C.out.splice(i,1);marks();openFile(at);return;}
    C.out.push(p.id);K.tone(300,.07);marks();
    // go on to the next person who is still in the lineup
    for(let s=1;s<C.people.length;s++){const j=(at+s)%C.people.length;if(!C.out.includes(C.people[j].id))return openFile(j);}
    closeFile();
  }
  function accuse(){
    const p=C.people[at];closeFile();
    if(p.id===C.who)return finish(true);
    C.tries--;C.wrong++;if(!C.out.includes(p.id))C.out.push(p.id);
    marks();hud();K.lose();
    if(!C.tries)return finish(false,'You’re out of guesses.');
    const s=$('stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake');
    K.banner('Not '+p.name,p.name+' checks out. '+C.tries+(C.tries===1?' guess':' guesses')+' left.','lost',1900);
  }
  function finish(won,why){
    live=false;T.stop();closeFile();K.hideBanner();
    const p=P(C.who),t=text(),stars=!won?0:C.wrong?1:C.shown<C.clues.length?3:2;
    const up=won?K.win():(K.lose(),false);
    $('rImg').src=art('person-'+p.id);
    $('stars').innerHTML=won?'<b>'+'★'.repeat(stars)+'</b>'+'★'.repeat(3-stars):'';
    $('stars').setAttribute('aria-label',won?stars+' of 3 stars':'');
    $('rH').textContent=up?'Level '+K.level+'!':won?'Case closed':'Case gone cold';
    $('rP').textContent=(won?'':why+' It was '+p.name+'. ')+p.name+' '+t[5]+(up?' You’ve been promoted.':'');
    $('rWhy').innerHTML=C.clues.map((c,i)=>'<li>'+(i+1)+'. '+c.text+(c.bad?' <i>This was the mistake.</i>':'')+'</li>').join('');
    $('res').hidden=false;hud();
  }

  /* ---------- buttons ---------- */
  $('line').addEventListener('click',e=>{const b=e.target.closest('.sus');if(b&&live)openFile(C.people.findIndex(p=>p.id===+b.dataset.id));});
  $('fPrev').onclick=()=>openFile(at-1);$('fNext').onclick=()=>openFile(at+1);$('fX').onclick=closeFile;
  $('fOut').onclick=toggleOut;$('fAcc').onclick=accuse;
  $('btn').onclick=()=>{if(!live)return start();if(C.shown<C.clues.length){C.shown++;K.tone(720,.08);clues(true);hud();}};
  $('seg').addEventListener('click',e=>{const m=e.target.dataset.m;if(!m||m===mode)return;mode=m;keep('ps-mode',m);start();});
  $('introGo').onclick=()=>{$('intro').hidden=true;keep('ps-seen','1');};
  if(load('ps-seen'))$('intro').hidden=true;

  window.GD_SAVE={
    get:()=>live&&(C.shown>1||C.out.length||C.wrong)?C:null,
    load:d=>{if(!d||!CASES[d.kind]?.[d.no]||!Array.isArray(d.people))return;C=d;live=true;draw();T.start();},
    describe:d=>CASES[d.kind][d.no][0]+', level '+(d.level||1)
  };
  if(location.hostname==='localhost')window.PS_TEST={build,fits};
  start();
})();
