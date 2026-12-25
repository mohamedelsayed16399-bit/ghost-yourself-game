// شبح نفسك — رسم إجرائي كامل بالكود (أوفلاين، بلا أصول خارجية)
// شخصيات مفصلية من أعلى (top-down) تواجه +x: رأس/جذع/ذراعان (عضد+ساعد+يد)/ساقان (فخذ+ساق+قدم)
// بإطارات مشي متعاكسة الطور، وأرضيات بملمس ودعائم وإضاءة لكل مرحلة.
(function(){
'use strict';
function rngf(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tex(scene,key,w,h,fn){
  if(scene.textures.exists(key))return key;
  const t=scene.textures.createCanvas(key,w,h),ctx=t.getContext();
  fn(ctx,w,h);t.refresh();return key;
}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,r,0,6.2832)}
function ell(c,x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,6.2832)}
function seg(c,x1,y1,x2,y2,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function poly(c,pts,fill,stroke,lw){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||2;c.stroke()}}
function grad(c,x1,y1,x2,y2,stops){const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
function rgrad(c,x,y,r,stops){const g=c.createRadialGradient(x,y,1,x,y,r);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}

// ---------- أطراف مفصلية ----------
function leg(c,side,swing,pal,armored){
  const hip=[-7,side*10],knee=[-19+swing*7,side*15],foot=[-33+swing*15,side*13];
  seg(c,hip[0],hip[1],knee[0],knee[1],14,pal.pants);
  seg(c,knee[0],knee[1],foot[0],foot[1],11,armored?pal.armor2:pal.pants);
  circ(c,knee[0],knee[1],6.5);c.fillStyle=armored?pal.armor:pal.pants;c.fill();
  c.save();c.translate(foot[0]+3,foot[1]);c.rotate(swing*.25);
  ell(c,0,0,11,6.5);c.fillStyle=pal.shoe;c.fill();
  ell(c,3,-1.5,6,3);c.fillStyle='rgba(255,255,255,.35)';c.fill();
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-10,3.5,20,3);c.restore();
}
function armSwing(c,side,swing,pal){
  const sh=[4,side*18],el=[-3-swing*8,side*30],ha=[5-swing*16,side*32];
  seg(c,sh[0],sh[1],el[0],el[1],13,pal.jacket);
  seg(c,el[0],el[1],ha[0],ha[1],10,pal.skin);
  circ(c,el[0],el[1],6);c.fillStyle=pal.jacket2||pal.jacket;c.fill();
  circ(c,ha[0],ha[1],6.5);c.fillStyle=pal.skin;c.fill();
  circ(c,ha[0]+2,ha[1]-2,2.5);c.fillStyle='rgba(255,255,255,.4)';c.fill();
}
function armReach(c,side,wave,sleeve,skin,claw){
  const sh=[6,side*17],el=[23,side*28+wave],ha=[39,side*21+wave*1.5];
  seg(c,sh[0],sh[1],el[0],el[1],13,sleeve);
  seg(c,el[0],el[1],ha[0],ha[1],10,skin);
  circ(c,el[0],el[1],6);c.fillStyle=sleeve;c.fill();
  circ(c,ha[0],ha[1],6.5);c.fillStyle=skin;c.fill();
  if(claw)for(let i=-1;i<=1;i++)seg(c,ha[0]+4,ha[1]+i*4,ha[0]+13,ha[1]+i*7,3,skin);
}
function torso(c,pal,opt){
  opt=opt||{};
  if(opt.cape){
    const w=Math.sin(opt.phase||0)*5;
    c.beginPath();c.moveTo(2,-20);c.bezierCurveTo(-30,-30,-48,-24+w,-56,-8+w);
    c.bezierCurveTo(-46,0,-50,10-w,-54,20-w);c.bezierCurveTo(-34,28,-12,26,2,20);c.closePath();
    c.fillStyle=grad(c,0,-24,-56,24,[[0,opt.cape],[1,opt.cape2||opt.cape]]);c.fill();
    c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;c.stroke();
    seg(c,-6,-14,-44,-8+w,3,'rgba(255,255,255,.18)');seg(c,-6,14,-44,10-w,3,'rgba(0,0,0,.25)');
  }
  if(opt.pack){
    rr(c,-34,-17,24,34,9);c.fillStyle=grad(c,-34,-17,-10,17,[[0,'#c98d4b'],[1,'#8a5a28']]);c.fill();
    c.strokeStyle='rgba(60,35,10,.6)';c.lineWidth=2;c.stroke();
    rr(c,-31,-13,15,26,6);c.fillStyle='#a8743a';c.fill();c.stroke();
    seg(c,-24,-13,-24,13,3,'rgba(60,35,10,.55)');
    circ(c,-17,0,4);c.fillStyle='#ffd36b';c.fill();
  }
  const rx=opt.big?30:27,ry=opt.big?26:22;
  ell(c,-1,0,rx,ry);c.fillStyle=grad(c,-rx,-ry,rx,ry,[[0,pal.jacket2||pal.jacket],[.55,pal.jacket],[1,pal.jacket2||pal.jacket]]);c.fill();
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;c.stroke();
  ell(c,7,0,rx*.66,ry*.74);c.fillStyle='rgba(255,255,255,.14)';c.fill();
  if(opt.shirt){poly(c,[[24,-9],[24,9],[2,0]],'#f4f1e8');poly(c,[[22,-3],[22,3],[6,0]],pal.accent||'#c22')}
  else if(opt.emblem){
    circ(c,9,0,11);c.fillStyle=grad(c,0,-11,18,11,[[0,'#ffe9a8'],[1,'#c9922a']]);c.fill();
    c.strokeStyle='rgba(90,55,0,.7)';c.lineWidth=2;c.stroke();
    poly(c,[[9,-7],[15,0],[9,7],[3,0]],opt.emblem,'rgba(255,255,255,.8)',1.5);
  }else{
    seg(c,-20,0,23,0,3,'rgba(0,0,0,.4)');
    for(let x=-16;x<22;x+=6){circ(c,x,0,1.4);c.fillStyle='rgba(255,255,255,.55)';c.fill()}
    rr(c,2,-15,13,9,3);c.fillStyle='rgba(0,0,0,.18)';c.fill();
    rr(c,2,6,13,9,3);c.fillStyle='rgba(0,0,0,.18)';c.fill();
  }
  // حزام
  c.save();ell(c,-1,0,rx,ry);c.clip();c.fillStyle='rgba(0,0,0,.32)';c.fillRect(-19,-ry,7,ry*2);
  c.fillStyle='#ffd36b';c.fillRect(-18,-4,5,8);c.restore();
  // كتفان
  [-1,1].forEach(s=>{
    circ(c,5,s*(ry-3),opt.big?14:10.5);
    c.fillStyle=grad(c,-4,s*(ry-13),14,s*(ry+7),[[0,pal.jacket],[1,pal.jacket2||pal.jacket]]);c.fill();
    c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;c.stroke();
    circ(c,2,s*(ry-7),3.5);c.fillStyle='rgba(255,255,255,.4)';c.fill();
  });
  if(opt.scarf){
    ell(c,13,0,10,15);c.strokeStyle=opt.scarf;c.lineWidth=7;c.stroke();
    c.beginPath();c.moveTo(6,10);c.quadraticCurveTo(-8,20+Math.sin(opt.phase||0)*4,-20,16+Math.sin(opt.phase||0)*6);
    c.lineWidth=8;c.strokeStyle=opt.scarf;c.lineCap='round';c.stroke();
    seg(c,6,10,-16,15+Math.sin(opt.phase||0)*6,3,'rgba(255,255,255,.35)');
  }
}
function head(c,pal,opt){
  opt=opt||{};
  circ(c,15,0,9.5);c.fillStyle=pal.skin2||pal.skin;c.fill();
  circ(c,19,-15,4.5);c.fillStyle=pal.skin;c.fill();
  circ(c,19,15,4.5);c.fillStyle=pal.skin;c.fill();
  circ(c,22,0,15.5);
  c.fillStyle=rgrad(c,28,-6,22,[[0,pal.skinL||pal.skin],[.6,pal.skin],[1,pal.skin2||pal.skin]]);c.fill();
  c.strokeStyle='rgba(90,45,20,.35)';c.lineWidth=1.6;c.stroke();
  // شعر يغطي الخلف والقمة، والوجه ظاهر من الأمام
  c.save();circ(c,22,0,15.5);c.clip();
  ell(c,13,0,14,16);c.fillStyle=grad(c,0,-16,26,16,[[0,pal.hairL||pal.hair],[1,pal.hair]]);c.fill();
  ell(c,27,-8,9,6,-.5);c.fillStyle=pal.hair;c.fill();
  ell(c,25,10,8,5,.6);c.fillStyle=pal.hair;c.fill();
  for(let i=0;i<4;i++){c.beginPath();c.arc(15,-9+i*6,11,-.7,.9);c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=2;c.stroke()}
  c.restore();
  if(opt.glasses){
    rr(c,26,-13,10,26,5);c.fillStyle='#101218';c.fill();
    seg(c,29,-10,34,4,3,'rgba(160,220,255,.65)');seg(c,29,3,33,11,2,'rgba(160,220,255,.4)');
  }else if(opt.zombie){
    circ(c,31,-6,3.4);c.fillStyle='#e8f2d8';c.fill();circ(c,32,-6,1.5);c.fillStyle='#1c2416';c.fill();
    circ(c,31,6,3);c.fillStyle='#ffd23a';c.fill();circ(c,32,6,1.4);c.fillStyle='#1c2416';c.fill();
    seg(c,27,-11,34,-9,2.5,'rgba(30,40,20,.8)');
    poly(c,[[35,-4],[38,-1],[35,1],[38,4],[34,6]],'#3a2a20');
    seg(c,24,11,30,14,2,'rgba(120,30,30,.8)');
  }else{
    [-1,1].forEach(s=>{
      ell(c,31,s*6,3.2,2.6);c.fillStyle='#fff';c.fill();
      circ(c,32,s*6,1.7);c.fillStyle=opt.eye||'#26303a';c.fill();
      circ(c,32.6,s*6-.6,.6);c.fillStyle='#fff';c.fill();
      seg(c,27,s*10.5,34,s*9,2.4,pal.hair);
      ell(c,29,s*11,3.4,2.2);c.fillStyle='rgba(255,120,110,.28)';c.fill();
    });
    c.beginPath();c.arc(34.5,0,3,-.9,.9);c.strokeStyle='rgba(120,60,40,.75)';c.lineWidth=1.8;c.stroke();
  }
}

// ---------- شخصيات ----------
const HERO={skin:'#f0ad7e',skinL:'#ffd2a8',skin2:'#cf8552',hair:'#4a2c17',hairL:'#7a4a26',jacket:'#11919e',jacket2:'#0a5f6b',pants:'#2b3a67',shoe:'#d93b3b',accent:'#ff9f2e'};
const ZOMB={skin:'#93c46d',skinL:'#b7dd93',skin2:'#6d9a4c',hair:'#2e4023',hairL:'#476335',jacket:'#846a92',jacket2:'#5c4768',pants:'#454138',shoe:'#24221e'};
const HIT={skin:'#e8a878',skinL:'#ffc79c',skin2:'#c07f4e',hair:'#14151c',hairL:'#33364a',jacket:'#3a3d52',jacket2:'#23242f',pants:'#2a2c3c',shoe:'#0c0c10',accent:'#c22430'};
const BOSSA={skin:'#e8a878',skinL:'#ffc79c',skin2:'#c07f4e',hair:'#5a3a1a',hairL:'#8a5c2c',jacket:'#9fb4c4',jacket2:'#5f7488',pants:'#4c5a6a',shoe:'#333c46',armor:'#b8c9d6',armor2:'#71859a'};
const BOSSB={skin:'#f2d7c4',skinL:'#fff0e2',skin2:'#d9ae92',hair:'#2a1440',hairL:'#4c2a6e',jacket:'#6a2a8a',jacket2:'#42185c',pants:'#33124a',shoe:'#1e0a2e'};
const GHOST_PALS=[
 ['#aeeaff','#2a7fb8','#e6fbff'],['#ffc2e8','#b83a8a','#fff0fa'],['#d8c2ff','#6a3ab8','#f4ecff'],
 ['#c2ffd8','#2a9a5c','#ecfff4'],['#ffe9a8','#b8862a','#fff8e2'],['#ffb89a','#b8542a','#fff0e8']];

function drawHero(c,phase){
  const s=Math.sin(phase),bob=Math.abs(Math.cos(phase))*2;
  c.translate(0,0);
  leg(c,-1,s,HERO);leg(c,1,-s,HERO);
  armSwing(c,-1,-s,HERO);
  torso(c,HERO,{pack:true,scarf:'#ff9f2e',phase});
  armSwing(c,1,s,HERO);
  head(c,HERO,{});
  if(bob>1.6){ell(c,-2,0,30,24);c.fillStyle='rgba(255,255,255,.05)';c.fill()}
}
function drawZombie(c,phase){
  const s=Math.sin(phase),w=Math.sin(phase*1.0)*4;
  leg(c,-1,s,ZOMB);leg(c,1,-s,ZOMB);
  armReach(c,-1,-w,'#846a92',ZOMB.skin,true);
  torso(c,ZOMB,{});
  // تمزقات
  poly(c,[[8,-14],[16,-8],[6,-4]],'rgba(20,16,24,.55)');
  poly(c,[[0,10],[10,15],[2,18]],'rgba(20,16,24,.5)');
  armReach(c,1,w,'#846a92',ZOMB.skin,true);
  head(c,ZOMB,{zombie:true});
}
function drawHitman(c,phase){
  const s=Math.sin(phase);
  leg(c,-1,s,HIT);leg(c,1,-s,HIT);
  armSwing(c,-1,-s,HIT);
  torso(c,HIT,{shirt:true});
  armSwing(c,1,s,HIT);
  head(c,HIT,{glasses:true});
}
function drawRobot(c,phase){
  const s=Math.sin(phase),w=Math.sin(phase)*3;
  // ساقا مكبس
  [-1,1].forEach(side=>{
    const sw=side<0?s:-s,hip=[-7,side*10],knee=[-19+sw*7,side*15],foot=[-33+sw*15,side*13];
    seg(c,hip[0],hip[1],knee[0],knee[1],14,'#4a5568');
    seg(c,knee[0],knee[1],foot[0],foot[1],8,'#aebfd2');
    circ(c,knee[0],knee[1],7);c.fillStyle='#7d90a8';c.fill();c.strokeStyle='#2c3646';c.lineWidth=2;c.stroke();
    rr(c,foot[0]-6,foot[1]-7,22,14,4);c.fillStyle='#39445a';c.fill();c.stroke();
  });
  // ذراعان مقسّمتان بمخالب
  [-1,1].forEach(side=>{
    const sh=[4,side*19],el=[14,side*31+(side<0?-w:w)],ha=[32,side*26+(side<0?-w:w)*1.4];
    if(side>0){/* الذراع القريبة تُرسم بعد الجذع */}
    seg(c,sh[0],sh[1],el[0],el[1],13,'#5a6a82');
    circ(c,el[0],el[1],7);c.fillStyle='#93a8c0';c.fill();c.strokeStyle='#2c3646';c.lineWidth=2;c.stroke();
    seg(c,el[0],el[1],ha[0],ha[1],10,'#7d90a8');
    for(let i=-1;i<=1;i++)seg(c,ha[0]+3,ha[1]+i*4,ha[0]+14,ha[1]+i*8,3.5,'#c7d6e8');
  });
  // جذع معدني
  rr(c,-27,-22,54,44,13);c.fillStyle=grad(c,-27,-22,27,22,[[0,'#8fa6bc'],[.5,'#5f748e'],[1,'#41546c']]);c.fill();
  c.strokeStyle='#263144';c.lineWidth=2.5;c.stroke();
  rr(c,-20,-16,34,32,9);c.fillStyle='rgba(255,255,255,.13)';c.fill();c.strokeStyle='rgba(20,30,46,.5)';c.lineWidth=1.6;c.stroke();
  seg(c,-20,0,14,0,2,'rgba(20,30,46,.45)');
  [-14,14].forEach(y=>{for(let x=-16;x<12;x+=7){circ(c,x,y,1.8);c.fillStyle='#d7e5f2';c.fill()}});
  circ(c,12,0,10);c.fillStyle=rgrad(c,12,0,10,[[0,'#eaffff'],[.45,'#4ae3ff'],[1,'#0a6a9a']]);c.fill();
  c.strokeStyle='#bffcff';c.lineWidth=2;c.stroke();
  [-1,1].forEach(side=>{circ(c,5,side*20,10);c.fillStyle=grad(c,-4,side*12,14,side*28,[[0,'#aebfd2'],[1,'#5a6a82']]);c.fill();c.strokeStyle='#263144';c.lineWidth=2;c.stroke()});
  // رأس قبة + قناع
  seg(c,10,0,-8,0,4,'#7d90a8');circ(c,-11,0,5);c.fillStyle='#ff4a5e';c.fill();
  circ(c,-12,-1.5,1.8);c.fillStyle='#fff';c.fill();
  rr(c,7,-17,32,34,12);c.fillStyle=grad(c,7,-17,39,17,[[0,'#b8cbde'],[.55,'#71859e'],[1,'#4a5c74']]);c.fill();
  c.strokeStyle='#263144';c.lineWidth=2.5;c.stroke();
  rr(c,23,-13,14,26,7);c.fillStyle='#0c1626';c.fill();
  [-1,1].forEach(side=>{circ(c,31,side*6.5,3.6);c.fillStyle='#4ae3ff';c.fill();circ(c,32,side*6.5-1,1.2);c.fillStyle='#fff';c.fill()});
  seg(c,14,-13,14,13,3,'rgba(20,30,46,.5)');
}
function drawBossA(c,phase){
  const s=Math.sin(phase),w=Math.sin(phase)*4;
  leg(c,-1,s,BOSSA,true);leg(c,1,-s,BOSSA,true);
  armReach(c,-1,-w,'#71859a',BOSSA.skin,false);
  torso(c,BOSSA,{big:true,cape:'#a81f35',cape2:'#5e0f1e',emblem:'#ffcf5a',phase});
  armReach(c,1,w,'#71859a',BOSSA.skin,false);
  // خوذة + ريشة
  c.beginPath();c.moveTo(14,0);c.bezierCurveTo(-6,-12,-26,-10+w,-42,-2+w);
  c.bezierCurveTo(-26,4,-8,8,12,5);c.closePath();
  c.fillStyle=grad(c,14,0,-42,0,[[0,'#ff7a3a'],[1,'#c22430']]);c.fill();
  circ(c,22,0,17);c.fillStyle=grad(c,6,-17,39,17,[[0,'#d3e2ee'],[.55,'#8fa6bc'],[1,'#5f7488']]);c.fill();
  c.strokeStyle='#39485c';c.lineWidth=2.5;c.stroke();
  c.beginPath();c.arc(22,0,12,-1.1,1.1);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.stroke();
  rr(c,29,-11,9,22,4);c.fillStyle='#141c28';c.fill();
  [-1,1].forEach(side=>{circ(c,34,side*5.5,2.6);c.fillStyle='#ffb03a';c.fill()});
  seg(c,22,-16,22,16,3,'rgba(57,72,92,.6)');
}
function drawBossB(c,phase){
  const s=Math.sin(phase),w=Math.sin(phase)*4;
  leg(c,-1,s,BOSSB);leg(c,1,-s,BOSSB);
  armReach(c,-1,-w,'#6a2a8a',BOSSB.skin,true);
  torso(c,BOSSB,{big:true,cape:'#3a1660',cape2:'#1c0836',emblem:'#bffcff',phase});
  armReach(c,1,w,'#6a2a8a',BOSSB.skin,true);
  head(c,BOSSB,{eye:'#8a2be2'});
  // تاج مرايا
  circ(c,19,0,16.5);c.strokeStyle='#e8b83a';c.lineWidth=5;c.stroke();
  for(let i=0;i<8;i++){const a=i/8*6.2832,x=19+Math.cos(a)*17,y=Math.sin(a)*17;
    poly(c,[[x-4,y-4],[x+7,y],[x-4,y+4]],'#ffd95e','#a8741a',1.2);
    circ(c,19+Math.cos(a)*16.5,Math.sin(a)*16.5,2.4);c.fillStyle=i%2?'#ff7ad9':'#4ae3ff';c.fill()}
}
function drawGhost(c,phase,pal){
  const w=Math.sin(phase)*4,w2=Math.sin(phase+2)*5;
  // هالة داخلية
  ell(c,-4,0,46,34);c.fillStyle=rgrad(c,-4,0,46,[[0,pal[0]+'55'],[1,pal[0]+'00']]);c.fill();
  // عباءة شبحية بذيل مموّج
  c.beginPath();
  c.moveTo(26,-13);
  c.bezierCurveTo(10,-27,-14,-27,-30,-16+w2*.4);
  c.bezierCurveTo(-44,-8+w,-38,0,-48,4+w2);
  c.bezierCurveTo(-36,8,-44,14+w,-30,17);
  c.bezierCurveTo(-14,27,10,27,26,13);
  c.bezierCurveTo(34,5,34,-5,26,-13);
  c.closePath();
  c.fillStyle=grad(c,34,-24,-48,24,[[0,pal[2]],[.45,pal[0]],[1,pal[1]]]);
  c.globalAlpha=.92;c.fill();c.globalAlpha=1;
  c.strokeStyle=pal[2];c.lineWidth=2.5;c.stroke();
  // طيّات داخلية
  for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(18,i*7);c.bezierCurveTo(-4,i*9+w,-22,i*8-w,-38,i*6+w2);
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2.5;c.stroke()}
  ell(c,2,0,17,13);c.fillStyle='rgba(255,255,255,.35)';c.fill();
  // ذراعان ممدودتان بمخالب ضوئية
  armReach(c,-1,-w,pal[1],pal[0],true);
  armReach(c,1,w,pal[1],pal[0],true);
  // رأس شاحب
  circ(c,24,0,16);c.fillStyle=rgrad(c,30,-6,22,[[0,'#ffffff'],[.6,pal[2]],[1,pal[0]]]);c.fill();
  c.strokeStyle=pal[2];c.lineWidth=2;c.stroke();
  // خصل شعر/هود
  c.save();circ(c,24,0,16);c.clip();
  ell(c,14,0,13,16);c.fillStyle=pal[1]+'cc';c.fill();
  ell(c,28,-9,8,5,-.5);c.fillStyle=pal[1]+'aa';c.fill();
  c.restore();
  [-1,1].forEach(s=>{
    ell(c,33,s*6,4,5);c.fillStyle='#14102a';c.fill();
    circ(c,34,s*6,1.8);c.fillStyle=pal[2];c.fill();
  });
  ell(c,36.5,0,2.6,3.6);c.fillStyle='#14102a';c.fill();
  ell(c,30,-11,3.4,2.2);c.fillStyle=pal[0]+'88';c.fill();
  ell(c,30,11,3.4,2.2);c.fillStyle=pal[0]+'88';c.fill();
}

// ---------- عناصر ----------
function drawGem(c){
  c.translate(48,48);
  ell(c,0,0,40,40);c.fillStyle=rgrad(c,0,0,40,[[0,'rgba(120,230,255,.5)'],[1,'rgba(120,230,255,0)']]);c.fill();
  poly(c,[[0,-34],[24,-10],[0,36],[-24,-10]],grad(c,-24,-34,24,36,[[0,'#bffcff'],[.5,'#35c8f2'],[1,'#0a6ab8']]),'#dffaff',2.5);
  poly(c,[[0,-34],[24,-10],[0,-6]],'rgba(255,255,255,.75)');
  poly(c,[[0,-34],[-24,-10],[0,-6]],'rgba(255,255,255,.35)');
  poly(c,[[0,-6],[24,-10],[0,36]],'rgba(10,80,160,.35)');
  poly(c,[[0,-6],[-24,-10],[0,36]],'rgba(255,255,255,.12)');
  seg(c,-24,-10,24,-10,2,'rgba(255,255,255,.8)');
  // بريق
  poly(c,[[14,-30],[17,-19],[28,-16],[17,-13],[14,-2],[11,-13],[0,-16],[11,-19]],'#ffffff');
}
function drawSaw(c){
  c.translate(48,48);
  ell(c,0,0,45,45);c.fillStyle=rgrad(c,0,0,45,[[0,'rgba(255,120,80,.35)'],[1,'rgba(255,120,80,0)']]);c.fill();
  const pts=[];for(let i=0;i<36;i++){const r=i%2?31:42,a=i/36*6.2832;pts.push([Math.cos(a)*r,Math.sin(a)*r])}
  poly(c,pts,grad(c,-42,-42,42,42,[[0,'#f2f6fa'],[.55,'#aebfd2'],[1,'#66788e']]),'#39485c',2);
  circ(c,0,0,27);c.fillStyle=grad(c,-27,-27,27,27,[[0,'#d7e5f2'],[1,'#7d90a8']]);c.fill();
  c.strokeStyle='#39485c';c.lineWidth=2;c.stroke();
  for(let i=0;i<6;i++){const a=i/6*6.2832;circ(c,Math.cos(a)*18,Math.sin(a)*18,4);c.fillStyle='#4a5c74';c.fill();
    circ(c,Math.cos(a)*18-1,Math.sin(a)*18-1,1.4);c.fillStyle='#e8f2fa';c.fill()}
  circ(c,0,0,11);c.fillStyle=grad(c,-11,-11,11,11,[[0,'#ff9a7a'],[1,'#c22e1e']]);c.fill();
  c.strokeStyle='#6e1408';c.lineWidth=2;c.stroke();
  circ(c,0,0,4);c.fillStyle='#39485c';c.fill();
}
function drawBush(c){
  c.translate(64,64);
  ell(c,2,26,46,16);c.fillStyle='rgba(0,0,0,.28)';c.fill();
  const R=rngf(77),blobs=[];
  for(let i=0;i<26;i++){const a=R()*6.28,d=R()*30;blobs.push([Math.cos(a)*d,Math.sin(a)*d*.82-4,15+R()*17])}
  blobs.sort((a,b)=>a[1]-b[1]).forEach(b=>{
    circ(c,b[0],b[1],b[2]);
    c.fillStyle=rgrad(c,b[0]-b[2]*.3,b[1]-b[2]*.35,b[2]*1.25,[[0,'#5ec46a'],[.6,'#2f8a3e'],[1,'#1c5c2a']]);c.fill();
  });
  for(let i=0;i<40;i++){const a=R()*6.28,d=R()*40,x=Math.cos(a)*d,y=Math.sin(a)*d*.82-6;
    ell(c,x,y,5,2.6,a);c.fillStyle=R()>.5?'rgba(160,240,170,.5)':'rgba(20,70,30,.45)';c.fill()}
  for(let i=0;i<9;i++){const a=R()*6.28,d=8+R()*32,x=Math.cos(a)*d,y=Math.sin(a)*d*.8-4;
    circ(c,x,y,3.6);c.fillStyle='#e83a5e';c.fill();circ(c,x-1,y-1,1.3);c.fillStyle='#ffd2dc';c.fill()}
}
function drawCrate(c,dark){
  c.translate(64,64);
  ell(c,3,30,48,15);c.fillStyle='rgba(0,0,0,.3)';c.fill();
  const base=dark?'#8a5f30':'#b07c3e',light=dark?'#a8743a':'#c98d4b',deep=dark?'#5e3f1c':'#7a5326';
  rr(c,-46,-46,92,92,7);c.fillStyle=grad(c,-46,-46,46,46,[[0,light],[1,base]]);c.fill();
  c.strokeStyle=deep;c.lineWidth=3;c.stroke();
  for(let i=0;i<4;i++){const y=-46+i*23;
    c.fillStyle=i%2?'rgba(0,0,0,.07)':'rgba(255,255,255,.06)';c.fillRect(-44,y+2,88,20);
    seg(c,-44,y+23,44,y+23,2.5,deep);
    for(let j=0;j<3;j++)seg(c,-36+j*30,y+8+((i+j)%3)*4,-12+j*30,y+9+((i+j)%3)*4,1.4,'rgba(90,55,20,.4)');
  }
  // إطار وقطر
  c.strokeStyle=deep;c.lineWidth=11;c.strokeRect(-40,-40,80,80);
  seg(c,-40,-40,40,40,10,deep);seg(c,-40,-40,40,40,4,'rgba(255,255,255,.14)');
  c.strokeStyle='rgba(255,230,190,.35)';c.lineWidth=2;c.strokeRect(-46,-46,92,92);
  [[-40,-40],[40,-40],[-40,40],[40,40]].forEach(p=>{circ(c,p[0],p[1],4);c.fillStyle='#4a4f58';c.fill();circ(c,p[0]-1,p[1]-1,1.5);c.fillStyle='#cfd6de';c.fill()});
  if(dark){circ(c,0,0,13);c.fillStyle='rgba(255,211,107,.9)';c.fill();
    poly(c,[[0,-10],[3,-3],[10,-3],[4.5,1.5],[6.5,9],[0,4.5],[-6.5,9],[-4.5,1.5],[-10,-3],[-3,-3]],'#7a4a00')}
}
function drawStone(c){
  c.translate(64,64);
  ell(c,3,28,48,15);c.fillStyle='rgba(0,0,0,.3)';c.fill();
  poly(c,[[-44,26],[-40,-8],[-18,-38],[16,-44],[42,-16],[46,24],[18,38],[-20,38]],
    grad(c,-44,-44,46,38,[[0,'#c3ccd6'],[.55,'#8b98a8'],[1,'#5c6a7a']]),'#39434f',2.5);
  poly(c,[[-18,-38],[16,-44],[10,-8],[-24,-2]],'rgba(255,255,255,.38)');
  poly(c,[[16,-44],[42,-16],[18,10],[10,-8]],'rgba(255,255,255,.14)');
  poly(c,[[-40,-8],[-24,-2],[-14,34],[-44,26]],'rgba(0,0,0,.16)');
  poly(c,[[18,10],[46,24],[18,38],[-14,34]],'rgba(0,0,0,.22)');
  seg(c,-8,-30,2,-8,2,'rgba(40,50,62,.65)');seg(c,2,-8,-6,14,2,'rgba(40,50,62,.55)');
  seg(c,24,-24,18,-2,1.8,'rgba(40,50,62,.5)');
  const R=rngf(31);
  for(let i=0;i<12;i++){ell(c,-34+R()*68,14+R()*20,6+R()*7,3.5+R()*3,R());c.fillStyle='rgba(70,150,80,.55)';c.fill()}
  for(let i=0;i<16;i++){circ(c,-38+R()*76,-34+R()*66,1.6);c.fillStyle='rgba(255,255,255,.5)';c.fill()}
}

// ---------- دعائم بيئة ----------
function propBase(c){ell(c,0,52,34,11);c.fillStyle='rgba(0,0,0,.3)';c.fill()}
const PROPS={
 pine(c){c.translate(64,64);propBase(c);
   rr(c,-6,18,12,36,4);c.fillStyle='#6a4423';c.fill();
   [[-40,34,0],[ -34,8,0],[-27,-18,0]].forEach((L,i)=>{
     poly(c,[[-L[0]*-1,L[1]],[L[0]*-1,L[1]],[0,L[1]-52]],grad(c,0,L[1]-52,0,L[1],[[0,'#2f8a4e'],[1,'#17452a']]),'rgba(10,40,20,.6)',2);
   });
   for(let i=0;i<26;i++){const y=-52+((i*37)%92),w=8+((i*53)%30);
     seg(c,-w,y,w*.7,y+7,2,'rgba(140,230,160,.35)')}},
 cactus(c){c.translate(64,64);propBase(c);
   const g=grad(c,-16,0,16,0,[[0,'#2f9a5c'],[.5,'#57c47e'],[1,'#1f7040']]);
   rr(c,-15,-52,30,104,15);c.fillStyle=g;c.fill();c.strokeStyle='#14532e';c.lineWidth=2.5;c.stroke();
   rr(c,-40,-22,16,42,8);c.fillStyle=g;c.fill();c.stroke();
   rr(c,-40,-22,30,15,7);c.fillStyle=g;c.fill();
   rr(c,25,-34,16,48,8);c.fillStyle=g;c.fill();c.stroke();
   rr(c,10,-34,30,15,7);c.fillStyle=g;c.fill();
   for(let y=-44;y<46;y+=12)for(let x=-8;x<=8;x+=8){circ(c,x,y,1.5);c.fillStyle='rgba(255,255,240,.8)';c.fill()}
   circ(c,0,-54,7);c.fillStyle='#ff7ab0';c.fill();circ(c,0,-54,3);c.fillStyle='#ffd36b';c.fill()},
 torch(c){c.translate(64,64);propBase(c);
   ell(c,0,-38,42,42);c.fillStyle=rgrad(c,0,-38,42,[[0,'rgba(255,180,70,.55)'],[1,'rgba(255,140,40,0)']]);c.fill();
   seg(c,0,52,0,-16,9,'#5e3f1c');seg(c,-3,52,-3,-16,3,'rgba(255,220,170,.4)');
   poly(c,[[-17,-14],[17,-14],[9,2],[-9,2]],'#39434f','#1c232e',2);
   c.beginPath();c.moveTo(0,-62);c.bezierCurveTo(15,-42,13,-24,0,-15);c.bezierCurveTo(-13,-24,-15,-42,0,-62);
   c.fillStyle=grad(c,0,-62,0,-14,[[0,'#ffd95e'],[.55,'#ff8a2a'],[1,'#e83a1e']]);c.fill();
   c.beginPath();c.moveTo(0,-46);c.bezierCurveTo(8,-34,7,-23,0,-18);c.bezierCurveTo(-7,-23,-8,-34,0,-46);
   c.fillStyle='#fff3b0';c.fill()},
 crystal(c){c.translate(64,64);propBase(c);
   ell(c,0,6,44,36);c.fillStyle=rgrad(c,0,6,44,[[0,'rgba(150,110,255,.45)'],[1,'rgba(150,110,255,0)']]);c.fill();
   [[-26,34,-8,-30],[2,38,10,-56],[26,34,34,-18]].forEach(s=>{
     poly(c,[[s[0]-13,s[1]],[s[2],s[3]],[s[0]+15,s[1]]],grad(c,s[0],s[3],s[0],s[1],[[0,'#d8c2ff'],[.55,'#8a5ae8'],[1,'#4a2a9a']]),'#e6dcff',2);
     poly(c,[[s[2],s[3]],[s[0]+15,s[1]],[s[0]+2,s[1]]],'rgba(255,255,255,.35)');
   });
   poly(c,[[-2,-66],[1,-56],[9,-53],[1,-50],[-2,-40],[-5,-50],[-13,-53],[-5,-56]],'#fff')},
 pillar(c){c.translate(64,64);propBase(c);
   rr(c,-24,-58,48,14,3);c.fillStyle=grad(c,-24,0,24,0,[[0,'#8b98a8'],[.5,'#c3ccd6'],[1,'#66788e']]);c.fill();c.strokeStyle='#39434f';c.lineWidth=2;c.stroke();
   rr(c,-17,-46,34,88,4);c.fillStyle=grad(c,-17,0,17,0,[[0,'#77879a'],[.45,'#c9d4e0'],[1,'#5c6c80']]);c.fill();c.stroke();
   [-9,0,9].forEach(x=>seg(c,x,-42,x,38,2.5,'rgba(57,67,79,.45)'));
   rr(c,-24,40,48,14,3);c.fillStyle=grad(c,-24,0,24,0,[[0,'#8b98a8'],[.5,'#c3ccd6'],[1,'#66788e']]);c.fill();c.stroke();
   c.fillStyle='#e8b83a';c.fillRect(-24,-44,48,4);c.fillRect(-24,38,48,4);
   seg(c,-12,-30,-4,-6,1.8,'rgba(40,50,62,.6)');seg(c,8,4,2,28,1.8,'rgba(40,50,62,.5)')},
 reed(c){c.translate(64,64);propBase(c);
   const R=rngf(9);
   for(let i=0;i<9;i++){const x=-30+i*7.5,h=58+R()*42,b=(R()-.5)*22;
     c.beginPath();c.moveTo(x,52);c.quadraticCurveTo(x+b*.3,52-h*.6,x+b,52-h);
     c.strokeStyle=i%2?'#2f8a4e':'#57b06a';c.lineWidth=4;c.lineCap='round';c.stroke();
     if(i%3===0){ell(c,x+b,52-h-6,5,13,b*.02);c.fillStyle='#7a4a26';c.fill()}}
   ell(c,0,50,38,9);c.fillStyle='rgba(90,190,220,.4)';c.fill()},
 mushroom(c){c.translate(64,64);propBase(c);
   [[-24,20,26],[8,8,38],[30,26,20]].forEach(m=>{
     rr(c,m[0]-7,m[1],14,34,6);c.fillStyle=grad(c,m[0]-7,0,m[0]+7,0,[[0,'#d9c8ae'],[1,'#a89070']]);c.fill();
     c.beginPath();c.arc(m[0],m[1]+4,m[2],Math.PI,0);c.closePath();
     c.fillStyle=grad(c,m[0]-m[2],m[1]-m[2],m[0]+m[2],m[1],[[0,'#ff8a9a'],[.55,'#d93b5e'],[1,'#8a1e3a']]);c.fill();
     c.strokeStyle='rgba(90,10,30,.5)';c.lineWidth=2;c.stroke();
     [[-12,-12],[6,-18],[14,-6],[-2,-8]].forEach(s=>{circ(c,m[0]+s[0]*m[2]/30,m[1]+s[1]*m[2]/30,3.4);c.fillStyle='rgba(255,245,230,.9)';c.fill()});
   })},
 deadTree(c){c.translate(64,64);propBase(c);
   c.beginPath();c.moveTo(-11,54);c.quadraticCurveTo(-6,0,-3,-34);c.lineTo(5,-34);c.quadraticCurveTo(8,4,12,54);c.closePath();
   c.fillStyle=grad(c,-11,0,12,0,[[0,'#4a3626'],[.5,'#6e5138'],[1,'#33241a']]);c.fill();
   [[-2,-30,-36,-58],[-1,-26,30,-62],[0,-18,-44,-34],[2,-14,42,-28],[-2,-34,-10,-64]].forEach(b=>{
     c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo((b[0]+b[2])/2,(b[1]+b[3])/2-6,b[2],b[3]);
     c.strokeStyle='#4a3626';c.lineWidth=6;c.lineCap='round';c.stroke();
     seg(c,b[2],b[3],b[2]+(b[2]<0?-10:10),b[3]-12,3.5,'#4a3626');
   });
   ell(c,-30,-52,16,8);c.fillStyle='rgba(180,160,220,.22)';c.fill();
   ell(c,30,-58,18,9);c.fillStyle='rgba(180,160,220,.18)';c.fill()},
 lantern(c){c.translate(64,64);propBase(c);
   ell(c,14,-30,40,40);c.fillStyle=rgrad(c,14,-30,40,[[0,'rgba(255,220,130,.55)'],[1,'rgba(255,200,90,0)']]);c.fill();
   seg(c,-12,54,-12,-52,8,'#39434f');seg(c,-12,-52,18,-52,7,'#39434f');
   seg(c,16,-52,16,-44,3,'#222a34');
   rr(c,2,-44,28,36,5);c.fillStyle=grad(c,2,-44,30,-8,[[0,'#ffe9a8'],[1,'#e8a83a']]);c.fill();
   c.strokeStyle='#5e3f10';c.lineWidth=3;c.stroke();
   seg(c,16,-44,16,-8,2.5,'rgba(94,63,16,.7)');seg(c,2,-26,30,-26,2.5,'rgba(94,63,16,.7)');
   poly(c,[[-2,-44],[34,-44],[16,-56]],'#39434f')},
 shard(c){c.translate(64,64);propBase(c);
   ell(c,0,0,42,42);c.fillStyle=rgrad(c,0,0,42,[[0,'rgba(190,240,255,.4)'],[1,'rgba(190,240,255,0)']]);c.fill();
   [[-24,40,-34,-26],[0,44,4,-58],[26,40,36,-14]].forEach(s=>{
     poly(c,[[s[0]-14,s[1]],[s[2],s[3]],[s[0]+16,s[1]]],
       grad(c,s[0]-14,s[3],s[0]+16,s[1],[[0,'#ffffff'],[.45,'#aee6ff'],[.7,'#6a8aff'],[1,'#d8c2ff']]),'#e8b83a',2.5);
     seg(c,s[2],s[3],s[0]+2,s[1],2,'rgba(255,255,255,.85)');
   })},
 iceSpike(c){c.translate(64,64);propBase(c);
   [[-24,40,-32,-30],[0,44,2,-60],[26,40,36,-18]].forEach(s=>{
     poly(c,[[s[0]-15,s[1]],[s[2],s[3]],[s[0]+17,s[1]]],
       grad(c,s[0],s[3],s[0],s[1],[[0,'rgba(240,252,255,.96)'],[.55,'rgba(140,210,245,.9)'],[1,'rgba(70,140,210,.92)']]),'#dff4ff',2);
     poly(c,[[s[2],s[3]],[s[0]+17,s[1]],[s[0]+2,s[1]]],'rgba(255,255,255,.4)');
   })},
 rockSpike(c){c.translate(64,64);propBase(c);
   poly(c,[[-40,44],[-30,-16],[-6,-54],[18,-30],[38,6],[42,44]],
     grad(c,-40,-54,42,44,[[0,'#6e5a52'],[.55,'#463631'],[1,'#2a1e1a']]),'#1a1210',2.5);
   poly(c,[[-6,-54],[18,-30],[4,6],[-14,-8]],'rgba(255,255,255,.14)');
   seg(c,-14,-24,-2,8,3.5,'#ff7a2a');seg(c,-2,8,8,34,3,'#ffb03a');seg(c,-2,8,-18,26,2.5,'#ff5a1e');
   ell(c,0,10,30,34);c.fillStyle=rgrad(c,0,10,34,[[0,'rgba(255,122,42,.28)'],[1,'rgba(255,122,42,0)']]);c.fill()},
 shell(c){c.translate(64,64);propBase(c);
   // نجمة بحر
   c.save();c.translate(-18,18);c.rotate(.4);
   for(let i=0;i<5;i++){c.save();c.rotate(i/5*6.2832);ell(c,0,-17,8,19);c.fillStyle=grad(c,0,-36,0,0,[[0,'#ffb03a'],[1,'#e86a2a']]);c.fill();c.restore()}
   circ(c,0,0,11);c.fillStyle='#ff9a4a';c.fill();
   for(let i=0;i<10;i++){circ(c,Math.cos(i*2.4)*16,Math.sin(i*2.4)*16,2);c.fillStyle='rgba(255,240,210,.85)';c.fill()}
   c.restore();
   // صدفة حلزونية
   circ(c,26,8,24);c.fillStyle=grad(c,4,-14,50,32,[[0,'#ffe2ec'],[1,'#e88ab0']]);c.fill();
   c.strokeStyle='#b85a84';c.lineWidth=2.5;c.stroke();
   [17,11,6].forEach(r=>{c.beginPath();c.arc(26,8,r,.4,5.4);c.strokeStyle='rgba(184,90,132,.7)';c.lineWidth=2.5;c.stroke()});
   poly(c,[[8,26],[44,26],[26,44]],'#f2b8ce','#b85a84',2)},
 flowerTuft(c){c.translate(64,64);propBase(c);
   const R=rngf(55);
   for(let i=0;i<34;i++){const x=-38+R()*76,h=26+R()*36;
     c.beginPath();c.moveTo(x,50);c.quadraticCurveTo(x+(R()-.5)*14,50-h*.6,x+(R()-.5)*22,50-h);
     c.strokeStyle=R()>.5?'#2f9a4e':'#57c46a';c.lineWidth=3.5;c.lineCap='round';c.stroke()}
   const cols=['#ff7ab0','#ffd36b','#ffffff','#b892ff','#ff9a6b'];
   for(let i=0;i<11;i++){const x=-34+R()*68,y=6+R()*34,col=cols[i%5];
     for(let p=0;p<5;p++){const a=p/5*6.2832;circ(c,x+Math.cos(a)*6,y+Math.sin(a)*6,5);c.fillStyle=col;c.fill()}
     circ(c,x,y,4);c.fillStyle='#ffdf6b';c.fill()}
 }
};

// ---------- أرضيات المراحل ----------
const THEMES=[
 {name:'garden',top:'#3aa655',bot:'#1e6b2e',path:'rgba(160,120,70,.30)',frame:'#6a4a26',frame2:'#4c3318',trim:'#ffd36b',dust:0xd8f0c8,light:0xfff2b0,props:['pine','flowerTuft','lantern'],obsTint:0xffffff},
 {name:'desert',top:'#ecc97e',bot:'#c09448',path:'rgba(150,105,50,.32)',frame:'#9a6f34',frame2:'#6e4e20',trim:'#ffe2a0',dust:0xf2ddae,light:0xffe9b0,props:['cactus','rockSpike','cactus'],obsTint:0xffe8c8},
 {name:'forest',top:'#276b3e',bot:'#0f3a20',path:'rgba(110,80,45,.30)',frame:'#4c3318',frame2:'#2e1e0e',trim:'#a8e6b0',dust:0xb8d8ae,light:0xd8ffb0,props:['pine','mushroom','lantern'],obsTint:0xd8ecd8},
 {name:'ice',top:'#cdeffb',bot:'#7fb6dc',path:'rgba(255,255,255,.38)',frame:'#5c86aa',frame2:'#3c5c7c',trim:'#ffffff',dust:0xffffff,light:0xeaf8ff,props:['iceSpike','pine','iceSpike'],obsTint:0xeaf6ff},
 {name:'castle',top:'#55456a',bot:'#2e223e',path:'rgba(150,35,70,.42)',frame:'#3a2e4c',frame2:'#211832',trim:'#e8b83a',dust:0xd8c8e8,light:0xffc98a,props:['torch','pillar','torch'],obsTint:0xe2d8f0},
 {name:'beach',top:'#f4dd9e',bot:'#e0ba72',path:'rgba(190,150,90,.30)',frame:'#a8844c',frame2:'#755c30',trim:'#bffcff',dust:0xfff0c8,light:0xfff6d8,props:['shell','reed','shell'],obsTint:0xfff2d8},
 {name:'cave',top:'#342a5e',bot:'#171233',path:'rgba(110,90,200,.26)',frame:'#241c46',frame2:'#120c2a',trim:'#9a8aff',dust:0xc8bcf2,light:0xa894ff,props:['crystal','rockSpike','crystal'],obsTint:0xd8d0ff},
 {name:'swamp',top:'#4a702c',bot:'#263f16',path:'rgba(70,90,40,.34)',frame:'#3c4c20',frame2:'#222e10',trim:'#c8e88a',dust:0xd8e8ae,light:0xe8ffb0,props:['reed','mushroom','deadTree'],obsTint:0xe4f0cc},
 {name:'volcano',top:'#55281a',bot:'#2a120b',path:'rgba(30,16,12,.45)',frame:'#38201a',frame2:'#1e0f0a',trim:'#ff8a3a',dust:0xffc8a0,light:0xff9a5a,props:['rockSpike','torch','rockSpike'],obsTint:0xffdcc8},
 {name:'mirror',top:'#452a66',bot:'#211335',path:'rgba(232,184,58,.20)',frame:'#2e1c48',frame2:'#180c2c',trim:'#ffd95e',dust:0xe8dcff,light:0xd8c2ff,props:['pillar','shard','torch'],obsTint:0xeee4ff},
 {name:'shadow',top:'#2c1a42',bot:'#120a20',path:'rgba(90,60,160,.28)',frame:'#1e1232',frame2:'#0e071c',trim:'#b892ff',dust:0xc8b4e8,light:0xa87aff,props:['deadTree','lantern','shard'],obsTint:0xded2f2}
];
function groundDetails(c,th,R,W,H,PAD){
  const inField=()=> [PAD+16+R()*(W-2*PAD-32), PAD+16+R()*(H-2*PAD-32)];
  const n=th.name;
  if(n==='garden'||n==='forest'||n==='swamp'){
    for(let i=0;i<520;i++){const p=inField(),h=7+R()*11;
      seg(c,p[0],p[1],p[0]+(R()-.5)*6,p[1]-h,2,R()>.5?'rgba(140,240,160,.34)':'rgba(16,70,30,.4)')}
  }
  if(n==='garden'){
    const cols=['#ff7ab0','#ffd36b','#fff','#b892ff'];
    for(let i=0;i<64;i++){const p=inField(),col=cols[i%4];
      for(let q=0;q<5;q++){const a=q/5*6.2832;circ(c,p[0]+Math.cos(a)*4,p[1]+Math.sin(a)*4,3.4);c.fillStyle=col;c.fill()}
      circ(c,p[0],p[1],2.6);c.fillStyle='#ffdf6b';c.fill()}
    for(let i=0;i<26;i++){const p=inField();ell(c,p[0],p[1],9,5,R()*3);c.fillStyle='rgba(90,190,110,.5)';c.fill()}
  }
  if(n==='forest'){
    for(let i=0;i<150;i++){const p=inField();ell(c,p[0],p[1],7+R()*8,3.5+R()*4,R()*3);
      c.fillStyle=['rgba(160,110,50,.4)','rgba(90,140,60,.4)','rgba(60,90,40,.45)'][i%3];c.fill()}
    for(let i=0;i<16;i++){const p=inField();
      seg(c,p[0]-16,p[1],p[0]+16,p[1]+(R()-.5)*14,5,'rgba(80,55,30,.55)')}
  }
  if(n==='desert'||n==='beach'){
    for(let i=0;i<44;i++){const p=inField();
      c.beginPath();c.arc(p[0],p[1],22+R()*46,Math.PI*1.08,Math.PI*1.72);
      c.strokeStyle='rgba(160,115,55,.4)';c.lineWidth=3;c.stroke();
      c.beginPath();c.arc(p[0],p[1]-5,22+R()*46,Math.PI*1.12,Math.PI*1.68);
      c.strokeStyle='rgba(255,240,200,.45)';c.lineWidth=2;c.stroke()}
    for(let i=0;i<40;i++){const p=inField();ell(c,p[0],p[1],4+R()*6,3+R()*3,R()*3);
      c.fillStyle='rgba(140,110,80,.5)';c.fill()}
  }
  if(n==='beach'){
    // ماء في الأعلى مع رغوة
    const wg=grad(c,0,0,0,190,[[0,'rgba(40,160,220,.92)'],[1,'rgba(90,210,240,.55)']]);
    c.fillStyle=wg;c.fillRect(PAD,PAD,W-2*PAD,118);
    for(let i=0;i<26;i++){const x=PAD+R()*(W-2*PAD),y=PAD+8+R()*104;
      c.beginPath();c.arc(x,y,10+R()*22,Math.PI*.1,Math.PI*.9);
      c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2.5;c.stroke()}
    c.beginPath();for(let x=PAD;x<=W-PAD;x+=12){const y=PAD+118+Math.sin(x/34)*7;x===PAD?c.moveTo(x,y):c.lineTo(x,y)}
    c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=5;c.stroke();
    for(let i=0;i<18;i++){const p=inField();if(p[1]<PAD+150)continue;
      circ(c,p[0],p[1],5);c.fillStyle='rgba(255,200,220,.85)';c.fill();
      c.beginPath();c.arc(p[0],p[1],3,.4,5.4);c.strokeStyle='rgba(184,90,132,.8)';c.lineWidth=1.6;c.stroke()}
  }
  if(n==='ice'){
    for(let i=0;i<30;i++){let p=inField();c.beginPath();c.moveTo(p[0],p[1]);
      for(let s=0;s<5;s++){p=[p[0]+(R()-.5)*90,p[1]+(R()-.5)*70];c.lineTo(p[0],p[1])}
      c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.stroke();
      c.strokeStyle='rgba(90,160,220,.4)';c.lineWidth=4;c.stroke()}
    for(let i=0;i<90;i++){const p=inField();poly(c,[[p[0],p[1]-4],[p[0]+1.6,p[1]],[p[0],p[1]+4],[p[0]-1.6,p[1]]],'rgba(255,255,255,.95)')}
    for(let i=0;i<22;i++){const p=inField();ell(c,p[0],p[1],26+R()*40,12+R()*16,R()*3);
      c.fillStyle='rgba(120,190,240,.28)';c.fill()}
  }
  if(n==='castle'||n==='mirror'){
    const ts=60;
    for(let y=PAD;y<H-PAD;y+=ts)for(let x=PAD;x<W-PAD;x+=ts){
      const odd=((x+y)/ts)%2===0;
      c.fillStyle=n==='mirror'?(odd?'rgba(255,255,255,.10)':'rgba(0,0,0,.16)'):(odd?'rgba(255,255,255,.05)':'rgba(0,0,0,.13)');
      c.fillRect(x,y,ts,ts);
      c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=2;c.strokeRect(x+1,y+1,ts-2,ts-2);
      c.strokeStyle='rgba(255,255,255,.13)';c.lineWidth=1.5;c.strokeRect(x+4,y+4,ts-8,ts-8);
    }
    if(n==='castle'){
      // سجادة حمراء مركزية
      c.fillStyle='rgba(150,35,70,.5)';c.fillRect(W/2-52,PAD,104,H-2*PAD);
      c.strokeStyle='rgba(232,184,58,.75)';c.lineWidth=4;
      c.strokeRect(W/2-52,PAD,104,H-2*PAD);c.strokeRect(W/2-40,PAD+8,80,H-2*PAD-16);
      for(let y=PAD+44;y<H-PAD-20;y+=64){poly(c,[[W/2,y-14],[W/2+14,y],[W/2,y+14],[W/2-14,y]],'rgba(255,211,107,.5)')}
    }else{
      for(let i=0;i<26;i++){const p=inField(),s=8+R()*20;
        poly(c,[[p[0],p[1]-s],[p[0]+s*.7,p[1]+s*.6],[p[0]-s*.7,p[1]+s*.6]],
          'rgba(190,240,255,.4)','rgba(232,184,58,.65)',1.6)}
    }
  }
  if(n==='cave'){
    for(let i=0;i<70;i++){const p=inField(),s=14+R()*36;
      poly(c,[[p[0]-s,p[1]+s*.6],[p[0]-s*.3,p[1]-s],[p[0]+s*.7,p[1]-s*.5],[p[0]+s,p[1]+s*.6]],
        R()>.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.2)')}
    for(let i=0;i<30;i++){const p=inField(),s=7+R()*15;
      poly(c,[[p[0]-s*.6,p[1]+s],[p[0],p[1]-s],[p[0]+s*.6,p[1]+s]],
        'rgba(150,110,255,.55)','rgba(216,194,255,.8)',1.5);
      ell(c,p[0],p[1],s*1.7,s*1.2);c.fillStyle='rgba(150,110,255,.16)';c.fill()}
  }
  if(n==='swamp'){
    for(let i=0;i<24;i++){const p=inField(),rx=30+R()*56,ry=rx*.42;
      ell(c,p[0],p[1],rx,ry);c.fillStyle='rgba(60,140,150,.42)';c.fill();
      ell(c,p[0]-rx*.25,p[1]-ry*.3,rx*.5,ry*.42);c.fillStyle='rgba(190,240,240,.3)';c.fill();
      for(let b=0;b<4;b++){circ(c,p[0]+(R()-.5)*rx,p[1]+(R()-.5)*ry,2.4);c.fillStyle='rgba(230,255,240,.7)';c.fill()}}
    for(let i=0;i<20;i++){const p=inField();
      c.beginPath();c.arc(p[0],p[1],9+R()*8,.5,5.8);c.closePath();
      c.fillStyle='rgba(70,170,90,.75)';c.fill();
      circ(c,p[0]+4,p[1]-3,3);c.fillStyle='#ff9ac2';c.fill()}
  }
  if(n==='volcano'){
    for(let i=0;i<60;i++){const p=inField(),s=16+R()*38;
      poly(c,[[p[0]-s,p[1]+s*.5],[p[0]-s*.4,p[1]-s*.8],[p[0]+s*.6,p[1]-s*.6],[p[0]+s,p[1]+s*.5]],
        R()>.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.24)')}
    for(let i=0;i<26;i++){let p=inField();const pts=[p];
      for(let s=0;s<5;s++){p=[p[0]+(R()-.5)*110,p[1]+(R()-.5)*80];pts.push(p)}
      [[7,'rgba(200,60,10,.4)'],[3.5,'rgba(255,122,42,.9)'],[1.6,'rgba(255,220,130,.95)']].forEach(L=>{
        c.beginPath();c.moveTo(pts[0][0],pts[0][1]);pts.forEach(q=>c.lineTo(q[0],q[1]));
        c.strokeStyle=L[1];c.lineWidth=L[0];c.lineJoin='round';c.stroke()});
    }
    for(let i=0;i<60;i++){const p=inField();circ(c,p[0],p[1],1.8);c.fillStyle='rgba(255,170,80,.9)';c.fill()}
  }
  if(n==='shadow'){
    for(let i=0;i<36;i++){const p=inField();ell(c,p[0],p[1],44+R()*70,16+R()*24,R()*3);
      c.fillStyle='rgba(190,160,240,.10)';c.fill()}
    for(let i=0;i<16;i++){const p=inField(),r=13+R()*17;
      circ(c,p[0],p[1],r);c.strokeStyle='rgba(184,146,255,.55)';c.lineWidth=2;c.stroke();
      circ(c,p[0],p[1],r*.62);c.strokeStyle='rgba(184,146,255,.4)';c.stroke();
      for(let q=0;q<5;q++){const a=q/5*6.2832+R();
        seg(c,p[0]+Math.cos(a)*r*.62,p[1]+Math.sin(a)*r*.62,p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,2,'rgba(216,194,255,.65)')}}
  }
}
function drawGround(c,idx,W,H,PAD){
  const th=THEMES[idx%THEMES.length],R=rngf(idx*977+41);
  c.fillStyle=grad(c,0,0,0,H,[[0,th.top],[1,th.bot]]);c.fillRect(0,0,W,H);
  // بقع لونية كبيرة
  for(let i=0;i<90;i++){const x=R()*W,y=R()*H;
    ell(c,x,y,36+R()*90,20+R()*50,R()*3);
    c.fillStyle=R()>.5?'rgba(255,255,255,.055)':'rgba(0,0,0,.075)';c.fill()}
  // مسار متعرج
  const pathPts=[];for(let i=0;i<=40;i++){const t=i/40;
    pathPts.push([W/2+Math.sin(t*9.4+idx)*118,H-t*H])}
  [[86,'rgba(0,0,0,.14)'],[68,th.path],[46,'rgba(255,255,255,.07)']].forEach(L=>{
    c.beginPath();c.moveTo(pathPts[0][0],pathPts[0][1]);
    pathPts.forEach(p=>c.lineTo(p[0],p[1]));
    c.strokeStyle=L[1];c.lineWidth=L[0];c.lineCap='round';c.lineJoin='round';c.stroke()});
  groundDetails(c,th,R,W,H,PAD);
  // حبيبات ملمس
  for(let i=0;i<2400;i++){const x=PAD+R()*(W-2*PAD),y=PAD+R()*(H-2*PAD);
    circ(c,x,y,.8+R()*1.7);c.fillStyle=R()>.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.13)';c.fill()}
  // إطار حدودي (حجر/خشب) مع أعمدة أركان
  c.fillStyle=th.frame;c.fillRect(0,0,W,PAD);c.fillRect(0,H-PAD,W,PAD);
  c.fillRect(0,0,PAD,H);c.fillRect(W-PAD,0,PAD,H);
  const segLen=54;
  for(let x=0;x<W;x+=segLen){
    c.fillStyle=(x/segLen)%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)';
    c.fillRect(x,3,segLen-4,PAD-6);c.fillRect(x,H-PAD+3,segLen-4,PAD-6);
  }
  for(let y=0;y<H;y+=segLen){
    c.fillStyle=(y/segLen)%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.12)';
    c.fillRect(3,y,PAD-6,segLen-4);c.fillRect(W-PAD+3,y,PAD-6,segLen-4);
  }
  c.strokeStyle=th.frame2;c.lineWidth=3;c.strokeRect(PAD,PAD,W-2*PAD,H-2*PAD);
  c.strokeStyle=th.trim;c.globalAlpha=.65;c.lineWidth=2.5;c.strokeRect(PAD-5,PAD-5,W-2*PAD+10,H-2*PAD+10);c.globalAlpha=1;
  [[PAD/2,PAD/2],[W-PAD/2,PAD/2],[PAD/2,H-PAD/2],[W-PAD/2,H-PAD/2]].forEach(p=>{
    circ(c,p[0],p[1],21);c.fillStyle=grad(c,p[0]-21,p[1]-21,p[0]+21,p[1]+21,[[0,th.trim],[1,th.frame2]]);c.fill();
    c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=2.5;c.stroke();
    circ(c,p[0]-6,p[1]-7,5);c.fillStyle='rgba(255,255,255,.55)';c.fill();
  });
  // إضاءة: بركة ضوء مركزية + اتجاهية + فينييت
  ell(c,W/2,H*.44,W*.72,H*.52);c.fillStyle=rgrad(c,W/2,H*.44,W*.72,[[0,'rgba(255,246,210,.16)'],[.6,'rgba(255,246,210,.05)'],[1,'rgba(255,246,210,0)']]);c.fill();
  c.fillStyle=grad(c,0,0,0,H*.5,[[0,'rgba(255,255,255,.10)'],[1,'rgba(255,255,255,0)']]);c.fillRect(0,0,W,H*.5);
  c.fillStyle=rgrad(c,W/2,H/2,H*.62,[[0,'rgba(0,0,0,0)'],[.72,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.42)']]);c.fillRect(0,0,W,H);
  // ظل داخلي على حواف الملعب
  c.fillStyle=grad(c,0,PAD,0,PAD+34,[[0,'rgba(0,0,0,.34)'],[1,'rgba(0,0,0,0)']]);c.fillRect(PAD,PAD,W-2*PAD,34);
  c.fillStyle=grad(c,0,H-PAD,0,H-PAD-34,[[0,'rgba(0,0,0,.34)'],[1,'rgba(0,0,0,0)']]);c.fillRect(PAD,H-PAD-34,W-2*PAD,34);
  c.fillStyle=grad(c,PAD,0,PAD+30,0,[[0,'rgba(0,0,0,.3)'],[1,'rgba(0,0,0,0)']]);c.fillRect(PAD,PAD,30,H-2*PAD);
  c.fillStyle=grad(c,W-PAD,0,W-PAD-30,0,[[0,'rgba(0,0,0,.3)'],[1,'rgba(0,0,0,0)']]);c.fillRect(W-PAD-30,PAD,30,H-2*PAD);
}

// ---------- بناء كل القوام ----------
function build(scene){
  tex(scene,'dot',32,32,c=>{circ(c,16,16,15);c.fillStyle=rgrad(c,16,16,15,[[0,'rgba(255,255,255,1)'],[.55,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]);c.fill()});
  tex(scene,'ring',96,96,c=>{circ(c,48,48,40);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=6;c.stroke();
    circ(c,48,48,31);c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=3;c.stroke()});
  tex(scene,'gem',96,96,drawGem);
  tex(scene,'saw',96,96,drawSaw);
  tex(scene,'bush',128,128,drawBush);
  tex(scene,'crate',128,128,c=>drawCrate(c,false));
  tex(scene,'crate2',128,128,c=>drawCrate(c,true));
  tex(scene,'stone',128,128,drawStone);
  const FR=8;
  for(let f=0;f<FR;f++){const ph=f/FR*6.2832;
    tex(scene,'hero'+f,128,128,c=>{c.translate(64,64);drawHero(c,ph)});
    tex(scene,'zombie'+f,128,128,c=>{c.translate(64,64);drawZombie(c,ph)});
    tex(scene,'robot'+f,128,128,c=>{c.translate(64,64);drawRobot(c,ph)});
    tex(scene,'hitman'+f,128,128,c=>{c.translate(64,64);drawHitman(c,ph)});
    tex(scene,'bossA'+f,160,160,c=>{c.translate(80,80);c.scale(1.22,1.22);drawBossA(c,ph)});
    tex(scene,'bossB'+f,160,160,c=>{c.translate(80,80);c.scale(1.22,1.22);drawBossB(c,ph)});
    GHOST_PALS.forEach((pal,i)=>{
      tex(scene,'ghost'+i+'_'+f,128,128,c=>{c.translate(64,64);drawGhost(c,ph,pal)});
    });
  }
  Object.keys(PROPS).forEach(k=>tex(scene,'prop_'+k,128,128,PROPS[k]));
}
function ground(scene,idx,W,H,PAD){
  const key='ground'+idx;
  if(!scene.textures.exists(key)){
    const S=1.5,t=scene.textures.createCanvas(key,W*S,H*S),ctx=t.getContext();
    ctx.scale(S,S);drawGround(ctx,idx,W,H,PAD);t.refresh();
  }
  return key;
}
window.GY_ART={build,ground,THEMES,GHOST_PALS};
})();
