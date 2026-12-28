// Original, locally hosted gameplay artwork. All renderers retain their prior
// procedural drawings as a fallback if a photo or sprite has not loaded.
(()=>{
  const root=new URL('../art/real/',document.currentScript.src),cache=new Map();
  const url=name=>new URL(name+'.webp',root).href;
  function image(name){if(!cache.has(name)){const im=new Image();im.decoding='async';im.src=url(name);cache.set(name,im);}return cache.get(name);}
  const ready=i=>i.complete&&i.naturalWidth>0;
  function photo(ctx,name,x,y,w,h,alpha=1){const im=image(name);if(!ready(im)||w<=0||h<=0)return false;ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(im,x,y,w,h);ctx.restore();return true;}
  const patterns=new WeakMap();
  function texture(ctx,name,x,y,w,h,size,alpha=.5,blend='overlay',offY=0){
    const im=image(name);if(!ready(im)||w<=0||h<=0||!size)return false;
    let m=patterns.get(ctx);if(!m){m=new Map();patterns.set(ctx,m);}
    let p=m.get(name);if(!p){p=ctx.createPattern(im,'repeat');if(!p)return false;m.set(name,p);}
    ctx.save();ctx.globalAlpha*=alpha;ctx.globalCompositeOperation=blend;
    if(p.setTransform)p.setTransform(new DOMMatrix().translate(x,y+offY).scale(size/im.naturalWidth));
    ctx.fillStyle=p;ctx.fillRect(x,y,w,h);ctx.restore();return true;
  }
  const jerseys=new Map();
  function jersey(im,name,color){const key=name+color;if(jerseys.has(key))return jerseys.get(key);
    const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
    const g=c.getContext('2d');g.drawImage(im,0,0);const data=g.getImageData(0,0,c.width,c.height),d=data.data;
    const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
    for(let i=0;i<d.length;i+=4){const r=d[i],gr=d[i+1],b=d[i+2];if(d[i+3]<12||b<r*1.18||b<gr*1.08)continue;
      const amount=Math.min(1,(b-r)/50),light=Math.min(1.32,.30+b/170);
      for(let k=0;k<3;k++)d[i+k]=d[i+k]*(1-amount)+Math.min(255,rgb[k]*light)*amount;
    }
    g.putImageData(data,0,0);if(jerseys.size>32)jerseys.clear();jerseys.set(key,c);return c;
  }
  function athlete(ctx,name,x,y,height,wide=1,color){const im=image(name);if(!ready(im))return false;const w=height*im.naturalWidth/im.naturalHeight*wide;const sprite=color?jersey(im,name,color):im;ctx.drawImage(sprite,x-w/2,y-height,w,height);return true;}
  const chars=['Rose','Mike','Ray','Keisha','Tony','Gloria','Dre','Linda','Earl','Tanya','Marcus','Jess','Luis','Nia','Big Ron','Mr. Grant'];
  function person(ctx,pp,x,y,u,turn,talking,clock){const idx=chars.indexOf(pp.name);if(idx<0)return false;const im=image('person-'+idx);if(!ready(im))return false;
    const h=4.2*u,w=h*im.naturalWidth/im.naturalHeight,bob=talking?Math.sin(clock*.009)*u*.04:0;
    ctx.save();ctx.translate(x+turn*u*.1,y+bob);ctx.drawImage(im,-w/2,-1.35*u,w,h);ctx.restore();return true;}
  function cardReady(pp){const i=chars.indexOf(pp.name);return i>=0&&ready(image('card-'+i));}
  function cardPlayer(ctx,pp,x,y,u,home,talking,clock){
    if(!cardReady(pp))return false;
    const im=image('card-'+chars.indexOf(pp.name)),top=y-1.35*u,h=home.y+.4*u-top,w=h*im.naturalWidth/im.naturalHeight;
    const bob=talking?Math.sin(clock*.009)*u*.018:0;
    ctx.save();ctx.drawImage(im,home.x-w/2,top+bob,w,h);ctx.restore();return true;
  }
  function arm(ctx,skin,start,end,u,flip=false){
    const n=parseInt(skin.slice(1),16),lum=.299*(n>>16&255)+.587*(n>>8&255)+.114*(n&255);
    const i=lum>185?0:lum>135?1:lum>86?2:3,im=image('arm-'+i);if(!ready(im))return false;
    const dx=end.x-start.x,dy=end.y-start.y,len=Math.hypot(dx,dy);if(len<.05)return false;
    const h=len+.34*u,w=Math.max(.47*u,Math.min(.65*u,h*im.naturalWidth/im.naturalHeight));
    ctx.save();ctx.translate(start.x,start.y);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);if(flip)ctx.scale(-1,1);
    ctx.drawImage(im,-w/2,-.06*u,w,h);ctx.restore();return true;
  }
  function scene(subject,level){
    const sets={Animals:'subject-0',Birds:'subject-1',Bugs:'subject-2',Cars:'subject-3',Vehicles:'subject-3',Football:'subject-4',Basketball:'subject-5',Baseball:'subject-6',Soccer:'subject-7','Card Games':'subject-8',Sports:'subject-4',Space:'theme-0',Dinosaurs:'theme-1',Christmas:'theme-2',Ocean:'theme-3',Nature:'material-7',Garden:'scene-2',Fruit:'scene-2',Travel:'scene-3',Countries:'scene-3',Food:'scene-1',Kitchen:'scene-4','At Home':'scene-7',School:'scene-7'};
    // An accurate original illustrated scene is preferable to an unrelated photograph.
    return sets[subject]||null;
  }
  window.GDReal={url,image,ready,photo,texture,athlete,person,cardReady,cardPlayer,arm,scene};
  const game=document.documentElement.dataset.remaster;
  if(game==='soccer'||game==='last-bowl'||game==='long-bomb'){
    const sport=game==='soccer'?'soccer':'football';for(let i=0;i<4;i++){image(sport+'-'+i);image(sport+'-back-'+i);}image('material-0');
  }
  if(game==='spades'||game==='bid-whist'){for(let i=0;i<9;i++){image('person-'+i);image('card-'+i);}for(let i=0;i<4;i++)image('arm-'+i);}
  if(game==='behind-the-bar'){for(let i=0;i<chars.length;i++)image('person-'+i);}

})();
