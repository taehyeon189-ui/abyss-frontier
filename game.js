'use strict';
const $=i=>document.getElementById(i),cv=$('c'),ctx=cv.getContext('2d'),uv=$('u'),u=uv.getContext('2d'),rnd=Math.random,TAU=6.2832,cl=(v,a,b)=>v<a?a:v>b?b:v;
let W=640,H=360,CSSW=0,CSSH=0,rot=false,K=1,UD=1;
// 숫자 조정은 여기서
const UP={
  oxy:{n:'산소 탱크',v:[85,120,165,225],u:'초',c:[90,240,520]},
  pow:{n:'배터리',v:[100,140,190,260],u:'',c:[70,200,450]},
  hull:{n:'내압 선체',v:[240,370,490,640],u:'m',c:[140,340,680]},
  lamp:{n:'손전등',v:[170,215,265,320],u:'',c:[60,180,400]},
  bag:{n:'적재함',v:[6,8,11,15],u:'칸',c:[60,160,360]},
  gun:{n:'작살포',v:[10,16,24,28],u:'',t:['','빠른 연사','관통','두 발'],c:[80,230,500]},
  eng:{n:'엔진',v:[95,108,122,138],u:'',c:[80,220,480]}};
// 생물: 이름, 등급(0 일반 1 희귀 2 전설), 사냥 보수(p), 체력(hp), 깊이(m), 무리 수, 행동. atk가 있으면 반격한다(피해, 돌진 속도, 먼저 덤비는 거리). touch는 몸에 닿으면 입는 피해. combo 두 번 연속 돌진, long 먼 돌진, volt 방전, spine 가시 발사(개수, 피해, 먼저 쏘는 거리)
const SP={
  stripe:{n:'노랑줄돔',g:0,p:9,hp:10,atk:[2,115,0],d:[10,130],k:2,s:[4,6],b:'school',sp:26},
  sardine:{n:'은빛정어리',g:0,p:5,hp:10,d:[15,190],k:2,s:[10,16],b:'school',sp:38},
  seahorse:{n:'불꽃해마',g:1,p:30,hp:20,d:[60,210],k:2,s:[1,2],b:'float',sp:5},
  turtle:{n:'이끼등거북',g:1,p:50,hp:50,d:[20,180],k:1,s:[1,1],b:'curious',sp:20},
  ray:{n:'하늘가오리',g:0,p:24,hp:30,atk:[8,120,130],d:[90,330],k:3,s:[1,2],b:'cruise',sp:30},
  jelly:{n:'달빛해파리',g:0,p:16,hp:20,d:[170,470],k:5,s:[2,5],b:'float',sp:6,l:[90,'#54cfd6']},
  squid:{n:'유리오징어',g:1,p:50,hp:40,atk:[6,130,0],d:[230,450],k:3,s:[1,3],b:'shy',sp:26,l:[46,'#da7ba6']},
  angler:{n:'초롱아귀',g:1,p:80,hp:70,atk:[12,130,250],d:[320,600],k:3,s:[1,1],b:'lure',sp:14,l:[60,'#a8ffc8']},
  eel:{n:'은하장어',g:1,p:105,hp:90,volt:1,atk:[10,150,230],d:[380,600],k:2,s:[1,1],b:'cruise',sp:34,l:[80,'#8ff5d0']},
  clown:{n:'흰동가리',g:0,p:10,hp:10,atk:[2,115,90],d:[10,100],k:2,s:[2,3],b:'school',sp:18},
  tang:{n:'블루탱',g:0,p:12,hp:20,atk:[2,115,0],d:[15,150],k:2,s:[3,5],b:'school',sp:28},
  mahi:{n:'만새기',g:0,p:32,hp:30,atk:[4,140,0],d:[10,130],k:2,s:[1,2],b:'cruise',sp:46},
  tuna:{n:'참다랑어',g:0,p:34,hp:40,atk:[4,160,0],d:[40,260],k:2,s:[2,4],b:'school',sp:58},
  puffer:{n:'점박이복어',g:0,p:26,hp:30,spine:[12,5,0],touch:4,d:[30,200],k:2,s:[1,1],b:'float',sp:8},
  trigger:{n:'무늬쥐치',g:0,p:32,hp:40,atk:[5,120,190],d:[20,180],k:3,s:[1,1],b:'cruise',sp:24},
  lion:{n:'쏠배감펭',g:1,p:44,hp:30,spine:[3,5,190],touch:5,d:[60,230],k:2,s:[1,1],b:'float',sp:7},
  sail:{n:'돛새치',g:1,p:110,hp:80,long:1,atk:[10,175,170],d:[40,220],k:1,s:[1,1],b:'cruise',sp:66},
  barra:{n:'바라쿠다',g:1,p:48,hp:40,atk:[6,150,220],d:[60,300],k:3,s:[1,2],b:'cruise',sp:40},
  shark:{n:'암초상어',g:1,p:130,hp:120,combo:1,atk:[12,135,270],d:[100,440],k:3,s:[1,1],b:'cruise',sp:36},
  moray:{n:'얼룩곰치',g:1,p:62,hp:60,atk:[11,135,190],d:[150,420],k:3,s:[1,1],b:'lurk',sp:6},
  coel:{n:'별실러캔스',g:2,p:260,hp:140,d:[420,600],k:1,s:[1,1],b:'float',sp:12},
  whale:{n:'등불고래',g:2,p:450,hp:340,d:[280,640],k:0}};
const LT={pearl:{n:'진주조개',v:24},ore:{n:'구리 광석',v:32},crystal:{n:'푸른 수정',v:58},chest:{n:'금화 상자',v:150},tablet:{n:'고대 석판',v:130},signal:{n:'신호 장치 조각',v:240}};
const GR=['일반','희귀','전설'],ZN=[[0,'산호초 지대'],[170,'푸른 어스름'],[340,'빛이 끊긴 바다'],[540,'고대 유적']];
let sv={money:0,lv:{oxy:0,pow:0,hull:0,lamp:0,bag:0,gun:0,eng:0},dex:{},kill:{},dives:0,best:0,end:false,snd:true,calm:false,tut:0};
try{const s=JSON.parse(localStorage.getItem('abyss1')||'null');if(s)sv={...sv,...s,lv:{...sv.lv,...s.lv}}}catch(e){}
const save=()=>{try{localStorage.setItem('abyss1',JSON.stringify(sv))}catch(e){}};
sv.kill=sv.kill||{};
const val=k=>UP[k].v[sv.lv[k]],lvs=()=>Object.values(sv.lv).reduce((a,b)=>a+b,0),tier=()=>lvs()>=11?2:lvs()>=5?1:0;
const SUB=[{x:0,w:88,h:65,lx:84,ly:47,cy:38},{x:91,w:122,h:82,lx:118,ly:61,cy:49},{x:216,w:150,h:87,lx:147,ly:55,cy:55}];
let F,L,MEAT,WR,RU,DP=[],IM={},subs=[],bases={},decor=[],bgT=[],darkTiles;
let st='load',t=0,cam={x:0,y:0},sub,cr=[],loot=[],air=[],parts=[],snow=[],spears=[],drops=[],pops=[],kills,bagv,tgt,near,ping=0,shake=0,whale,whaleT,cardT=0,msgT=0,warnT=0,vent=[];
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});

function fit(){const w=innerWidth,h=innerHeight;rot=h>w;CSSW=rot?h:w;CSSH=rot?w:h;const a=$('app');a.style.width=CSSW+'px';a.style.height=CSSH+'px';a.style.transform=rot?`translate(${w}px,0) rotate(90deg)`:'';
  const dpr=Math.min(devicePixelRatio||1,3),s=Math.max(1,Math.round(CSSH*dpr/360));K=s/dpr;W=Math.ceil(CSSW/K);H=Math.ceil(CSSH/K);cv.width=W;cv.height=H;cv.style.width=W*K+'px';cv.style.height=H*K+'px';UD=Math.min(dpr,2.5);uv.width=Math.ceil(CSSW*UD);uv.height=Math.ceil(CSSH*UD);for(const c of[fg,lm,cc,c3]){c.width=W;c.height=H}snow=Array.from({length:90},()=>({x:rnd()*W,y:rnd()*H,z:.4+rnd()*1.1}))}
const fg=mk(1,1),f=fg.getContext('2d'),lm=mk(1,1),l=lm.getContext('2d'),cc=mk(1,1),g2=cc.getContext('2d'),c3=mk(1,1),g3=c3.getContext('2d');
const loc=e=>rot?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};

// 먼 배경: 절벽 실루엣을 층층이. 첨부한 배경 그림처럼 윗면이 밝은 바위 선반
function bgTile(seed,n,coral){const c=mk(1024,512),g=c.getContext('2d'),r=rng(seed);
  for(let y=0;y<512;y+=4){const w=26+Math.abs(Math.sin(y/512*TAU+seed))*34+hash(y>>4,seed)*16|0;for(const s of[0,1]){g.fillStyle='#aab6bb';g.fillRect(s?1024-w:0,y,w,4);g.fillStyle='#bcc7cb';g.fillRect(s?1024-w:w-5,y,5,4)}}
  for(let i=0;i<n;i++){const side=i%2,y0=((i+.5)/n*512+r()*26)|0,len=130+r()*250,dep=60+r()*90;
    for(let k=0;k<len;k+=3){const u=k/len,x=side?1023-k:k,th=Math.max(5,dep*(1-u)**1.1*(.8+hash(k,seed)*.4)|0),yy=y0+((hash(k/9|0,seed+i)*3)|0);
      for(const oy of[0,-512]){g.fillStyle='#b9c4c8';g.fillRect(x-1,yy+oy,3,th);g.fillStyle=hash(k,i)>.5?'#a4b0b6':'#aebabf';g.fillRect(x-1,yy+oy+6,3,Math.max(0,th*.7));g.fillStyle='#ffffff';g.fillRect(x-1,yy+oy,3,2+(hash(k,seed+3)*2|0))}}
    if(coral)for(let q=0;q<3;q++){const nme=['cA','cB','bA','bC','cC'][r()*5|0],[a,,w,h]=REEF[nme],px=r()*len*.75,s=mk(w,h),sg=s.getContext('2d');sg.drawImage(IM.reef,a,0,w,h,0,0,w,h);sg.globalCompositeOperation='source-atop';sg.fillStyle='#ccd6d8e0';sg.fillRect(0,0,w,h);const x=(side?1023-px-w:px)|0;g.drawImage(s,x,y0-h+4);g.drawImage(s,x,y0-h+4-512)}}
  return c}
const COL=[[0,'#12c2ce','#0598c6'],[60,'#0aa8cc','#0480b6'],[150,'#0878ac','#075688'],[260,'#0a4c80','#0a3462'],[400,'#0c2850','#0a1a3c'],[600,'#082334','#041520']].map(([d,a,b])=>[d,hex(a),hex(b)]);
const mix=(a,b,k)=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*k),css=c=>`rgb(${c.map(v=>v|0)})`;
const colAt=(d,i)=>{let k=0;while(k<COL.length-2&&d>COL[k+1][0])k++;return mix(COL[k][i+1],COL[k+1][i+1],cl((d-COL[k][0])/(COL[k+1][0]-COL[k][0]),0,1))};
const depth=()=>Math.max(0,(sub.y-SEA-26)*M);

function plant(){const r=rng(77);decor=[];const reef=['cA','cB','cC','cD','bA','bB','bC','bD','bE','gA','gB','gC','gD','gE'],rock=['rB','rD','rE','rG','rH','rF'];
  const we=CAVES[2],wx=we.x-we.s*10;let wy=0;for(const p of floors)if(Math.abs(p.x-wx)<110&&Math.abs(p.y-we.y)<170)wy=Math.max(wy,p.y);
  decor.push({c:WR,x:wx-135,y:wy-112,back:1,w:270,h:130});we.fy=wy;
  let ry=0;for(const p of floors)if(Math.abs(p.x-END.x)<100&&p.y>END.y-40)ry=Math.max(ry,p.y);END.fy=ry;decor.push({c:RU,x:END.x-110,y:ry-118,back:1,w:220,h:130});
  let lx=-99,ly=0;for(const p of floors){const d=(p.y-SEA)*M;if(Math.abs(p.x-lx)<26&&Math.abs(p.y-ly)<60)continue;if(r()<(d>220?.55:.3))continue;if(Math.hypot(p.x-wx,p.y-wy)<150||Math.hypot(p.x-END.x,p.y-ry)<125)continue;lx=p.x;ly=p.y;if(d<420&&r()<.42){const[a,,w,h]=REEF[rock[r()*6|0]];decor.push({r:[a,w,h],x:p.x-w/2|0,y:p.y-h+6,w,h})}
    if(d<215||(d<300&&r()<.4)){const n=reef[r()*reef.length|0],[a,,w,h]=REEF[n];decor.push({r:[a,w,h],x:p.x-w/2|0,y:p.y-h+5,w,h,sw:n[0]==='g'})}
    else if(d>190){const q=DP[r()<.24?6+(r()*4|0):r()*6|0];decor.push({c:q.c,x:p.x-15,y:p.y-q.c.height+4,w:36,h:46,l:q.g&&[46,css(q.g)]})}}}

function newDive(idle){if(!idle)sv.dives++;const T=SUB[tier()];sub={x:shaft(SEA+40),y:SEA+52,vx:0,vy:0,f:1,a:0,o:val('oxy'),p:val('pow'),h:100,lamp:true,T,rx:T.w*.4,ry:T.h*.33,inv:0,max:0};
  cr=[];loot=[];air=[];parts=[];kills=[];spears=[];bolts=[];zapT=zapA=0;drops=[];pops=[];inp.fire=false;bagv=[];ping=0;whale=null;whaleT=22+rnd()*30;tgt=near=null;
  for(const k in SP){const s=SP[k];for(let i=0;i<s.k;i++){let x,y,n=0;const fw=F[k][0].width;do{if(s.b==='lurk'){const q=floors[rnd()*floors.length|0];x=q.x;y=q.y-34;if((y-SEA)*M<s.d[0]||(y-SEA)*M>s.d[1])y=0;continue}y=SEA+(s.d[0]+rnd()*(s.d[1]-s.d[0]))/M;x=30+rnd()*(WW-60)}while(!freeAt(x,y,s.b==='lurk'?24:Math.max(34,fw*.55))&&++n<400);if(n>=400)continue;const m=s.s[0]+(rnd()*(s.s[1]-s.s[0]+1)|0),L0={x,y,tx:x,ty:y,t:0,ph:rnd()*9};for(let j=0;j<m;j++)cr.push({k,s,L0,x:x+(rnd()-.5)*40,y:y+(rnd()-.5)*30,ox:m<3?j*fw*1.3:((j%5)-Math.min(m-1,4)/2)*fw*1.14+(rnd()-.5)*12,oy:m<3?j*16:(((j/5)|0)-(m/10))*F[k][0].height*1.05+(j%2)*F[k][0].height*.5+(rnd()-.5)*5,vx:0,vy:0,f:rnd()<.5?1:-1,ph:rnd()*8,lead:j===0,fl:0,hp:s.hp,mad:0,bite:0})}}
  const pick=(a,b)=>{const q=floors.filter(p=>(p.y-SEA)*M>a&&(p.y-SEA)*M<b&&!loot.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<70));return q[rnd()*q.length|0]};
  const put=(k,a,b,n)=>{for(let i=0;i<n;i++){const p=pick(a,b);if(p)loot.push({k,x:p.x,y:p.y-7,ph:rnd()*9})}};
  put('pearl',20,220,7);put('ore',60,430,8);put('crystal',230,600,8);put('tablet',430,600,4);put('chest',150,420,1);
  const we=CAVES[2];loot.push({k:'chest',x:we.x-we.s*10-28,y:we.fy-26,ph:0});
  const c=CAVES[rnd()*6|0],q=floors.filter(p=>Math.hypot(p.x-c.x,p.y-c.y)<230)[rnd()*8|0];if(q)loot.push({k:'signal',x:q.x,y:q.y-9,ph:0,sig:1});
  if(!sv.end)loot.push({k:'core',x:END.x,y:END.fy-34,ph:0});
  for(const c of CAVES)if(rnd()<.72){const q=ceils.filter(p=>Math.hypot(p.x-c.x,p.y-c.y)<230);const p=q[rnd()*q.length|0];if(p)air.push({x:p.x,y:p.y+34,n:1})}
  if(idle)return;cam.x=sub.x-W/2;cam.y=sub.y-H*.6;st='dive';show();if(sv.tut<1){say('왼쪽 화면을 밀어서 움직이세요');sv.tut=1}else say(['','조류가 잔잔하다','먼 곳에서 신호가 잡힌다. 소나로 찾아보세요'][q?2:1])}

const say=(s,d=3.4)=>{$('msg').textContent=s;$('msg').style.opacity=1;msgT=d};
const thumb=(k,w=124,h=74)=>{const c=mk(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;const s=SP[k],d=(s.d[0]+s.d[1])/2,gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,css(colAt(d*.8,0)));gr.addColorStop(1,css(colAt(d,1)));g.fillStyle=gr;g.fillRect(0,0,w,h);const i=F[k][0],z=k==='whale'?.34:Math.min(2,(w-8)/i.width,(h-6)/i.height)>=2?2:Math.min(1,(h-4)/i.height,(w-4)/i.width);g.drawImage(i,(w-i.width*z)/2|0,(h-i.height*z)/2|0,i.width*z|0,i.height*z|0);return c};
function see(x,y){const n=Math.ceil(Math.hypot(x-sub.x,y-sub.y)/7);for(let i=2;i<n;i++)if(isSolid(sub.x+(x-sub.x)*i/n,sub.y+(y-sub.y)*i/n))return false;return true}
const inCone=(x,y)=>{if(!sub.lamp||sub.p<=0)return false;const X=x-sub.x,Y=y-sub.y,d=Math.hypot(X,Y);let a=Math.atan2(Y,X)-sub.a;a=Math.atan2(Math.sin(a),Math.cos(a));return d<val('lamp')+30&&Math.abs(a)<.5};
function findT(){tgt=null;let b=1e9;for(const c of cr){const d=Math.hypot(c.x-sub.x,c.y-sub.y);if(d>300||Math.abs(c.x-cam.x-W/2)>W/2-8||Math.abs(c.y-cam.y-H/2)>H/2-8)continue;const v=d-(c.mad>0?140:0)-(tgt0===c?50:0);if(v<b&&see(c.x,c.y)){b=v;tgt={c,k:c.k,d,x:c.x,y:c.y}}}
  tgt0=tgt&&tgt.c;if(!tgt&&whale&&whale.hp>0&&whale.sx>-200&&whale.sx<W-90)tgt={k:'whale',d:90,wh:1};
  near=null;b=52+sub.rx*.6;for(const o of loot){const d=Math.hypot(o.x-sub.x,o.y-sub.y);if(d<b){b=d;near=o}}$('grab').classList.toggle('hot',!!near);$('shot').classList.toggle('hot',!!tgt)}
let shotT=0,tgt0=null,zapT=0,zapA=0,bolts=[];
const whaleC=()=>({x:cam.x+whale.sx+(sv.calm?66:165),y:cam.y+whale.y+(sv.calm?26:60)});
function shoot(){if(st!=='dive'||shotT>0)return;shotT=[.42,.34,.34,.34][sv.lv.gun];if(sub.p<.6){Snd.no();say('전력이 부족합니다',1.5);return}sub.p-=.6;
  const o=tgt?(tgt.wh?whaleC():tgt.c):null;if(o&&Math.abs(inp.x)<.2)sub.f=o.x>sub.x?1:-1;
  const x=sub.x+sub.f*sub.T.w*.34,y=sub.y+sub.T.h*.2,V=460;let a=sub.a;if(o){const q=Math.hypot(o.x-x,o.y-y)/V;a=Math.atan2(o.y+(o.vy||0)*q-y,o.x+(o.vx||0)*q-x)}
  for(const o of sv.lv.gun>2?[-7,7]:[0])spears.push({x:x-Math.sin(a)*o,y:y+Math.cos(a)*o,vx:Math.cos(a)*V,vy:Math.sin(a)*V,l:.85,wh:!!(tgt&&tgt.wh),n:sv.lv.gun>1?3:1,hit:new Set()});sub.vx-=Math.cos(a)*9;sub.vy-=Math.sin(a)*9;Snd.fire();for(let i=0;i<5;i++)parts.push({x:x+(rnd()-.5)*6,y,vx:Math.cos(a)*40*rnd(),vy:Math.sin(a)*40*rnd()-12,l:.8,b:1})}
const pop=(x,y,s,c,big)=>pops.push({x,y,s,c,big,l:1.1});
function die(k,x,y,big){const s=SP[k];Snd.kill();shake=Math.max(shake,big?7:s.hp>40?4:1.5);for(let i=0;i<(big?60:10+s.hp*.3);i++){const a=rnd()*TAU,v=20+rnd()*(big?150:70);parts.push({x:x+(rnd()-.5)*(big?200:14),y:y+(rnd()-.5)*(big?50:10),vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.5+rnd()*.7,c:['#b8404a','#e8786c','#ffd6b8'][i%3],b:i%3===0})}
  const n=big?6:1;for(let i=0;i<n;i++)drops.push({k,v:s.p/n,x:x+(rnd()-.5)*(big?160:4),y,vx:(rnd()-.5)*30,vy:-20,t:0,first:i===0});
  sv.kill[k]=(sv.kill[k]||0)+1;if(!sv.dex[k]){sv.dex[k]=1;Snd.rare();say('첫 사냥 성공: '+s.n);const c=$('card'),b=document.createElement('b');c.textContent='';c.append(thumb(k));b.textContent=s.n;c.append(b,`${GR[s.g]}  보수 ${s.p}`);c.hidden=false;cardT=2.6}save();
  if(sv.tut<3){sv.tut=3;setTimeout(()=>say('반짝이는 물건 가까이에서는 채집을 누르세요'),2600)}}
// 빈틈: 돌진 뒤 숨 고르는 동안이나 감전된 동안에는 두 배로 들어간다
const open_=c=>c.stun>0||(c.ag&&c.ch>=1.5&&c.ch<2.9);
function strike(c,D,ux,uy){const w=open_(c),d=Math.max(1,D*(w?2:1)*(.88+rnd()*.24)|0),H=F[c.k][0].height;c.hp-=d;c.fl=.14;c.mad=c.s.atk||c.s.spine?7:4;if(!(c.stun>0)){c.vx+=ux*95;c.vy+=uy*95}pop(c.x+(rnd()-.5)*16,c.y-H*.5,''+d,w?'#ffc84a':'#ffffff',w);if(w)shake=Math.max(shake,2.5);
  for(const q of cr)if(q.L0===c.L0)q.mad=Math.max(q.mad,3);if(c.hp<=0)die(c.k,c.x,c.y);else w?Snd.crit():Snd.stab()}
// 전기 충격: 주변 전부에 피해를 주고 잠깐 못 움직이게 한다
const ZR=165;function zap(){if(st!=='dive')return;if(zapT>0)return;if(sub.p<14){Snd.no();say('전력이 부족합니다',1.5);return}sub.p-=14;zapT=7;zapA=.45;shake=4;Snd.zap();bolts=bolts.filter(b=>Math.hypot(b.x-sub.x,b.y-sub.y)>ZR);
  for(const c of cr.slice()){const X=c.x-sub.x,Y=c.y-sub.y,D=Math.hypot(X,Y)||1;if(D<ZR+F[c.k][0].width*.3){strike(c,val('gun')*1.5,X/D,Y/D);c.stun=1.8;c.ch=0;c.ag=0}}}
function tickHunt(dt){zapT-=dt;zapA-=dt;const zb=$('zap');zb.classList.toggle('cool',zapT>0);zb.lastChild.textContent=zapT>0?Math.ceil(zapT):'전기';
  for(const b of bolts){b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(isSolid(b.x,b.y))b.l=0;else if(Math.abs(b.x-sub.x)<sub.rx*.8&&Math.abs(b.y-sub.y)<sub.ry*.85&&!(sub.dj>0)){b.l=0;hurt(b.d,b.n+'의 가시')}}bolts=bolts.filter(b=>b.l>0);
  const s=sub,D=val('gun');if(inp.fire||key.Space)shoot();
  for(const p of spears){p.l-=dt;for(let i=0;i<3&&p.l>0;i++){p.x+=p.vx*dt/3;p.y+=p.vy*dt/3;if(isSolid(p.x,p.y)){p.l=0;Snd.clink();for(let j=0;j<5;j++)parts.push({x:p.x,y:p.y,vx:-p.vx*.12+(rnd()-.5)*50,vy:-p.vy*.12+(rnd()-.5)*50,l:.35,c:'#ffe9a0'});break}
      for(const c of cr){const w=F[c.k][0];if(c.hp>0&&!p.hit.has(c)&&Math.abs(p.x-c.x)<w.width*.42+3&&Math.abs(p.y-c.y)<w.height*.42+4){p.hit.add(c);if(--p.n<=0)p.l=0;const v=Math.hypot(p.vx,p.vy);strike(c,D,p.vx/v,p.vy/v);break}}
      if(p.l>0&&p.wh&&whale&&whale.hp>0){const q=whaleC(),z=sv.calm?.4:1;if(Math.abs(p.x-q.x)<140*z&&Math.abs(p.y-q.y)<32*z){p.l=0;const d=D*(.88+rnd()*.24)|0;whale.hp-=d;whale.fl=.14;Snd.stab();pop(p.x,p.y-8,''+d,'#ffffff');if(whale.hp<=0){Snd.whale();die('whale',q.x,q.y,true)}}}}}
  spears=spears.filter(p=>p.l>0);cr=cr.filter(c=>c.hp>0);
  for(const o of drops){o.t+=dt;const X=s.x-o.x,Y=s.y-o.y,d=Math.hypot(X,Y)||1;if(o.t>.35&&(d<150||o.t>1.2&&d<420)){const v=Math.min(420,120+o.t*160);o.vx=X/d*v;o.vy=Y/d*v}else{o.vx*=.95;o.vy*=.95}o.x+=o.vx*dt;o.y+=o.vy*dt;if(d<26){o.got=1;kills.push({k:o.k,v:o.v,n:o.first?1:0});Snd.get();pop(s.x,s.y-s.T.h*.5,'+'+Math.round(o.v),'#ffc84a')}}
  drops=drops.filter(o=>!o.got&&o.t<14);for(const p of pops){p.l-=dt;p.y-=dt*24}pops=pops.filter(p=>p.l>0)}
function grab(){if(st!=='dive')return;if(!near){Snd.no();say('가까이에 채집할 것이 없습니다',1.5);return}const o=near;
  if(o.k==='core'){loot=loot.filter(q=>q!==o);st='end';Snd.rare();Snd.whale();sv.end=true;sv.money+=1000;sv.best=Math.max(sv.best,sub.max);save();$('endt').textContent=`유적 한가운데 잠든 장치가 깨어나, 더 아래를 가리키는 빛을 쏘았다. 신호는 이곳에서 오는 것이 아니었다. ${sv.dives}번째 잠수 만에 첫 탐사 지역을 끝냈습니다. 연구비 1,000을 받았습니다.`;show();return}
  if(bagv.length>=val('bag')){Snd.no();say('적재함이 가득 찼습니다. 기지로 복귀하세요');return}
  loot=loot.filter(q=>q!==o);bagv.push(o.k);o.k==='signal'||o.k==='chest'?Snd.rare():Snd.get();say(`${LT[o.k].n} 획득  +${LT[o.k].v}`,1.8);for(let i=0;i<14;i++)parts.push({x:o.x,y:o.y,vx:(rnd()-.5)*70,vy:(rnd()-.5)*70,l:.7,c:'#ffe9a0'});near=null}
function sonar(){if(st!=='dive'||ping>2.6)return;if(sub.p<5){Snd.no();say('전력이 부족합니다',1.5);return}sub.p-=5;ping=5;Snd.ping();sub.px=sub.x;sub.py=sub.y;Snd.echo&&loot.filter(o=>Math.hypot(o.x-sub.x,o.y-sub.y)<520).slice(0,5).forEach((o,i)=>Snd.echo(4+i))}
function hurt(n,m){if(sub.inv>0||sub.dj>0)return;sub.h-=n;sub.inv=.6;shake=6;$('hit').style.transition='none';$('hit').style.opacity=1;setTimeout(()=>{$('hit').style.transition='opacity .5s';$('hit').style.opacity=0},60);Snd.hit();if(m)say(m,2);for(let i=0;i<10;i++)parts.push({x:sub.x+(rnd()-.5)*40,y:sub.y,vx:(rnd()-.5)*50,vy:-20-rnd()*40,l:1.2,b:1})}
function home(res){const lost=res?Math.floor(bagv.length/2):0;let keep=bagv.slice();for(let i=0;i<lost;i++)keep.splice(rnd()*keep.length|0,1);
  let lv=0,pv=0;for(const k of keep)lv+=LT[k].v;for(const q of kills)pv+=q.v;const cnt=kills.reduce((a,q)=>a+q.n,0);pv=Math.round(pv*(res?.5:1));sv.money+=lv+pv;sv.best=Math.max(sv.best,sub.max);save();
  $('res').textContent=(res?'구조되었습니다. 사냥 보수와 발견물의 절반을 잃었습니다. ':'무사히 복귀했습니다. ')+`최대 ${sub.max|0}m, 사냥 ${cnt}마리 +${pv}, 발견물 ${keep.length}개 +${lv}`;st='base';newDive(true);show()}

const inp={x:0,y:0,b:false},key={};let sid=null,so;
let atkN=0;
function moveCr(dt,s,bo){
  atkN=0;for(const c of cr)if(c.ag&&c.bite<=0)atkN++;      // 한꺼번에 덤비는 수는 둘까지
  // 생물
  for(const c of cr){if(Math.abs(c.x-s.x)>620||Math.abs(c.y-s.y)>460)continue;const q=c.s,o=c.L0,X=c.x-s.x,Y=c.y-s.y,D=Math.hypot(X,Y)||1;c.fl-=dt;c.mad-=dt;c.bite-=dt;
    if(c.lead){o.t-=dt;if(o.t<0){o.t=2.5+rnd()*4;for(let i=0;i<12;i++){const a=rnd()*TAU,r=40+rnd()*150,tx=o.x+Math.cos(a)*r,ty=o.y+Math.sin(a)*r*.45;if(freeAt(tx,ty,30)&&(ty-SEA)*M>q.d[0]-10&&(ty-SEA)*M<q.d[1]+20){o.tx=tx;o.ty=ty;break}}}
      const e=Math.hypot(o.tx-o.x,o.ty-o.y);if(e>3){const nx=o.x+(o.tx-o.x)/e*q.sp*dt,ny=o.y+(o.ty-o.y)/e*q.sp*dt;if(freeAt(nx,ny,18)){o.x=nx;o.y=ny}else o.t=0}
      if(q.b==='curious'&&D<190&&D>75&&see(c.x,c.y)){o.tx=s.x-s.f*20;o.ty=s.y-46;o.t=1}if(q.b==='lure'&&s.lamp&&D<210&&D>62&&see(c.x,c.y)){o.tx=s.x;o.ty=s.y;o.t=.6}}
    let wx=(o.x+c.ox-c.x)*1.4,wy=(o.y+c.oy-c.y)*1.4;const w=Math.hypot(wx,wy),mx2=q.sp*1.7;if(w>mx2){wx*=mx2/w;wy*=mx2/w}
    const sc=q.b==='school'?(bo?110:62):q.b==='shy'?(inCone(c.x,c.y)?150:60):q.b==='cruise'?44:0;if(sc&&D<sc){const z=(q.b==='shy'?150:95);wx+=X/D*z;wy+=Y/D*z}
    if(c.stun>0){c.stun-=dt;c.vx*=.9;c.vy*=.9;c.x+=(rnd()-.5)*1.4;c.ag=0;continue}
    // 가시 발사: 1초 동안 부풀었다가 쏜다. 복어는 사방으로, 쏠배감펭은 이쪽으로 세 개
    if(q.spine&&st==='dive'){c.sp=c.sp||0;if((c.mad>0||D<q.spine[2])&&D<300&&(c.sp>0||see(c.x,c.y))){if(!c.sp)pop(c.x,c.y-F[c.k][0].height*.6-6,'!','#ff7a5c');c.sp+=dt;if(c.sp>1&&!c.shot){c.shot=1;Snd.spit();const n=q.spine[0],a0=n>4?rnd():Math.atan2(-Y,-X)-.32;for(let i=0;i<n;i++){const a=n>4?a0+i/n*TAU:a0+i*.32;bolts.push({x:c.x,y:c.y,vx:Math.cos(a)*125,vy:Math.sin(a)*125,l:2.6,d:q.spine[1],n:q.n})}}if(c.sp>3.4){c.sp=0;c.shot=0}}else{c.sp=0;c.shot=0}}
    // 공격: 알아채면 느낌표를 띄우고, 몸을 움츠렸다가(ch<.35) 돌진한다
    const K=q.atk,hot=K&&st==='dive'&&D<430&&(c.ag||atkN<2)&&(c.mad>0||(K[2]&&D<K[2]&&see(c.x,c.y)));if(!hot)c.ag=0;else if(!c.ag&&c.bite<=0)atkN++;
    if(hot&&c.bite<=0){if(!c.ag){c.ag=1;c.ch=0;if(sv.tut<4&&sv.tut>=2){sv.tut=4;say('붉은 길이 보이면 비키세요. 회피를 누르면 빠르게 피합니다. 돌진이 끝난 직후가 빈틈입니다',6)}pop(c.x,c.y-F[c.k][0].height*.6-6,'!','#ff7a5c');if(q.hp>30)Snd.growl()}c.mad=Math.max(c.mad,K[2]?1.2:.2);
      // ch: 0~.75 움츠림(.6에서 방향 고정) → ~1.5 고정된 방향으로 직진 → ~2.9 숨 고르기. 직진 중에만 피해를 준다
      if(c.ch===0&&D>=(q.long?270:q.volt?105:200)){wx=-X/D*K[1]*.75;wy=-Y/D*K[1]*.75}else{if(c.ch<.6){c.ax=-X/D;c.ay=-Y/D}c.ch+=dt;if(c.ch>2.9){c.ch=0;c.cb=0}if(q.combo&&c.ch>1.5&&!c.cb){c.cb=1;c.ch=.3}
        const v=c.ch<.75?-22:c.ch<1.5?(q.volt?0:K[1]*(q.long?2:1.5)):0;if(q.volt&&c.ch>=.75&&!c.vt){c.vt=1;Snd.zap();c.va=.4;if(D<130&&!(s.dj>0)){c.bite=2.2;hurt(K[0],q.n+'의 방전');s.p=Math.max(0,s.p-8)}}if(c.ch<.75)c.vt=0;c.va=(c.va||0)-dt;wx=c.ax*v;wy=c.ay*v;if(c.ch>=1.5){wx=X/D*26;wy=Y/D*18}
        if(!q.volt&&c.ch>.75&&c.ch<1.55&&Math.abs(X)<s.rx*.72+F[c.k][0].width*.28&&Math.abs(Y)<s.ry*.72+F[c.k][0].height*.28&&!(s.dj>0)){c.bite=2.2;c.ch=0;hurt(K[0],q.n+'의 공격');if(c.k==='eel')s.p=Math.max(0,s.p-6);c.vx=X/D*150;c.vy=Y/D*150}}}
    else if(c.bite>0&&K){wx=X/D*70;wy=Y/D*70}else if(!K&&c.mad>0&&D<340){const z=c.k==='turtle'?52:c.k==='jelly'?16:105;wx=X/D*z;wy=Y/D*z}
    const ez=hot?(c.ch>.75&&c.ch<1.5?12:6):3;c.vx+=(wx-c.vx)*dt*ez;c.vy+=(wy-c.vy)*dt*ez;const x2=c.x+c.vx*dt,y2=c.y+c.vy*dt;const hw=Math.max(10,F[c.k][0].width*.34);if(!isSolid(x2+Math.sign(c.vx)*hw,y2)&&y2>SEA+14)c.x=x2;else c.vx*=-.4;if(!isSolid(c.x,y2+Math.sign(c.vy)*10)&&y2>SEA+14)c.y=y2;else c.vy*=-.4;if(c.ag&&c.ch<1.5)c.f=X>0?(c.ch>.75?(c.vx>0?1:-1):-1):(c.ch>.75?(c.vx>0?1:-1):1);else if(Math.abs(c.vx)>3)c.f=c.vx>0?1:-1;
    c.ph+=dt*(4+Math.hypot(c.vx,c.vy)*.09);if(st==='dive'&&q.touch&&s.inv<=0&&Math.abs(X)<s.rx*.8+F[c.k][0].width*.32&&Math.abs(Y)<s.ry*.8+F[c.k][0].height*.32){hurt(q.touch,q.n+'의 가시에 찔렸습니다');s.vx-=X/D*60;s.vy-=Y/D*60}if(st==='dive'&&c.k==='jelly'&&D<s.rx*.8+8&&s.inv<=0){s.inv=1.2;s.p=Math.max(0,s.p-8);shake=3;Snd.no();say('해파리에 닿아 전력이 흘러나갔습니다',1.8)}}
}
function tickDive(dt){const s=sub,d=depth();s.max=Math.max(s.max,d);
  let ix=inp.x+((key.ArrowRight||key.KeyD)?1:0)-((key.ArrowLeft||key.KeyA)?1:0),iy=inp.y+((key.ArrowDown||key.KeyS)?1:0)-((key.ArrowUp||key.KeyW)?1:0);const m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m}
  s.dj-=dt;s.dc-=dt;if(inp.dg){inp.dg=false;if(!(s.dc>0)&&s.p>=3){s.p-=3;s.dc=.9;s.dj=.38;const n=m>.15?1/Math.hypot(ix,iy):0;s.vx+=(n?ix*n:s.f)*270;s.vy+=(n?iy*n:0)*270;Snd.dash();for(let i=0;i<16;i++)parts.push({x:s.x+(rnd()-.5)*50,y:s.y+(rnd()-.5)*26,vx:-s.vx*.25,vy:-10-rnd()*25,l:.9,b:1})}}
  const bo=(inp.b||key.ShiftLeft)&&s.p>0&&m>.1,mx=val('eng')*(bo?1.75:1)*(s.p<=0?.6:1),ac=mx*2.1;
  s.vx+=(ix*ac-s.vx*2.1)*dt;s.vy+=(iy*ac-s.vy*2.1)*dt;if(m>.15){if(Math.abs(ix)>.15)s.f=ix>0?1:-1;}
  let ta=m>.2?Math.atan2(iy,Math.abs(ix)+.35):s.at||0;s.at=ta;s.e=(s.e||0)+(ta-(s.e||0))*Math.min(1,dt*5);s.a=s.f>0?s.e:Math.PI-s.e;
  const nx=s.x+s.vx*dt,ny=Math.max(SEA+16,s.y+s.vy*dt);let px=0,py=0,h=0;for(let i=0;i<20;i++){const a=i/20*TAU,cx=Math.cos(a),cy=Math.sin(a);if(isSolid(nx+cx*s.rx,ny+cy*s.ry)){px-=cx;py-=cy;h++}}
  if(h){const q=Math.hypot(px,py)||1;px/=q;py/=q;const v=-(s.vx*px+s.vy*py);if(v>112)hurt(Math.round((v-95)*.35),'선체 충돌');s.x+=px*1.6;s.y+=py*1.6;if(v>0){s.vx+=px*v*1.25;s.vy+=py*v*1.25}
    const tx=s.x+s.vx*dt,ty=s.y+s.vy*dt;let ok=true;for(let i=0;i<20&&ok;i++){const a=i/20*TAU;if(isSolid(tx+Math.cos(a)*s.rx,ty+Math.sin(a)*s.ry))ok=false}if(ok){s.x=tx;s.y=ty}}
  else{s.x=nx;s.y=ny}
  s.y=Math.max(SEA+16,s.y);s.inv-=dt;shotT-=dt;const sp=Math.hypot(s.vx,s.vy);
  if(d>4)s.o-=dt;else s.o=Math.min(val('oxy'),s.o+dt*25);s.p=Math.max(0,s.p-dt*((s.lamp?.42:0)+(bo?4.2:0)));if(d<4)s.p=Math.min(val('pow'),s.p+dt*25);
  const lim=val('hull');warnT-=dt;if(d>lim){s.h-=dt*(5+(d-lim)*.12);if(warnT<0){warnT=1.6;Snd.creak();shake=3;say(`수압 한계 ${lim}m를 넘었습니다. 올라가세요`,1.8)}}
  else if(s.o<18&&warnT<0){warnT=3;Snd.alarm();say(s.o>0?'산소가 얼마 남지 않았습니다':'산소가 없습니다',2)}
  if(s.o<=0){s.o=0;s.h-=dt*12}if(s.h<=0){home(true);return}
  if(sp>12&&rnd()<dt*sp*.13)parts.push({x:s.x-s.f*s.T.w*.5,y:s.y+(rnd()-.5)*12,vx:-s.vx*.2,vy:-14-rnd()*18,l:1.6,b:1});
  for(const a of air)if(a.n&&Math.hypot(a.x-s.x,a.y-s.y)<42+s.rx*.4){a.n=0;s.o=Math.min(val('oxy'),s.o+32);Snd.bubble();say('공기주머니 발견  산소 +32',2);for(let i=0;i<24;i++)parts.push({x:a.x+(rnd()-.5)*30,y:a.y+(rnd()-.5)*16,vx:0,vy:-20-rnd()*30,l:1.8,b:1})}
  moveCr(dt,s,bo);
  // 큰 생명체
  if(whale){whale.fl=(whale.fl||0)-dt;if(whale.hp<=0){whale.dead=(whale.dead||0)+dt;whale.y+=dt*34}whale.t+=dt;whale.sx+=whale.v*dt;whale.ph+=dt*2.6;if(whale.sx>W+60||whale.dead>3)whale=null}
  else if(d>270){whaleT-=dt;if(whaleT<0&&whaleT>-1){whaleT=-9;if(rnd()<.8||!sv.dex.whale){whale={sx:-340,y:H*.16,v:21,t:0,ph:0,hp:SP.whale.hp};Snd.whale();say(sv.calm?'멀리서 불빛이 지나간다':'무언가 커다란 것이 지나간다. 작살을 쏴 보세요',4)}}}
  for(const p of parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.b){p.x+=Math.sin(p.y*.15)*.3;if(p.y<SEA)p.l=0}}parts=parts.filter(p=>p.l>0);
  ping-=dt;findT();tickHunt(dt);Snd.tick(d,sp,!!whale);
  if(sv.tut===1&&tgt&&d>8){sv.tut=2;say('작살 버튼을 누르면 표시된 생물을 쏩니다. 누르고 있으면 계속 나갑니다')}
  $('dock').hidden=!(d<14&&s.max>18);
  // 카메라
  const cx=s.x+s.vx*.45+s.f*W*.07-W/2,cy=s.y+s.vy*.4-H*.52;cam.x+=(cl(cx,0,WW-W)-cam.x)*Math.min(1,dt*3);cam.y+=(cl(cy,-60,WH-H)-cam.y)*Math.min(1,dt*3);
  $('o2').style.width=s.o/val('oxy')*100+'%';$('pw').style.width=s.p/val('pow')*100+'%';$('hp').style.width=s.h+'%';$('o2').parentNode.classList.toggle('low',s.o<18);$('hp').parentNode.classList.toggle('low',s.h<35);
  $('dm').textContent=(d|0)+'m';$('dgm').style.top=Math.min(100,d/6.4)+'%';$('dgl').style.top=Math.min(100,lim/6.4)+'%';let z='';for(const q of ZN)if(d>=q[0])z=q[1];if(z!==s.z&&s.z)say(z);s.z=z;$('dz').textContent=z;$('bn').textContent=`${bagv.length}/${val('bag')}`;$('pn').textContent=kills.reduce((a,q)=>a+q.n,0);
  $('lamp').classList.toggle('on',s.lamp&&s.p>0)}

// 그리기
const vis=(x,y,w,h)=>x+w>cam.x&&x<cam.x+W&&y+h>cam.y&&y<cam.y+H;
function tint(tile,px,py,c,al){g2.globalCompositeOperation='source-over';g2.clearRect(0,0,W,H);const x0=-(((px%1024)+1024)%1024),y0=-(((py%512)+512)%512);for(let x=x0;x<W;x+=1024)for(let y=y0;y<H;y+=512)g2.drawImage(tile,x|0,y|0);g3.globalCompositeOperation='copy';g3.drawImage(cc,0,0);g2.globalCompositeOperation='multiply';g2.fillStyle=css(c);g2.fillRect(0,0,W,H);g2.globalCompositeOperation='destination-in';g2.drawImage(c3,0,0);ctx.globalAlpha=al;ctx.drawImage(cc,0,0);ctx.globalAlpha=1}
const glow=(g,x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(.45,c+'66');q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1};
const h6=c=>c[0]==='#'?c:'#'+c.match(/\d+/g).map(v=>(+v).toString(16).padStart(2,'0')).join('');
function cone(x,y,a,R,sp){const P=[];for(let i=0;i<=44;i++){const q=a+(i/44-.5)*2*sp,cx=Math.cos(q),cy=Math.sin(q);let d=10;while(d<R&&!isSolid(x+cx*d,y+cy*d))d+=5;P.push([cx,cy,d])}return P}
function draw(){const cx=Math.round(cam.x+(shake>0?(rnd()-.5)*shake:0)),cy=Math.round(cam.y+(shake>0?(rnd()-.5)*shake:0)),d0=Math.max(0,(cy-SEA)*M),d1=Math.max(0,(cy+H-SEA)*M),dm=Math.max(0,(cy+H/2-SEA)*M);
  ctx.imageSmoothingEnabled=f.imageSmoothingEnabled=false;
  const CA=colAt(d0,0),CB=colAt(d1,1);for(let y=0;y<H;y+=6){ctx.fillStyle=css(mix(CA,CB,y/H));ctx.fillRect(0,y,W,6)}
  // 얕은 바다의 빛 (첨부 배경 그림)
  const la=cl(1-dm/150,0,1);if(la>0){const y=(SEA-cy)*.55|0;ctx.globalAlpha=la;const x=-(cam.x*.08)|0;ctx.drawImage(IM.light,x,y);if(x+960<W)ctx.drawImage(IM.light,x+960,y);ctx.globalAlpha=1}
  const b0=colAt(dm,0),b1=colAt(dm+30,1);tint(bgT[0],cam.x*.16,cam.y*.18+60,mix(b0,b1,.62),.6);
  if(whale){const z=sv.calm?.4:1,i=F.whale[(whale.ph|0)%F.whale.length];const y=whale.y+Math.sin(whale.t*.5)*8;ctx.globalAlpha=cl(whale.t*.4,0,1)*.92*(whale.dead?cl(1-whale.dead/3,0,1):1);ctx.drawImage(i,whale.sx|0,y|0,i.width*z|0,i.height*z|0);ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter';if(whale.fl>0){ctx.globalAlpha=.55;ctx.drawImage(i,whale.sx|0,y|0,i.width*z|0,i.height*z|0);ctx.globalAlpha=1}if(z===1&&!whale.dead)for(let k=0;k<7;k++)glow(ctx,whale.sx+50+k*36,y+58,22,'#2f9a94',.28);ctx.globalCompositeOperation='source-over'}
  tint(bgT[1],cam.x*.34+300,cam.y*.36,mix(mix(b0,b1,.8),[4,20,44],.16+.1*(1-la)),.62);
  if(cy<SEA){const y=SEA-cy;for(let i=0;i<y;i+=6){ctx.fillStyle=css(mix([92,190,226],[255,232,186],Math.min(1,i/y)));ctx.fillRect(0,i,W,Math.min(6,y-i))}ctx.fillStyle='#fff6dd';for(const[a,b,w]of[[80,22,90],[100,17,46],[430,38,120],[460,33,60],[700,14,70]]){const x=((a-cx*.1+t*2)%(W+140)+W+140)%(W+140)-130|0;if(b<y-8){ctx.fillRect(x,b,w,4);ctx.fillRect(x+8,b-3,w*.5|0,3)}}}
  // 앞쪽 그림
  f.globalCompositeOperation='source-over';f.clearRect(0,0,W,H);const lights=[];
  const put=(q)=>{if(!vis(q.x,q.y,q.w,q.h))return;if(q.r){const[a,w,h]=q.r;if(q.sw)for(let y=0;y<h;y+=3){const o=Math.round(Math.sin(t*1.5+q.x+y*.09)*(1-y/h)*2.6);f.drawImage(IM.reef,a,y,w,3,q.x-cx+o,q.y-cy+y,w,3)}else f.drawImage(IM.reef,a,0,w,h,q.x-cx,q.y-cy,w,h)}else f.drawImage(q.c,q.x-cx|0,q.y-cy|0);if(q.l)lights.push([q.x+18,q.y+18,q.l[0],h6(q.l[1]),.4])};
  if(cy<SEA+10){const b=bases[lvs()]||(bases[lvs()]=base(lvs()));f.drawImage(b,shaft(SEA+40)-115-cx|0,SEA-86-cy+Math.round(Math.sin(t)*1.5))}
  for(const q of decor)if(q.back)put(q);
  for(let j=cy>>8;j<=(cy+H)>>8;j++)for(let i=cx>>8;i<=(cx+W)>>8;i++){const c=CHK[i+','+j];if(c)f.drawImage(c,i*CS-cx,j*CS-cy)}
  for(const q of decor)if(!q.back)put(q);
  for(const a of air)if(a.n&&vis(a.x-30,a.y-30,60,60)){for(let i=0;i<7;i++){const r=3+(i*7%5),x=a.x-cx+Math.sin(i*2.4+t*.8)*15,y=a.y-cy+Math.cos(i*1.7+t*.6)*8;f.strokeStyle='#c9f7ff';f.lineWidth=1;f.beginPath();f.arc(x|0,y|0,r,0,TAU);f.stroke();f.fillStyle='#ffffff';f.fillRect((x-r*.5)|0,(y-r*.5)|0,2,1)}lights.push([a.x,a.y,42,'#7fe8ff',.6])}
  for(const o of loot){if(!vis(o.x-20,o.y-20,40,40))continue;if(o.k==='core'){lights.push([o.x,o.y,90+Math.sin(t*2)*10,'#8df5d8',.9]);continue}const i=L[o.k];f.drawImage(i,o.x-i.width/2-cx|0,o.y-i.height/2-cy|0);if(o.k==='crystal'||o.k==='signal')lights.push([o.x,o.y,40,o.k==='signal'?'#9f8bea':'#4cc2ee',.6])}
  for(const c of cr){if(!vis(c.x-50,c.y-40,100,80))continue;const A=F[c.k],n=A.length,i=A[((c.ph|0)%n+n)%n],y=c.y-i.height/2-cy+(c.s.b==='float'?Math.sin(t+c.oy)*4:0);if(c.k==='puffer'&&(c.mad>0||c.sp>0)){const I=c.f>0?i:A.r[((c.ph|0)%n+n)%n],w=i.width*1.4|0,h=i.height*1.55|0;f.drawImage(I,c.x-w/2-cx|0,c.y-h/2-cy|0,w,h)}else if(c.f>0||c.k==='jelly')f.drawImage(i,c.x-i.width/2-cx|0,y|0);else f.drawImage(A.r[((c.ph|0)%n+n)%n],c.x-i.width/2-cx|0,y|0);if(c.fl>0){f.globalCompositeOperation='lighter';const I=c.f>0||c.k==='jelly'?i:A.r[((c.ph|0)%n+n)%n];f.drawImage(I,c.x-i.width/2-cx|0,y|0);f.drawImage(I,c.x-i.width/2-cx|0,y|0);f.globalCompositeOperation='source-over'}if(c.s.l)lights.push([c.x+(c.k==='angler'?c.f*27:0),c.y-(c.k==='angler'?12:c.k==='jelly'?12:0),c.s.l[0]*(1+Math.sin(t*2+c.ph*.1)*.1),c.s.l[1],.7])}
  let S,sx,sy,lx,ly;if(sub){S=sub.T;sx=Math.round(sub.x-cx);sy=Math.round(sub.y-cy+Math.sin(t*1.8)*1.4);const im=subs[S===SUB[0]?0:S===SUB[1]?1:2][(sub.f>0?0:3)+((t*(6+Math.hypot(sub.vx,sub.vy)*.12))|0)%3];if(!(sub.inv>0&&((t*16)|0)%2))f.drawImage(im,sx-(S.w>>1),sy-S.cy);lx=sub.x+sub.f*(S.lx-S.w/2);ly=sub.y+S.ly-S.cy}
  // 조명
  const am=cl(1-(dm-40)/330,0,1),amb=mix([26,38,66],[255,255,255],am**1.25);l.globalCompositeOperation='source-over';l.fillStyle=css(amb);l.fillRect(0,0,W,H);l.globalCompositeOperation='lighter';let P,R=0;
  if(sub){glow(l,sx,sy,130,'#b4c6cc',.95*(1-am*.7));if(sub.lamp&&sub.p>0){R=val('lamp');P=cone(lx,ly,sub.a,R,.42);const X=lx-cx,Y=ly-cy;for(const[z,al]of[[1,.75],[.6,.5]]){const g=l.createRadialGradient(X,Y,4,X,Y,R+16);g.addColorStop(0,'#fff2c8');g.addColorStop(.6,'#c9a970');g.addColorStop(1,'#00000000');l.globalAlpha=al*(1-am*.75);l.fillStyle=g;l.beginPath();l.moveTo(X,Y);const n=P.length,o=Math.round(n*(1-z)/2);for(let i=o;i<n-o;i++){const p=P[i],D=p[2]+18;l.lineTo(X+p[0]*D,Y+p[1]*D)}l.fill()}l.globalAlpha=1}}
  for(const q of lights)glow(l,q[0]-cx,q[1]-cy,q[2],q[3],q[4]*(1-am*.8));
  g2.globalCompositeOperation='source-over';g2.clearRect(0,0,W,H);g2.drawImage(fg,0,0);g2.globalCompositeOperation='multiply';g2.drawImage(lm,0,0);g2.globalCompositeOperation='destination-in';g2.drawImage(fg,0,0);ctx.drawImage(cc,0,0);
  // 빛 번짐
  ctx.globalCompositeOperation='lighter';if(P){const X=lx-cx,Y=ly-cy,g=ctx.createRadialGradient(X,Y,2,X,Y,R);g.addColorStop(0,'#ffe9a8');g.addColorStop(.35,'#a88a50');g.addColorStop(1,'#00000000');ctx.fillStyle=g;for(const[z,al]of[[1,.2],[.55,.16]]){ctx.globalAlpha=al*(1-am*.45);ctx.beginPath();ctx.moveTo(X,Y);const n=P.length,o=Math.round(n*(1-z)/2);for(let i=o;i<n-o;i++)ctx.lineTo(X+P[i][0]*P[i][2],Y+P[i][1]*P[i][2]);ctx.fill()}ctx.globalAlpha=1;glow(ctx,X,Y,13,'#ffe9a8',.8)}
  for(const q of lights)glow(ctx,q[0]-cx,q[1]-cy,q[2]*.75,q[3],q[4]*.32*(1-am*.6));
  ctx.globalCompositeOperation='source-over';
  for(const p of snow){let x=((p.x-cx*p.z)%W+W)%W,y=((p.y-cy*p.z+t*5*p.z)%H+H)%H;if(cy+y<SEA)continue;const c=sub&&st==='dive'&&inCone(cx+x,cy+y);ctx.globalAlpha=c?.8:.22;ctx.fillStyle=c?'#fff2c8':'#bfe6ee';ctx.fillRect(x|0,y|0,p.z>1.15?2:1,p.z>1.15?2:1)}
  ctx.globalAlpha=1;for(const p of parts){const x=p.x-cx|0,y=p.y-cy|0;if(p.b){ctx.fillStyle='#c9f1f7';const r=p.l>.9?3:2;ctx.fillRect(x,y-1,r,1);ctx.fillRect(x-1,y,1,r);ctx.fillRect(x+r,y,1,r);ctx.fillRect(x,y+r,r,1)}else{ctx.fillStyle=p.c;ctx.fillRect(x,y,2,2)}}
  // 수면과 하늘
  if(cy<SEA+4){const y=SEA-cy;const G=ctx;G.globalCompositeOperation='destination-over';G.globalCompositeOperation='source-over';ctx.fillStyle='#8fdcea';for(let x=0;x<W;x+=4){const o=Math.round(Math.sin((x+cx)*.05+t*1.6)*2+Math.sin((x+cx)*.021-t)*2);ctx.fillStyle='#eafcf4';ctx.fillRect(x,y+o,4,2);ctx.fillStyle='#8be6e2';ctx.fillRect(x,y+o+2,4,3)}}
  if(st==='dive'){
    for(const p of spears){const v=Math.hypot(p.vx,p.vy),a=p.vx/v,b=p.vy/v,X=p.x-cx,Y=p.y-cy;for(let i=-15;i<=4;i++){ctx.fillStyle=i>1?'#f4f8ef':i>-3?'#b4c0c4':i<-12?'#ffc84a':'#566270';const w=i>1?1:2;ctx.fillRect(X+a*i|0,Y+b*i|0,w,w);if(i===0||i===-1||i===-14||i===-13){ctx.fillRect(X+a*i-b*2|0,Y+b*i+a*2|0,1,1);ctx.fillRect(X+a*i+b*2|0,Y+b*i-a*2|0,1,1)}}ctx.fillStyle='#c9f1f7';for(let i=20;i<46;i+=9)ctx.fillRect(X-a*i+(rnd()-.5)*3|0,Y-b*i+(rnd()-.5)*3|0,1,1)}
    for(const b of bolts){const v=Math.hypot(b.vx,b.vy),X=b.x-cx,Y=b.y-cy;for(let i=-5;i<=5;i++){ctx.fillStyle=i>2?'#fff3d6':i>-2?'#e8786c':'#7a2f2a';ctx.fillRect(X+b.vx/v*i|0,Y+b.vy/v*i|0,2,2)}}
    for(const o of drops){const X=o.x-cx|0,Y=o.y-cy+Math.sin(t*5+o.x)*1.5|0;ctx.drawImage(MEAT[SP[o.k].g],X-8,Y-7)}
    for(const o of loot)if(o.k!=='core'&&vis(o.x-10,o.y-10,20,20)){const q=(t*1.1+o.ph)%3;if(q<.4){const x=o.x-cx+4|0,y=o.y-cy-6|0,r=q<.13||q>.27?1:3;ctx.fillStyle='#fffbe0';ctx.fillRect(x-r,y,r*2+1,1);ctx.fillRect(x,y-r,1,r*2+1)}}
  }
  overlay(cx,cy)}
// 조준, 체력, 숫자, 소나는 도트 화면 위에 기기 해상도로 매끈하게 그린다. 좌표 단위는 CSS 픽셀
function overlay(cx,cy){u.setTransform(UD,0,0,UD,0,0);u.clearRect(0,0,CSSW,CSSH);if(st!=='dive')return;u.lineCap='round';u.lineJoin='round';
  const X=x=>(x-cx)*K,Y=y=>(y-cy)*K,ring=(x,y,r,c,w,a)=>{u.globalAlpha=a;u.strokeStyle=c;u.lineWidth=w;u.beginPath();u.arc(x,y,r,0,TAU);u.stroke();u.globalAlpha=1};
  if(ping>0){const r=(5-ping)*260;if(r<640){const a=cl(1-r/640,0,1);ring(X(sub.px),Y(sub.py),r*K,'#7ff0e0',2.5,a);ring(X(sub.px),Y(sub.py),Math.max(1,r-14)*K,'#7ff0e0',1.2,a*.5)}
    for(const o of loot){const D=Math.hypot(o.x-sub.px,o.y-sub.py);if(D>r||(D>620&&o.k!=='core'&&!o.sig)||D>1500)continue;const x=cl(X(o.x),22,CSSW-22),y=cl(Y(o.y),22,CSSH-22),c=o.k==='core'||o.sig?'#c9a8ff':'#7ff0e0',q=t*1.4%1,a=cl(ping,0,1);ring(x,y,6+q*10,c,2,(1-q)*a);u.globalAlpha=a;u.fillStyle=c;u.beginPath();u.arc(x,y,3.5,0,TAU);u.fill();u.globalAlpha=1}}
  const aim=(x,y,a,b,c)=>{const q=8;for(const[w,k]of[[4.5,'#0818278c'],[2,c]]){u.strokeStyle=k;u.lineWidth=w;u.beginPath();for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const px=x+i*a,py=y+j*b;u.moveTo(px-i*q*1.5,py);u.lineTo(px-i*q*.6,py);u.quadraticCurveTo(px,py,px,py-j*q*.6);u.lineTo(px,py-j*q*1.5)}u.stroke()}};
  const arc=(x0,y0,x1,y1,c,w)=>{u.strokeStyle=c;u.lineWidth=w;u.beginPath();u.moveTo(x0,y0);for(let i=1;i<6;i++)u.lineTo(x0+(x1-x0)*i/6+(rnd()-.5)*16,y0+(y1-y0)*i/6+(rnd()-.5)*16);u.lineTo(x1,y1);u.stroke()};
  const burst=(x,y,R,a)=>{u.globalAlpha=cl(a,0,1);for(let i=0;i<11;i++){const q=i/11*TAU+rnd()*.4,l=R*(.65+rnd()*.35);arc(x,y,x+Math.cos(q)*l,y+Math.sin(q)*l,i%3?'#7ff0e0':'#ffffff',i%3?2.5:1.5)}ring(x,y,R,'#7ff0e0',3,cl(a,0,1))};
  if(zapA>0)burst(X(sub.x),Y(sub.y),ZR*K*(1-zapA*.5),zapA*2.6);
  for(const c of cr){if(!vis(c.x-140,c.y-140,280,280))continue;if(c.s.volt&&c.ag){if(c.ch>0&&c.ch<.75){u.globalAlpha=.12+c.ch*.3;u.fillStyle='#ff5a40';u.beginPath();u.arc(X(c.x),Y(c.y),130*K,0,TAU);u.fill();ring(X(c.x),Y(c.y),130*K,'#ff5a40',2,.9)}if(c.va>0)burst(X(c.x),Y(c.y),130*K,c.va*2.5)}
    if(c.sp>0&&c.sp<1)ring(X(c.x),Y(c.y),(F[c.k][0].width*.5+22*(1-c.sp))*K,'#ff7a5c',2.5,.3+c.sp*.6);
    if(c.stun>0)for(let i=0;i<2;i++){const a=rnd()*TAU,w=F[c.k][0].width*.45*K;arc(X(c.x)+Math.cos(a)*w,Y(c.y)+Math.sin(a)*w*.6,X(c.x)-Math.cos(a)*w*.4,Y(c.y)-Math.sin(a)*w*.4,'#7ff0e0',1.5)}}
  // 돌진할 길을 미리 보여 준다
  for(const c of cr)if(!c.s.volt&&c.ag&&c.ch>0&&c.ch<.75&&vis(c.x-60,c.y-60,120,120)){const L=Math.max(0,c.s.atk[1]*(c.s.long?1.5:1.1))+F[c.k][0].width*.5,w=(F[c.k][0].height*.5+6)*K,x=X(c.x),y=Y(c.y),a=c.ax*L*K,b=c.ay*L*K,gr=u.createLinearGradient(x,y,x+a,y+b);gr.addColorStop(0,'#ff5a4000');gr.addColorStop(.25,'#ff5a40');gr.addColorStop(1,'#ff5a4000');u.globalAlpha=c.ch>.6?.75:.2+c.ch*.5;u.strokeStyle=gr;u.lineWidth=w;u.lineCap='butt';u.beginPath();u.moveTo(x,y);u.lineTo(x+a,y+b);u.stroke();u.globalAlpha=1;u.lineCap='round'}
  const pill=(x,y,w,h)=>{u.beginPath();u.arc(x+h/2,y+h/2,h/2,1.5708,4.7124);u.arc(x+Math.max(h,w)-h/2,y+h/2,h/2,-1.5708,1.5708);u.fill()};
  const bar=(x,y,w,v)=>{u.fillStyle='#081827d9';pill(x-w/2-2,y-2,w+4,9);u.fillStyle='#ff7a5c';if(v>0)pill(x-w/2,y,w*cl(v,0,1),5)};
  for(const c of cr)if(c.hp<c.s.hp&&vis(c.x-40,c.y-40,80,80)){const i=F[c.k][0];bar(X(c.x),Y(c.y-i.height/2)-13,cl(i.width*.8,28,56),c.hp/c.s.hp)}
  const wq=whale&&whale.hp>0?whaleC():null;if(wq&&whale.hp<SP.whale.hp)bar(X(wq.x),whale.y*K-10,sv.calm?80:170,whale.hp/SP.whale.hp);
  if(tgt){if(tgt.wh){if(wq)aim(X(wq.x),Y(wq.y),(sv.calm?64:150)*K,(sv.calm?28:54)*K,'#ffc84a')}else{const i=F[tgt.k][0];aim(X(tgt.c.x),Y(tgt.c.y),(i.width/2+5)*K,(i.height/2+4)*K,open_(tgt.c)?'#8df5d8':tgt.c.ag?'#ff7a5c':'#ffc84a')}}
  if(near){const n=near.k==='core'?26:15;aim(X(near.x),Y(near.y),n*K,n*K,'#8df5d8')}
  u.textAlign='center';u.lineWidth=4;for(const p of pops){u.font=`800 ${p.s==='!'?26:p.big?23:15}px P,sans-serif`;u.globalAlpha=cl(p.l*2,0,1);u.strokeStyle='#081827';u.strokeText(p.s,X(p.x),Y(p.y));u.fillStyle=p.c;u.fillText(p.s,X(p.x),Y(p.y))}u.globalAlpha=1}

const show=()=>{$('hud').hidden=!(st==='dive');$('title').hidden=!(st==='title'||st==='load');$('base').hidden=st!=='base';$('pz').hidden=st!=='pause';$('end').hidden=st!=='end';if(st==='base')drawBase();if(st!=='dive'){inp.x=inp.y=0;inp.b=inp.fire=inp.dg=false;sid=null;$('stick').hidden=true;Snd.tick(0,-1,false)}
  $('snd').textContent='소리: '+(sv.snd?'켜짐':'꺼짐');$('calm').textContent='거대 생물: '+(sv.calm?'작고 멀게':'원래 크기')};
let tab='ups';function drawBase(){$('cash').textContent=sv.money.toLocaleString();$('sn').textContent=`잠수정 ${tier()+1}호`;$('info').textContent=`최고 ${sv.best|0}m`;const nx=lvs()<5?5:lvs()<11?11:0;$('nx').textContent=nx?`다음 잠수정까지 강화 ${nx-lvs()}번`:'최종 잠수정';$('nb').style.width=(nx===5?lvs()/5:nx?(lvs()-5)/6:1)*100+'%';
  $('ups').hidden=tab!=='ups';$('dex').hidden=tab!=='dex';$('t1').classList.toggle('sel',tab==='ups');$('t2').classList.toggle('sel',tab==='dex');
  const u=$('ups'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};u.textContent='';
  for(const k in UP){const q=UP[k],n=sv.lv[k],d=el('div','up'),ic=el('i','ic');ic.innerHTML=icon(k);const pip=el('span','pip');for(let i=0;i<4;i++)pip.append(el('s',i<=n?'f':''));
    const b=el('button',n>=3?'s':'',n<3?q.c[n].toLocaleString():'완료');b.id='up-'+k;b.disabled=n>=3||sv.money<q.c[n];
    b.onclick=()=>{if(sv.money<q.c[n])return;const o=tier();sv.money-=q.c[n];sv.lv[k]++;save();Snd.buy();$('res').textContent=tier()>o?`새 잠수정 ${tier()+1}호를 인도받았습니다.`:`${q.n} 강화 완료`;drawBase()};
    d.append(ic,el('b','',q.n),pip,el('small','',n<3?`${q.v[n]} → ${q.v[n+1]}${q.u}${q.t?' '+q.t[n+1]:''}`:`${q.v[n]}${q.u}`),b);u.append(d)}
  const D=$('dex');D.textContent='';$('t2').textContent=`도감 ${Object.keys(sv.dex).length}/${Object.keys(SP).length}`;for(const k of Object.keys(SP).sort((a,b)=>SP[a].d[0]-SP[b].d[0])){const d=document.createElement('div');d.className='dx';const c=thumb(k,72,44);const ph=document.createElement('div');ph.className='q';ph.textContent='?';d.append(sv.dex[k]?c:ph,sv.dex[k]?SP[k].n:`${SP[k].d[0]}m 아래`);const e=document.createElement('em');e.textContent=sv.dex[k]?`${sv.kill[k]||0}마리`:GR[SP[k].g];d.append(e);D.append(d)}}

let last=0;function step(dt){t+=dt;shake=Math.max(0,shake-dt*12);if(msgT>0&&(msgT-=dt)<=0)$('msg').style.opacity=0;if(cardT>0&&(cardT-=dt)<=0)$('card').hidden=true;
  if(st==='dive')tickDive(dt);else if(st==='title'||st==='base'){const x=shaft(SEA+40),B=st==='base';sub.T=SUB[tier()];if(B){cam.x=x-W*.2;cam.y=SEA-86;sub.x=x+4;sub.y=SEA+sub.T.cy+24;sub.f=1;sub.a=.18+Math.sin(t*.7)*.1}else{cam.x=x-W*.52+Math.sin(t*.12)*26;cam.y=SEA+20;sub.x=x+W*.1+Math.sin(t*.3)*16;sub.y=SEA+H*.5+Math.sin(t*.8)*5;sub.f=1;sub.a=.3+Math.sin(t*.5)*.2}sub.lamp=true;sub.p=99;sub.vx=30;moveCr(dt,sub,false);Snd.tick(20,-1,false)}}
function loop(n){const dt=Math.min(.05,(n-last)/1000||.016);last=n;if(st!=='pause'&&st!=='end'){step(dt);draw()}requestAnimationFrame(loop)}

// 입력
cv.addEventListener('pointerdown',e=>{const p=loc(e);if(st!=='dive'||sid!==null||p.x>CSSW*.6)return;sid=e.pointerId;so=p;const s=$('stick');s.hidden=false;s.style.left=p.x+'px';s.style.top=p.y+'px';s.firstChild.style.transform=''});
addEventListener('pointermove',e=>{if(e.pointerId!==sid)return;const p=loc(e);let x=p.x-so.x,y=p.y-so.y;const d=Math.hypot(x,y);if(d>46){x*=46/d;y*=46/d}$('stick').firstChild.style.transform=`translate(${x}px,${y}px)`;const m=Math.hypot(x,y);inp.x=m<6?0:x/46;inp.y=m<6?0:y/46});
const up=e=>{if(e.pointerId===sid){sid=null;inp.x=inp.y=0;$('stick').hidden=true}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const tap=(i,fn)=>$(i).addEventListener('pointerdown',e=>{e.preventDefault();fn()});
const lampT=()=>{sub.lamp=!sub.lamp;Snd.get()};tap('shot',()=>{inp.fire=true;shoot()});for(const n of['pointerup','pointercancel','pointerleave'])$('shot').addEventListener(n,()=>{inp.fire=false});tap('grab',grab);tap('sonar',sonar);tap('zap',zap);tap('lamp',lampT);tap('boost',()=>{inp.b=inp.dg=true;$('boost').classList.add('on')});
for(const n of['pointerup','pointercancel','pointerleave'])$('boost').addEventListener(n,()=>{inp.b=false;$('boost').classList.remove('on')});
addEventListener('keydown',e=>{key[e.code]=true;if(e.repeat||st!=='dive')return;({ShiftLeft:()=>{inp.dg=true},Space:shoot,KeyE:grab,KeyQ:sonar,KeyR:zap,KeyF:lampT,Escape:()=>{st='pause';show()}}[e.code]||(()=>{}))();if(e.code==='Space')e.preventDefault()});addEventListener('keyup',e=>key[e.code]=false);
addEventListener('contextmenu',e=>e.preventDefault());for(const g of['gesturestart','gesturechange'])document.addEventListener(g,e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&st==='dive'){st='pause';show()}});
$('go').onclick=()=>{Snd.init();Snd.set(sv.snd);if(sv.dives){$('res').textContent='잠수정이 출항 준비를 마쳤습니다.';st='base';show()}else newDive(false)};$('dive').onclick=()=>{Snd.init();Snd.set(sv.snd);newDive()};$('dock').onclick=()=>{Snd.rare();home(false)};
$('pause').onclick=()=>{st='pause';show()};$('cont').onclick=()=>{st='dive';show()};$('quit').onclick=()=>home(true);$('t1').onclick=()=>{tab='ups';drawBase()};$('t2').onclick=()=>{tab='dex';drawBase()};$('endb').onclick=()=>home(false);
$('snd').onclick=()=>{sv.snd=!sv.snd;Snd.set(sv.snd);save();show()};$('calm').onclick=()=>{sv.calm=!sv.calm;save();show()};
addEventListener('resize',fit);
(async()=>{fit();const[s,cre,r,b]=await Promise.all([load('subs.png'),load('creatures.png'),load('reef.png'),load('light.png')]);IM={subs:s,reef:r};
  // 배경 그림의 아래쪽과 양끝을 부드럽게 지운다
  const lc=mk(960,223),g=lc.getContext('2d');g.drawImage(b,0,0);const im=g.getImageData(0,0,960,223);for(let y=0;y<223;y++)for(let x=0;x<960;x++){const a=cl((223-y)/110,0,1)*cl((960-x)/90,0,1);im.data[(y*960+x)*4+3]=a+BAY[(x&3)+(y&3)*4]*.12>1?255:Math.max(0,a)*255}g.putImageData(im,0,0);IM.light=lc;
  subs=SUB.map((q,k)=>{const a=[];for(let i=0;i<3;i++){const c=mk(q.w,q.h),g=c.getContext('2d'),pw=k?0:7;g.drawImage(s,q.x+pw,0,q.w-pw,q.h,pw,0,q.w-pw,q.h);if(pw){const z=[1,.55,.2][i],h=30,y0=23+15*(1-z);g.imageSmoothingEnabled=false;g.drawImage(s,q.x,23,pw,h,0,y0,pw,h*z)}else{g.globalCompositeOperation='source-atop';g.fillStyle='#ffffff30';g.fillRect(1,38+i*11,8,5)}a.push(c)}return[...a,...a.map(flip)]});
  dressUI();F=fishes(cre);for(const k in F)F[k].r=F[k].map(flip);L=loots();MEAT=meats();WR=wreck();RU=ruin();DP=deep(rng(5));
  await buildWorld(p=>{$('load').firstChild.style.width=p*100+'%'});plant();bgT=[bgTile(3,7,true),bgTile(8,6,true)];
  newDive(true);st='title';$('load').hidden=true;$('go').hidden=false;$('go').textContent=sv.dives?'이어서 하기':'탐사 시작';show();requestAnimationFrame(loop)})().catch(e=>{console.error(e);$('load').replaceWith('불러오지 못했습니다. 페이지를 새로 고쳐 주세요.')});
