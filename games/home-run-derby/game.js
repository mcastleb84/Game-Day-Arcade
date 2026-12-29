// Home Run Derby: stadium, batting, tournament and crowd. Players come from body.js.
(()=>{
if(!window.THREE||!window.HRBody)return;
const T=THREE,{makePlayer,applyPose,arm,shoulder,col,txtTex}=HRBody,$=s=>document.querySelector(s),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const randn=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random()),RAD=Math.PI/180;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- tuning ---------- */
const EXP=.95,BALLS=20,CUTS=[3,2,1],RN=['Round 1','Semifinal','Championship'];
const DIFF={easy:{t:1.22,w:.165,r:1.6,assist:1,spread:.4,cpu:5.8},medium:{t:1.05,w:.135,r:1.3,assist:.78,spread:.75,cpu:7.2},hard:{t:.90,w:.118,r:1.2,assist:.5,spread:1,cpu:7.6},xhard:{t:.76,w:.105,r:1.1,assist:.32,spread:1.1,cpu:7.8}};
const TYPES={slugger:{n:'Power Slugger',d:'Biggest bat, smallest sweet spot',p:10,c:4,bulk:1.16,la:0},
 star:{n:'All-Star',d:'Strong at everything',p:7,c:7,bulk:1.04,la:0},
 contact:{n:'Contact King',d:'Huge sweet spot, needs a clean hit',p:5,c:10,bulk:.96,la:0},
 moon:{n:'Moonshot',d:'Sky-high fly balls that carry',p:8,c:5,bulk:1.08,la:5},
 young:{n:'Young Gun',d:'Homers in a row add power',p:6,c:7,bulk:.94,la:0,streak:1},
 vet:{n:'Clutch Veteran',d:'Extra power on the last 5 balls',p:6,c:8,bulk:1.05,la:0,clutch:1}};
const CAST=['Rose','Mike','Ray','Keisha','Tony','Gloria','Dre','Linda','Earl','Tanya','Marcus','Jess','Luis','Nia','Big Ron','Mr. Grant'];
const LOOKS=[10,4,13,12,6,11,14,5,1,9,7,3,8,0,2,15];
const JERSEYS=[['#1746b5','#ffffff'],['#b3161d','#ffffff'],['#101218','#ffc94a'],['#0c6b3c','#ffffff'],['#e8e9ec','#13244e'],['#e0641a','#141414'],['#55218f','#ffffff']];

/* ---------- saved choices ---------- */
const S={people:[{name:'',type:'star',face:10,jersey:0,lefty:false}],field:9,diff:'easy',cam:0,mute:false};
try{const o=JSON.parse(localStorage.getItem('hrd')||'{}');
  if(Array.isArray(o.people)&&o.people.length)S.people=o.people.slice(0,9).map(p=>({name:String(p.name||'').slice(0,14),type:TYPES[p.type]?p.type:'star',face:LOOKS.includes(p.face)?p.face:10,jersey:JERSEYS[p.jersey]?p.jersey:0,lefty:!!p.lefty}));
  if([5,7,9].includes(o.field))S.field=o.field;if(DIFF[o.diff])S.diff=o.diff;S.cam=o.cam?1:0;S.mute=!!o.mute}catch(e){}
const save=()=>{try{localStorage.setItem('hrd',JSON.stringify(S))}catch(e){}};

/* ---------- renderer ---------- */
let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('#err').classList.remove('hidden');$('#err').textContent='This browser could not start 3D graphics. Try a different browser or device.';return}
let PR=Math.min(devicePixelRatio||1,2);R.setPixelRatio(PR);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.90;
$('#stage').appendChild(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.08,900);scene.fog=new T.Fog(0x536984,125,440);
const std=(c,r=.8,x={})=>new T.MeshStandardMaterial({color:col(c),roughness:r,...x});
const add=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;scene.add(o);return o};

// Blue-hour sky with layered atmospheric clouds, warm low horizon and realistic stadium lights.
{const w=1024,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),im=ctx.createImageData(w,h);
 const hash=(x,y)=>{x=((x%32)+32)%32;const f=Math.sin(x*127.1+y*311.7)*43758.5453;return f-Math.floor(f)};
 const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
 const layers=(x,y)=>n(x*8,y*13)*.52+n(x*16,y*29)*.26+n(x*32,y*57)*.14+n(x*64,y*110)*.08;
 for(let y=0;y<h;y++){const v=y/h;for(let x=0;x<w;x++){const u=x/w;const i=(y*w+x)*4;const horizon=Math.exp(-(((v-.50)/.105)**2)),blue=clamp(v/.48,0,1);
 const shade=layers(u,v+.038*Math.sin(u*12.566)),cl=ss(.36,.65,shade)*ss(0,.18,v)*(1-ss(.50,.67,v));
 const warm=horizon*(.37+.63*Math.pow(.5+.5*Math.cos((u-.75)*Math.PI*2),4)),sun=ss(.37,.81,v)*warm;
 im.data[i]=lerp(lerp(10,40,blue)+warm*70,20+sun*150,cl*.92);
 im.data[i+1]=lerp(lerp(24,58,blue)+warm*28,32+sun*78,cl*.92);
 im.data[i+2]=lerp(lerp(56,100,blue)+warm*13,65+sun*45,cl*.92);
 im.data[i+3]=255;}}
 ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=2;
 const m=new T.Mesh(new T.SphereGeometry(700,40,32),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,toneMapped:false}));scene.add(m);
 // Environment reflections for helmet, leather, bat and other polished materials.
 const reflect=c.cloneNode();reflect.width=w;reflect.height=h;const rc=reflect.getContext('2d');rc.drawImage(c,0,0);
 for(let i=0;i<6;i++){const x=(i+.5)*w/6,y=h*.42;const q=rc.createRadialGradient(x,y,2,x,y,31);q.addColorStop(0,'rgba(255,251,233,1)');q.addColorStop(.25,'rgba(255,251,233,.85)');q.addColorStop(1,'rgba(255,251,233,0)');rc.fillStyle=q;rc.fillRect(x-32,y-32,64,64);rc.fillStyle='#fffbe9';rc.fillRect(x-9,y-3,18,6)}
 const env=new T.CanvasTexture(reflect);env.encoding=T.sRGBEncoding;env.mapping=T.EquirectangularReflectionMapping;scene.environment=env}
scene.add(new T.HemisphereLight(0xc6d8f7,0x526049,.49));
const key=new T.DirectionalLight(0xfff4e6,1.65);key.position.set(-16,29,15);key.castShadow=true;const smz=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?1024:2048;key.shadow.mapSize.set(smz,smz);Object.assign(key.shadow.camera,{left:-7,right:7,top:13,bottom:-13,near:5,far:80});key.shadow.bias=-.00022;key.shadow.normalBias=.016;key.shadow.radius=2;key.target.position.set(0,0,-7);scene.add(key,key.target);
const rim=new T.DirectionalLight(0xb8d7ff,.95);rim.position.set(34,27,-46);scene.add(rim);
const fill=new T.DirectionalLight(0xffecd3,.33);fill.position.set(27,12,9);scene.add(fill);

/* ---------- photographic materials ---------- */
const texture=(name,opts={})=>{const t=new T.TextureLoader().load('assets/'+name+'.webp');t.encoding=opts.data?T.LinearEncoding:T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
const dirtMap=texture('clay'),grassMap=texture('grass');

/* ---------- field ---------- */
const POLE=Math.PI/4,WALL=2.6;
const fence=a=>{a=Math.abs(a);return a<=POLE?122-23*Math.pow(a/POLE,1.7):20+79*Math.exp(-(a-POLE)*2.6)};
const ang=p=>Math.atan2(p.x,-p.z),rad=p=>Math.hypot(p.x,p.z);
const white=std('#f3f3ee',.6),noTex=new T.DataTexture(new Uint8Array([90,140,60,255]),1,1);noTex.needsUpdate=true;
{const m=new T.MeshStandardMaterial({roughness:.97,map:noTex,envMapIntensity:.10});
 new T.TextureLoader().load('assets/grass.webp',t=>{t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;m.map=t;m.needsUpdate=true});
 m.onBeforeCompile=s=>{s.uniforms.uClay={value:dirtMap};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=vec2(position.x,-position.y);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vW;
uniform sampler2D uClay;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float bx(vec2 p,vec2 c,vec2 b){vec2 d=abs(p-c)-b;return max(d.x,d.y);}`)
  .replace('#include <map_fragment>',`
vec2 p=vW;float r=length(p),a=abs(atan(p.x,-p.y)),px=max(fwidth(p.x),fwidth(p.y));
vec3 g1=texture2D(map,p/1.05).rgb,g2=texture2D(map,p/7.5+.37).rgb;vec3 grass=mix(g1,g2,.18)*vec3(.48,.72,.50);
float band=smoothstep(.45,.51,fract((p.x+p.y*.43)/12.5));grass*=mix(.83,1.13,band);grass*=.92+.14*ns(p*.22);
float n=ns(p*1.3)*.5+ns(p*7.)*.3+ns(p*31.)*.2;vec3 dirt=mix(vec3(.17,.074,.033),vec3(.31,.125,.060),n);
vec3 clay=texture2D(uClay,p/1.6).rgb;dirt=mix(dirt,clay*.54,.77);
float fr=a<=.7854?122.-23.*pow(a/.7854,1.7):20.+79.*exp(-(a-.7854)*2.6);
vec2 q=vec2(p.x-p.y,-p.x-p.y)*.70711; // along the two foul lines
float arc=29.5-length(p-vec2(0.,-18.4));float fairD=min(q.x,q.y)+1.2;float inf=min(arc,fairD);
float ig=bx(q,vec2(13.7),vec2(12.0));inf=min(inf,ig);
float dm=max(inf,4.1-r);dm=max(dm,2.8-length(p-vec2(0.,-18.4)));dm=max(dm,r-(fr-4.6));
dm=max(dm,min(1.0-abs(min(q.x,q.y)),min(max(q.x,q.y),28.-max(q.x,q.y))));
float e=(ns(p*9.)-.5)*.22;diffuseColor.rgb=mix(grass,dirt,smoothstep(-.05-px,.05+px,dm+e));
float ln=1e3;vec2 ap=abs(p);
ln=min(ln,max(abs(min(q.x,q.y))-.05,1.4-max(q.x,q.y)));
ln=min(ln,abs(bx(vec2(ap.x,p.y),vec2(.90,.10),vec2(.52,.90)))-.045);
float wh=1.-smoothstep(-px*.5,px*.6+.012,ln);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86),wh*(.67+.33*ns(p*24.)));`)};
 const g=new T.PlaneGeometry(420,420);const o=new T.Mesh(g,m);o.rotation.x=-Math.PI/2;o.receiveShadow=true;scene.add(o)}
{const s=new T.Shape();[[-.216,.2],[.216,.2],[.216,-.02],[0,-.236],[-.216,-.02]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false});g.rotateX(-Math.PI/2);add(g,white,0,0,0)}
for(const[x,z]of[[19.4,-19.4],[0,-38.8],[-19.4,-19.4]]){const b=add(new T.BoxGeometry(.4,.08,.4),white,x,.04,z);b.rotation.y=POLE}
const PZ=-15.2; // batting-practice pitcher stands in front of the mound
{const pts=[];for(let i=0;i<=12;i++)pts.push(new T.Vector2(2.7*i/12,.26*(1-ss(.25,1,i/12))));const m=add(new T.LatheGeometry(pts,40),std('#a67b63',.95,{map:dirtMap,envMapIntensity:.1}),0,.004,-18.4);m.material.side=T.DoubleSide;m.castShadow=false}

/* ---------- seating bowl ---------- */
const crowdTex=new T.TextureLoader().load('assets/crowd.webp');crowdTex.encoding=T.sRGBEncoding;crowdTex.wrapS=crowdTex.wrapT=T.MirroredRepeatWrapping;crowdTex.anisotropy=8;
const N=260,curve=[];for(let i=0;i<=N;i++){const a=-Math.PI+i/N*Math.PI*2;const at=q=>{const r=fence(q);return V(Math.sin(q)*r,0,-Math.cos(q)*r)};const p=at(a),d=at(a+.004).sub(at(a-.004)).normalize();curve.push({a,p,n:V(-d.z,0,d.x).multiplyScalar(-1)})}
{const c=curve[N/2];if(c.n.z>0)curve.forEach(q=>q.n.negate())}
let run=0;curve.forEach((c,i)=>{if(i)run+=c.p.distanceTo(curve[i-1].p);c.s=run});
function ribbon(prof,mat,us=1,vs=1,f=()=>true){const pos=[],uv=[],idx=[];let W=prof.length;let vl=[0];for(let j=1;j<W;j++)vl.push(vl[j-1]+Math.hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]));
  curve.forEach(c=>prof.forEach((q,j)=>{pos.push(c.p.x+c.n.x*q[0],q[1],c.p.z+c.n.z*q[0]);uv.push(c.s/us,vl[j]/vs)}));
  for(let i=0;i<N;i++)if(f(curve[i].a,curve[i+1].a))for(let j=0;j<W-1;j++){const a=i*W+j,b=a+W;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mat.side=T.DoubleSide;const m=new T.Mesh(g,mat);scene.add(m);return m}
const fairA=a=>Math.abs(a)<.86,gap=(a,b)=>Math.abs(a)>.155||Math.abs(b)>.155;
const seats=c=>new T.MeshBasicMaterial({map:crowdTex,color:col(c)});
const wallTex=txtTex(2048,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#244738');q.addColorStop(.1,'#214332');q.addColorStop(.9,'#102e24');q.addColorStop(1,'#0a211b');g.fillStyle=q;g.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=128){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(i,0,3,h);g.fillStyle='rgba(220,250,230,.09)';g.fillRect(i+3,0,1,h)}
 g.strokeStyle='#c0c6b1';g.lineWidth=2;g.strokeRect(35,20,915,216);g.strokeRect(1090,20,915,216);
 g.textAlign='center';g.textBaseline='middle';g.font='700 78px Oswald,Impact,sans-serif';g.fillStyle='#f1ecd8';g.fillText('HOME RUN DERBY',493,130);g.font='700 68px Oswald,Impact,sans-serif';g.fillText('GAME DAY ARCADE',1547,130)});wallTex.wrapS=T.RepeatWrapping;
ribbon([[0,0],[0,WALL]],new T.MeshStandardMaterial({map:wallTex,roughness:.8}),46,WALL);
ribbon([[-.06,WALL],[.35,WALL+.02],[.35,WALL-.6]],std('#f5c21c',.5,{emissive:col('#5a4300')}));
// lower deck: photographic crowd texture round the infield, individual fans in the outfield
const ROWS=11,rowO=i=>1.3+i*1.02,rowY=i=>2.2+i*.52;
ribbon([[.35,1.7],[1,1.7],[rowO(ROWS),rowY(ROWS)-.2]],std('#20283a',.9),1,1,(a,b)=>fairA(a)||fairA(b));
const lowerSeats=ribbon([[1.0,1.99],[13,8.65]],seats('#dde2e8'),32,14);
ribbon([[.39,1.73],[.39,2.05]],std('#243a47',.82),1,1);
ribbon([[.38,2.05],[.42,2.11]],std('#a2b0b9',.72),1,1);

const led=txtTex(2048,64,(g,w,h)=>{g.fillStyle='#07102a';g.fillRect(0,0,w,h);g.font='700 42px Oswald,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';['HOME RUN DERBY','20 BALLS','GO DEEP','ONE CHAMPION'].forEach((s,i)=>{g.fillStyle=i%2?'#ffc94a':'#7fc0ff';g.fillText(s,256+i*512,34)})});led.wrapS=T.RepeatWrapping;
ribbon([[13,8.4],[13,10]],new T.MeshBasicMaterial({map:led}),60,1.6);
ribbon([[13,10],[13.2,11.4]],std('#2a3247'));
ribbon([[13.2,11.4],[31,24.5]],seats('#d5dbe3'),32,21,gap);
ribbon([[31,24.5],[31.4,29]],std('#1c2436'),1,1,gap);
ribbon([[31.4,29],[22,31.5],[22,31],[31.4,28.4]],std('#39435c',.7,{envMapIntensity:.3}),1,1,gap);
ribbon([[13.04,10.0],[13.25,10.3]],std('#a2b0b9',.65),1,1);
ribbon([[31.2,24.6],[31.4,25.0]],std('#8394a7',.6),1,1,gap);
ribbon([[22,31],[22.1,31.2]],new T.MeshBasicMaterial({color:0xc5daed}),1,1,gap);
// Structural steel uprights, concourse lights and roof supports. Batched into instanced meshes.
{const steel=std('#7b8995',.7,{metalness:.38,envMapIntensity:.35}),lamp=new T.MeshBasicMaterial({color:0xfff1d1,toneMapped:false}),d=new T.Object3D(),posts=[],cross=[],lights=[];
 for(let i=0;i<=N;i+=6){const c=curve[i];if(!gap(c.a,c.a))continue;
 const p=c.p.clone().addScaledVector(c.n,13.23);posts.push([p.x,10.68,p.z,1.1]);
 const q=c.p.clone().addScaledVector(c.n,31.15);posts.push([q.x,26.55,q.z,4.0]);
 const a=c.p.clone().addScaledVector(c.n,23.5);cross.push([a.x,30.9,a.z,c.n.x,c.n.z]);
 for(const off of[-.8,.8])lights.push([p.x+c.n.z*off,9.95,p.z-c.n.x*off]);
 }
 function batch(geo,mat,arr,pose){const m=new T.InstancedMesh(geo,mat,arr.length);arr.forEach((v,i)=>{d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.set(1,1,1);pose(v);d.updateMatrix();m.setMatrixAt(i,d.matrix)});scene.add(m)}
 batch(new T.BoxGeometry(.25,1,.28),steel,posts,v=>{d.position.set(v[0],v[1],v[2]);d.scale.y=v[3]});
 batch(new T.BoxGeometry(.28,.20,7.8),steel,cross,v=>{d.position.set(v[0],v[1],v[2]);d.rotation.y=Math.atan2(v[3],v[4])});
 batch(new T.BoxGeometry(.53,.14,.16),lamp,lights,v=>d.position.set(...v));
}
// batter's eye and scoreboard
{const m=std('#0a2219',1);add(new T.BoxGeometry(24,13,1),m,0,6.5,-125,false)}
const jc=document.createElement('canvas');jc.width=768;jc.height=384;const jt=new T.CanvasTexture(jc);jt.encoding=T.sRGBEncoding;
{add(new T.BoxGeometry(42.2,22.6,1.5),std('#293846',.48,{metalness:.35,envMapIntensity:.4}),0,24.5,-146,false);const s=new T.Mesh(new T.PlaneGeometry(39.8,20.1),new T.MeshBasicMaterial({map:jt,toneMapped:false,fog:false}));s.position.set(0,24.5,-145.1);scene.add(s);for(const x of[-14,14])add(new T.CylinderGeometry(.7,.7,24,10),std('#39435c'),x,8,-147,false)}
for(const s of[1,-1]){const x=s*99*Math.SQRT1_2;add(new T.CylinderGeometry(.13,.13,18,10),std('#ffd21f',.4,{emissive:col('#6b5200')}),x,9,-99*Math.SQRT1_2,false)}
// light towers
const glow=new T.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(235,242,255,.55)');r.addColorStop(1,'rgba(190,210,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return c})());
for(const a of[-1.15,-.52,.52,1.15,2.2,-2.2]){const c=curve[Math.round((a+Math.PI)/(2*Math.PI)*N)],p=c.p.clone().addScaledVector(c.n,34);add(new T.CylinderGeometry(.5,.8,48,8),std('#4a546c'),p.x,24,p.z,false);
  const bank=new T.Group();bank.position.set(p.x,50,p.z);bank.lookAt(0,6,-40);const b=new T.Mesh(new T.BoxGeometry(13,6.5,.6),std('#1b2233'));bank.add(b);const im=new T.InstancedMesh(new T.CircleGeometry(.72,14),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,fog:false}),21),mt=new T.Matrix4();for(let i=0;i<21;i++){mt.setPosition(-5.4+(i%7)*1.8,-2+(i/7|0)*2,.36);im.setMatrixAt(i,mt)}bank.add(im);scene.add(bank);
  const sp=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,fog:false}));sp.scale.set(36,26,1);sp.position.set(p.x*.985,50,p.z*.985);scene.add(sp)}
// dugout rails
for(const s of[1,-1]){const g=new T.Group();g.position.set(s*17,0,-3);g.rotation.y=s*.55;const m=std('#13244e',.6);const r=new T.Mesh(new T.BoxGeometry(2.6,.25,15),m);r.position.set(s*1,2.4,0);g.add(r);const w=new T.Mesh(new T.BoxGeometry(.25,1,15),std('#0b3a2a'));w.position.set(-s*.2,.5,0);g.add(w);const bk=new T.Mesh(new T.BoxGeometry(.2,2.4,15),std('#1b2130'));bk.position.set(s*2.2,1.2,0);g.add(bk);scene.add(g)}

/* ---------- fans you can see ---------- */
const fanU={uT:{value:0},uC:{value:0},uD:{value:0}};let closeFans=null;const nearRail=[];
{const C=256,ac=document.createElement('canvas');ac.width=ac.height=C*4;const g=ac.getContext('2d'),t=new T.CanvasTexture(ac);t.encoding=T.sRGBEncoding;t.anisotropy=4;
 for(let i=0;i<16;i++){const im=GDReal.image('person-'+i),d=()=>{g.drawImage(im,(i%4)*C+3,(i/4|0)*C+3,C-6,C-3);t.needsUpdate=true};if(im.complete&&im.naturalWidth)d();else im.addEventListener('load',d)}
 const spots=[];for(let r=0;r<ROWS;r++)for(let i=0;i<N;i++){const c=curve[i],e=curve[i+1];if(!fairA(c.a)||Math.abs(c.a)<.10)continue;const L=c.p.distanceTo(e.p)*1.05,n=Math.round(L/.74);for(let k=0;k<n;k++)if(Math.random()<.98){const f=(k+.5)/n;const p=c.p.clone().lerp(e.p,f).addScaledVector(c.n,rowO(r)+.3);spots.push([p.x+rand(-.06,.06),rowY(r)+rand(-.05,.06),p.z+rand(-.06,.06),r])}}
 const geo=new T.PlaneGeometry(.92,.92);geo.translate(0,.38,0);const ig=new T.InstancedBufferGeometry().copy(geo);const cell=new Float32Array(spots.length*3),m=new T.MeshBasicMaterial({map:t,alphaTest:.45,side:T.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,fanU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aC;uniform float uT,uC,uD;').replace('#include <uv_vertex>','vUv=vec2(uv.x,uv.y)*.25+vec2(mod(aC.x,4.)*.25,.75-floor(aC.x/4.)*.25);')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat h=clamp(position.y+.1,0.,1.);transformed.x+=sin(uT*(1.3+aC.z)+aC.y)*.03*h*(1.+uC*2.);transformed.y+=uC*abs(sin(uT*(5.+aC.z*2.)+aC.y))*(.14+aC.z*.2)-uD*.10*(.6+aC.z);transformed.x+=uD*.14*sin(aC.y)*h;')};
 let ff=0;const near=[];const im=new T.InstancedMesh(ig,m,spots.length),o=new T.Object3D(),c=new T.Color();spots.forEach((s,i)=>{o.position.set(s[0],s[1],s[2]);o.lookAt(0,s[1],-20);o.scale.set(Math.random()<.5?-1:1,1,1).multiplyScalar(rand(.9,1.06));o.updateMatrix();im.setMatrixAt(i,o.matrix);const v=rand(.62,.95);im.setColorAt(i,c.setRGB(v*rand(.93,1.05),v,v*rand(.95,1.07)));{const no=new Set();for(let q=Math.max(0,near.length-620);q<near.length;q++){const w=near[q];if(Math.abs(w[0]-s[0])<1.9&&Math.abs(w[1]-s[2])<1.9)no.add(w[2])}let n=0;do ff=Math.random()*16|0;while(++n<30&&no.has(ff));near.push([s[0],s[2],ff])}cell.set([ff,Math.random()*6.28,Math.random()],i*3)});
 ig.setAttribute('aC',new T.InstancedBufferAttribute(cell,3));im.frustumCulled=false;closeFans=im;im.visible=false;scene.add(im);
 // seat backs in front of every row hide where the portraits end
 for(let r=0;r<ROWS;r++){const seat=ribbon([[rowO(r)-.02,rowY(r)-.45],[rowO(r)-.05,rowY(r)+.07]],std('#233d62',.64),1,1,(a,b)=>fairA(a)&&fairA(b));nearRail.push(seat);seat.visible=false}}

/* ---------- ball, bat, pitcher's screen ---------- */
const ballTex=txtTex(256,128,(g,w,h)=>{g.fillStyle='#f6f4ee';g.fillRect(0,0,w,h);g.strokeStyle='#c4232b';g.lineWidth=2.4;for(const s of[0,1]){g.beginPath();for(let x=0;x<=w;x+=2){const y=h/2+(s?1:-1)*(24+18*Math.cos(x/w*Math.PI*4));x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();for(let x=0;x<w;x+=7){const y=h/2+(s?1:-1)*(24+18*Math.cos(x/w*Math.PI*4));g.beginPath();g.moveTo(x-2,y-4);g.lineTo(x+2,y+4);g.stroke()}}});
const ball=add(new T.SphereGeometry(.05,24,16),new T.MeshStandardMaterial({map:ballTex,roughness:.5,emissive:0x555550}));ball.receiveShadow=false;
const TR=34,trailG=new T.BufferGeometry(),trP=new Float32Array(TR*3),trC=new Float32Array(TR*3);trailG.setAttribute('position',new T.BufferAttribute(trP,3));trailG.setAttribute('color',new T.BufferAttribute(trC,3));
const trail=new T.Points(trailG,new T.PointsMaterial({size:.39,map:glow,transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));trail.frustumCulled=false;trail.visible=false;scene.add(trail);
const shadowBlob=new T.Mesh(new T.CircleGeometry(.34,18),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.4,depthWrite:false}));shadowBlob.rotation.x=-Math.PI/2;shadowBlob.position.y=.03;scene.add(shadowBlob);
function makeBat(){const g=new T.Group(),pr=[[0,-.045],[.024,-.045],[.026,-.035],[.021,-.022],[.0135,0],[.0135,.22],[.016,.34],[.024,.48],[.0315,.62],[.0335,.74],[.0325,.79],[.026,.812],[0,.815]].map(p=>new T.Vector2(...p));
  const wood=new T.TextureLoader().load('assets/maple.webp');wood.encoding=T.sRGBEncoding;wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.rotation=Math.PI/2;wood.repeat.set(.85,1.35);
  const b=new T.Mesh(new T.LatheGeometry(pr,24),new T.MeshPhysicalMaterial({map:wood,color:0xffe7c9,roughness:.43,clearcoat:.4,envMapIntensity:.55}));const gr=new T.Mesh(new T.CylinderGeometry(.0152,.0148,.27,16),std('#17181c',.9));gr.position.y=.12;const lb=new T.Mesh(new T.CylinderGeometry(.0305,.0265,.11,20,1,true),std('#0d1730',.4));lb.position.y=.545;g.add(b,gr,lb);g.traverse(o=>{o.castShadow=true});return g}
const bat=makeBat();scene.add(bat);
{const g=new T.Group();g.position.set(.42,0,PZ+1.55);const pm=std('#d5dae3',.35,{metalness:.5});const tube=(a,b)=>{const d=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(.035,.035,d.length(),10),pm);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=true;g.add(m)};
 const P=[V(-1.05,0,0),V(1.05,0,0),V(1.05,2.1,0),V(-.05,2.1,0),V(-.05,1.2,0),V(-1.05,1.2,0)];P.forEach((p,i)=>tube(p,P[(i+1)%6]));tube(V(1.05,0,0),V(1.05,0,-1));tube(V(-1.05,0,0),V(-1.05,0,-1));
 const nt=txtTex(128,128,(q)=>{q.clearRect(0,0,128,128);q.strokeStyle='rgba(235,240,250,.9)';q.lineWidth=3;for(let i=0;i<=128;i+=16){q.beginPath();q.moveTo(i,0);q.lineTo(i,128);q.moveTo(0,i);q.lineTo(128,i);q.stroke()}});nt.wrapS=nt.wrapT=T.RepeatWrapping;
 const nm=new T.MeshBasicMaterial({map:nt,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false});const s=new T.Shape();P.forEach((p,i)=>i?s.lineTo(p.x,p.y):s.moveTo(p.x,p.y));const nmsh=new T.Mesh(new T.ShapeGeometry(s),nm);nt.repeat.set(1.3,1.3);g.add(nmsh);scene.add(g)}
{const bk=add(new T.CylinderGeometry(.3,.24,.5,20,1,true),std('#d9d9de',.5,{side:T.DoubleSide}),-1.25,.25,PZ-.5);for(let i=0;i<16;i++)add(new T.SphereGeometry(.05,10,8),white,-1.25+rand(-.19,.19),.44+rand(0,.08),PZ-.5+rand(-.19,.19))}
// trophy
const trophy=new T.Group();{const au=new T.MeshStandardMaterial({color:col('#ffbe35'),metalness:.75,roughness:.22,emissive:col('#6b4300'),emissiveIntensity:.7});const cup=new T.Mesh(new T.LatheGeometry([[0,.13],[.02,.13],[.022,.2],[.05,.24],[.105,.32],[.125,.44],[.13,.47],[.118,.47],[.1,.34],[0,.26]].map(p=>new T.Vector2(...p)),32),au);cup.material.side=T.DoubleSide;const base=new T.Mesh(new T.CylinderGeometry(.075,.09,.13,24),std('#1a120c',.4));base.position.y=.065;trophy.add(cup,base);for(const s of[1,-1]){const h=new T.Mesh(new T.TorusGeometry(.055,.01,10,24),au);h.position.set(s*.145,.37,0);trophy.add(h)}trophy.traverse(o=>o.castShadow=true);trophy.visible=false;scene.add(trophy)}
// aim ring and pitch marker
const ringT=(c,lw)=>txtTex(128,128,g=>{g.clearRect(0,0,128,128);g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.arc(64,64,64-lw,0,7);g.stroke()});
const spr=(t)=>{const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));s.visible=false;s.renderOrder=9;scene.add(s);return s};
const aimS=spr(ringT('#ffffff',8)),tgtS=spr(ringT('#ffc94a',9)),timS=spr(ringT('#ffc94a',5));
// fireworks and confetti
const FN=900,fxG=new T.BufferGeometry(),fP=new Float32Array(FN*3).fill(-99),fC=new Float32Array(FN*3),fx=Array.from({length:FN},()=>({l:0,v:V(),p:V(0,-99,0),c:new T.Color(),g:0,d:1}));let fi=0;
fxG.setAttribute('position',new T.BufferAttribute(fP,3));fxG.setAttribute('color',new T.BufferAttribute(fC,3));const fxM=new T.Points(fxG,new T.PointsMaterial({size:1.5,map:glow,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));fxM.frustumCulled=false;scene.add(fxM);
function burst(p,n=80){const h=Math.random(),q=new T.Color();for(let i=0;i<n;i++){const f=fx[fi=(fi+1)%FN];f.p.copy(p);f.v.set(randn(),randn(),randn()).normalize().multiplyScalar(rand(9,17));q.setHSL((h+rand(-.04,.04)+1)%1,1,.6);f.c.copy(q);f.l=f.m=rand(1.1,1.9);f.g=7;f.d=.975}snd('boom')}
const CN=260,conf=new T.InstancedMesh(new T.PlaneGeometry(.05,.08),new T.MeshBasicMaterial({side:T.DoubleSide}),CN),cf=Array.from({length:CN},()=>({p:V(),r:V(rand(0,6),rand(0,6),0),s:rand(1.2,2.2)}));{const c=new T.Color();for(let i=0;i<CN;i++)conf.setColorAt(i,c.set(pick(['#ffc94a','#e5383b','#3b82f6','#ffffff','#29b765'])))}conf.visible=false;conf.frustumCulled=false;scene.add(conf);
let flashOn=0;const flG=new T.BufferGeometry(),flN=90,flP=new Float32Array(flN*3);flG.setAttribute('position',new T.BufferAttribute(flP,3));const flashes=new T.Points(flG,new T.PointsMaterial({size:3,map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));flashes.frustumCulled=false;scene.add(flashes);

/* ---------- people on the field ---------- */
const kill=p=>{if(!p)return;scene.remove(p.root);p.root.traverse(o=>{if(o.geometry&&o.geometry!==undefined&&!o.geometry.attributes?.position?.shared&&o.isSkinnedMesh)o.geometry.dispose();if(o.isSkinnedMesh)o.skeleton.dispose()})};
let batter=null,bKey='';
function setBatter(c){const k=[c.name,c.type,c.face,c.jersey,c.lefty].join('|');if(k===bKey)return;bKey=k;kill(batter);const j=JERSEYS[c.jersey];
  batter=makePlayer({face:c.face,bulk:TYPES[c.type].bulk,jersey:j[0],trim:j[1],num:c.num||({slugger:44,star:24,contact:3,moon:99,young:1,vet:21})[c.type],name:c.name||'Player',helmet:true,lefty:c.lefty,gloves:j[0]==='#e8e9ec'?'#13244e':'#f1f1f1',cap:j[0]==='#e8e9ec'?'#13244e':j[0]});scene.add(batter.root)}
const pitcher=makePlayer({face:8,bulk:1.05,jersey:'#3b4356',trim:'#ffffff',num:7,name:'Coach',cap:'#13244e',mitt:true,team:'DERBY'});pitcher.root.position.set(0,0,PZ);scene.add(pitcher.root);
const kids=[[-30,-62,4],[4,-84,13],[33,-60,12],[-14,-46,1]].map(([x,z,f],i)=>{const p=makePlayer({face:f,bulk:.98,jersey:['#1746b5','#b3161d'][i%2],num:10+i,name:'',cap:'#13244e',mitt:true,team:'DERBY'});p.root.position.set(x,0,z);scene.add(p.root);p.t=rand(0,6);return p});
const standPose=(p,look,t,hands=0)=>{const b=Math.sin(t*1.6)*.006,r=p.root.position,yaw=Math.atan2(look.x-r.x,look.z-r.z);const c=Math.cos(yaw),s=Math.sin(yaw),W=(x,y,z)=>V(r.x+x*c+z*s,y,r.z-x*s+z*c);const h=W(0,.93+b,-.02),l=W(.17,0,.02),q=W(-.17,0,-.02);
  applyPose(p,{hip:[h.x,h.y,h.z],yaw,twist:0,lean:hands?.5:.04,side:0,ftL:[l.x,0,l.z,yaw+.2],ftR:[q.x,0,q.z,yaw-.2],look});
  arm(p,'L',hands?W(.15,.62,.22):W(.27,.93+b,.08),W(.6,0,-.7).sub(W(0,0,0)));arm(p,'R',hands?W(-.15,.62,.22):W(-.27,.93+b,.08),W(-.6,0,-.7).sub(W(0,0,0)))};

/* batter poses, written for a right-handed hitter: +x is toward the plate, -z toward the pitcher */
const K=(hx,hy,hz,yaw,tw,lean,lf,rf,H,D)=>({h:[hx,hy,hz],yaw,tw,lean,lf,rf,H,D});
const ST=K(-.02,.895,.03,90,-10,.20,[0,0,-.30,98,0],[.0,0,.33,88,0],[.16,1.37,.29],[-.30,.84,.42]),
 LD=K(-.02,.885,.10,88,-24,.18,[.02,.17,-.25,100,.3],[0,0,.33,88,0],[.09,1.42,.38],[-.32,.86,.28]),
 SR=K(-.01,.865,.04,96,-26,.19,[.01,0,-.50,112,0],[0,0,.33,90,.1],[.08,1.40,.40],[-.22,.72,.62]),
 SL=K(0,.86,-.02,126,-8,.16,[.01,0,-.50,122,0],[.02,0,.33,112,.5],[.27,1.14,.12],[.10,.10,.99]),
 CT=K(0,.865,-.08,156,2,.10,[.01,0,-.50,128,0],[.04,0,.31,140,.8],null,null),
 EX=K(0,.875,-.10,170,16,.05,[.01,0,-.50,132,0],[.05,0,.29,150,.9],[.40,1.14,-.40],[.30,.10,-.95]),
 WR=K(0,.885,-.11,180,34,-.02,[.01,0,-.50,134,0],[.06,0,.27,158,1],[.06,1.40,-.44],[-.84,.30,-.42]),
 FN_=K(0,.89,-.11,184,44,-.06,[.01,0,-.50,135,0],[.06,0,.26,160,1],[-.10,1.50,-.30],[-.42,.30,.86]);
const mixA=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
const mixK=(a,b,t)=>({h:mixA(a.h,b.h,t),yaw:lerp(a.yaw,b.yaw,t),tw:lerp(a.tw,b.tw,t),lean:lerp(a.lean,b.lean,t),lf:mixA(a.lf,b.lf,t),rf:mixA(a.rf,b.rf,t),H:mixA(a.H,b.H,t),D:nrm(mixA(a.D,b.D,t))});
const BX=.80,BZ=.12;let curK=ST,holdBat=true;
function poseBatter(k,look){curK=k;const m=batter.lefty?-1:1,ox=-BX*m,L=batter.lefty?'R':'L',Rr=batter.lefty?'L':'R';const W=a=>V(ox+a[0]*m,a[1],BZ+a[2]);
  const ft=f=>[ox+f[0]*m,f[1],BZ+f[2],f[3]*RAD*m,f[4]],po={hip:W(k.h).toArray(),yaw:k.yaw*RAD*m,twist:k.tw*RAD*m,lean:k.lean,look};po['ft'+L]=ft(k.lf);po['ft'+Rr]=ft(k.rf);
  applyPose(batter,po);
  const D=V(k.D[0]*m,k.D[1],k.D[2]).normalize(),H=W(k.H),a=shoulder(batter,L),b=shoulder(batter,Rr),lim=HRBody.REACH+.045;
  for(let i=0;i<4;i++){let d=H.clone().sub(a);if(d.length()>lim)H.copy(a).addScaledVector(d.normalize(),lim);const H2=H.clone().addScaledVector(D,.10);d=H2.clone().sub(b);if(d.length()>lim)H.add(b.clone().addScaledVector(d.normalize(),lim).sub(H2))}
  const g1=H.clone().addScaledVector(D,.035),g2=H.clone().addScaledVector(D,.135),wr=(s,g)=>g.clone().addScaledVector(g.clone().sub(s).normalize(),-.068);
  arm(batter,L,wr(a,g1),V(-.25*m,-1,-.25),D);arm(batter,Rr,wr(b,g2),V(-.55*m,-.8,.45),D);
  bat.position.copy(H);bat.quaternion.setFromUnitVectors(V(0,1,0),D);return{H,D}}
const SWT=[0,.045,.10,.15,.23,.36];
function swingK(t,from,c){const m=batter.lefty?-1:1,lc=[(c.x*m+BX),c.y,c.z-BZ];const D=nrm([.95,(lc[1]-1.12)*.5-.08,-.18]);const ct={...CT,D,H:[lc[0]-D[0]*.67,lc[1]-D[1]*.67,lc[2]-D[2]*.67]};
  const ks=[from,SL,ct,EX,WR,FN_];for(let i=0;i<5;i++)if(t<SWT[i+1])return mixK(ks[i],ks[i+1],(t-SWT[i])/(SWT[i+1]-SWT[i]));return FN_}
function posePitcher(u){ // u: 0 set, 1 release, then follow through
  const g=.22,q=(a,...f)=>{let i=0;while(i<f.length-1&&u>f[i+1][0])i++;if(i>=f.length-1)return f[f.length-1][1];const t=ss(0,1,(u-f[i][0])/(f[i+1][0]-f[i][0]));return Array.isArray(f[i][1])?mixA(f[i][1],f[i+1][1],t):lerp(f[i][1],f[i+1][1],t)};
  const hip=q(0,[0,[0,.92,0]],[.45,[0,.93,-.06]],[.85,[0,.82,.42]],[1,[0,.80,.55]],[1.5,[.05,.80,.62]]),yaw=q(0,[0,-10],[.45,-78],[.8,-70],[1,8],[1.5,22]),tw=q(0,[0,0],[.45,-8],[.85,-20],[1,14],[1.5,22]),lean=q(0,[0,.05],[.45,.05],[.85,.04],[1,.30],[1.5,.85]);
  const lf=q(0,[0,[.13,0,.04,0,0]],[.42,[.08,.50,.16,-50,0]],[.82,[.05,.04,1.02,0,0]],[.9,[.05,0,1.06,0,0]],[1.5,[.05,0,1.06,0,0]]),rf=q(0,[0,[-.13,0,0,-5,0]],[.3,[-.08,0,0,-70,0]],[.85,[-.08,0,.02,-60,.4]],[1.1,[-.10,.05,.10,-20,1]],[1.5,[-.28,.22,.55,-8,1]]);
  const rh=q(0,[0,[-.03,1.22,.27]],[.45,[-.02,1.25,.24]],[.68,[-.30,1.0,-.25]],[.86,[-.52,1.62,-.05]],[1,[-.36,1.88,.98]],[1.18,[.10,1.05,1.25]],[1.5,[.30,.70,.95]]),lh=q(0,[0,[.04,1.20,.29]],[.45,[.04,1.23,.27]],[.8,[.30,1.36,.92]],[1,[.32,1.15,.72]],[1.5,[.36,1.02,.62]]);
  const o=V(0,0,PZ),W=a=>V(a[0],a[1],a[2]).add(o),fo=f=>[f[0],f[1],f[2]+PZ,f[3]*RAD,f[4]];pitcher.root.position.set(0,0,0);
  applyPose(pitcher,{hip:W(hip).toArray(),yaw:yaw*RAD,twist:tw*RAD,lean,ftL:fo(lf),ftR:fo(rf),look:V(0,1.3,0)});
  arm(pitcher,'L',W(lh),V(.5,-1,-.3));const e=arm(pitcher,'R',W(rh),V(-.8,-.5,-.5));return e.addScaledVector(V(0,.05,.06),1)}

/* ---------- ball flight ---------- */
const DECK=[[0,WALL],[1,2.3],[13,8.7],[13.2,11.4],[31,24.5],[33,31]];
const deckY=o=>{for(let i=1;i<DECK.length;i++)if(o<DECK[i][0]){const a=DECK[i-1],b=DECK[i];return lerp(a[1],b[1],(o-a[0])/(b[0]-a[0]))}return 0};
function flight(p0,ev,la,sp){ // mph, degrees up, degrees right of centre
  const v=ev*.44704,h=v*Math.cos(la*RAD),dt=1/120,p=p0.clone(),u=V(Math.sin(sp*RAD)*h,v*Math.sin(la*RAD),-Math.cos(sp*RAD)*h),pts=[p.clone()];let hr=false,foul=false,out=false,land=0,over=false,t=0,free=0,stop=0,apex=0;
  const q=p0.clone(),w=u.clone(),ac=x=>{const s=x.length(),hh=Math.hypot(x.x,x.z)||1,L=.0019*s*s*clamp(la/20,.1,1);return V(-.0049*s*x.x-L*x.y/s*x.x/hh,-9.81-.0049*s*x.y+L*hh/s,-.0049*s*x.z-L*x.y/s*x.z/hh)};
  while(q.y>0&&free<900){w.addScaledVector(ac(w),dt);q.addScaledVector(w,dt);free++}const dist=rad(q)/.3048;
  for(let i=0;i<1500&&!stop;i++){t+=dt;const air=!land;u.addScaledVector(air?ac(u):V(-.5*u.x,-9.81,-.5*u.z),dt);p.addScaledVector(u,dt);apex=Math.max(apex,p.y);const a=ang(p),r=rad(p),f=fence(a);
    if(!over&&r>f-.05){if(p.y>WALL&&(air||p.y>WALL)){over=true;if(air){if(Math.abs(a)<=POLE)hr=true;else foul=true}else out=true}else{const n=V(Math.sin(a),0,-Math.cos(a)),d=u.dot(n);if(d>0)u.addScaledVector(n,-1.35*d);p.x=Math.sin(a)*(f-.1);p.z=-Math.cos(a)*(f-.1);if(air&&Math.abs(a)>POLE)foul=true;land=land||t}}
    if(over){const o=r-f;if(p.y<deckY(o)+.35&&(o<33)){p.y=deckY(o)+.35;stop=1}if(p.y<0)stop=1}
    else if(p.y<.05){if(!land){land=t;if(Math.abs(a)>POLE)foul=true}p.y=.05;u.y=Math.abs(u.y)*.42;u.x*=.72;u.z*=.72;if(u.length()<1.2)stop=1}
    if(i%2)pts.push(p.clone())}
  return{pts,hr,foul,dist:Math.round(dist),apex,hang:land||t}}
function contact(c,d,e,dx,dy,B,rel){ // e: contact minus ideal time (negative is early); dx,dy: ball relative to aim
  const ty=TYPES[c.type],W=d.w*(.8+.03*ty.c),Rr=(.095+.0085*ty.c)*d.r,miss=Math.hypot(dx,dy)/Rr;if(Math.abs(e)>W||miss>1.55)return null;
  const tq=1-Math.pow(Math.abs(e)/W,1.8),aq=1-Math.pow(Math.min(1,miss/1.55),2),bonus=(ty.streak?Math.min(B.streak,4)*1.3:0)+(ty.clutch&&B.n>=15?5:0);
  const ev=(97.5+ty.p*1.25+bonus)*(.56+.44*Math.pow(tq*aq,EXP))+randn()*1.2,la=27.5+ty.la-dy/Rr*17+randn()*(5.2-ty.c*.28),m=c.lefty?-1:1;
  return{ev,la:clamp(la,-6,66),sp:m*(e/W*44)+randn()*3,q:tq*aq}}

/* ---------- sound ---------- */
let AC=null,master=null,bed=null;
function audio(){if(AC){AC.resume?.();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=S.mute?0:.9;const cp=AC.createDynamicsCompressor();master.connect(cp).connect(AC.destination);
  const s=AC.createBufferSource();s.buffer=noise(4);s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.5;bed=AC.createGain();bed.gain.value=.045;s.connect(f).connect(bed).connect(master);s.start();
  if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){AC=null}}
function noise(sec){const b=AC.createBuffer(1,AC.sampleRate*sec,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function nz(sec,type,f0,f1,q,env,at=0){const t=AC.currentTime+at,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise(Math.min(sec,3));s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+sec);g.gain.setValueAtTime(.0001,t);env.forEach(([k,v])=>g.gain.linearRampToValueAtTime(Math.max(v,.0001),t+k*sec));s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+sec+.05)}
function voices(n,lo,hi,bend,sec,vol,form){const t=AC.currentTime,mix=AC.createGain();mix.gain.setValueAtTime(.0001,t);mix.gain.linearRampToValueAtTime(vol,t+sec*.18);mix.gain.linearRampToValueAtTime(vol*.8,t+sec*.5);mix.gain.exponentialRampToValueAtTime(.0005,t+sec);form.forEach(([f,q,g])=>{const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const gg=AC.createGain();gg.gain.value=g;mix.connect(b).connect(gg).connect(master)});
  for(let i=0;i<n;i++){const o=AC.createOscillator(),st=t+rand(0,.16),f=rand(lo,hi);o.type='sawtooth';o.frequency.setValueAtTime(f*1.05,st);o.frequency.linearRampToValueAtTime(f*bend,st+sec);const g=AC.createGain();g.gain.value=1/n;o.connect(g).connect(mix);o.start(st);o.stop(st+sec)}}
function snd(k){if(!AC||S.mute)return;try{
  if(k==='crack'){nz(.09,'bandpass',2600,900,1.2,[[.03,1.6],[1,0]]);nz(.16,'lowpass',420,120,.8,[[.03,1.2],[1,0]])}
  else if(k==='weak'){nz(.08,'bandpass',900,400,1.5,[[.05,.9],[1,0]])}
  else if(k==='whoosh')nz(.2,'bandpass',500,1700,1,[[.5,.35],[1,0]]);
  else if(k==='mitt')nz(.07,'lowpass',700,200,1,[[.05,1],[1,0]]);
  else if(k==='boom')nz(.9,'lowpass',260,50,.7,[[.02,.9],[1,0]]);
  else if(k==='cheer'||k==='roar'){const L=k==='roar'?5.5:2.6,v=k==='roar'?.75:.45;nz(L,'bandpass',800,1250,.55,[[.1,v],[.6,v*.75],[1,0]]);voices(16,190,430,1.1,L*.8,v*.9,[[750,5,1],[1250,6,.6],[2600,8,.2]]);
    for(let i=0;i<(k==='roar'?6:2);i++){const t=AC.currentTime+rand(.2,L*.7),o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(1700,t);o.frequency.linearRampToValueAtTime(rand(2300,2900),t+.18);o.frequency.linearRampToValueAtTime(1800,t+.45);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.035,t+.06);g.gain.linearRampToValueAtTime(.0001,t+.46);o.connect(g).connect(master);o.start(t);o.stop(t+.5)}}
  else if(k==='aww'){voices(26,120,330,.66,2.3,1.5,[[580,6,1],[880,7,.8],[2450,9,.1]]);nz(2.2,'bandpass',620,360,.8,[[.15,.16],[1,0]])}
  else if(k==='ooh')voices(18,150,360,.86,1.1,.8,[[420,6,1],[820,7,.5]]);
}catch(e){}}
let vs=[];const lv=()=>{vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang))};if('speechSynthesis'in window){lv();speechSynthesis.addEventListener?.('voiceschanged',lv)}
function say(t,delay=0){if(S.mute||!('speechSynthesis'in window))return;setTimeout(()=>{try{const u=new SpeechSynthesisUtterance(t);if(vs.length)u.voice=pick(vs.filter(v=>/US/.test(v.lang)).slice(0,6))||vs[0];u.pitch=rand(.85,1.15);u.rate=1.02;u.volume=1;speechSynthesis.speak(u)}catch(e){}},delay)}

/* ---------- overlays ---------- */
let callT=0,bubT=0;
function call(t,sub='',gold=false,sec=1.4){const c=$('#call');c.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;c.append(s)}c.classList.toggle('gold',gold);c.classList.add('on');callT=sec}
function bubble(t,sec=3){const b=$('#bubble');b.textContent=t;b.classList.add('on');bubT=sec}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},pic=(e,f)=>{e.style.backgroundImage=`url(${GDReal.url('person-'+f)})`;return e};
function showCard(title,html,body,btns){const c=$('#card');c.innerHTML='';c.append(el('h2','',title));if(html){const p=el('p');p.append(...[].concat(html));c.append(p)}if(body)c.append(body);btns.forEach(([t,f,k])=>{const b=k==='link'?el('a','ghost',t):el('button',k||'go',t);if(k==='link')b.href=f;else b.onclick=()=>{audio();f()};c.append(b)});$('#ov').classList.remove('hidden');c.scrollTop=0}
const hideCard=()=>$('#ov').classList.add('hidden');

/* ---------- tournament ---------- */
let G=null,mode='menu',paused=false,cut=null,B=null;
const D=()=>DIFF[S.diff];
const order=l=>[...l].sort((a,b)=>b.hr-a.hr||b.long-a.long);
function start(){save();S.people.forEach((p,i)=>{if(!p.name.trim())p.name=''});
  const used=new Set(S.people.map(p=>p.face)),size=Math.max(S.field,Math.min(9,S.people.length<4?4:S.people.length));
  const ps=S.people.map((p,i)=>({...p,name:p.name.trim()||('Player '+(i+1)),human:true}));const nm=new Set(ps.map(p=>p.name.toLowerCase()));const pool=LOOKS.filter(f=>!used.has(f)&&!nm.has(CAST[f].toLowerCase())).sort(()=>Math.random()-.5),ty=Object.keys(TYPES);
  while(ps.length<size&&pool.length){const f=pool.pop();ps.push({name:CAST[f],type:pick(ty),face:f,jersey:Math.random()*JERSEYS.length|0,lefty:Math.random()<.3,human:false,skill:randn()*1.1,num:2+(Math.random()*60|0)})}
  G={round:0,all:ps,alive:ps};$('#menu').classList.add('hidden');mode='play';beginRound()}
function cpuScore(p){const m=D().cpu+p.skill+G.round*.7;p.hr=clamp(Math.round(m+randn()*2.1),0,20);p.long=p.hr?Math.round(405+Math.abs(randn())*32+p.hr*1.5):0}
function beginRound(){G.alive.forEach(p=>{p.hr=0;p.long=0;p.done=false});
  const hum=G.alive.filter(p=>p.human);G.turns=[];
  G.alive.filter(p=>!p.human).forEach(p=>{if(G.round===2&&hum.length)G.turns.push(p);else{cpuScore(p);p.done=true}});G.turns.push(...hum);
  if(!hum.length){endRound();return}nextTurn()}
const need=p=>{const o=order(G.alive.filter(q=>q!==p&&q.done)),n=CUTS[G.round];return o.length>=n?o[n-1].hr+1:0};
function nextTurn(){const p=G.turns.shift();if(!p){endRound();return}
  B={p,n:0,res:[],streak:0,ph:'wait',t:0,cpu:!p.human};setBatter(p);p.hr=0;p.long=0;holdBat=true;trophy.visible=false;conf.visible=false;curK=ST;resetCam();hud();$('#hud').classList.add('hidden');
  const hum=G.alive.filter(q=>q.human).length,nd=need(p);const msg=[];
  if(B.cpu)msg.push(p.name+' bats first. You get your 20 balls after that.');
  else{msg.push(el('b','','20 balls. '));msg.push(G.round===2?(nd?`Hit ${nd} to win the championship.`:'Most homers wins it all.'):nd?`${nd} or more puts you in the top ${CUTS[G.round]} right now.`:`The top ${CUTS[G.round]} move on.`)}
  showCard((hum>1&&p.human?'Pass it to ':'Now batting: ')+p.name,msg,null,[[B.cpu?'WATCH':'STEP UP',()=>{hideCard();$('#hud').classList.remove('hidden');B.ph='ready';B.t=0;hud()}],...(B.cpu?[['Skip to the result',()=>{hideCard();skipCpu()},'ghost']]:[])])}
function skipCpu(){const p=B.p;let l=BALLS-B.n;for(;l>0;l--)if(Math.random()<cpuP(p)){p.hr++;p.long=Math.max(p.long,Math.round(400+Math.abs(randn())*35))}B.n=BALLS;endTurn()}
const cpuP=p=>clamp((D().cpu+p.skill+G.round*.7)/20,.05,.9);
function endTurn(){B.p.done=true;B.ph='over';$('#hud').classList.add('hidden');nextTurn()}
function endRound(){const n=CUTS[G.round],o=order(G.alive);G.rank=o;const inn=o.slice(0,n),out=o.slice(n),hin=inn.filter(p=>p.human),hout=out.filter(p=>p.human);
  o.forEach((p,i)=>p.place=i+1);
  if(G.round===2){if(hin.length){champion(hin[0]);return}if(hout.length){crowd('aww',hout,()=>board());return}board();return}
  if(hout.length)crowd('aww',hout,()=>hin.length?crowd('yay',hin,()=>board()):board());else if(hin.length)crowd('yay',hin,()=>board());else board()}
function boardList(o,n){const ul=el('ol','bd');o.forEach((p,i)=>{if(i===n&&G.round<2)ul.append(el('li','cut','Top '+n+' move on'));const li=el('li',(i<n?'in':'out')+(p.human?' me':''));li.append(el('span','rk',i+1),pic(el('span','pic'),p.face),el('span','n',p.name),el('span','lg',p.long?p.long+' ft':''),el('span','s',p.hr));ul.append(li)});return ul}
function board(){mode='board';const n=CUTS[G.round],o=G.rank,adv=o.slice(0,n),hum=adv.filter(p=>p.human),any=G.alive.some(p=>p.human);const again=[['Play again',()=>{hideCard();mode='play';G=null;start()},'go'],['Change players',toMenu,'ghost'],['Back to the arcade','../../index.html#baseball','link']];
  if(G.round===2){const c=o[0];showCard(c.human?`${c.name} wins the derby!`:`${c.name} is the champion`,c.human?'Longest homer: '+c.long+' feet.':'The derby is over. Get back in the box and take the title.',boardList(o,1),again);return}
  const t=hum.length?(hum.length===1?`${hum[0].name} moves on!`:'You move on!'):any?'Out of the derby':RN[G.round]+' results';
  const next=()=>{hideCard();mode='play';G.alive=adv;G.round++;beginRound()};
  showCard(t,RN[G.round]+' is in the books. '+(G.round===0?'Top 3 go to the semifinal.':'Top 2 go to the championship.'),boardList(o,n),hum.length?[[G.round===0?'ON TO THE SEMIFINAL':'ON TO THE FINAL',next]]:[['See who wins it',()=>{while(G.round<2){G.alive=order(G.alive).slice(0,CUTS[G.round]);G.round++;G.alive.forEach(cpuScore)}G.rank=order(G.alive);board()}],...again.map(a=>a[2]==='go'?[a[0],a[1],'ghost']:a)])}

/* crowd reactions */
function crowd(kind,ps,done){mode='cut';$('#hud').classList.add('hidden');const names=ps.map(p=>p.name).join(' and ');const a=-.40;cut={kind,t:0,done,len:kind==='aww'?5.6:4.2,a};
  if(kind==='aww'){fanU.uD.value=1;snd('aww');bubble('Awwww!',1.7);cut.next=()=>{bubble(`You'll get it next time, ${names}!`,3.4);say("You'll get it next time!")}}
  else{cheer(1);snd('roar');cut.next=()=>{bubble(`Way to go, ${names}! You got this!`,2.8);say('Way to go! You got this!')}}}
let cheerV=0;const cheer=v=>{cheerV=Math.max(cheerV,v);flashOn=Math.max(flashOn,v*2.2)};
function champion(p){mode='cut';$('#hud').classList.add('hidden');setBatter(p);let w=0;try{w=+localStorage.getItem('hrd-wins')||0;localStorage.setItem('hrd-wins',w+1)}catch(e){}
  cut={kind:'champ',t:0,len:12,done:()=>board(),fw:0};trophy.visible=true;bat.visible=false;conf.visible=true;cf.forEach(c=>c.p.set(rand(-4,4),rand(2,9),rand(-4,3)));cheer(1.2);snd('roar');call('CHAMPION!',p.name,true,3.2);cut.next=()=>{snd('roar');bubble('Way to go, champ! You got this!',3.9);say('Way to go, champ! You got this!')}}

/* ---------- HUD ---------- */
function hud(){if(!B)return;const p=B.p;pic($('#hPic'),p.face);$('#hName').textContent=p.name;$('#hRound').textContent=(BALLS-B.n)+(BALLS-B.n===1?' ball left':' balls left');$('#hHR').textContent=p.hr;
  const w=$('#pips');if(w.children.length!==BALLS){w.innerHTML='';for(let i=0;i<BALLS;i++)w.append(el('i'))}[...w.children].forEach((e,i)=>e.className=i<B.res.length?(B.res[i]?'h':'o'):i===B.n?'now':'');
  const nd=need(p),nn=$('#need');nn.innerHTML='';nn.append(RN[G.round]);if(B.cpu)nn.append(' · Your opponent is batting');else if(nd){nn.append(' · ');nn.append(p.hr>=nd?el('b','',G.round===2?'You have the lead!':'You are in the top '+CUTS[G.round]+'!'):el('b','',(nd-p.hr)+' more to '+(G.round===2?'win':'move on')))};
  $('#swing').classList.toggle('hidden',B.cpu);$('#skip').classList.toggle('hidden',!B.cpu);$('#hint').textContent=B.cpu?'':B.n<3?(D().assist>=1?'Tap when the gold ring closes on the ball':'Drag to aim, tap when the ball gets to the plate'):'';jumbo()}
function jumbo(top,sub){const g=jc.getContext('2d'),w=768,h=384,p=B&&B.p;const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#132743');q.addColorStop(1,'#05111d');g.fillStyle=q;g.fillRect(0,0,w,h);
 g.strokeStyle='#9cb2c8';g.lineWidth=3;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#e9c06e';g.fillRect(10,10,w-20,5);g.fillRect(10,h-15,w-20,5);
 g.textAlign='center';g.textBaseline='middle';
  if(top){g.fillStyle='#ffc94a';g.font='700 130px Oswald,Impact,sans-serif';g.fillText(top,w/2,150,w-40);g.fillStyle='#fff';g.font='700 66px Oswald,Impact,sans-serif';g.fillText(sub||'',w/2,290,w-40)}
  else if(p){const im=GDReal.image('person-'+p.face);if(im.complete&&im.naturalWidth){g.fillStyle='#24386f';g.fillRect(20,30,320,324);g.drawImage(im,20,30,320,324)}g.fillStyle='#fff';g.font='700 58px Oswald,Impact,sans-serif';g.fillText(p.name.toUpperCase(),555,66,380);g.fillStyle='#ffc94a';g.font='700 200px Oswald,Impact,sans-serif';g.fillText(p.hr,555,196);g.fillStyle='#b7c2d8';g.font='700 40px Oswald,Impact,sans-serif';g.fillText('HOME RUNS',555,312);g.fillText((BALLS-B.n)+' BALLS LEFT',555,354,380)}
  else{g.fillStyle='#ffc94a';g.font='700 120px Oswald,Impact,sans-serif';g.fillText('HOME RUN',w/2,130);g.fillText('DERBY',w/2,265)}for(let y=4;y<h;y+=4){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,y,w,1)}jt.needsUpdate=true}

/* ---------- batting ---------- */
const PLATE=-.30,aim={x:0,y:1.0,ux:0,uy:1.0},tgt=V(0,1,PLATE);
function throwBall(){const d=D(),sp=d.spread;tgt.set(rand(-.24,.24)*sp,clamp(1.02+rand(-.27,.27)*sp,.6,1.4),PLATE);B.t=0;B.ph='wind';B.sw=null;aim.ux=lerp(aim.ux,0,.5);aim.uy=lerp(aim.uy,1,.5)}
function release(from){B.ph='pitch';B.t=0;B.from=from.clone();B.T=D().t;if(B.cpu){const want=Math.random()<cpuP(B.p);for(let i=0;i<60;i++){const e=randn()*.05,dx=randn()*.05,dy=randn()*.06;const c=contact(B.p,DIFF.medium,e,dx,dy,B);if(!c)continue;const f=flight(tgt.clone(),c.ev,c.la,c.sp);if(f.hr===want||i===59){B.plan={e,c,f};break}}}}
function pitchPos(s,o=V()){o.lerpVectors(B.from,tgt,s);o.y+=2.3*B.T*B.T*s*(1-s)*1.25;return o}
const LAG=.10;
function swing(){if(paused||mode!=='play'||!B||B.cpu)return;if(B.ph==='fly'&&B.t>.8){B.fast=true;return}if(B.ph!=='pitch'||B.sw)return;doSwing()}
function doSwing(){B.sw={t:0,from:curK,at:B.t,hit:false};const e=B.t+LAG-B.T;let c;if(B.plan)c=B.plan.c;else c=contact(B.p,D(),e,tgt.x-aim.x,tgt.y-aim.y,B);B.sw.e=e;B.sw.c=c;B.sw.pt=c?pitchPos(clamp((B.t+LAG)/B.T,0,1.08)):V(aim.x,aim.y,PLATE);if(!c)snd('whoosh');navigator.vibrate?.(12)}
function hit(){const c=B.sw.c,f=B.plan?B.plan.f:flight(B.sw.pt,c.ev,c.la,c.sp);B.f=f;B.ph='fly';B.t=0;B.fast=false;B.sw.hit=true;B.told=false;for(let i=0;i<TR;i++)ball.position.toArray(trP,i*3);trail.visible=true;snd(c.ev>88?'crack':'weak');if(c.ev>88)navigator.vibrate?.(35);if(f.hr){cheer(.45);snd('ooh')}}
function result(hr,title,sub,gold){B.res.push(hr);B.n++;if(hr){B.p.hr++;B.streak++;B.p.long=Math.max(B.p.long,B.f.dist)}else B.streak=0;call(title,sub,gold,hr?1.7:1.15);hud();if(hr)jumbo('HOME RUN!',B.f.dist+' FEET')}
const timing=()=>{if(B.cpu)return'';const e=B.sw.e/D().w;return e<-.33?'Early':e>.33?'Late':Math.abs(e)<.13?'Perfect timing':'Good timing'};
function stepPlay(dt){B.t+=dt;const look=ball.position;
  if(B.ph==='wait'||B.ph==='ready'){trail.visible=false;const k=mixK(curK,ST,Math.min(1,dt*7));poseBatter(idle(k),V(0,1.5,PZ));const h=posePitcher(0);ball.position.copy(h);ball.visible=true;if(B.ph==='ready'&&B.t>(B.n?.45:1.1))throwBall()}
  else if(B.ph==='wind'){const u=B.t/.95,h=posePitcher(Math.min(1,u));ball.position.copy(h);poseBatter(idle(mixK(curK,mixK(ST,LD,ss(.55,1,u)),Math.min(1,dt*12))),h);if(u>=1){release(h)}}
  else if(B.ph==='pitch'){posePitcher(1+B.t*1.6);const s=B.t/B.T;if(!B.sw&&B.plan&&B.t+LAG>=B.T+B.plan.e)doSwing();
    const a=D().assist*ss(.05,.7,s);aim.x=lerp(aim.ux,tgt.x,a);aim.y=lerp(aim.uy,tgt.y,a);
    if(B.sw){B.sw.t+=dt;poseBatter(swingK(B.sw.t,B.sw.from,B.sw.pt),look)}else poseBatter(mixK(curK,mixK(LD,SR,ss(.25,.75,s)),Math.min(1,dt*14)),look);
    pitchPos(s,ball.position);ball.rotation.x-=dt*22;
    if(B.sw&&B.sw.c&&B.sw.t>=LAG)hit();else if(s>1.13){B.ph='dead';B.t=0;snd('mitt');ball.visible=false;result(false,B.sw?'SWING AND A MISS':'NO SWING',B.sw?(Math.abs(B.sw.e)>D().w*.75?timing():'Aim closer to the ball'):'That one still counts')}}
  else if(B.ph==='fly'){posePitcher(1.5);B.sw.t+=dt;const sk=swingK(B.sw.t,B.sw.from,B.sw.pt);poseBatter(B.sw.t>1.1?mixK(curK,{...ST,h:[0,.93,0],yaw:150,tw:20,lean:0,H:[.10,1.05,-.22],D:nrm([.35,-.9,.1])},Math.min(1,dt*4)):sk,look);
    const f=B.f,sp=B.fast?3.2:f.hr?1.12:1.35;B.ft=(B.ft||0);if(B.t<=dt*1.01)B.ft=0;B.ft+=dt*sp;const i=Math.min(f.pts.length-1,B.ft*60);const a=f.pts[i|0],b=f.pts[Math.min(f.pts.length-1,(i|0)+1)];ball.position.lerpVectors(a,b,i%1);ball.rotation.x+=dt*30;
    const end=i>=f.pts.length-1,landed=B.ft>f.hang;
    if(!B.told&&(f.hr?landed||end:B.ft>Math.min(f.hang,1e3)||end)){B.told=true;if(f.hr){result(true,B.f.dist>=460?'MOONSHOT!':'HOME RUN!',`${f.dist} feet · ${Math.round(B.sw.c.ev)} mph`,true);cheer(1);snd('cheer');for(let q=0;q<(reduce?0:3);q++)setTimeout(()=>burst(V(rand(-48,48),rand(46,66),-165)),q*260)}
      else result(false,f.foul?'FOUL BALL':B.sw.c.la<9?'GROUND BALL':f.dist>330?'JUST SHORT':'FLY OUT',timing()+(f.foul?'':' · '+f.dist+' feet'),false),snd('ooh');B.et=0}
    if(B.told){B.et+=dt;if(B.et>(f.hr?1.55:.95)*(B.fast?.55:1))nextBall()}}
  else if(B.ph==='dead'){posePitcher(1.5);if(B.sw){B.sw.t+=dt;poseBatter(swingK(B.sw.t,B.sw.from,B.sw.pt),V(0,1.2,PZ))}else poseBatter(mixK(curK,ST,dt*5),V(0,1.2,PZ));if(B.t>1)nextBall()}
}
function idle(k){const t=now;return{...k,h:[k.h[0],k.h[1]+Math.sin(t*2)*.006,k.h[2]],H:[k.H[0],k.H[1]+Math.sin(t*2.3)*.012,k.H[2]+Math.sin(t*1.7)*.012],D:nrm([k.D[0]+Math.sin(t*3.1)*.05,k.D[1],k.D[2]+Math.cos(t*3.1)*.07])}}
function nextBall(){B.plan=null;B.sw=null;trail.visible=false;ball.visible=true;resetCam();if(B.n>=BALLS){endTurn();return}B.ph='ready';B.t=0;hud()}

/* ---------- camera ---------- */
const cp=V(0,2,5),cl=V(0,1.2,-10);let snap=true,fov=46,tall=true;const resetCam=()=>{snap=true};
function camera(dt){const m=batter&&batter.lefty?-1:1;let p,l,f=tall?50:38,k=5;if(batter)batter.headG.visible=true;
  if(mode==='menu'){const a=(2.05+Math.sin(now*.3)*.42)*m;p=V(-BX*m+Math.sin(a)*3.65,1.35,BZ+Math.cos(a)*3.65);l=tall?V(-BX*m,.80,BZ):V(-BX*m,.98,BZ).addScaledVector(V(Math.cos(a),0,-Math.sin(a)),.70);f=tall?51:39;k=3}
  else if(mode==='cut'&&cut){if(cut.kind==='champ'){const a=cut.t*.32-.7;p=V(-BX*m+Math.sin(a)*(3.6),1.35+cut.t*.06,BZ+Math.cos(a)*3.6);l=V(-BX*m,1.32,BZ);if(cut.t>4&&cut.t<8.4){const q=curve[Math.round((-.40+Math.PI)/(2*Math.PI)*N)];p=q.p.clone().addScaledVector(q.n,-3.8).setY(4.4);l=q.p.clone().addScaledVector(q.n,4).setY(4.0);if(!cut.sn){cut.sn=1;snap=true}}else if(cut.sn===1){cut.sn=2;snap=true}}
    else{const q=curve[Math.round((cut.a+Math.PI)/(2*Math.PI)*N)],sd=V(q.n.z,0,-q.n.x);p=q.p.clone().addScaledVector(q.n,-3.6+cut.t*.25).addScaledVector(sd,cut.t*.22).setY(4.3);l=q.p.clone().addScaledVector(q.n,4).setY(3.95);f=tall?44:34;if(!cut.sn){cut.sn=1;snap=true}}}
  else if(B&&B.ph==='fly'&&B.t>.16){const b=ball.position,r=rad(b),a=ang(b),back=clamp(r*.55,6,27),rr=Math.max(2,Math.min(r-back,fence(a)-12));p=V(Math.sin(a)*rr,clamp(b.y*.55+2.6,2.4,27),-Math.cos(a)*rr);if(r<12)p.z=Math.max(p.z,3.2);l=b.clone();f=tall?54:44;k=B.fast?8:3.4}
  else if(S.cam&&batter&&mode==='play'){p=V(-.26*m,1.64,1.22);l=V(-.04*m,-.35,-8);f=tall?58:46;k=9;if(p.distanceTo(cp)<1.6)batter.headG.visible=false}
  else{p=tall?V(.10*m,1.95,5.0):V(.55*m,1.75,4.3);l=tall?V(-.24*m,.86,-6):V(.0,1.2,-9);k=6}
  const q=snap?1:1-Math.exp(-dt*k);cp.lerp(p,q);cl.lerp(l,snap?1:1-Math.exp(-dt*(k+4)));fov=lerp(fov,f,q);snap=false;cam.position.copy(cp);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(cl)}

/* ---------- loop ---------- */
let tScale=1,now=0,last=performance.now(),slow=0,fr=0;const dummy=new T.Object3D(),half=V();
function frame(ts){requestAnimationFrame(frame);const raw=(ts-last)/1000*tScale;last=ts;const dt=Math.min(.05,Math.max(0,raw));if(paused){return}
  // step the ball at true speed even when frames are slow
  let left=Math.min(.12,raw);now+=dt;fr++;
  if(raw>.034&&raw<.2){if(++slow>70&&PR>1){PR=Math.max(1,PR-.35);R.setPixelRatio(PR);slow=0;size()}}else slow=Math.max(0,slow-1);
  if(mode==='play'&&B){do{const h=Math.min(.02,left);stepPlay(h);left-=h}while(left>.0005&&mode==='play')}
  else if(mode==='menu'){posePitcher(0);poseBatter(idle(mixK(curK,ST,.2)),cp.clone().lerp(V(0,1.5,-5),.25));ball.visible=false}
  else if(mode==='cut'&&cut){cut.t+=dt;if(cut.next&&cut.t>(cut.kind==='champ'?4.3:cut.kind==='aww'?1.8:1)){const n=cut.next;cut.next=null;n()}
    if(cut.kind==='champ'){const m=batter.lefty?-1:1,o=V(-BX*m,0,BZ),y=cut.t<7?0:0,b=Math.abs(Math.sin(cut.t*4.2))*.05;ball.visible=false;const Y=1.93+b*.8,fw=.15*0;
      const lk=cp.clone();const yaw=Math.atan2(cp.x-o.x,cp.z-o.z)*.6;applyPose(batter,{hip:[o.x,.93+b*.3,o.z],yaw,twist:0,lean:-.10,ftL:[o.x+.19,0,o.z,yaw+.3],ftR:[o.x-.19,0,o.z,yaw-.3],look:lk});const s=Math.sin(yaw),c=Math.cos(yaw);trophy.position.set(o.x+s*.10,Y-.02,o.z+c*.10);trophy.rotation.y=yaw;
      for(const[h,q]of[['L',1],['R',-1]])arm(batter,h,V(o.x+c*.13*q+s*.10,Y-.01,o.z-s*.13*q+c*.10),V(q*1.2*c,-.4,-s*q),V(-s,0,-c));
      cut.fw-=dt;if(cut.fw<0&&!reduce){cut.fw=.55;burst(V(rand(-60,60),rand(42,68),-165),70)}cheerV=Math.max(cheerV,.9)}
    if(cut.t>cut.len){const d=cut.done;cut=null;fanU.uD.value=0;if(!bat.visible)bat.visible=true;$('#bubble').classList.remove('on');bubT=0;d()}}
  if(mode==='board'&&conf.visible){cheerV=Math.max(cheerV,.5)}
  kids.forEach((k,i)=>{if((fr+i*3)%6===0||mode==='menu'&&fr<4)standPose(k,ball.visible?ball.position:V(0,1,0),now+k.t,i%2)});
  // markers
  const live=mode==='play'&&B&&B.ph==='pitch'&&!B.cpu&&!B.sw,sh=live&&D().assist>=.7;aimS.visible=live||(mode==='play'&&B&&B.ph==='wind'&&!B.cpu&&D().assist<1);aimS.position.set(aim.x,aim.y,PLATE);const Rr=B?(.095+.0085*TYPES[B.p.type].c)*D().r:.2;aimS.scale.setScalar(Rr*2.1);tgtS.visible=sh;tgtS.position.copy(tgt);tgtS.scale.setScalar(.17);
  timS.visible=sh;if(sh){const q=clamp((B.T-LAG-B.t)/(B.T-LAG),0,1);timS.position.copy(tgt);timS.scale.setScalar(.17+q*1.15);timS.material.opacity=.25+.75*(1-q);const g=Math.abs(B.T-LAG-B.t)<D().w*.4;tgtS.material.color.set(g?0x7dff9b:0xffffff)}
  // ball visibility at distance, trail and shadow
  const bd=ball.position.distanceTo(cam.position);ball.scale.setScalar(clamp(bd*.021*(tall?1:.8),1,9));shadowBlob.visible=ball.visible&&mode==='play'&&rad(ball.position)<fence(ang(ball.position));shadowBlob.position.set(ball.position.x,.03,ball.position.z);shadowBlob.scale.setScalar(clamp(bd*.02,.25,2.5));
  if(trail.visible&&bd<7){for(let i=0;i<TR;i++)ball.position.toArray(trP,i*3);trC.fill(0);trailG.attributes.position.needsUpdate=trailG.attributes.color.needsUpdate=true}else if(trail.visible){trP.copyWithin(3,0,(TR-1)*3);ball.position.toArray(trP,0);for(let i=0;i<TR;i++){const v=Math.pow(1-i/TR,2)*.38;trC[i*3]=v;trC[i*3+1]=v*.86;trC[i*3+2]=v*.6}trailG.attributes.position.needsUpdate=trailG.attributes.color.needsUpdate=true}
  // crowd, flashes, effects
  cheerV=Math.max(0,cheerV-dt*.38);fanU.uT.value=now;fanU.uC.value=lerp(fanU.uC.value,Math.min(1,cheerV*1.4),Math.min(1,dt*7));if(bed)bed.gain.value=.045+cheerV*.05;
  flashOn=Math.max(0,flashOn-dt);flashes.visible=flashOn>0&&!reduce;if(flashes.visible&&fr%3===0){for(let i=0;i<flN;i++){const c=curve[(N*.3+Math.random()*N*.4)|0],o=Math.random()<.4?rand(2,12):rand(15,30);flP[i*3]=c.p.x+c.n.x*o;flP[i*3+1]=Math.random()<.25?deckY(o)+1:-50;flP[i*3+2]=c.p.z+c.n.z*o}flG.attributes.position.needsUpdate=true}
  for(let i=0;i<FN;i++){const f=fx[i];if(f.l>0){f.l-=dt;f.v.multiplyScalar(f.d);f.v.y-=f.g*dt;f.p.addScaledVector(f.v,dt);const v=Math.max(0,f.l/f.m);f.p.toArray(fP,i*3);fC[i*3]=f.c.r*v;fC[i*3+1]=f.c.g*v;fC[i*3+2]=f.c.b*v}else fP[i*3+1]=-99}fxG.attributes.position.needsUpdate=fxG.attributes.color.needsUpdate=true;
  if(conf.visible){cf.forEach((c,i)=>{c.p.y-=c.s*dt;c.p.x+=Math.sin(now*2+i)*dt*.5;c.r.x+=dt*4;c.r.y+=dt*3;if(c.p.y<.02)c.p.y=rand(6,9);dummy.position.copy(c.p);dummy.rotation.set(c.r.x,c.r.y,0);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});conf.instanceMatrix.needsUpdate=true}
  if(callT>0&&(callT-=dt)<=0)$('#call').classList.remove('on');if(bubT>0&&(bubT-=dt)<=0)$('#bubble').classList.remove('on');
  const crowdClose=mode==='cut'&&cut&&(cut.kind!=='champ'||(cut.t>4&&cut.t<8.4));
 if(closeFans)closeFans.visible=!!crowdClose;nearRail.forEach(o=>o.visible=!!crowdClose);lowerSeats.visible=!crowdClose;
 camera(dt);if(mode!=='menu'||$('#menu').classList.contains('preview')||fr<3)R.render(scene,cam)}
function size(){const w=innerWidth,h=innerHeight;tall=h>w;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();snap=true}
addEventListener('resize',size);size();

/* ---------- menu ---------- */
let cur=0;const me=()=>S.people[cur];
function previewPlayer(on){const m=$('#menu');m.classList.toggle('preview',on);const b=$('#previewBtn');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Show stadium':'Preview player';snap=true}
$('#previewBtn').onclick=()=>previewPlayer(!$('#menu').classList.contains('preview'));
function toMenu(){hideCard();mode='menu';G=B=null;cut=null;paused=false;trophy.visible=conf.visible=false;bat.visible=true;fanU.uD.value=0;trail.visible=false;$('#hud').classList.add('hidden');$('#menu').classList.remove('hidden');previewPlayer(false);snap=true;curK=ST;menu();jumbo()}
function menu(){const p=me(),row=$('#tabs');row.innerHTML='';S.people.forEach((q,i)=>{const b=el('button','tab'+(i===cur?' on':''),q.name||'Player '+(i+1));b.onclick=()=>{cur=i;menu()};row.append(b)});
  if(S.people.length<9){const b=el('button','tab add','+ Add a person');b.onclick=()=>{const u=new Set(S.people.map(q=>q.face));S.people.push({name:'',type:'slugger',face:LOOKS.find(f=>!u.has(f)),jersey:S.people.length%JERSEYS.length,lefty:false});cur=S.people.length-1;menu();$('#name').focus()};row.append(b)}
  if(document.activeElement!==$('#name')||$('#name').dataset.i!==String(cur))$('#name').value=p.name;$('#name').dataset.i=cur;
  const t=$('#types');t.innerHTML='';for(const k in TYPES){const y=TYPES[k],b=el('button','type'+(p.type===k?' on':''));b.append(el('b','',y.n),el('span','',y.d));[['Power',y.p],['Contact',y.c]].forEach(([n,v])=>{const r=el('div','bar'),u=el('u'),i=el('i');i.style.width=v*10+'%';u.append(i);r.append(el('em','',n),u);b.append(r)});b.setAttribute('aria-pressed',p.type===k);b.onclick=()=>{p.type=k;menu()};t.append(b)}
  const keep=$('#faces').scrollLeft,f=$('#faces');f.innerHTML='';LOOKS.forEach((n,i)=>{const b=pic(el('button','face'+(p.face===n?' on':'')),n);b.setAttribute('aria-label','Look '+(i+1));b.onclick=()=>{p.face=n;previewPlayer(true);menu()};f.append(b)});f.scrollLeft=keep;
  const j=$('#jerseys');j.innerHTML='';JERSEYS.forEach((c,i)=>{const b=el('button','sw'+(p.jersey===i?' on':''));b.style.background=c[0];b.setAttribute('aria-label','Jersey color '+(i+1));b.onclick=()=>{p.jersey=i;previewPlayer(true);menu()};j.append(b)});
  const seg=(id,v,fn)=>[...$(id).children].forEach(b=>{b.classList.toggle('on',b.dataset.v===String(v));b.onclick=()=>{fn(b.dataset.v);menu()}});
  seg('#bats',p.lefty?'L':'R',v=>p.lefty=v==='L');seg('#field',Math.max(S.field,S.people.length>7?9:S.people.length>5?7:5),v=>S.field=+v);seg('#diff',S.diff,v=>S.diff=v);
  $('#rm').classList.toggle('hidden',S.people.length<2);setBatter(p);save()}
$('#name').addEventListener('input',e=>{me().name=e.target.value.slice(0,14);const t=$('#tabs').children[cur];if(t)t.textContent=me().name||'Player '+(cur+1);clearTimeout(menu.t);menu.t=setTimeout(()=>{if(mode==='menu'){setBatter(me());save()}},450)});
$('#name').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur();e.stopPropagation()});
$('#rm').onclick=()=>{S.people.splice(cur,1);cur=0;menu()};
$('#play').onclick=()=>{document.activeElement?.blur();audio();start()};

/* ---------- controls ---------- */
$('#swing').addEventListener('pointerdown',e=>{e.preventDefault();e.target.classList.add('dn');swing()});for(const n of['pointerup','pointercancel','pointerleave'])$('#swing').addEventListener(n,e=>e.target.classList.remove('dn'));
$('#skip').onclick=()=>{if(B&&B.cpu&&mode==='play'){trail.visible=false;ball.visible=true;$('#call').classList.remove('on');if(B.ph==='fly'&&!B.told&&B.f.hr){B.p.hr++;B.n++;B.p.long=Math.max(B.p.long,B.f.dist)}skipCpu()}};
let dg=null;const st=$('#stage');
st.addEventListener('pointerdown',e=>{if(mode!=='play'||!B||B.cpu)return;if(D().assist>=1||(B.ph==='fly')){swing();return}dg={x:e.clientX,y:e.clientY,ux:aim.ux,uy:aim.uy};st.setPointerCapture?.(e.pointerId)});
st.addEventListener('pointermove',e=>{if(!dg)return;const k=1.15/Math.min(innerWidth,innerHeight);aim.ux=clamp(dg.ux+(e.clientX-dg.x)*k,-.45,.45);aim.uy=clamp(dg.uy-(e.clientY-dg.y)*k,.5,1.5);if(B&&B.ph==='wind'){aim.x=aim.ux;aim.y=aim.uy}});
for(const n of['pointerup','pointercancel'])st.addEventListener(n,()=>dg=null);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(mode==='play'&&B&&!$('#hud').classList.contains('hidden')){if(e.code==='Space'){e.preventDefault();if(!e.repeat)swing()}const s=.06;if(e.key==='ArrowLeft')aim.ux=Math.max(-.45,aim.ux-s);if(e.key==='ArrowRight')aim.ux=Math.min(.45,aim.ux+s);if(e.key==='ArrowUp')aim.uy=Math.min(1.5,aim.uy+s);if(e.key==='ArrowDown')aim.uy=Math.max(.5,aim.uy-s);if(e.key==='Escape')pause()}});
$('#camBtn').onclick=()=>{S.cam=S.cam?0:1;save();call(S.cam?"Batter's eyes":'Behind the batter','',false,.9)};
function pause(){if(paused||mode!=='play'||$('#hud').classList.contains('hidden'))return;paused=true;const go=()=>{paused=false;last=performance.now();hideCard()};AC?.suspend?.();
  showCard('Paused',`${B.p.name}: ${B.p.hr} homers, ${BALLS-B.n} balls left.`,null,[['RESUME',go],[S.mute?'Turn sound on':'Turn sound off',()=>{S.mute=!S.mute;save();if(master)master.gain.value=S.mute?0:.9;go()},'ghost'],['Quit to the menu',()=>{go();toMenu()},'ghost'],['Back to the arcade','../../index.html#baseball','link']])}
$('#pauseBtn').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
if(/[?&]test/.test(location.search))window.HRT={get B(){return B},get G(){return G},get mode(){return mode},get aim(){return aim},get tgt(){return tgt},S,D,contact,flight,swing,crowd,champion,cpuScore,LAG,TYPES,DIFF,cam,scene,R,set snap(v){snap=v},set ts(v){tScale=v},set cutT(v){if(cut)cut.t=v},skipTo(n){while(B.n<n){B.n++;B.res.push(false)}}};
GDReal.image('person-10');jumbo();menu();document.fonts?.ready.then(()=>{jumbo();bKey='';menu()});
requestAnimationFrame(frame);
})();

