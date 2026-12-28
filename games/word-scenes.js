// Game Day Arcade: backgrounds that match the word subject (Word Scramble, Word Search).
// Each subject has a setting (savanna, under the sea, outer space, kitchen, stadium, snow...) filled with
// things from that subject: animals for Animals, fish and shells for Ocean, planets for Space, and so on.
// Every level changes it: a new time of day (morning, midday, sunset, dusk, night) and a new mix and layout of things.
// Usage: GDScene.render(el, subject, level)  -> draws into el and returns {acc, acc2, top} (accent colors and sky color)
//        GDScene.mount(subject, level, {dim}) -> a fixed full-screen background behind the page (for dark games)
(()=>{
  const SUBJECTS={
    'Animals':   {set:'savanna', ground:'🦁🐘🦒🦓🐆🦏🦛🐒🐊🐻🐺🦌🐼🐨🦘🐫🐄🐎🐐🦬🐇🐿️🦔🦡🦦', sky:'🦅🐦🦜'},
    'Food':      {set:'indoor',  ground:'🍕🍔🌮🌯🥪🥨🧇🥞🍝🍜🧀🥯🧁🍿🍣🥗🍩🍪🍰🥓🍞🍟🌭🥣', sky:''},
    'Fruit':     {set:'orchard', ground:'🍎🍌🍒🍇🍋🥭🍊🍑🍐🍍🥝🍈🍉🥥🍓🫐🍏', sky:'🐝🦋'},
    'Space':     {set:'space',   ground:'🚀🛸🌍🪐🌕☄️🛰️👩‍🚀👨‍🚀🌑🌟⭐', sky:'✨⭐🌟💫'},
    'Weather':   {set:'hills',   ground:'🌳🏡🌲☂️🌻', sky:'⛅🌧️⛈️🌈🌪️❄️🌤️☁️🌩️🌦️💨☀️'},
    'Music':     {set:'stage',   ground:'🎸🎹🥁🎻🎺🎷🪕🪗🎤🎧📻🎙️', sky:'🎵🎶🎼'},
    'Ocean':     {set:'sea',     ground:'🐋🦈🐠🐟🐡🐙🦑🦀🦞🦐🐚🪸🐬🦭🐢🪼⚓🐳', sky:''},
    'Kitchen':   {set:'indoor',  ground:'🍳🥄🍴🔪🫖☕🧂🥣🍽️🧁🍞🥛🧇🫕', sky:''},
    'Jobs':      {set:'city',    ground:'👩‍⚕️👨‍🏫👩‍✈️👨‍🍳👩‍🌾💈🔧👷👨‍🔬👩‍🎨👨‍🚒👩‍⚖️🧑‍💼👨‍🎤🚑🚒🚓', sky:'✈️'},
    'Colors':    {set:'rainbow', ground:'🔴🟠🟡🟢🔵🟣🟤⚫⚪🎨🖍️🌈', sky:'🌈🎈'},
    'Countries': {set:'world',   ground:'🗽🗼🏯🗿🕌🏰🏛️🎌🗺️🧭🏔️⛩️', sky:'✈️🎈'},
    'Nature':    {set:'forest',  ground:'🌲🌳🍁🌿🍄🌾🌼🌸🪨🦌🦊🐿️🌻🪵', sky:'🐦🦋'},
    'Vehicles':  {set:'city',    ground:'🚲🛴🚕🚚🚜🚇🏍️🛶🚂🚌🚑🛻🚁', sky:'✈️🚁🎈'},
    'Cars':      {set:'road',    ground:'🚗🚙🏎️🚓🚕🛻🚐🚘⛽🛞🔧🚦', sky:''},
    'At Home':   {set:'indoor',  ground:'🛋️🛏️🪑🕯️🪞🖼️🧸🪴🕰️🛁🚪🧺📚💡', sky:''},
    'Body':      {set:'indoor',  ground:'💪🦵🦶👂👃👀🧠🫀🦷👅✋👍🦴', sky:''},
    'School':    {set:'indoor',  ground:'✏️📚🎒📓📏📐🖍️🌍🔬🧮📎🍎🏫', sky:''},
    'Garden':    {set:'garden',  ground:'🌷🌹🌼🌻🌸🪴🥕🍅🎃🐛🐞🪱🌿🌱', sky:'🦋🐝'},
    'Birds':     {set:'hills',   ground:'🦢🦆🦃🦚🐓🐧🦩🦉', sky:'🦅🦜🐦🕊️🦉🦩🐦‍⬛'},
    'Bugs':      {set:'garden',  ground:'🐜🐞🐛🦗🕷️🐝🦂🐌🪲🪳🦟', sky:'🦋🐝🪰'},
    'Dinosaurs': {set:'jungle',  ground:'🦖🦕🥚🦴🌴🌿🪨🌋', sky:'🦅'},
    'Clothes':   {set:'indoor',  ground:'👕👖👗🧥🧣🧤👟🥾👢🧢👒🎩👔🩳🧦👚', sky:''},
    'Travel':    {set:'beach',   ground:'🧳🏖️⛱️🏨🎫🗺️🧭📸🛳️⛺🚤🏝️', sky:'✈️🎈🛩️'},
    'Movies':    {set:'stage',   ground:'🎬🎥🍿🎞️🎟️📽️🦸🦹🤡🎭⭐🏆', sky:'⭐✨'},
    'Christmas': {set:'snow',    ground:'🎄🎅⛄🎁🦌🛷🔔🕯️🧦🍪🌟🎀', sky:'❄️⭐✨'},
    'Holidays':  {set:'hills',   ground:'🎂🎃🦃🐰🥚💝🎆🎉🎊🎁🕎🎈', sky:'🎆🎇🎈🎊'},
    'Card Games':{set:'felt',    ground:'🃏♠️♥️♦️♣️🂡🎴👑', sky:''},
    'Sports':    {set:'stadium', ground:'⚽🏀🏈⚾🎾🏐🏒🥊🏆🥇⛳🏓', sky:'🎉'},
    'Football':  {set:'stadium', ground:'🏈🏟️🏆📣🧢🥅🎽', sky:'🎉'},
    'Basketball':{set:'court',   ground:'🏀⛹️🏆👟📣🥇', sky:''},
    'Baseball':  {set:'stadium', ground:'⚾🧢🥎🏆🌭🍿🧤', sky:''},
    'Soccer':    {set:'stadium', ground:'⚽🥅🏆👟📣🧤', sky:''}
  };
  const OWN={set:'hills',ground:'⭐🎈🎉🎁🌟💫🎀✨',sky:'🎈✨'};
  // split an emoji string into single emoji (keeps joined emoji like 👩‍⚕️ together)
  const split=s=>{try{return [...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(s)].map(x=>x.segment).filter(x=>x.trim());}catch(e){return [...s].filter(x=>x.trim()&&!/[\u200d\ufe0f]/.test(x));}};

  // time of day changes each level
  const TIMES=[
    {name:'morning',sky:['#6fb6ea','#a9dcf7','#ffe2bd'],sun:'#fff3b0',sunY:520,shade:0,   acc:'#ff8a3d',acc2:'#e0662a',night:false},
    {name:'midday', sky:['#2f86db','#6cb8f5','#c8e8ff'],sun:'#ffffff',sunY:150,shade:0,   acc:'#1fa58a',acc2:'#138a72',night:false},
    {name:'sunset', sky:['#2b1d4a','#b4466f','#ffa95a'],sun:'#ffe08a',sunY:540,shade:.28, acc:'#e85d2a',acc2:'#c74418',night:false},
    {name:'dusk',   sky:['#1b2350','#55478a','#e08a8a'],sun:'#ffd6c0',sunY:600,shade:.42, acc:'#8a5cff',acc2:'#6a3ee0',night:false},
    {name:'night',  sky:['#050918','#0f1b44','#24356e'],sun:'#f4f1e0',sunY:130,shade:.62, acc:'#3f7be0',acc2:'#2a62c4',night:true}
  ];
  const hex=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255];};
  const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
  const dk=(c,t)=>mix(c,'#0a0f24',t);
  function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
  const hash=t=>{let h=2166136261;for(const c of String(t)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};

  function sky(T,R){
    let s='<defs><linearGradient id="gsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+T.sky[0]+'"/><stop offset=".55" stop-color="'+T.sky[1]+'"/><stop offset=".85" stop-color="'+T.sky[2]+'"/></linearGradient>'+
      '<radialGradient id="gsSun"><stop offset="0" stop-color="'+T.sun+'" stop-opacity=".85"/><stop offset="1" stop-color="'+T.sun+'" stop-opacity="0"/></radialGradient></defs>'+
      '<rect width="400" height="800" fill="url(#gsSky)"/>';
    if(T.night){for(let i=0;i<70;i++)s+='<circle cx="'+(R()*400).toFixed(0)+'" cy="'+(R()*480).toFixed(0)+'" r="'+(R()*1.4+.3).toFixed(1)+'" fill="#fff" opacity="'+(R()*.7+.3).toFixed(2)+'"/>';
      s+='<circle cx="300" cy="130" r="26" fill="'+T.sun+'"/><circle cx="312" cy="122" r="24" fill="'+T.sky[0]+'" opacity=".35"/>';}
    else s+='<circle cx="'+(T.sunY>400?260:300)+'" cy="'+T.sunY+'" r="130" fill="url(#gsSun)"/><circle cx="'+(T.sunY>400?260:300)+'" cy="'+T.sunY+'" r="34" fill="'+T.sun+'"/>';
    if(!T.night)for(let i=0;i<3;i++){const x=R()*400,y=80+R()*260,w=50+R()*60;s+='<g fill="#fff" opacity="'+(T.shade>.3?.25:.75)+'"><ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+w*.28+'"/><ellipse cx="'+(x-w*.35)+'" cy="'+(y+4)+'" rx="'+w*.5+'" ry="'+w*.22+'"/></g>';}
    return s;
  }
  const hills=(y,amp,seed,col)=>{let d='M0 '+y;for(let x=0;x<=400;x+=20)d+=' L'+x+' '+(y-amp*(.6+.4*Math.sin(x*.018+seed))*Math.abs(Math.sin(x*.009+seed*1.7))).toFixed(1);return '<path d="'+d+' L400 800 L0 800Z" fill="'+col+'"/>';};

  // each setting: draws its backdrop, says where the horizon is and how things sit in it
  const SETS={
    savanna:(T,R)=>({top:470,svg:sky(T,R)+hills(500,70,R()*6,dk('#b9a35a',T.shade))+'<path d="M0 520 Q200 500 400 525 V800 H0Z" fill="'+dk('#d6b765',T.shade)+'"/>'+acacia(60+R()*80,505,T)+acacia(280+R()*80,515,T)}),
    hills:(T,R)=>({top:500,svg:sky(T,R)+hills(520,90,R()*6,dk('#6fae5a',T.shade+.08))+hills(580,60,R()*6,dk('#5f9e4c',T.shade))+'<rect y="640" width="400" height="160" fill="'+dk('#4f8f40',T.shade)+'"/>'}),
    orchard:(T,R)=>{let s=sky(T,R)+hills(540,60,R()*6,dk('#7cbf5e',T.shade))+'<rect y="580" width="400" height="220" fill="'+dk('#69ad4f',T.shade)+'"/>';for(let i=0;i<4;i++)s+=tree(30+i*110+R()*20,560,T);return {top:520,svg:s};},
    garden:(T,R)=>{let s=sky(T,R)+'<rect y="520" width="400" height="280" fill="'+dk('#5fa54a',T.shade)+'"/>';for(let x=0;x<400;x+=16)s+='<rect x="'+x+'" y="470" width="12" height="70" rx="3" fill="'+dk('#f4efe4',T.shade+.05)+'"/>';s+='<rect y="490" width="400" height="8" fill="'+dk('#e4ddcf',T.shade)+'"/><rect y="520" width="400" height="10" fill="'+dk('#4a8a38',T.shade)+'"/>';return {top:540,svg:s};},
    forest:(T,R)=>{let s=sky(T,R)+hills(520,80,R()*6,dk('#3f7a4a',T.shade+.1));for(let i=0;i<9;i++)s+=pine(R()*400,500+R()*40,40+R()*30,dk('#2f6b3d',T.shade+.05));s+='<rect y="560" width="400" height="240" fill="'+dk('#4c8a3e',T.shade)+'"/>';return {top:560,svg:s};},
    jungle:(T,R)=>{let s=sky(T,R)+'<path d="M90 520 L170 330 L200 345 L230 330 L310 520Z" fill="'+dk('#6a4a3a',T.shade)+'"/><path d="M170 330 Q200 300 230 330 L215 345 L185 345Z" fill="#ff6a2a"/>'+(T.night?'':'<ellipse cx="200" cy="300" rx="40" ry="16" fill="#cfc4b8" opacity=".6"/>')+hills(560,50,R()*6,dk('#2f7a3a',T.shade))+'<rect y="590" width="400" height="210" fill="'+dk('#3f8a3a',T.shade)+'"/>';return {top:570,svg:s};},
    snow:(T,R)=>{let s=sky(T,R)+hills(520,110,R()*6,dk('#dfe9f5',T.shade*.8))+hills(590,60,R()*6,dk('#f4f8ff',T.shade*.8));for(let i=0;i<6;i++)s+=pine(R()*400,560+R()*30,45+R()*25,dk('#2e6b4f',T.shade));s+='<rect y="640" width="400" height="160" fill="'+dk('#ffffff',T.shade*.7)+'"/>';for(let i=0;i<40;i++)s+='<circle cx="'+R()*400+'" cy="'+R()*800+'" r="'+(1+R()*2.2).toFixed(1)+'" fill="#fff" opacity=".8"/>';return {top:580,svg:s};},
    beach:(T,R)=>({top:560,svg:sky(T,R)+'<rect y="470" width="400" height="120" fill="'+dk('#2b9ad1',T.shade)+'"/><path d="M0 470 H400" stroke="#fff" stroke-opacity=".4"/>'+'<path d="M0 560 Q100 540 200 556 T400 548 V800 H0Z" fill="'+dk('#f0d79a',T.shade)+'"/>'+palm(330,560,T)}),
    sea:(T,R,lv)=>{const deep=['#0b6e99','#0a5a8a','#12457a','#0e3a6b','#0a2348'][(lv-1)%5];let s='<defs><linearGradient id="gsSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fd1e8"/><stop offset=".35" stop-color="'+deep+'"/><stop offset="1" stop-color="#041a33"/></linearGradient></defs><rect width="400" height="800" fill="url(#gsSea)"/>';
      for(let i=0;i<6;i++){const x=R()*400;s+='<path d="M'+x+' 0 L'+(x+40+R()*40)+' 0 L'+(x-60+R()*40)+' 700 L'+(x-90)+' 700Z" fill="#fff" opacity=".06"/>';}
      for(let i=0;i<30;i++)s+='<circle cx="'+R()*400+'" cy="'+R()*700+'" r="'+(1+R()*4).toFixed(1)+'" fill="none" stroke="#fff" stroke-opacity=".35"/>';
      s+='<path d="M0 700 Q120 670 220 695 T400 685 V800 H0Z" fill="#c9a96a"/>';for(let i=0;i<7;i++)s+=kelp(R()*400,710,80+R()*90);return {top:60,svg:s,float:true};},
    space:(T,R,lv)=>{const neb=[['#3b1a6b','#b13a8a'],['#0f3b6b','#2ab3c9'],['#4a1030','#e0663a'],['#122a5a','#7a5cff'],['#0a3a2a','#2ad18a']][(lv-1)%5];let s='<defs><radialGradient id="gsNeb" cx=".3" cy=".35" r=".7"><stop offset="0" stop-color="'+neb[1]+'" stop-opacity=".55"/><stop offset=".5" stop-color="'+neb[0]+'" stop-opacity=".5"/><stop offset="1" stop-color="#03040c" stop-opacity="0"/></radialGradient></defs><rect width="400" height="800" fill="#03040c"/><rect width="400" height="800" fill="url(#gsNeb)"/>';
      for(let i=0;i<140;i++)s+='<circle cx="'+R()*400+'" cy="'+R()*800+'" r="'+(R()*1.5+.3).toFixed(1)+'" fill="#fff" opacity="'+(R()*.8+.2).toFixed(2)+'"/>';
      s+='<circle cx="320" cy="660" r="120" fill="'+neb[1]+'" opacity=".9"/><ellipse cx="320" cy="660" rx="190" ry="26" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="6" transform="rotate(-14 320 660)"/>';return {top:60,svg:s,float:true,night:true};},
    indoor:(T,R,lv)=>{const wall=['#f3d9b1','#cfe3d4','#d9d2ee','#f2c9c2','#c9dcef'][(lv-1)%5];let s='<rect width="400" height="800" fill="'+dk(wall,T.shade*.5)+'"/>';
      s+='<g transform="translate(110 120)"><rect width="180" height="200" rx="6" fill="#fff"/><svg x="8" y="8" width="164" height="184" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">'+sky(T,R)+hills(560,90,1,dk('#6fae5a',T.shade))+'</svg><path d="M90 8 V192 M8 100 H172" stroke="#fff" stroke-width="8"/></g>';
      for(let i=0;i<5;i++)s+='<rect x="'+(R()*360)+'" y="'+(360+R()*60)+'" width="'+(30+R()*20)+'" height="'+(40+R()*20)+'" rx="3" fill="'+dk(['#b9895a','#6a8fb8','#c0566a','#5a9a6a'][i%4],T.shade*.5)+'" opacity=".55"/>';
      s+='<rect y="470" width="400" height="330" fill="'+dk('#a8784a',T.shade*.6)+'"/>';for(let x=0;x<400;x+=50)s+='<path d="M'+x+' 470 V800" stroke="#000" stroke-opacity=".12" stroke-width="2"/>';
      s+='<rect y="470" width="400" height="14" fill="#000" opacity=".15"/>';return {top:490,svg:s};},
    city:(T,R)=>{let s=sky(T,R);for(let i=0;i<12;i++){const w=30+R()*40,h=120+R()*240,x=i*36-10+R()*10,c=dk(['#5a6a8a','#7a6a8a','#4a5a7a','#6a7a9a'][i%4],T.shade);s+='<rect x="'+x+'" y="'+(560-h)+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
        for(let wy=560-h+10;wy<550;wy+=18)for(let wx=x+5;wx<x+w-8;wx+=10)if(R()<.6)s+='<rect x="'+wx+'" y="'+wy+'" width="5" height="8" fill="'+(T.shade>.3?'#ffd86b':'#dfe9ff')+'" opacity="'+(T.shade>.3?.9:.5)+'"/>';}
      s+='<rect y="560" width="400" height="240" fill="'+dk('#7a7f88',T.shade)+'"/><rect y="640" width="400" height="70" fill="'+dk('#3a3d44',T.shade)+'"/><path d="M0 675 H400" stroke="#ffd34a" stroke-width="4" stroke-dasharray="26 18"/>';return {top:580,svg:s};},
    road:(T,R)=>{let s=sky(T,R)+hills(520,80,R()*6,dk('#6fae5a',T.shade+.08));s+='<rect y="540" width="400" height="260" fill="'+dk('#5f9e4c',T.shade)+'"/><path d="M150 540 L250 540 L420 800 L-20 800Z" fill="'+dk('#3a3d44',T.shade)+'"/><path d="M200 545 L200 800" stroke="#ffd34a" stroke-width="5" stroke-dasharray="28 22"/>';return {top:560,svg:s};},
    rainbow:(T,R)=>{let s=sky(T,R);['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'].forEach((c,i)=>{s+='<path d="M'+(-40+i*14)+' 560 A'+(240-i*14)+' '+(240-i*14)+' 0 0 1 '+(440-i*14)+' 560" fill="none" stroke="'+c+'" stroke-width="14" opacity=".75"/>';});s+=hills(560,60,R()*6,dk('#7cbf5e',T.shade))+'<rect y="600" width="400" height="200" fill="'+dk('#69ad4f',T.shade)+'"/>';return {top:560,svg:s};},
    world:(T,R)=>{let s=sky(T,R)+'<circle cx="200" cy="330" r="120" fill="'+dk('#2b8ad1',T.shade*.6)+'" opacity=".85"/><path d="M130 260 q30 -20 60 0 q20 30 -10 50 q-30 10 -40 40 q-30 -20 -10 -90Z M220 300 q40 -10 60 20 q-10 40 -40 50 q-20 -30 -20 -70Z" fill="'+dk('#5fbf6a',T.shade*.6)+'"/><circle cx="200" cy="330" r="120" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'+hills(580,60,R()*6,dk('#6fae5a',T.shade))+'<rect y="620" width="400" height="180" fill="'+dk('#5f9e4c',T.shade)+'"/>';return {top:560,svg:s};},
    stage:(T,R,lv)=>{const c=['#ff4d8a','#3aa0ff','#ffd34a','#7a5cff','#2ad18a'][(lv-1)%5];let s='<rect width="400" height="800" fill="#0a0612"/>';
      [[60,c],[200,'#ffffff'],[340,c]].forEach(([x,col])=>{s+='<path d="M'+x+' 0 L'+(x-90)+' 640 L'+(x+90)+' 640Z" fill="'+col+'" opacity=".16"/>';});
      s+='<path d="M0 0 Q40 300 0 640Z M400 0 Q360 300 400 640Z" fill="#8a1a2a"/><rect width="400" height="40" fill="#6a1020"/><rect y="600" width="400" height="200" fill="#3a2418"/><rect y="600" width="400" height="10" fill="'+c+'" opacity=".6"/>';return {top:420,svg:s,night:true};},
    stadium:(T,R)=>{let s=sky(T,R)+'<rect y="330" width="400" height="190" fill="'+dk('#3a4458',T.shade*.5)+'"/>';for(let i=0;i<260;i++)s+='<circle cx="'+R()*400+'" cy="'+(340+R()*170)+'" r="2.4" fill="'+['#e53935','#1e88e5','#fdd835','#ffffff','#43a047'][Math.floor(R()*5)]+'" opacity=".8"/>';
      [[30,300],[370,300]].forEach(([x,y])=>{s+='<rect x="'+(x-2)+'" y="'+y+'" width="4" height="40" fill="#999"/><rect x="'+(x-18)+'" y="'+(y-14)+'" width="36" height="16" rx="2" fill="#eee"/>'+(T.shade>.3?'<circle cx="'+x+'" cy="'+(y-6)+'" r="60" fill="#fff" opacity=".12"/>':'');});
      s+='<rect y="520" width="400" height="280" fill="'+dk('#3f9a4a',T.shade*.6)+'"/>';for(let y=540;y<800;y+=50)s+='<rect y="'+y+'" width="400" height="25" fill="#000" opacity=".06"/>';s+='<path d="M0 600 H400 M0 700 H400 M200 520 V800" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>';return {top:560,svg:s};},
    court:(T,R)=>{let s='<rect width="400" height="800" fill="#141b2c"/>';for(let i=0;i<220;i++)s+='<circle cx="'+R()*400+'" cy="'+(80+R()*360)+'" r="2.4" fill="'+['#e53935','#1e88e5','#fdd835','#ffffff'][Math.floor(R()*4)]+'" opacity=".7"/>';
      s+='<rect y="460" width="400" height="340" fill="'+dk('#d79a5a',T.shade*.4)+'"/>';for(let x=0;x<400;x+=22)s+='<path d="M'+x+' 460 V800" stroke="#000" stroke-opacity=".08"/>';s+='<path d="M80 800 L130 560 H270 L320 800" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/><ellipse cx="200" cy="560" rx="70" ry="18" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>';return {top:520,svg:s,night:true};},
    felt:(T,R,lv)=>{const f=['#1f6b3e','#1a4f7a','#6b1f2a','#2a2a6b','#1f5c36'][(lv-1)%5];return {top:60,float:true,night:true,svg:'<defs><radialGradient id="gsFelt" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="'+mix(f,'#ffffff',.12)+'"/><stop offset="1" stop-color="'+mix(f,'#000000',.55)+'"/></radialGradient></defs><rect width="400" height="800" fill="url(#gsFelt)"/><rect x="14" y="14" width="372" height="772" rx="40" fill="none" stroke="#c9a15a" stroke-opacity=".5" stroke-width="4"/>'};}
  };
  function acacia(x,y,T){const c=dk('#4a3a20',T.shade),l=dk('#5a7a30',T.shade);return '<path d="M'+x+' '+y+' l3 -70 M'+(x+3)+' '+(y-60)+' l-22 -18 M'+(x+3)+' '+(y-62)+' l24 -16" stroke="'+c+'" stroke-width="5" fill="none"/><ellipse cx="'+(x+2)+'" cy="'+(y-80)+'" rx="52" ry="13" fill="'+l+'"/>';}
  function tree(x,y,T){return '<rect x="'+(x-5)+'" y="'+(y-50)+'" width="10" height="50" fill="'+dk('#6a4a2a',T.shade)+'"/><circle cx="'+x+'" cy="'+(y-70)+'" r="38" fill="'+dk('#3f8a3a',T.shade)+'"/>';}
  function pine(x,y,h,c){return '<path d="M'+x+' '+(y-h*2)+' L'+(x-h*.55)+' '+y+' L'+(x+h*.55)+' '+y+'Z" fill="'+c+'"/>';}
  function palm(x,y,T){const c=dk('#2f7a3a',T.shade);return '<path d="M'+x+' '+y+' q-8 -70 6 -130" stroke="'+dk('#7a5a3a',T.shade)+'" stroke-width="9" fill="none"/>'+[[-60,-10],[-50,-40],[50,-30],[60,0],[0,-50]].map(([dx,dy])=>'<path d="M'+(x+6)+' '+(y-130)+' q'+(dx/2)+' '+(dy-20)+' '+dx+' '+(dy+30)+'" stroke="'+c+'" stroke-width="8" fill="none" stroke-linecap="round"/>').join('');}
  function kelp(x,y,h){return '<path d="M'+x+' '+y+' q-14 '+(-h/3)+' 0 '+(-h*2/3)+' t0 '+(-h/3)+'" stroke="#2f8a5a" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>';}

  let UID=0;
  function build(subject,level){
    const S=SUBJECTS[subject]||OWN,lv=Math.max(1,level|0),T=TIMES[(lv-1)%TIMES.length];
    const R=rng(hash(subject)+lv*7919);
    const set=(SETS[S.set]||SETS.hills)(T,R,lv);
    // pick a new mix of things for this level
    const pool=split(S.ground),skyPool=split(S.sky||'');
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    let items='';const n=set.float?14:11,placed=[];
    const place=(e,x,y,sz,op)=>{items+='<text x="'+x.toFixed(0)+'" y="'+y.toFixed(0)+'" font-size="'+sz.toFixed(0)+'" text-anchor="middle" opacity="'+op+'"'+(R()<.5&&!set.float?' transform="translate('+(2*x).toFixed(0)+' 0) scale(-1 1)"':'')+'>'+e+'</text>';};
    for(let i=0;i<n;i++){
      const e=pool[i%pool.length];let x,y,tries=0;
      do{x=20+R()*360;y=set.float?set.top+40+R()*(760-set.top):set.top+30+R()*(780-set.top-30);tries++;}while(tries<20&&placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<70));
      placed.push([x,y]);
      const depth=set.float?.6+R()*.6:.55+(y-set.top)/(800-set.top)*.9;
      place(e,x,y,40*depth+6,set.float?(.55+R()*.45).toFixed(2):'1');
    }
    if(skyPool.length&&!set.float)for(let i=0;i<4;i++){const e=skyPool[Math.floor(R()*skyPool.length)];place(e,20+R()*360,90+R()*(set.top-160),22+R()*16,'.95');}
    // layers further away are drawn first
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" style="width:100%;height:100%;display:block">'+set.svg+'<g font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">'+items+'</g></svg>';
    // unique names for the gradients, so two scenes on one page never borrow each other's colors
    const uid='s'+(++UID);const svg2=svg.replace(/gs(Sky|Sun|Sea|Neb|Felt)/g,'gs$1'+uid);
    return {svg:svg2,acc:T.acc,acc2:T.acc2,top:set.night?'#05070f':T.sky[0],time:T.name,setting:S.set};
  }
  window.GDScene={
    subjects:SUBJECTS,
    build,
    render(el,subject,level){const b=build(subject,level);const name=window.GDReal&&GDReal.scene(subject,level);
      if(name){el.innerHTML='';el.style.backgroundImage='url("'+GDReal.url(name)+'")';el.style.backgroundSize='cover';el.style.backgroundPosition='center';}
      else{el.style.backgroundImage='none';el.innerHTML=b.svg;}return b;},
    // full-screen background behind a dark game, dimmed so the puzzle stays easy to read
    mount(subject,level,opt){
      opt=opt||{};
      let el=document.getElementById('gd-scene');
      if(!el){
        el=document.createElement('div');el.id='gd-scene';el.setAttribute('aria-hidden','true');
        el.style.cssText='position:fixed;inset:0;z-index:0;pointer-events:none;transition:opacity .4s';
        document.body.prepend(el);
        const st=document.createElement('style');st.textContent='body>.app{position:relative;z-index:1}#gd-scene::after{content:"";position:absolute;inset:0;background:var(--gd-dim,rgba(5,8,14,.6))}';
        document.head.appendChild(st);
      }
      document.documentElement.style.setProperty('--gd-dim',opt.dim||'linear-gradient(180deg,rgba(5,8,14,.55),rgba(5,8,14,.72))');
      return this.render(el,subject,level);
    }
  };
})();

