// Home Run Derby: 3D ballplayers.
// One smooth skinned body per player (shaped rings along a skeleton), a photo-textured face, and
// two-bone arm/leg solving so the hands really hold the bat and the feet stay planted.
(()=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
const col=h=>new T.Color(h).convertSRGBToLinear();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// face centre x, eye line, chin line, half width in each portrait (0..1) and matching skin tone
const FACE=[[.53,.35,.64,.17],[.485,.32,.70,.21],[.49,.34,.65,.21],[.51,.37,.64,.17],[.51,.33,.64,.2],[.53,.37,.64,.18],[.51,.28,.60,.19],[.50,.31,.63,.17],[.475,.28,.63,.2],[.51,.34,.61,.16],[.5,.3,.65,.2],[.54,.35,.62,.15],[.51,.31,.62,.2],[.51,.35,.62,.16],[.5,.32,.66,.23],[.49,.3,.6,.2]];
const SKIN=['#9c5e43','#5a3a29','#97543b','#ad6544','#d18773','#d39273','#7e5641','#cf9176','#80523b','#a86748','#6b4a3a','#d49a85','#bb715c','#b06643','#5a3c2d','#b66f55'];
const HAIR={0:'#1b1310',3:'#1b1310',5:'#14100e',6:'#14100e',7:'#5a3a22',9:'#100d0c',11:'#b98a4e',13:'#15100e'};
const LONG=new Set([5,7,9,11]);

function catmull(p0,p1,p2,p3,t){const a=t*t,b=a*t;return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*a+(-p0+3*p1-3*p2+p3)*b)}
// secs: [y,cx,cz,rx,rz]; colour(y) and weight(y) are sampled per ring
function loft(out,secs,colour,weight,cloth,seg=22,sub=5){
  const rings=[];
  for(let i=0;i<secs.length-1;i++){const a=secs[Math.max(0,i-1)],b=secs[i],c=secs[i+1],d=secs[Math.min(secs.length-1,i+2)];
    const n=Math.abs(b[0]-c[0])<.006?1:sub;for(let k=0;k<n;k++){const t=k/n;rings.push(b.map((_,j)=>n===1?b[j]:j===0?lerp(b[0],c[0],t):catmull(a[j],b[j],c[j],d[j],t)))}}
  rings.push(secs[secs.length-1]);
  const base=out.pos.length/3,W=seg+1;
  rings.forEach(r=>{const[y,cx,cz,rx,rz]=r,c=colour(y),w=weight(y),cl=cloth(y);
    for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2;out.pos.push(cx+Math.sin(a)*rx,y,cz+Math.cos(a)*rz);const seam=cl?1-.075*Math.pow(Math.max(0,-Math.cos(a*2)),28)-.025*Math.sin(y*46+Math.cos(a*4)*2)**2:1;out.col.push(c.r*seam,c.g*seam,c.b*seam);
      out.uv.push(cl?.04+s/seg*2:0,cl?y*2.4:0);
      const e=w.slice(0,4);while(e.length<4)e.push([0,0]);e.forEach(q=>{out.si.push(q[0]);out.sw.push(q[1])})}});
  const down=secs[0][0]>secs[secs.length-1][0];
  for(let i=0;i<rings.length-1;i++)for(let s=0;s<seg;s++){const a=base+i*W+s,b=a+1,c=a+W,d=c+1;down?out.idx.push(a,c,b,b,c,d):out.idx.push(a,b,c,b,d,c)}
  out.seams.push([base,rings.length,W]);
}
// soft cloth folds
let foldTex=null;
function folds(){if(foldTex)return foldTex;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,256,256);
  g.filter='blur(5px)';for(let i=0;i<46;i++){const x=Math.random()*256,y=Math.random()*256,l=30+Math.random()*70,a=(Math.random()-.5)*1.3+(Math.random()<.5?0:1.2);g.strokeStyle=Math.random()<.5?'rgba(255,255,255,.5)':'rgba(0,0,0,.5)';g.lineWidth=5+Math.random()*9;
    for(const ox of[-256,0,256])for(const oy of[-256,0,256]){g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(a)*l*.5+12,y+oy+Math.sin(a)*l*.5,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}
  g.clearRect(0,0,9,256);g.filter='none';g.fillStyle='#808080';g.fillRect(0,0,9,256);
  foldTex=new T.CanvasTexture(c);foldTex.wrapS=foldTex.wrapT=T.RepeatWrapping;foldTex.anisotropy=4;
  const knit=new Image();knit.onload=()=>{g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.26;g.drawImage(knit,0,0,256,256);g.restore();g.fillStyle='#808080';g.fillRect(0,0,9,256);foldTex.needsUpdate=true};knit.src='assets/fabric.webp';return foldTex}

let clothColor=null;
function clothSurface(){if(clothColor)return clothColor;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;clothColor=t;
const im=new Image();im.onload=()=>{g.drawImage(im,0,0,256,256);g.fillStyle='rgba(255,255,255,.66)';g.fillRect(0,0,256,256);g.fillStyle='#fff';g.fillRect(0,0,5,256);t.needsUpdate=true};im.src='assets/fabric.webp';return t}
function txtTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}

function faceTexture(id){
  const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle=SKIN[id];g.fillRect(0,0,S,S);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;
  const im=GDReal.image('person-'+id),paint=()=>{const f=FACE[id],W=im.naturalWidth,H=im.naturalHeight;
    // canvas spans .26m; eyes sit 0.015 above centre, chin 0.112 below, face half-width .083
    const m=S/.26,sy=(.127*m)/((f[2]-f[1])*H),sx=(.086*m)/(f[3]*W);
    const o=document.createElement('canvas');o.width=o.height=S;const q=o.getContext('2d');
    q.drawImage(im,S/2-f[0]*W*sx,(S/2-.015*m)-f[1]*H*sy,W*sx,H*sy);
    q.globalCompositeOperation='destination-in';q.translate(S/2,S/2+8);q.scale(.72,1);const r=q.createRadialGradient(0,0,S*.30,0,0,S*.475);r.addColorStop(0,'#000');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(-S,-S,S*2,S*2);
    g.drawImage(o,0,0);t.needsUpdate=true};
  if(im.complete&&im.naturalWidth)paint();else im.addEventListener('load',paint);
  return t;
}
function headGeo(){
  const g=new T.SphereGeometry(1,40,32),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const jaw=y<0?1-.30*Math.pow(-y,1.5):1-.05*y*y;let X=x*.083*jaw,Y=y*.125,Z=z*(z>0?.098:.104)*(y<0?1-.16*Math.pow(-y,2):1);
    if(z>0){ // brow, eye sockets, nose, lips, chin
      const G=(cx,cy,sx,sy,a)=>a*Math.exp(-((X-cx)**2/(2*sx*sx)+(Y-cy)**2/(2*sy*sy)));
      Z+=G(0,-.022,.010,.020,.021)+G(0,.012,.008,.02,.008)+G(0,.036,.045,.010,.006)-G(-.033,.014,.014,.010,.010)-G(.033,.014,.014,.010,.010)+G(0,-.062,.022,.010,.006)+G(0,-.103,.02,.014,.009)+G(-.045,-.018,.02,.018,.004)+G(.045,-.018,.02,.018,.004)}
    p.setXYZ(i,X,Y,Z);
    if(z>.02)uv.setXY(i,.5+X/.26,.5+Y/.26);else uv.setXY(i,.02,.02)}
  g.computeVertexNormals();return g;
}
const HEAD=headGeo();

const BN=['hips','spine','chest','neck','head','uL','fL','hL','uR','fR','hR','tL','sL','ftL','tR','sR','ftR'];
const B=Object.fromEntries(BN.map((n,i)=>[n,i]));
const BIND={hips:[null,0,.97,0],spine:['hips',0,1.10,0],chest:['spine',0,1.28,0],neck:['chest',0,1.52,-.005],head:['neck',0,1.60,0],
  uL:['chest',.195,1.455,0],fL:['uL',.195,1.165,0],hL:['fL',.195,.905,0],uR:['chest',-.195,1.455,0],fR:['uR',-.195,1.165,0],hR:['fR',-.195,.905,0],
  tL:['hips',.098,.93,0],sL:['tL',.098,.50,0],ftL:['sL',.098,.085,0],tR:['hips',-.098,.93,0],sR:['tR',-.098,.50,0],ftR:['sR',-.098,.085,0]};
const LU=.29,LF=.26,LT=.43,LS=.415;

// opts:{face,bulk,jersey,trim,pants,num,name,helmet,lefty,glove}
function makePlayer(o){
  const k=o.bulk||1,skin=col(SKIN[o.face]),jer=col(o.jersey),trim=col(o.trim||'#ffffff'),pant=col(o.pants||'#e9e9ec'),belt=col('#15171c'),sock=col(o.jersey);
  const out={pos:[],col:[],uv:[],si:[],sw:[],idx:[],seams:[]};
  // torso
  loft(out,[[.84,0,0,.02,.02],[.86,0,0,.10,.09],[.90,0,-.008,.158*k,.118*k],[.96,0,-.012,.172*k,.128*k],[1.02,0,-.004,.160*k,.118*k],[1.10,0,.004,.152*k,.115*k],[1.20,0,.006,.166*k,.124*k],[1.32,0,.008,.190*k,.136*k],[1.40,0,.002,.196*k,.130*k],[1.455,0,-.006,.172*k,.112*k],[1.495,0,-.01,.115*k,.086],[1.52,0,-.01,.072,.070],[1.524,0,-.01,.062,.062],[1.56,0,-.006,.056,.058],[1.63,0,0,.055,.058]],
    y=>y>1.522?skin:y>1.507?trim:y>1.035?jer:y>1.0?belt:pant,
    y=>{if(y>1.5){const t=ss(1.5,1.6,y);return[[B.chest,1-t],[B.neck,t]]}if(y>1.2){const t=ss(1.14,1.34,y);return[[B.spine,1-t],[B.chest,t]]}const t=ss(.98,1.16,y);return[[B.hips,1-t],[B.spine,t]]},y=>y<1.51,30);
  for(const s of[1,-1]){const U=s>0?B.uL:B.uR,Fo=s>0?B.fL:B.fR,Th=s>0?B.tL:B.tR,Sh=s>0?B.sL:B.sR,ax=s*.195,a=.96+.55*(k-1)*1.6;
    loft(out,[[1.512,s*.15,-.004,.012,.012],[1.503,s*.165,-.004,.045,.05],[1.475,s*.183,-.002,.059*a,.066*a],[1.43,ax,0,.066*a,.072*a],[1.36,ax*1.01,0,.068*a,.072*a],[1.285,ax*1.02,0,.073*a,.076*a],[1.265,ax*1.02,0,.074*a,.077*a],[1.262,ax,0,.052*a,.056*a],[1.22,ax,.002,.049*a,.052*a],[1.165,ax,0,.041*a,.043*a],[1.11,ax,.003,.045*a,.047*a],[1.02,ax,.002,.037*a,.036*a],[.94,ax,0,.028,.025],[.90,ax,0,.028,.022]],
      y=>y>1.283?jer:y>1.263?trim:skin,
      y=>{if(y>1.44){const t=ss(1.515,1.44,y)*.75+.25;return[[B.chest,1-t],[U,t]]}const t=ss(1.215,1.115,y);return[[U,1-t],[Fo,t]]},y=>y>1.263);
    const lx=s*.098,l=.97+.5*(k-1)*1.5;
    loft(out,[[.99,lx*.8,-.01,.06,.08],[.93,lx*.95,-.008,.094*l,.112*l],[.84,lx*1.02,-.002,.096*l,.108*l],[.70,lx,.004,.083*l,.092*l],[.56,lx,.006,.070*l,.076*l],[.50,lx,.008,.066*l,.071*l],[.42,lx,-.004,.064*l,.072*l],[.32,lx,-.012,.061*l,.070*l],[.235,lx,-.008,.056*l,.060*l],[.225,lx,-.008,.056*l,.060*l],[.222,lx,-.006,.044*l,.048*l],[.14,lx,-.004,.037,.041],[.07,lx,0,.036,.044]],
      y=>y>.223?pant:sock,
      y=>{if(y>.80){const t=ss(.99,.84,y);return[[B.hips,1-t],[Th,t]]}const t=ss(.57,.43,y);return[[Th,1-t],[Sh,t]]},y=>y>.223);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(out.pos,3));g.setAttribute('color',new T.Float32BufferAttribute(out.col,3));g.setAttribute('uv',new T.Float32BufferAttribute(out.uv,2));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(out.si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(out.sw,4));g.setIndex(out.idx);g.computeVertexNormals();
  const n=g.attributes.normal;out.seams.forEach(([b,r,W])=>{for(let i=0;i<r;i++){const a=b+i*W,c=a+W-1,v=V(n.getX(a)+n.getX(c),n.getY(a)+n.getY(c),n.getZ(a)+n.getZ(c)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(c,v.x,v.y,v.z)}});
  const bones=BN.map(nm=>{const b=new T.Bone();b.name=nm;return b});
  BN.forEach((nm,i)=>{const[p,x,y,z]=BIND[nm];if(p){const q=BIND[p];bones[i].position.set(x-q[1],y-q[2],z-q[3]);bones[B[p]].add(bones[i])}else bones[i].position.set(x,y,z)});
  const root=new T.Group();root.add(bones[0]);root.updateMatrixWorld(true);
  const body=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,map:clothSurface(),roughness:.91,bumpMap:folds(),bumpScale:.0045,envMapIntensity:.25}));
  body.castShadow=body.receiveShadow=true;body.frustumCulled=false;root.add(body);body.bind(new T.Skeleton(bones),new T.Matrix4());
  const add=(geo,mat,bone,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;bones[B[bone]].add(m);return m};
  const M=(c,r=.7,x={})=>new T.MeshStandardMaterial({color:col(c),roughness:r,...x});
  // head
  const skinM=M(SKIN[o.face],.62);
  const headG=new T.Group();headG.position.set(0,.081,.009);bones[B.head].add(headG);
  const hAdd=(geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;headG.add(m);return m};
  hAdd(HEAD,new T.MeshStandardMaterial({map:faceTexture(o.face),roughness:.79,envMapIntensity:.23}));
  for(const s of[1,-1]){const e=hAdd(new T.SphereGeometry(.026,12,10),skinM,s*.084,-.004,-.006);e.scale.set(.42,1.15,.8)}
  const hc=HAIR[o.face]||'#17110e',hairM=M(hc,.95);
  if(LONG.has(o.face)||o.face===6){const pony=hAdd(new T.CapsuleGeometry(.034,.20,6,12),hairM,0,-.10,-.112);pony.rotation.x=.22}
  if([0,3,13].includes(o.face)){const h=hAdd(new T.SphereGeometry(.118,22,16),hairM,0,-.02,-.05);h.scale.set(1.12,.95,.8)}
  const back=hAdd(new T.SphereGeometry(.101,24,16),hairM,0,-.004,-.022);back.scale.set(.9,1.08,.95);
  const lidM=new T.MeshPhysicalMaterial({color:col(o.cap||o.jersey),roughness:.32,clearcoat:.75,clearcoatRoughness:.27,envMapIntensity:.85}),capM=M(o.cap||o.jersey,.85);
  const lid=o.helmet?lidM:capM,R=o.helmet?.124:.113;
  const dome=hAdd(new T.SphereGeometry(R,32,18,0,Math.PI*2,0,Math.PI*.53),lid,0,.032,-.008);dome.scale.set(.90,.98,1.04);if(o.helmet)dome.rotation.x=-.24;dome.material.side=T.DoubleSide;
  {const sh=new T.Shape();sh.absellipse(0,0,.092,.088,0,Math.PI,false);const br=new T.ExtrudeGeometry(sh,{depth:.006,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:20});br.rotateX(Math.PI/2);const m=hAdd(br,lid,0,.036,.082);m.rotation.x=.16}
  if(o.helmet){const flap=(s)=>{const e=hAdd(new T.SphereGeometry(.062,20,14),lidM,s*.079,-.018,.004);e.scale.set(.42,1.05,.86)};flap(o.lefty?-1:1);flap(o.lefty?1:-1)}
  // Equipment details travel with the skeleton.
  const seamM=M(o.trim||'#ffffff',.82,{envMapIntensity:.18});
  const buckle=add(new T.BoxGeometry(.061,.034,.018),M('#9ca6ae',.42,{metalness:.7,envMapIntensity:.75}),'hips',0,.045,.137*k);
  const buckleIn=add(new T.BoxGeometry(.039,.019,.020),M('#22262b',.7),'hips',0,.045,.143*k);buckle.castShadow=buckleIn.castShadow=false;
  if(o.helmet){const logo=txtTex(128,128,(q,w,h)=>{q.fillStyle='#fff';q.font='900 91px Inter,Arial';q.textAlign='center';q.textBaseline='middle';q.fillText('D',w/2,h*.52)});const mark=hAdd(new T.PlaneGeometry(.049,.049),new T.MeshStandardMaterial({map:logo,transparent:true,roughness:.43,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),0,.073,.102);mark.rotation.x=-.15;mark.castShadow=false}
  // hands (batting gloves) wrapped round a grip along local X
  const gm=o.gloves?M(o.gloves,.6):skinM;
  for(const h of['hL','hR']){const p=add(new T.SphereGeometry(.043,16,12),gm,h,0,-.05,0);p.scale.set(.98,1.02,.72);
    for(let i=0;i<4;i++){const f=add(new T.CapsuleGeometry(.0115,.042,4,8),gm,h,-.030+i*.020,-.085,.022);f.rotation.x=.75}
    const th=add(new T.CapsuleGeometry(.0125,.035,4,8),gm,h,h==='hL'?-.036:.036,-.052,.030);th.rotation.x=.5;
    if(o.gloves){const cuff=add(new T.BoxGeometry(.059,.029,.047),M('#252b31',.7),h,0,-.016,0);cuff.castShadow=false}}
  if(o.mitt){const m=add(new T.SphereGeometry(.115,20,14),M('#7a4522',.75),o.lefty?'hR':'hL',0,-.10,.02);m.scale.set(1,1.15,.5)}
  // cleats
  const shoeM=M(o.shoe||'#15161a',.45),soleM=M('#f2f2f2',.6);
  for(const f of['ftL','ftR']){const u=add(new T.CapsuleGeometry(.046,.155,6,14),shoeM,f,0,-.036,.052);u.rotation.x=Math.PI/2;u.scale.set(1,1,.82);
    const an=add(new T.SphereGeometry(.052,14,10),shoeM,f,0,-.012,-.004);an.scale.set(.9,1,1.15);const so=add(new T.BoxGeometry(.084,.016,.255),soleM,f,0,-.075,.050);so.castShadow=false;
    for(let i=0;i<3;i++){const lace=add(new T.BoxGeometry(.061,.007,.009),soleM,f,0,.002,.03+i*.017);lace.castShadow=false}
    const side=add(new T.BoxGeometry(.086,.011,.16),M(o.trim||'#fff',.72),f,0,-.065,.052);side.castShadow=false}
  // number, name and chest lettering
  const ltr=(o.trim||'#fff');
  const bt=txtTex(256,256,(q,w,h)=>{q.textAlign='center';q.fillStyle=ltr;q.font='700 50px Oswald,Impact,sans-serif';q.fillText((o.name||'').toUpperCase().slice(0,12),w/2,50,w-20);q.font='700 168px Oswald,Impact,sans-serif';q.lineWidth=10;q.strokeStyle='rgba(0,0,0,.45)';q.strokeText(o.num,w/2,218);q.fillText(o.num,w/2,218)});
  const curve=(w,h,rx,rz,sign,tex)=>{const pg=new T.PlaneGeometry(w,h,14,6),p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sqrt(Math.max(.02,1-(x/rx)**2))*rz-(y>.05?(y-.05)*.20:0))}pg.computeVertexNormals();
    const m=new T.Mesh(pg,new T.MeshStandardMaterial({map:tex,transparent:true,roughness:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));if(sign<0)m.rotation.y=Math.PI;bones[B.chest].add(m);return m};
  curve(.32,.32,.206*k,.139*k,-1,bt).position.set(0,.008,-.008);
  const ft=txtTex(256,96,(q,w,h)=>{q.textAlign='center';q.fillStyle=ltr;q.font='italic 700 66px Oswald,Impact,sans-serif';q.lineWidth=6;q.strokeStyle='rgba(0,0,0,.4)';q.strokeText(o.team||'ARCADE',w/2,70,w-14);q.fillText(o.team||'ARCADE',w/2,70,w-14)});
  curve(.25,.094,.198*k,.146*k,1,ft).position.set(0,.055,.004);
  return{root,bones,b:n=>bones[B[n]],body,headG,lefty:!!o.lefty,opts:o};
}

/* ---- solving ---- */
const _q=new T.Quaternion(),_m=new T.Matrix4(),X=V(),Y=V(),Z=V(),S_=V(),n_=V(),p_=V(),E_=V();
function setWorldQuat(bone,q){bone.parent.updateWorldMatrix(true,false);bone.parent.getWorldQuaternion(_q);bone.quaternion.copy(_q.invert().multiply(q));bone.updateMatrixWorld(true)}
const Q1=new T.Quaternion();
function limb(P,a,b,La,Lb,target,pole,fwd){ // fwd:+1 joint bends toward pole along +Z (knee), -1 for elbows
  const A=P.b(a),Bn=P.b(b);A.updateWorldMatrix(true,false);S_.setFromMatrixPosition(A.matrixWorld);
  n_.subVectors(target,S_);const d=clamp(n_.length(),.08,(La+Lb)*.998);n_.normalize();
  const c=clamp((La*La+d*d-Lb*Lb)/(2*La*d),-1,1),s=Math.sqrt(1-c*c);
  p_.copy(pole).addScaledVector(n_,-pole.dot(n_));if(p_.lengthSq()<1e-5)p_.set(.01,0,1);p_.normalize();
  const u=V().copy(n_).multiplyScalar(c).addScaledVector(p_,s);E_.copy(S_).addScaledVector(u,La);
  const end=V().copy(S_).addScaledVector(n_,d),f=end.clone().sub(E_).normalize();
  Y.copy(u).negate();Z.copy(p_).addScaledVector(Y,-p_.dot(Y)).normalize().multiplyScalar(fwd);X.crossVectors(Y,Z).normalize();
  setWorldQuat(A,Q1.setFromRotationMatrix(_m.makeBasis(X,Y,Z)));
  const hx=X.clone();Y.copy(f).negate();Z.crossVectors(hx,Y).normalize();setWorldQuat(Bn,Q1.setFromRotationMatrix(_m.makeBasis(hx,Y,Z)));
  return{end,fore:f};
}
const R1=new T.Quaternion(),eul=new T.Euler();
// pose:{pos,hip:[x,y,z],yaw,twist,lean,side,ftL:[x,y,z,yaw],ftR,hL:Vector3|null,hR,grip:dir,look:Vector3} all world space
function applyPose(P,pose){
  const r=P.root;r.updateMatrixWorld(true);
  const H=P.b('hips');H.position.copy(r.worldToLocal(V(...pose.hip)));H.quaternion.setFromEuler(eul.set(pose.lean*.45,pose.yaw,pose.side||0,'YXZ'));
  P.b('spine').quaternion.setFromEuler(eul.set(pose.lean*.3,pose.twist*.45,0,'YXZ'));P.b('chest').quaternion.setFromEuler(eul.set(pose.lean*.25,pose.twist*.55,0,'YXZ'));
  H.updateMatrixWorld(true);
  for(const s of['L','R']){const f=pose['ft'+s],dir=V(Math.sin(f[3]),0,Math.cos(f[3]));const hipF=V(Math.sin(pose.yaw),0,Math.cos(pose.yaw));
    const heel=f[4]||0;limb(P,'t'+s,'s'+s,LT,LS,V(f[0],f[1]+.085+heel*.09,f[2]),dir.clone().add(hipF).normalize(),1);
    R1.setFromEuler(eul.set(heel*.9,f[3],0,'YXZ'));setWorldQuat(P.b('ft'+s),R1)}
  const h=P.b('head');P.b('neck').quaternion.identity();h.updateWorldMatrix(true,false);const hp=V().setFromMatrixPosition(h.matrixWorld);
  const d=pose.look.clone().sub(hp).normalize();const wy=Math.atan2(d.x,d.z),wp=-Math.asin(clamp(d.y,-.9,.9));setWorldQuat(h,R1.setFromEuler(eul.set(wp,wy,pose.headTilt||0,'YXZ')));
  return P;
}
function arm(P,s,target,pole,grip){ // grip: world direction the closed hand holds
  const r=limb(P,'u'+s,'f'+s,LU,LF,target,pole,-1);
  if(grip){Y.copy(r.fore).negate();X.copy(grip).multiplyScalar(1);X.addScaledVector(Y,-X.dot(Y));if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize();Z.crossVectors(X,Y);
    setWorldQuat(P.b('h'+s),Q1.setFromRotationMatrix(_m.makeBasis(X,Y,Z)))}else P.b('h'+s).quaternion.identity();
  return r.end;
}
function shoulder(P,s,o){const b=P.b('u'+s);b.updateWorldMatrix(true,false);return(o||V()).setFromMatrixPosition(b.matrixWorld)}
window.HRBody={makePlayer,applyPose,arm,shoulder,SKIN,FACE,col,txtTex,REACH:LU+LF};
})();

