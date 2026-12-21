// Game Day Arcade: shared time limit for the word puzzles.
// Every game starts with a 1-minute limit. Tap the timer to change it (30 sec to 30 min, or no limit).
// The clock stops while the game is paused, the How to Play screen is up, or a picker is open.
// Saved on this device as gd-time-<game> (seconds; 0 = no limit).
(()=>{
  const OPTS=[[30,'30 sec'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min'],[600,'10 min'],[0,'No limit']];
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  const css=`
.wt{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;padding:6px 12px;
  background:var(--ink,#0d1511);color:var(--chalk,#f3efe4);border:0;border-top:1px solid var(--line,#2a3a30);border-radius:0;
  font:700 17px var(--body);letter-spacing:.05em;cursor:pointer;grid-column:1/-1}
.wt.pill small{display:none}
.wt.pill{flex:none;width:auto;min-height:36px;border:1px solid var(--line,#2a3a30);border-radius:18px;padding:4px 12px;font-size:16px}
.wt i{position:absolute;inset:0;background:rgba(242,179,61,.22);transform-origin:left;pointer-events:none}
.wt.low i{background:rgba(226,85,106,.38)}
.wt span{position:relative;font-variant-numeric:tabular-nums}
.wt small{position:relative;font-size:13px;color:var(--gold,#f2b33d);letter-spacing:.1em}
.wt:focus-visible{outline:3px solid #5aa8ff;outline-offset:-3px}
.wt-box{position:fixed;inset:0;z-index:60;background:rgba(6,10,8,.82);display:flex;align-items:flex-end;justify-content:center;padding:12px max(12px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))}
.wt-sheet{width:min(560px,100%);background:var(--panel,#16221b);border:1px solid var(--line,#2a3a30);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px}
.wt-sheet h2{font-family:var(--display);font-weight:400;font-size:24px;margin:0;color:var(--gold,#f2b33d)}
.wt-sheet p{margin:0;color:var(--muted,#9fb1a5);font-size:16px;font-weight:500;line-height:1.3}
.wt-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
.wt-opts button{font:700 17px var(--body);letter-spacing:.04em;padding:10px 6px;min-height:44px;background:var(--ink,#0d1511);color:var(--chalk,#f3efe4);border:1px solid var(--line,#2a3a30);border-radius:8px;width:100%}
.wt-opts button.on{background:var(--gold,#f2b33d);color:#1b1405;border-color:var(--gold,#f2b33d)}
.wt-own{display:flex;gap:8px;align-items:center}
.wt-own label{font-weight:700;font-size:15px;color:var(--chalk,#f3efe4);flex:none}
.wt-own input{font:500 17px var(--body);width:100%;min-width:0;padding:10px 12px;border-radius:6px;border:1px solid var(--line,#2a3a30);background:var(--ink,#0d1511);color:var(--chalk,#f3efe4)}
.wt-own button{width:auto;flex:none;font-size:17px;padding:10px 16px}
.wt-x{background:var(--ink,#0d1511)!important;color:var(--chalk,#f3efe4)!important;border:1px solid var(--line,#2a3a30)!important;font-size:17px!important}
`;
  let st=null;
  // game: save key. mount: element to put the timer in. pill: compact look. onUp: called when time runs out.
  window.GDTimer=function(game,{mount,pill,onUp,what}){
    if(!st){st=document.createElement('style');st.textContent=css;document.head.appendChild(st);}
    let limit=(()=>{const v=get('gd-time-'+game);return v===null?60:Math.max(0,+v||0);})();
    let left=limit,running=false,last=0,raf=0,open=false;
    const b=document.createElement('button');b.type='button';b.className='wt'+(pill?' pill':'');b.setAttribute('aria-label','Time limit. Tap to change.');
    b.innerHTML='<i></i><span></span><small>CHANGE</small>';
    mount.appendChild(b);
    const fill=b.querySelector('i'),txt=b.querySelector('span');
    function show(){
      if(!limit){fill.style.transform='scaleX(0)';txt.textContent=pill?'⏱ Off':'⏱ No time limit';b.classList.remove('low');return;}
      fill.style.transform='scaleX('+Math.max(0,left/limit)+')';
      txt.textContent='⏱ '+fmt(left)+(pill?'':' left');
      b.classList.toggle('low',running&&left<=Math.min(10,limit*.25));
    }
    const intro=()=>{const i=document.getElementById('intro');return i&&!i.hidden;};
    function loop(t){
      const dt=Math.min(.25,(t-last)/1000);last=t;
      if(!running)return;
      if(!window.GD_PAUSED&&!open&&!intro()&&!document.querySelector('.ws-sub'))left-=dt;
      show();
      if(left<=0){running=false;left=0;show();onUp&&onUp();return;}
      raf=requestAnimationFrame(loop);
    }
    const T={
      start(){cancelAnimationFrame(raf);left=limit;running=!!limit;show();if(running){last=performance.now();raf=requestAnimationFrame(loop);}},
      stop(){running=false;cancelAnimationFrame(raf);show();},
      reset(){running=false;cancelAnimationFrame(raf);left=limit;show();},
      get limit(){return limit},get left(){return left},get running(){return running}
    };
    b.addEventListener('click',()=>{
      open=true;
      const box=document.createElement('div');box.className='wt-box';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Set a time limit');
      const custom=limit&&!OPTS.some(o=>o[0]===limit);
      box.innerHTML='<div class="wt-sheet"><h2>Time limit</h2><p>How long you get for '+(what||'each puzzle')+'. If time runs out, that one doesn\'t count and you try a new one. Picking a time starts the clock over.</p>'+
        '<div class="wt-opts">'+OPTS.map(o=>'<button type="button" data-s="'+o[0]+'" class="'+(o[0]===limit?'on':'')+'">'+o[1]+'</button>').join('')+'</div>'+
        '<form class="wt-own"><label for="wtM">Minutes</label><input id="wtM" type="number" inputmode="decimal" min="0.5" max="60" step="0.5" placeholder="e.g. 4" value="'+(custom?limit/60:'')+'"><button type="submit">SET</button></form>'+
        '<button type="button" class="wt-x" data-x="1">CANCEL</button></div>';
      document.body.appendChild(box);
      const done=s=>{box.remove();open=false;if(s!=null){limit=s;set('gd-time-'+game,String(s));T.restartIfLive();}};
      box.addEventListener('click',e=>{if(e.target===box)return done();const x=e.target.closest('button');if(!x)return;if(x.dataset.x)return done();if(x.dataset.s!=null)done(+x.dataset.s);});
      box.addEventListener('submit',e=>{e.preventDefault();const m=parseFloat(box.querySelector('#wtM').value);if(!(m>0))return;done(Math.round(Math.min(60,Math.max(.5,m))*60));});
    });
    // the game says whether a puzzle is in progress; if so, a new limit starts fresh
    let live=()=>running;
    T.live=f=>{live=f;};
    T.restartIfLive=()=>{if(live())T.start();else{left=limit;show();}};
    show();
    return T;
  };
})();
