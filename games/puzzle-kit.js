// Game Day Arcade: shared level system for the leveled puzzle games.
// Every game starts at Level 1 (easy). Win 10 games on a level to move up to the next one. There is no top level:
// each game turns its level number into harder settings, so it keeps getting tougher for as long as you play.
// Progress is saved on this device: <key>-level, <key>-done (wins on this level, 0-9) and <key>-solved (all-time wins).
(()=>{
  const PER=10;
  const num=k=>{try{return +localStorage.getItem(k)||0}catch(e){return 0}};
  const put=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};
  let AC=null;
  function tone(f,d,delay){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}

  window.GDKit=function(key){
    let level=Math.max(1,num(key+'-level')),done=Math.min(PER-1,num(key+'-done'));
    const $=id=>document.getElementById(id);
    // progress dots: one per game on this level
    const dots=$('dots');
    if(dots)dots.innerHTML='<i></i>'.repeat(PER);
    function show(){
      if($('lv'))$('lv').textContent=level;
      if($('progTxt'))$('progTxt').textContent='Game '+Math.min(done+1,PER)+' of '+PER;
      if(dots)[...dots.children].forEach((d,i)=>d.classList.toggle('on',i<done));
    }
    let bt=0;
    function banner(title,text,kind,ms){
      const b=$('banner');if(!b)return;clearTimeout(bt);
      $('bh').textContent=title;$('bp').textContent=text;b.className='banner'+(kind?' '+kind:'');b.hidden=false;
      if(ms)bt=setTimeout(()=>{b.hidden=true;},ms);
    }
    function hideBanner(){clearTimeout(bt);const b=$('banner');if(b)b.hidden=true;}
    show();
    return {
      PER,tone,banner,hideBanner,show,
      get level(){return level},get done(){return done},
      // call when a game is won; returns true when that win moved you up a level
      win(){
        put(key+'-solved',num(key+'-solved')+1);
        done++;let up=false;
        if(done>=PER){level++;done=0;up=true;}
        put(key+'-level',level);put(key+'-done',done);show();
        if(up){tone(523,.14);tone(659,.14,.12);tone(784,.14,.24);tone(1047,.3,.36);}
        else{tone(660,.12);tone(990,.18,.1);}
        return up;
      },
      lose(){tone(220,.18);tone(160,.28,.14);},
      restore(l,d){level=Math.max(1,l|0);done=Math.min(PER-1,Math.max(0,d|0));put(key+'-level',level);put(key+'-done',done);show();}
    };
  };
})();
