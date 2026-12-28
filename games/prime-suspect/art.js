// Prime Suspect artwork: everything is drawn here as SVG, so any mix of people, places and evidence can be put together.
// PSArt.person(p)  one suspect in a 120 x 270 box, feet at y=256
// PSArt.scene(c)   the crime scene in a 400 x 250 box
(()=>{
  const INK='#1d1512';
  const G=(x,y,s,body,r)=>`<g transform="translate(${x} ${y})${r?` rotate(${r})`:''} scale(${s})">${body}</g>`;
  const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
  const C=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
  const E=(x,y,a,b,f,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`;
  const R=(x,y,w,h,f,r=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
  const L=(d,c=INK,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const NS='stroke="none"';
  const T=(x,y,s,t,f=INK,x2='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" stroke="none" text-anchor="middle" ${x2}>${t}</text>`;

  /* ---------- small things: about 28 units across, centered on 0,0 ---------- */
  const ICON={
    cookie:()=>C(0,0,11,'#d99a4e')+C(-4,-4,2,'#4a2613',NS)+C(4,-2,2.2,'#4a2613',NS)+C(-2,4,2.2,'#4a2613',NS)+C(5,5,1.6,'#4a2613',NS),
    bread:()=>P('M-12 6Q-15-7 0-8Q15-7 12 6Z','#dc9a4a')+L('M-5-5L-3 1M1-6L3 0M7-5L8 0','#8a5320'),
    cake:()=>R(-12,-3,24,13,'#f7e3c0',2)+P('M-12-3Q-12-8 0-8T12-3V1Q9 5 6 1Q3 5 0 1Q-3 5-6 1Q-9 5-12 1Z','#f48fb1')+C(0,-10,2.8,'#d9283c'),
    car:()=>P('M-13 4V-1Q-12-4-8-4L-5-10H5L9-4Q13-3 13 1V4Z','#e23b3b')+P('M-4-8H0V-4H-6ZM2-8H4L7-4H2Z','#bfe6ff',NS)+C(-7,5,3.6,'#333')+C(7,5,3.6,'#333'),
    teddy:()=>C(-6,-9,3.5,'#b9783f')+C(6,-9,3.5,'#b9783f')+E(0,6,9,8,'#b9783f')+C(0,-4,8,'#c98a4c')+C(-3,-5,1.2,INK,NS)+C(3,-5,1.2,INK,NS)+E(0,-1,3,2,'#f0d3a8',NS),
    ball:()=>C(0,0,11,'#3f8fe0')+P('M-11 0Q0 6 11 0Q9-4 9-6Q0 0-9-6Z','#ffd23e',NS)+C(0,0,11,'none'),
    block:()=>R(-9,-9,18,18,'#ffcf3f',2)+T(0,6,15,'A','#d9283c'),
    carrot:()=>P('M-4-8L0 14L6-7Q1-11-4-8Z','#ff8b2b')+P('M0-8Q-8-16-6-19Q-1-17 1-9Q2-18 8-18Q9-13 3-8Z','#46a845'),
    pot:()=>P('M-3 0Q-14-6-11-14Q-3-12 0-4Q2-16 10-15Q13-6 3 0Z','#46a845')+P('M-8 0H8L6 12H-6Z','#cf6b3a'),
    flower:()=>L('M0 12V-3','#2f8a3a',2.6)+[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-12" rx="4" ry="5.5" fill="#ff6fa8" transform="rotate(${a} 0 -5)"/>`).join('')+C(0,-5,3.4,'#ffd23e'),
    comb:()=>P('M-13-6H13V-1H11V7H9V-1H6V7H4V-1H1V7H-1V-1H-4V7H-6V-1H-9V7H-11V-1H-13Z','#8c4bd1'),
    bottle:()=>P('M-3-13H3V-7Q7-5 7 0V12H-7V0Q-7-5-3-7Z','#35b6a6')+R(-7,1,14,6,'#fff',0),
    spray:()=>R(-6,-5,12,18,'#f05a78',3)+R(-3,-12,6,7,'#eee',1),
    brush:()=>P('M-2-2H2L3 14H-3Z','#c98a4c')+R(-3.5,-6,7,5,'#c5ccd3',0)+P('M-4-6Q-5-12 0-16Q5-12 4-6Z','#3b7fe0'),
    lollipop:()=>L('M0 2V15','#fff',4)+L('M0 2V15',INK,1)+C(0,-5,9.5,'#ff4f86')+L('M0-5q3-3 4 1t-6 4t-6-7t9-4','#fff',2.2),
    jar:()=>R(-9,-7,18,20,'#d9f1ff',4)+[[-4,8,'#ff5d6c'],[3,9,'#ffd23e'],[-1,3,'#58c46a'],[5,3,'#8c4bd1'],[-6,2,'#ff9d2e']].map(a=>C(a[0],a[1],3,a[2],NS)).join('')+R(-7,-12,14,6,'#d9283c',2),
    book:()=>R(-9,-11,18,22,'#2f6fd0',2)+R(-6,-11,2,22,'#fff',0,NS)+R(-1,-6,8,4,'#ffd23e',0,NS),
    pencil:()=>P('M-3-12H3V8L0 15L-3 8Z','#ffc933')+R(-3,-15,6,4,'#f48fb1',1)+P('M-3 8H3L0 15Z','#f3d9b0'),
    pizza:()=>P('M-11-8Q0-14 11-8L0 14Z','#ffce4f')+P('M-12-7Q0-14 12-7L11-11Q0-18-11-11Z','#c9853f')+C(-3,-4,2.8,'#d63a2e')+C(4,-3,2.6,'#d63a2e')+C(0,4,2.4,'#d63a2e'),
    shaker:()=>P('M-6-5H6L8 12H-8Z','#e6f3fa')+P('M-6-5Q0-14 6-5Z','#aeb8c1')+R(-6,3,13,7,'#c93a2c',0,NS),
    guitar:()=>R(-2,-22,4,20,'#7a4a22',0)+R(-4,-27,8,6,'#4e2d14',1)+P('M0-6Q9-7 8 0Q7 3 11 8Q12 18 0 18Q-12 18-11 8Q-7 3-8 0Q-9-7 0-6Z','#e0762a')+C(0,5,3.4,'#3a1d0b')+L('M0-20V12','#f7e9c8',1),
    note:()=>P('M-5 7V-11L9-14V4','none','stroke-width="3"')+E(-8,8,5,4,'#1f2b46')+E(6,5,5,4,'#1f2b46'),
    stick:()=>P('M-2.5-14H2.5L2 10H-2Z','#e8bd7c')+E(0,-15,3.4,4.4,'#e8bd7c'),
    ring:()=>C(0,3,8,'none','stroke-width="6"')+C(0,3,8,'none','style="stroke:#ffcb2e;stroke-width:3.2"')+P('M-6-10L-3-14H3L6-10L0-3Z','#7fe4ff'),
    crown:()=>P('M-13 8L-14-8L-6-1L0-12L6-1L14-8L13 8Z','#ffcb2e')+C(0,3,2.4,'#d9283c')+C(-7,3,1.8,'#3b7fe0')+C(7,3,1.8,'#3b7fe0'),
    wrench:()=>P('M-3 14V-3Q-9-6-7-13L-2-9H2L7-13Q9-6 3-3V14Q0 17-3 14Z','#aebac6'),
    helmet:()=>P('M-13 5Q-13-10 0-10T13 5Z','#3f8fe0')+L('M-5-8L-7 4M2-9V4M8-6L9 4','#fff',2),
    shell:()=>P('M0 9L-12-2Q-11-11 0-12Q11-11 12-2Z','#ffb08a')+L('M0 8L-6-9M0 8V-11M0 8L6-9','#d8704a',1.6),
    star:()=>P('M0-12L4-4L12-3L6 3L8 12L0 7L-8 12L-6 3L-12-3L-4-4Z','#ff9d5c')+C(-2,0,1.3,'#d8602a',NS)+C(3,3,1.3,'#d8602a',NS),
    duck:()=>P('M-12 3Q-5 5-3-2Q-6-13 3-13Q11-12 8-3Q13 2 10 8Q-6 13-12 3Z','#ffd52e')+C(4,-8,1.3,INK,NS)+P('M9-8L15-6L9-4Z','#ff8b2b'),
    gift:()=>R(-11,-6,22,18,'#3f9f5c',1)+R(-2.5,-6,5,18,'#ffd23e',0,NS)+P('M0-6Q-10-16-10-9T0-6Q10-16 10-9T0-6Z','#ffd23e'),
    bow:()=>P('M-1 0Q-14-11-13 0T-1 1Z','#e02f44')+P('M1 0Q14-11 13 0T1 1Z','#e02f44')+P('M-2 2L-8 13L-2 11L0 4L2 11L8 13L2 2Z','#e02f44')+C(0,0,3.4,'#ff6677'),
    bone:()=>P('M-8-3Q-9-9-13-6Q-17-3-13 0Q-17 3-13 6Q-9 9-8 3H8Q9 9 13 6Q17 3 13 0Q17-3 13-6Q9-9 8-3Z','#fff3dc'),
    whisk:()=>R(-2,2,4,13,'#c98a4c',2)+L('M0 2Q-10-6-5-13Q0-17 5-13Q10-6 0 2M0 2V-15M0 2Q-5-7-1-15M0 2Q5-7 1-15','#5c6873',1.8),
    trophy:()=>P('M-7-12H7Q8 0 2 3V7H6V12H-6V7H-2V3Q-8 0-7-12Z','#ffcb2e')+L('M-7-9Q-14-8-11-2Q-9 1-5 1M7-9Q14-8 11-2Q9 1 5 1'),
    shirt:()=>P('M-5-9Q0-5 5-9L13-5L10 2L7 0V11H-7V0L-10 2L-13-5Z','#3fae6b')
  };
  const icon=(n,x,y,s=1,r=0)=>G(x,y,s,ICON[n](),r);

  /* ---------- things that can be worn, or dropped on the floor ---------- */
  // on(): drawn on the head (same units as head below). floor(): lying at 0,0
  const WEAR={
    cap:{name:'cap',on:c=>P('M36 42Q35 17 60 16T84 42Q60 33 36 42Z',c)+P('M40 38Q60 28 80 38Q91 43 86 47Q60 36 34 47Q29 43 40 38Z',c)+L('M60 16V31','#0003',2)+C(60,16,2,c),
      floor:c=>P('M-16 5Q-17-13 1-13Q15-12 15 4Z',c)+P('M12-1Q32-2 33 6Q22 9-2 6Z',c)+L('M-2-13Q2-4 0 5','#0004',2)+C(0,-13,2,c)},
    beanie:{name:'beanie',on:c=>P('M37 41Q35 13 60 13T83 41Z',c)+R(34,34,52,10,c,5)+L('M44 35v8M52 34v9M60 34v9M68 34v9M76 35v8','#0004',2)+C(60,11,6,'#fff'),
      floor:c=>P('M-17 5Q-15-17 5-15Q18-11 17 5Z',c)+R(-20,1,40,9,c,4)+L('M-11 2v7M-3 2v7M5 2v7M13 2v7','#0004',2)+C(8,-17,5.5,'#fff')},
    glasses:{name:'glasses',on:()=>`<g fill="#ffffff66" stroke-width="3">${C(51,54,8.5,'#ffffff55')}${C(69,54,8.5,'#ffffff55')}</g>`+L('M59 53h2M42 52l-4-2M78 52l4-2',INK,3),
      floor:()=>`<g stroke-width="3.4">${E(-11,1,10,8,'#e8f7ff')}${E(12,1,10,8,'#e8f7ff')}</g>`+L('M-1 0h3M-21-1L-15-13M22-1L27-12',INK,3.4)},
    scarf:{name:'scarf',on:()=>'',body:c=>P('M40 82Q60 94 80 82Q86 90 79 96Q60 104 41 96Q34 90 40 82Z',c)+P('M64 94L78 93L80 128L66 129Z',c)+L('M66 122h13M67 115h12','#fff',2.4)+L('M48 87l-3 9M58 90l-1 10','#fff',2.4),
      floor:c=>P('M-24-2Q-14-14-2-5T20-9L27-1Q12 10-1 4T-19 9Z',c)+L('M-15-7l5 8M-4-6l1 9M9-4l3 8M19-8l5 8','#fff',2.6)}
  };

  /* ---------- heads ---------- */
  const HAIR={ // [behind the head, in front of the head]
    short:h=>['',P('M37 53C32 27 45 19 61 19C79 19 88 30 83 53Q80 45 78 39Q64 43 44 37Q40 43 37 53Z',h)],
    side:h=>['',P('M37 54C31 28 44 17 62 18C82 18 88 32 83 54Q81 42 76 36Q62 40 50 30Q43 38 37 54Z',h)+L('M50 30Q47 26 48 22','#0005',2)],
    spiky:h=>['',P('M37 50L31 34L40 36L38 20L49 27L54 11L62 24L73 11L73 26L86 20L80 35L90 36L83 50Q80 41 76 38Q60 42 44 38Q40 42 37 50Z',h)],
    afro:h=>[P('M30 56Q19 48 26 38Q22 24 36 19Q42 6 56 9Q68 2 77 12Q92 14 92 28Q101 38 94 48Q95 58 86 60Z',h),P('M37 50Q38 36 46 34Q60 28 74 34Q82 36 83 50Q90 40 83 26Q60 14 37 26Q30 40 37 50Z',h,NS)+L('M38 47Q39 36 46 34Q60 28 74 34Q81 36 82 47')],
    bald:h=>['',P('M37 56Q31 50 36 42Q40 46 40 54Z',h)+P('M83 56Q89 50 84 42Q80 46 80 54Z',h)+L('M52 28Q58 25 64 27','#fff9',3)],
    bob:h=>[P('M33 78Q24 14 60 15T87 78Q80 84 72 80H48Q40 84 33 78Z',h),P('M36 58Q32 22 60 18Q88 22 84 58Q82 44 78 38Q58 42 48 32Q42 42 36 58Z',h)],
    long:h=>[P('M31 112Q22 14 60 14T89 112Q80 118 73 108V80H47V108Q40 118 31 112Z',h),P('M36 58Q31 22 60 17Q89 22 84 58Q82 42 74 36Q66 32 60 24Q54 33 46 36Q38 42 36 58Z',h)],
    bun:h=>[C(60,11,12,h),P('M37 50Q33 20 60 19T83 50Q79 36 60 32Q41 36 37 50Z',h)+L('M60 20Q50 24 45 34M60 20Q70 24 75 34','#0004',1.6)],
    pony:h=>[P('M78 24Q108 20 100 58Q98 84 88 88Q94 62 80 44Z',h),P('M37 50Q33 18 60 18T83 50Q80 38 72 34Q54 40 45 34Q40 38 37 50Z',h)+C(83,29,4,'#e02f44')],
    curly:h=>[[[33,56,11],[31,42,12],[37,28,12],[48,18,11],[62,15,12],[76,20,12],[86,31,12],[90,45,11],[87,59,11]].map(c=>C(...c,h)).join(''),P('M38 48Q37 36 43 36Q45 28 53 32Q60 25 67 32Q75 28 77 36Q83 36 82 48Q90 28 72 20H48Q30 28 38 48Z',h,NS)+L('M38 46Q37 36 43 36Q45 28 53 32Q60 25 67 32Q75 28 77 36Q83 36 82 46')],
    braids:h=>[[34,41,79,86].map((x,i)=>[0,1,2,3,4,5].map(k=>E(x+(i<2?-k*.6:k*.6),50+k*9,5,6,h)).join('')).join(''),P('M37 50Q33 19 60 18T83 50Q80 38 60 33Q40 38 37 50Z',h)+L('M60 18V32M50 20L47 35M70 20L73 35','#0006',2)]
  };
  function head(p,mood){
    const sk=p.skin,[back,front]=HAIR[p.hair](p.hc),old=p.old,w=p.wear;
    let s=back+P('M52 72H68V92H52Z',sk)+P('M52 80Q60 88 68 80V84Q60 92 52 84Z','#0002',NS);
    s+=E(37,56,5,7,sk)+E(83,56,5,7,sk);
    s+=P('M38 50C37 22 83 22 82 50C83 72 73 85 60 85C47 85 37 72 38 50Z',sk);
    if(p.face==='beard')s+=P('M38 55Q40 63 46 64Q60 58 74 64Q80 63 82 55Q84 90 60 91T38 55Z',p.bc||p.hc);
    if(p.lash)s+=E(47,66,4,2.6,'#e8604f55',NS)+E(73,66,4,2.6,'#e8604f55',NS);
    const big=mood==='panic'?1.3:1;
    s+=`<g stroke-width="1.6">${E(51,54,5*big,5.6*big,'#fff')}${E(69,54,5*big,5.6*big,'#fff')}</g>`+C(51.6,55,2.3,INK,NS)+C(69.4,55,2.3,INK,NS);
    if(p.lash)s+=L('M45 51Q50 46 57 51M63 51Q70 46 75 51',INK,2.6);
    const by=mood==='panic'?41:45,bc=p.hair==='bald'||old?'#8d8d8d':p.hc;
    s+=L(mood==='panic'?`M44 ${by+3}Q49 ${by-3} 56 ${by-1}M64 ${by-1}Q71 ${by-3} 76 ${by+3}`:mood==='happy'?`M45 ${by}Q51 ${by-5} 57 ${by-1}M63 ${by-1}Q69 ${by-5} 75 ${by}`:p.brow?`M45 ${by}L57 ${by+3}M63 ${by+3}L75 ${by}`:`M45 ${by+2}Q50 ${by-2} 57 ${by}M63 ${by}Q70 ${by-2} 75 ${by+2}`,bc,p.lash?2.4:3.4);
    s+=P('M60 55Q54 66 57 68Q60 70 64 68',sk,'stroke-width="1.8"');
    if(old)s+=L('M43 62q3 3 7 2M77 62q-3 3-7 2M50 71q-3 3-2 6M70 71q3 3 2 6','#0006',1.4);
    s+=mood==='panic'?E(60,77,7,6,'#6b1420')+E(60,80,4,2.4,'#ff7f86',NS):mood==='happy'?P('M50 73Q60 86 70 73Z','#fff')
      :p.lash?P('M54 75Q57 73 60 74.4Q63 73 66 75Q60 80 54 75Z','#c93a4c','stroke-width="1.4"'):p.brow?L('M54 77Q60 74 66 77',INK,2.4):L('M54 76H66',INK,2.4);
    if(p.face==='stache')s+=P('M60 69Q52 67 46 75Q54 78 60 73Q66 78 74 75Q68 67 60 69Z',p.bc||p.hc);
    if(p.ear)s+=C(37,66,2.8,'#ffcb2e')+C(83,66,2.8,'#ffcb2e');
    s+=front;
    if(w&&WEAR[w.k])s+=WEAR[w.k].on(w.c);
    return s;
  }
  const splat=(x,y,c,s=1)=>G(x,y,s,P('M-3-13Q2-19 3-10Q9-15 9-7Q16-6 9 0Q15 6 7 6Q8 15 3 10Q1 22-3 11Q-9 15-7 6Q-15 5-8 0Q-14-7-7-6Q-8-13-3-13Z',c,'stroke-width="1.6"')+C(9,-17,2.4,c,'stroke-width="1.2"')+C(12,13,2,c,'stroke-width="1.2"'));

  /* ---------- whole person ---------- */
  function person(p){
    const b=p.build,h=b*.82,c=p.top,sk=p.skin,pn=p.pants,sh=p.shoes,X=60;
    const side=f=>`<g transform="${f?'translate(120 0) scale(-1 1)':''}">`;
    const leg=side(0)+P(`M${X-h} 156L${X-h+2} 246H${X-3}L${X} 176V156Z`,pn)+'</g>'+side(1)+P(`M${X-h} 156L${X-h+2} 246H${X-3}L${X} 176V156Z`,pn)+'</g>';
    const shoe=f=>side(f)+P(`M${X-h-9} 256Q${X-h-9} 243 ${X-h+4} 242H${X-3}V256Z`,sh)+(p.sneak?P(`M${X-h-9} 256V252H${X-3}V256Z`,'#fff'):'')+
      (p.mud?P(`M${X-h-11} 257Q${X-h-12} 245 ${X-h-3} 249Q${X-h+2} 243 ${X-h+7} 249Q${X-7} 243 ${X-1} 250V257Z`,'#7a4a22')+C(X-h+3,238,2.4,'#7a4a22','stroke-width="1.2"')+C(X-9,235,1.8,'#7a4a22','stroke-width="1.2"'):'')+'</g>';
    const arm=f=>side(f)+C(X-b-7,166,6.4,sk)+L(`M${X-b-8} 168v4M${X-b-5} 168v4`,INK,1.4)+P(`M${X-b+7} 90Q${X-b-5} 90 ${X-b-8} 112L${X-b-14} 156Q${X-b-7} 163 ${X-b} 158L${X-b+7} 118Z`,c)+L(`M${X-b-13} 151Q${X-b-7} 156 ${X-b+1} 152`,'#0005',2)+
      (f&&p.band?R(X-b-14.5,160,15,9,'#fff',2)+L(`M${X-b-9} 160v9M${X-b-4} 160v9`,'#c9c0b4',1.2)+P(`M${X-b-8} 162.5h3v4h-3z`,'#e2495a',NS):'')+'</g>';
    let t=P(`M${X-b+8} 87Q${X} 80 ${X+b-8} 87Q${X+b} 90 ${X+b+1} 104L${X+h+3} 160Q${X} 167 ${X-h-3} 160L${X-b-1} 104Q${X-b} 90 ${X-b+8} 87Z`,c);
    t+=P(`M${X+b-9} 92Q${X+b-4} 130 ${X+h-6} 161L${X+h+3} 159L${X+b+1} 104Q${X+b} 92 ${X+b-9} 92Z`,'#0002',NS);
    const st=p.style;
    if(st==='zip')t+=P('M46 84L60 98L74 84L79 94L64 104H56L41 94Z',c)+P('M52 84L60 95L68 84Z','#fff')+L('M60 100V163')+R(58,106,4,7,'#ddd',1,'stroke-width="1.2"')+L(`M${X-h+1} 140l6 14M${X+h-1} 140l-6 14`);
    if(st==='cardigan')t+=P('M50 84L60 122L70 84Q60 80 50 84Z','#fffaf0')+L('M49 85L60 124V164M71 85L60 124')+[132,143,154].map(y=>C(64,y,1.8,'#fff','stroke-width="1.2"')).join('')+R(X-h+1,138,13,12,'#0001',1)+R(X+h-14,138,13,12,'#0001',1);
    if(st==='hoodie')t+=P('M42 88Q60 74 78 88Q72 104 60 104T42 88Z',c)+P('M49 87Q60 98 71 87Q60 80 49 87Z','#0004',NS)+L('M54 100V116M66 100V116','#fff',2.6)+P(`M${X-15} 136H${X+15}L${X+19} 154H${X-19}Z`,'#0001');
    if(st==='polo')t+=P('M48 84L60 99L51 104L42 91ZM72 84L60 99L69 104L78 91Z','#fff')+L('M60 99V122')+C(62.5,108,1.3,INK,NS)+C(62.5,116,1.3,INK,NS)+R(X-h-2,152,h*2+4,8,'#0002',2,NS);
    if(st==='suit')t+=P('M50 84L60 126L70 84Z','#fff')+P('M57 90H63L64 116L60 122L56 116Z',p.tie||'#d9283c')+P('M49 84L42 104L60 128V120ZM71 84L78 104L60 128V120Z',c)+L('M60 126V163')+C(63,138,1.8,'#222',NS);
    if(p.pocket){const x=X-h+7;t+=icon(p.pocket,x,136,1,-12)+P(`M${x-12} 139L${x+12} 142L${x+11} 157Q${x} 161 ${x-10} 157Z`,c)+L(`M${x-9} 143L${x+9} 145`,'#0005',1.4);}
    if(p.wear&&WEAR[p.wear.k].body)t+=WEAR[p.wear.k].body(p.wear.c);
    const hd=`<g transform="translate(60 88) scale(1.17) translate(-60 -88)">${head(p,p.mood)}</g>`;
    // long hair and braids fall behind the shoulders
    return `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${E(60,257,b+17,5,'#0002',NS)}${leg}${L('M60 178V166')}${p.stain?splat(X+h*.55,202,p.stain,1.05):''}${shoe(0)}${shoe(1)}${arm(0)}${arm(1)}${hd.replace(/^/,'')}${t}${neck(p)}</g>`;
  }
  // chin and beard sit over the collar
  const neck=p=>`<g transform="translate(60 88) scale(1.17) translate(-60 -88)">${p.face==='beard'?P('M44 74Q46 91 60 91T76 74Q70 82 60 82T44 74Z',p.bc||p.hc,NS)+L('M43 75Q46 91 60 91T77 75'):L('M43 74Q48 85 60 85T77 74')}</g>`;

  /* ---------- rooms ---------- */
  const shelf=(x,y,w,rows,items,seed=0,back='#7b4a26')=>{
    const rh=32,n=Math.floor(w/25);let s=R(x,y,w,rows*rh+6,back,2)+R(x+4,y+4,w-8,rows*rh-2,'#0003',0,NS);
    for(let r=0;r<rows;r++){for(let i=0;i<n;i++)s+=icon(items[(i+r*2+seed)%items.length],x+(i+.5)*w/n,y+rh*r+19,.8);s+=R(x+2,y+rh*(r+1)-1,w-4,5,'#b87a42',1);}
    return s;};
  const frame=(x,y,w,h,inner)=>R(x,y,w,h,'#c98d3c',2)+R(x+4,y+4,w-8,h-8,'#fff',0)+inner;
  const FLOOR={
    tile:(a,b)=>R(-2,150,404,102,a)+`<g stroke="${b}" stroke-width="1.6">${[163,181,206,236].map(y=>`<path d="M0 ${y}H400"/>`).join('')}${[-8,-6,-4.5,-3,-1.8,-.6,.6,1.8,3,4.5,6,8].map(k=>`<path d="M${200+k*34} 150L${200+k*66} 250"/>`).join('')}</g>`,
    wood:(a,b)=>R(-2,150,404,102,a)+`<g stroke="${b}" stroke-width="1.8">${[160,173,190,211,234].map((y,i)=>`<path d="M0 ${y}H400M${60+i*37} ${y}v${[13,17,21,23,18][i]}M${230+i*31} ${y}v${[13,17,21,23,18][i]}"/>`).join('')}</g>`,
    grass:(a,b)=>R(-2,150,404,102,a)+`<g stroke="${b}" stroke-width="2" fill="none">${[...Array(26)].map((_,i)=>{const x=(i*61)%396,y=162+(i*37)%84;return `<path d="M${x} ${y}l-3-6M${x} ${y}v-8M${x} ${y}l4-6"/>`}).join('')}</g>`
  };
  const bigThing={
    oven:()=>R(166,96,52,56,'#aab4bd',3)+R(173,112,38,28,'#3b2a22',3)+R(177,116,30,20,'#ff9d3b',2)+[178,187,196,205].map(x=>C(x,104,2.6,'#333',NS)).join(''),
    teddyBig:()=>G(192,126,2,ICON.teddy()),
    plants:()=>G(178,124,1.9,ICON.pot())+G(208,130,1.5,ICON.flower()),
    barber:()=>R(170,106,40,24,'#c7343f',5)+P('M172 104V82Q190 74 208 82V104Z','#c7343f')+R(186,130,8,14,'#9aa5af')+R(174,143,32,7,'#9aa5af',3)+
      R(148,58,12,38,'#fff',4)+P('M148 66L160 60V68L148 74ZM148 82L160 76V84L148 90Z','#d9283c',NS)+P('M148 74L160 68V71L148 77ZM148 90L160 84V87L148 93Z','#2f6fd0',NS)+R(148,58,12,38,'none',4),
    easel:()=>L('M176 78L164 150M204 78L216 150M190 78V150','#8a5320',5)+R(168,76,44,40,'#fff',1)+P('M170 112Q180 92 190 103T210 96V114H170Z','#46a845',NS)+C(201,87,5,'#ffb52e',NS)+L('M162 118H218','#8a5320',5),
    drums:()=>C(190,130,18,'#d9283c')+C(190,130,13,'#fff')+E(171,108,10,4,'#d9283c')+R(161,108,20,10,'#d9283c')+E(209,108,10,4,'#fff')+R(199,108,20,10,'#d9283c')+E(171,108,10,4,'#fff')+E(222,96,12,3,'#ffcb2e')+L('M222 98V150'),
    ladder:()=>L('M172 60L164 152M206 60L214 152','#8a5320',5)+[76,94,112,130].map((y,i)=>L(`M${170-i*2} ${y}H${208+i*2}`,'#8a5320',4)).join(''),
    candy:()=>R(188,112,8,38,'#fff',0)+C(192,98,25,'#ff6fa8')+L('M192 98q8-8 11 3t-16 10t-15-18t23-10t14 22','#fff',5),
    surf:()=>P('M170 150Q158 92 172 52Q188 92 180 150Z','#ff8b3d')+P('M196 150Q186 96 200 58Q216 96 208 150Z','#38b6d8')+L('M172 60V148M200 66V148','#fff',2.4),
    glasscase:()=>R(164,104,56,46,'#8a4f7d',2)+R(168,82,48,30,'#d9f4ffcc',2)+icon('crown',192,100,1.1),
    bike:()=>C(168,132,16,'none','stroke-width="4"')+C(212,132,16,'none','stroke-width="4"')+L('M168 132L182 108H204L190 132ZM204 108L212 132M182 108L178 100M204 108L202 98H212','#e23b3b',4)+L('M172 100H184',INK,5),
    tree:()=>R(185,138,12,14,'#7a4a22')+P('M191 44L214 82H206L222 112H212L228 142H154L170 112H160L176 82H168Z','#2f8a4a')+[[186,78,'#ff5d6c'],[200,98,'#ffd23e'],[176,104,'#5cb8ff'],[190,122,'#ff5d6c'],[210,130,'#5cb8ff'],[168,132,'#ffd23e']].map(a=>C(a[0],a[1],3.6,a[2])).join('')+G(191,42,.7,ICON.star().replace(/#ff9d5c/,'#ffd23e')),
    doghouse:()=>R(160,100,58,50,'#d9674a')+P('M152 102L189 72L226 102Z','#8d3b2a')+P('M176 150V126Q189 112 202 126V150Z','#3b1f16')+
      G(189,134,1.1,P('M-9-8Q-15-6-13 5Q-9 6-7-2M9-8Q15-6 13 5Q9 6 7-2','#8a5320')+E(0,0,9,10,'#d99a4e')+C(-3,-2,1.4,INK,NS)+C(3,-2,1.4,INK,NS)+E(0,3,3,2.2,INK,NS)+L('M-3 6Q0 9 3 6',INK,1.6)),
    mural:()=>'',
    fridge:()=>R(168,62,42,90,'#8fd0c8',5)+L('M168 94H210')+L('M174 76v10M174 102v16','#fff',3)+R(186,72,14,12,'#fff',0)+C(193,78,3,'#ff5d6c',NS)
  };
  const lootBox=(kind,item)=>{
    // a tipped container with its contents rolling out to the left
    const out=[[-13,9,-30],[-30,14,50],[-22,-1,15],[-42,8,-70]].map(a=>icon(item,a[0],a[1],.82,a[2])).join('');
    const box=kind==='jar'?P('M-4-17H26Q33-17 33-9V9Q33 17 26 17H-4Z','#d9f1ffcc')+E(-4,0,5,17,'#eefaff')+R(8,-9,14,18,'#fff',2)
      :kind==='box'?P('M-2-16H32V17H-2Z','#d6a566')+P('M-2-16L-14-22V11L-2 17Z','#b9834a')+L('M9-16V17','#a8743d',5)
      :P('M-4-18L32-13V13L-4 18Z','#caa15e')+L('M5-17V17M14-15V15M23-14V14M-4-8L32-6M-4 1H32M-4 10L32 7','#8a5f2a',2)+E(-4,0,6,18,'#6b4620');
    return box+out;};
  const bucket=(label,c)=>P('M4 9Q22 2 38 9Q62 4 70 15Q88 16 82 25Q96 33 74 36Q66 46 48 40Q30 48 20 38Q0 40 4 28Q-8 18 4 9Z',c)+E(40,20,13,4,'#ffffff44',NS)+C(94,20,3.4,c)+C(14,49,3,c)+C(86,43,3.6,c)+
    `<g transform="rotate(8)">`+P('M-36-24L14-22Q24-4 14 16L-36 18Q-46-3-36-24Z','#c9d1d8')+E(14,-3,8,19,'#eef2f5')+P('M14-14Q21-3 16 14Q10 16 8 4Q9-10 14-14Z',c)+P('M-31-17L2-16V11L-31 12Z','#fff','stroke-width="1.6"')+T(-14.5,2,label.length>7?6.4:label.length>5?8:label.length>4?9.4:11,label,INK,'font-weight="700"')+L('M-36-22Q-10-44 13-20','#5c6873',2.4)+'</g>';
  const shards=()=>[['M-24 6L-14-8L-10 7Z'],['M-7 9L1-13L7 6Z'],['M10 8L15-5L24 5Z'],['M-17 13L-8 11L-10 18Z'],['M4 12L14 11L9 18Z'],['M-3-16L2-19L3-14Z']].map(a=>P(a[0],'#c9f0ff')).join('')+L('M0-6L2 2M-15-2L-13 3','#fff',2);
  const print=(x,y,r)=>G(x,y,.8,E(0,-5,5.4,8,'#7a4a22')+E(0,8,4,4.4,'#7a4a22'),r);
  function cctv(hair){
    const [b,f]=HAIR[hair]('#12302a');
    return R(166,48,60,50,'#39424c',4)+R(171,53,50,36,'#7fe0b4',2)+`<svg x="171" y="53" width="50" height="36" viewBox="10 0 100 90" preserveAspectRatio="xMidYMid slice"><g fill="#12302a" stroke="#12302a" stroke-width="2">${b.replace(/#e02f44|#fff9/g,'#12302a')}<path d="M38 50C37 22 83 22 82 50C83 72 73 85 60 85C47 85 37 72 38 50ZM50 76H70V92H50ZM18 104Q24 86 60 86T102 104Z"/>${f.replace(/#e02f44|#fff9|#0004|#0005|#0006/g,'#12302a')}</g></svg>`+
      L('M172 60H220M172 68H220M172 76H220M172 84H220','#ffffff30',1.2)+C(177,93.5,1.8,'#ff4d4d',NS)+T(203,96,6,'CAMERA 1','#dfe6ec','font-weight="700"');
  }

  /* ---------- the person behind the counter ---------- */
  function owner(o,mood){
    const up=mood==='panic';
    const arm=f=>`<g transform="${f?'translate(120 0) scale(-1 1)':''}">`+(up?P('M34 96Q10 88 2 54L14 48Q24 74 42 80Z',o.top)+P('M2 54L-2 40L10 36L14 48Z',o.skin)+P('M-3 40Q-12 30-8 27Q-4 28-3 32Q-6 18-2 17Q2 18 2 28Q4 15 8 17Q10 20 7 30Q14 24 15 28Q14 36 10 38Z',o.skin,'stroke-width="2"')
      :P('M34 92Q22 104 26 126L50 132L52 120L40 116Z',o.top)+C(54,126,6,o.skin))+'</g>';
    return `<g transform="translate(262 34) scale(.92)">${arm(0)}${arm(1)}<g transform="translate(60 88) scale(1.08) translate(-60 -88)">${head(o,mood)}</g>${P('M34 92Q60 78 86 92L92 150H28Z',o.top)}${P('M46 86L48 108H72L74 86L80 92V150H40V92Z',o.apron)}${L('M43 77Q48 89 60 90T77 77')}${up?L('M20 14L14 6M30 6L27-3M100 14L106 6M90 6L93-3','#1d1512',3):''}</g>`;
  }
  const papers=()=>[[242,60,-18],[256,34,24],[386,96,-12]].map(a=>G(a[0],a[1],.9,R(-8,-10,16,20,'#fff',1)+L('M-4-5H4M-4 0H4M-4 5H2','#8d99a5',1.4),a[2])).join('');

  function scene(c){
    const t=c.theme,ev=c.ev,happy=t.link;
    let s=R(-2,-2,404,154,t.wall)+(t.out?C(352,34,17,'#ffe27a')+P('M60 40q8-14 20-6q12-10 20 4q12 0 8 10H56q-6-6 4-8Z','#fff',NS)+P('M-2 118Q60 92 130 112T270 104T402 114V152H-2Z','#8ecb6e'):
      P('M-2-2H402V10H-2Z','#0001',NS)+[...Array(9)].map((_,i)=>R(i*50-2,0,25,150,'#ffffff18',0,NS)).join('')+R(-2,142,404,9,t.trim||'#8a5a34'));
    s+=FLOOR[t.floor](t.fl[0],t.fl[1]);
    if(!t.out)s+=shelf(4,50,136,3,t.shelf);
    else s+=[0,1,2,3,4,5,6,7].map(i=>P(`M${2+i*19} 152V100L${10+i*19} 90L${18+i*19} 100V152Z`,'#fffaf0')).join('')+R(0,112,154,6,'#fffaf0')+R(0,134,154,6,'#fffaf0');
    if(!t.out)s+=shelf(344,24,60,3,t.shelf,3);
    if(ev.cctv)s+=cctv(ev.cctv);else s+=bigThing[t.big]();
    // sign
    const w=Math.min(150,t.sign.length*10.5+26);s+=`<g transform="translate(${t.out?84:80} 26)">`+R(-w/2,-17,w,32,'#8a5320',3)+R(-w/2+4,-13,w-8,24,'#fff8e4',2)+T(0,5,15,t.sign,t.signC,'font-weight="700"')+'</g>';
    s+=owner(t.owner,happy?'happy':'panic');
    // counter
    s+=P('M236 132H402V214H236Z',t.counter)+P('M226 122H402V134H226Z','#d99a55')+R(248,144,64,60,'#0002',2)+R(322,144,74,60,'#0002',2)+
      (t.out?icon('bone',250,114,.9):G(252,106,1,P('M-16 16V2H12L18 16Z','#5c6873')+R(-12,-14,18,11,'#39424c',2)+R(-9,-11,12,5,'#9ff0c4',0,NS)+L('M-3-3V2')));
    s+=icon(t.shelf[1],385,112,.9)+(happy?'':papers());
    if(happy)s+=[[232,40],[250,70],[388,40],[236,92]].map(a=>P(`M${a[0]} ${a[1]}q-9-10-9-3t9 11q9-4 9-11t-9 3Z`,'#ff5d7d')).join('');
    // evidence
    if(ev.spill)s+=G(48,186,1,bucket(t.spill,ev.spill));
    if(ev.loot)s+=G(196,176,1,lootBox(t.box,ev.loot));
    if(ev.drop)s+=G(206,226,1.05,WEAR[ev.drop.k].floor(ev.drop.c),-6);
    if(ev.glass)s+=G(160,222,1,shards());
    if(ev.mud)s+=print(262,226,76)+print(288,238,82)+print(314,226,76)+print(342,238,84)+print(370,226,78);
    if(ev.scrap)s+=G(236,140,1,L('M-9-7L-2-3','#39424c',3.4)+P('M-3-5L13-2L9 5L15 10L7 13L8 21L0 16L-6 22L-6 11L-13 7L-6 3Z',ev.scrap)+L('M1 2L4 14M-3 5L-1 14','#0004',1.6));
    return `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
  }
  // where each piece of evidence sits, for hint circles: x, y, radius
  const SPOT={spill:[72,200,62],loot:[190,176,42],drop:[212,226,30],glass:[160,224,28],mud:[316,232,64],scrap:[238,146,23],cctv:[196,73,38]};
  window.PSArt={person,scene,SPOT,WEAR,HAIR:Object.keys(HAIR)};
})();
