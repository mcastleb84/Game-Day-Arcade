// Home Run Derby audio: original recorded-style crowd samples and an original stadium loop.
// Dedicated Music and Crowd mix buses feed the game's existing master compressor.
(()=>{
  'use strict';
  const root=new URL('assets/',document.currentScript.src);
  const names=['music','cheer-roar','cheer-clap','cheer-moonshot','anticipation','disappoint'];
  const raw=new Map(),decoded=new Map(),pending=new Map();
  let ctx=null,master=null,musicBus=null,crowdBus=null,musicSource=null;
  let muted=false,musicOn=true,started=false,active=null,lastCheer='',request=0;
  const MUSIC_LEVEL=.38,DUCK_LEVEL=.13;
  // Download before the player enters the batter's box. Do not start audio until a gesture.
  names.forEach(name=>{
    raw.set(name,fetch(new URL(name+'.mp3',root),{cache:'force-cache'}).then(r=>{
      if(!r.ok)throw Error(r.status);return r.arrayBuffer();
    }).catch(()=>null));
  });
  function decode(name){
    if(decoded.has(name))return Promise.resolve(decoded.get(name));
    if(pending.has(name))return pending.get(name);
    if(!ctx)return Promise.resolve(null);
    const p=raw.get(name).then(bytes=>bytes?ctx.decodeAudioData(bytes.slice(0)):null).then(b=>{
      if(b)decoded.set(name,b);return b;
    }).catch(()=>null);
    pending.set(name,p);return p;
  }
  function gainAt(node,value,seconds=.08){
    if(!node||!ctx)return;
    const t=ctx.currentTime,p=node.gain;
    if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(t);
    else{const current=p.value;p.cancelScheduledValues(t);p.setValueAtTime(current,t)}
    p.linearRampToValueAtTime(value,t+seconds);
  }
  function musicLevel(){return muted||!musicOn?0:active&&active.big?DUCK_LEVEL:MUSIC_LEVEL}
  function updateMusic(seconds=.1){gainAt(musicBus,musicLevel(),seconds)}
  function startMusic(){
    if(!ctx||musicSource||!started)return;
    decode('music').then(buffer=>{
      if(!buffer||!ctx||musicSource||!started)return;
      const s=ctx.createBufferSource();s.buffer=buffer;s.loop=true;
      // Seam is crossfaded before export. Loop only the decoded clip.
      s.connect(musicBus);s.start();musicSource=s;updateMusic(.24);
    });
  }
  function attach(ac,out){
    if(ctx===ac)return;
    ctx=ac;master=out;
    musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(master);
    crowdBus=ctx.createGain();crowdBus.gain.value=1;crowdBus.connect(master);
    names.forEach(decode);
  }
  function start(){started=true;startMusic()}
  function setSettings(s){
    muted=!!s.mute;musicOn=s.music!==false;
    if(muted)stopCrowd();
    updateMusic(.12);if(started)startMusic();
  }
  function clearVoice(v,fade=.13){
    if(!v||!ctx)return;
    gainAt(v.gain,0,fade);
    try{v.source.stop(ctx.currentTime+fade+.015)}catch(e){}
  }
  function stopCrowd(){
    request++;
    const v=active;active=null;clearVoice(v,.075);updateMusic(.18);
  }
  function play(name,{strength=1,big=false,priority=false}={}){
    if(!ctx||!started||muted)return false;
    // A late sympathetic or anticipatory cue shouldn't cut off a freshly celebrated home run.
    if(!priority&&active&&active.big&&ctx.currentTime-active.at<2.65)return false;
    const ticket=++request,at=ctx.currentTime;
    const begin=buffer=>{
      if(!buffer||muted||ticket!==request||!ctx||ctx.currentTime-at>.9)return;
      clearVoice(active);
      const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;
      // Tiny variations keep repeated samples from sounding mechanical without pitchy effects.
      s.playbackRate.value=.98+Math.random()*.04;
      g.gain.value=0;g.gain.linearRampToValueAtTime(Math.max(.15,Math.min(1.10,strength)),ctx.currentTime+.024);
      s.connect(g).connect(crowdBus);
      const v={source:s,gain:g,at:ctx.currentTime,big,name};active=v;
      s.onended=()=>{try{s.disconnect();g.disconnect()}catch(e){}if(active===v){active=null;updateMusic(.27)}};
      try{s.start();updateMusic(.065)}catch(e){if(active===v)active=null}
    };
    if(decoded.has(name))begin(decoded.get(name));else decode(name).then(begin);
    return true;
  }
  function pickCheer(distance,streak,championship){
    const choices=['cheer-roar','cheer-clap','cheer-moonshot'].filter(v=>v!==lastCheer);
    const huge=championship||distance>=460||streak>=3;
    const preferred=huge?'cheer-moonshot':Math.random()<.58?'cheer-roar':'cheer-clap';
    const name=choices.includes(preferred)?preferred:choices[Math.floor(Math.random()*choices.length)];
    lastCheer=name;return name;
  }
  function homeRun(distance=400,streak=0){
    const big=distance>=460||streak>=3;
    const sample=pickCheer(distance,streak,false);
    const power=Math.max(.76,Math.min(1.02,.83+(distance-350)/450+(big?.07:0)));
    return play(sample,{strength:power,big:true,priority:true});
  }
  function triumph(){return play(pickCheer(490,3,true),{strength:1.04,big:true,priority:true})}
  function anticipate(){return play('anticipation',{strength:.57})}
  function disappoint(){return play('disappoint',{strength:.48})}
  window.HRStadiumAudio={attach,start,setSettings,homeRun,triumph,anticipate,disappoint,stopCrowd};
})();
