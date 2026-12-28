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
  const chars=['Rose','Mike','Ray','Keisha','Tony','Gloria','Dre','Linda','Earl'];
  function person(ctx,pp,x,y,u,turn,talking,clock){const idx=chars.indexOf(pp.name);if(idx<0)return false;const im=image('person-'+idx);if(!ready(im))return false;
    const h=4.2*u,w=h*im.naturalWidth/im.naturalHeight,bob=talking?Math.sin(clock*.009)*u*.04:0;
    ctx.save();ctx.translate(x+turn*u*.1,y+bob);ctx.drawImage(im,-w/2,-1.35*u,w,h);ctx.restore();return true;}
  function scene(subject,level){const sets={Animals:'material-7',Nature:'material-7',Garden:'scene-2',Birds:'material-7',Bugs:'scene-2',Dinosaurs:'material-7',Fruit:'scene-2',Ocean:'scene-0',Weather:'material-6',Travel:'scene-3',Countries:'scene-3',Vehicles:'material-8',Cars:'material-8',Jobs:'material-8',Food:'scene-1',Kitchen:'scene-1','At Home':'scene-1',School:'scene-3',Sports:'material-1',Football:'material-1',Space:'material-8'};
    return sets[subject]||['material-6','material-7','material-8','scene-0','scene-1','scene-2','scene-3'][(Math.max(1,level)-1)%7];}
  window.GDReal={url,image,ready,photo,texture,athlete,person,scene};
})();
