// 그림. 나중에 이미지로 바꿀 때는 이 파일만 고치면 된다.
const REEF={"cA": [0, 0, 59, 55], "cB": [61, 0, 54, 43], "cC": [117, 0, 36, 25], "cD": [155, 0, 43, 24], "bA": [200, 0, 57, 27], "bB": [259, 0, 58, 29], "bC": [319, 0, 44, 19], "bD": [365, 0, 44, 25], "bE": [411, 0, 31, 15], "gA": [444, 0, 62, 58], "gB": [508, 0, 41, 39], "gC": [551, 0, 40, 35], "gD": [593, 0, 39, 54], "gE": [634, 0, 30, 23], "rB": [731, 0, 35, 13], "rD": [803, 0, 45, 18], "rE": [850, 0, 24, 8], "rF": [876, 0, 33, 14], "rG": [911, 0, 23, 9], "rH": [936, 0, 61, 15]};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const ramp=(...a)=>a.map(hex);
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
class Spr{
  constructor(w,h){this.w=w;this.h=h;this.d=new Uint8ClampedArray(w*h*4)}
  px(x,y,c,a=255){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4;this.d[i]=c[0];this.d[i+1]=c[1];this.d[i+2]=c[2];this.d[i+3]=a}
  on(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h&&this.d[(y*this.w+x)*4+3]>0}
  sh(x,y,r,v,a){this.px(x,y,r[Math.max(0,Math.min(r.length-1,Math.round(v*(r.length-1)+BAY[(x&3)+(y&3)*4]*.55)))],a)}
  // 둥근 덩어리: 왼쪽 위에서 빛을 받는다
  ell(cx,cy,rx,ry,r,o={}){const c=Math.cos(o.rot||0),s=Math.sin(o.rot||0),R=Math.max(rx,ry)+1;
    for(let y=Math.floor(cy-R);y<=cy+R;y++)for(let x=Math.floor(cx-R);x<=cx+R;x++){const X=x-cx,Y=y-cy,u=(X*c+Y*s)/rx,v=(-X*s+Y*c)/ry,q=u*u+v*v;if(q>1)continue;
      const n=Math.sqrt(1-q),l=.42+.6*(-.3*(X/R)*1.2-.62*(Y/Math.min(rx,ry,R))*.9+.42*n);this.sh(x,y,o.pat&&o.pat(u,v)||r,l,o.a)}}
  poly(p,r,o={}){let a=1e9,b=-1e9;for(const q of p){a=Math.min(a,q[1]);b=Math.max(b,q[1])}
    for(let y=Math.floor(a);y<=b;y++){const X=[];for(let i=0;i<p.length;i++){const[x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length];if((y0<=y)!=(y1<=y))X.push(x0+(y-y0)/(y1-y0)*(x1-x0))}
      X.sort((m,n)=>m-n);for(let i=0;i+1<X.length;i+=2)for(let x=Math.ceil(X[i]);x<=X[i+1];x++)this.sh(x,y,r,o.f?o.f(x,y):.8-.6*(y-a)/(b-a+1),o.a)}}
  line(x0,y0,x1,y1,c,w=1,a){const n=Math.ceil(Math.hypot(x1-x0,y1-y0))*2||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let k=0;k<w;k++)for(let j=0;j<w;j++)this.px(Math.round(x)+j,Math.round(y)+k,c,a)}}
  out(c){const add=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!this.on(x,y)&&(this.on(x-1,y)||this.on(x+1,y)||this.on(x,y-1)||this.on(x,y+1)))add.push([x,y]);for(const[x,y]of add)this.px(x,y,c);return this}
  cv(){const c=mk(this.w,this.h);c.getContext('2d').putImageData(new ImageData(this.d,this.w,this.h),0,0);return c}
  // 열마다 위아래로 밀어 헤엄치는 동작을 만든다. 꼬리(왼쪽)일수록 크게
  sway(n,amp,k=.12){const f=[];for(let i=0;i<n;i++){const s=new Spr(this.w,this.h);for(let x=0;x<this.w;x++){const o=Math.round(Math.sin(i/n*6.283+x*k)*amp*(1-x/this.w)**1.3);for(let y=0;y<this.h;y++){const j=(y*this.w+x)*4;if(this.d[j+3])s.px(x,y+o,[this.d[j],this.d[j+1],this.d[j+2]],this.d[j+3])}}f.push(s.cv())}return f}
}
const flip=c=>{const f=mk(c.width,c.height),g=f.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return f};
const OUT=hex('#0b1626'),WHT=hex('#f4f8ef'),BLK=hex('#0a0f1a');
const eye=(s,x,y,b)=>{s.px(x,y,BLK);s.px(x+1,y,BLK);s.px(x,y+1,BLK);s.px(x+1,y+1,BLK);s.px(x,y,WHT);if(b){s.px(x-1,y,WHT);s.px(x-1,y+1,WHT)}};

const FISH={"sardine": [0, 0, 31, 11], "clown": [32, 0, 30, 18], "barra": [63, 0, 66, 19], "tang": [130, 0, 36, 20], "puffer": [167, 0, 38, 22], "stripe": [206, 0, 34, 24], "eel": [0, 25, 98, 24], "squid": [99, 25, 68, 27], "tuna": [168, 25, 60, 29], "mahi": [229, 25, 58, 29], "trigger": [0, 55, 46, 31], "moray": [47, 55, 62, 34], "lion": [110, 55, 46, 36], "turtle": [157, 55, 68, 39], "angler": [226, 55, 62, 40], "coel": [0, 96, 88, 48], "seahorse": [89, 96, 30, 49], "sail": [120, 96, 96, 51], "ray": [217, 96, 82, 54], "shark": [0, 151, 110, 56], "jelly": [111, 151, 44, 61], "whale": [0, 213, 330, 110]};
// creatures.png의 한 장짜리 그림을 움직여 유영 프레임을 만든다. 오른쪽을 본다
function fishes(img){const F={},src=mk(img.width,img.height),sg=src.getContext('2d');sg.drawImage(img,0,0);
  const cut=(k,n,px,py,fn)=>{const[x,y,w,h]=FISH[k],d=sg.getImageData(x,y,w,h).data,a=[];for(let i=0;i<n;i++){const s=new Spr(w+px*2,h+py*2),T=i/n*6.2832;
      for(let Y=0;Y<s.h;Y++)for(let X=0;X<s.w;X++){const q=fn(X-px,Y-py,T,w,h),u=Math.round(q[0]),v=Math.round(q[1]);if(u<0||v<0||u>=w||v>=h)continue;const o=(v*w+u)*4;if(d[o+3])s.px(X,Y,[d[o],d[o+1],d[o+2]],d[o+3])}a.push(s.cv())}return a};
  // 꼬리(왼쪽)로 갈수록 크게 흔들린다
  const swim=(amp,k,p=1.6)=>(x,y,T,w)=>[x,y-Math.sin(T+x*k)*amp*Math.max(0,1-x/w)**p];
  F.stripe=cut('stripe',8,0,3,swim(2.4,.16));F.sardine=cut('sardine',8,0,3,swim(2.2,.2));
  F.seahorse=cut('seahorse',8,3,1,(x,y,T,w,h)=>[x-Math.sin(T+y*.12)*1.8*(y/h)**1.4,y]);
  F.turtle=cut('turtle',10,0,6,(x,y,T,w,h)=>{const low=Math.max(0,y/h-.5)*2;return[x-Math.sin(T)*4*low,y-Math.cos(T)*3.4*low*(x>w*.35?1:.5)-Math.sin(T)*.8]});
  F.ray=cut('ray',12,0,5,(x,y,T,w,h)=>{const c=h*.56,wing=x>w*.3&&x<w*.85?1:0,z=wing?.82+.2*Math.cos(T):1;return[x,c+(y-c)/z-(x<w*.3?Math.sin(T+x*.12)*1.6*(1-x/(w*.3)):0)]});
  F.jelly=cut('jelly',10,5,3,(x,y,T,w,h)=>{const c=w/2,bell=y<h*.38,z=bell?1+.1*Math.sin(T)*(y/(h*.38)):1+.1*Math.sin(T-.6);return[c+(x-c)/z-(bell?0:Math.sin(T+y*.17)*2.2*((y/h-.38)/.62)),y-Math.sin(T)*1.5]});
  F.squid=cut('squid',8,0,3,(x,y,T,w,h)=>{const c=h/2,ten=x<w*.38,z=ten?1:1-.08*Math.sin(T);return[x,c+(y-c)/z-(ten?Math.sin(T+x*.22)*2.4*(1-x/(w*.38)):0)]});
  F.angler=cut('angler',8,0,3,swim(2.6,.1,2));F.eel=cut('eel',12,0,8,(x,y,T,w)=>[x,y-Math.sin(T+x*.085)*(1.2+5*Math.max(0,1-x/w))]);
  for(const[k,m,q]of[['clown',2,.2],['tang',2.2,.16],['puffer',2,.12],['trigger',2.4,.12],['lion',2,.14],['tuna',3.4,.09],['mahi',3.6,.1],['barra',3.4,.1],['sail',5,.06],['shark',6,.05],['moray',2.4,.12],['coel',4,.07]])F[k]=cut(k,8,0,Math.ceil(m)+1,swim(m,q));
  F.whale=cut('whale',12,0,14,(x,y,T,w)=>[x,y-Math.sin(T+x*.012)*11*Math.max(0,1-x/w)**1.7]);
  return F}
function loots(){
  const L={},gold=ramp('#6e4312','#b67a1e','#f0b92e','#ffe07a','#fffbd0');
  { const s=new Spr(20,16),r=ramp('#5f4a6e','#a27f9c','#e0b9c0','#fbe9dc');s.poly([[2,9],[18,9],[15,14],[5,14]],r);s.poly([[1,8],[4,2],[10,0],[16,2],[19,8]],r,{f:(x)=>Math.abs((x%4)-2)<1?.85:.4});s.ell(10,9,3,3,ramp('#b9cdd8','#ffffff'));L.pearl=s.out(OUT).cv() }
  { const s=new Spr(20,18),r=ramp('#26384c','#3d566a','#5d7a86','#86a19f'),c=ramp('#8c3f1e','#d97a35','#ffbf6b','#fff0c0');s.poly([[2,16],[4,6],[11,2],[17,7],[18,16]],r);s.ell(8,8,2.4,2,c);s.ell(13,11,2.8,2.2,c);s.ell(6,13,1.6,1.5,c);L.ore=s.out(OUT).cv() }
  { const s=new Spr(22,24),r=ramp('#14407a','#2478c0','#4cc2ee','#a8f2ff','#ffffff');s.poly([[8,22],[7,8],[11,1],[14,8],[14,22]],r,{f:x=>x<10?.9:x<12?.6:.25});s.poly([[4,22],[1,13],[4,9],[8,14],[8,22]],r,{f:x=>x<5?.75:.3});s.poly([[14,22],[15,14],[19,10],[21,16],[18,22]],r,{f:x=>x<18?.7:.25});L.crystal=s.out(OUT).cv() }
  { const s=new Spr(26,20),w=ramp('#3a2018','#633722','#955731','#c48548');s.poly([[2,9],[24,9],[24,18],[2,18]],w,{f:(x,y)=>y%4==0?.15:.6});s.poly([[3,8],[5,2],[21,2],[23,8]],w);s.ell(13,8,9,2.4,gold);for(const x of[4,20])s.poly([[x,3],[x+2,3],[x+2,18],[x,18]],gold,{f:()=>.5});s.ell(13,12,2,2.4,gold);L.chest=s.out(OUT).cv() }
  { const s=new Spr(22,24),r=ramp('#27434c','#3f6a6c','#6b9688','#a5c4a0'),g=hex('#8df5d8');s.poly([[2,5],[8,1],[19,3],[20,22],[3,22]],r);for(const[a,b,c,d]of[[6,7,11,7],[14,6,16,9],[6,11,8,14],[11,11,16,11],[6,18,12,18],[15,15,15,19]])s.line(a,b,c,d,g);L.tablet=s.out(OUT).cv() }
  { const s=new Spr(20,20),r=ramp('#2c2350','#5a49a0','#9f8bea','#e2d8ff'),g=hex('#aefce8');s.ell(10,10,8,8,r);s.ell(10,10,4.6,4.6,ramp('#0c1f33','#123a50'));s.ell(10,10,2.4,2.4,[g,WHT]);for(let a=0;a<6.2;a+=1.047)s.ell(10+Math.cos(a)*8,10+Math.sin(a)*8,1.6,1.6,r);L.signal=s.out(OUT).cv() }
  return L;
}
// 사냥 보수로 떠오르는 고깃덩이. 등급마다 색이 다르다
function meats(){return[['#7a2f2a','#c4574a','#f0957c','#ffd9c0'],['#5a2a63','#9b4b9a','#dd8fd0','#ffe0f6'],['#8a5a12','#e0a52c','#ffdf7a','#fffbe0']].map(c=>{const s=new Spr(17,14),r=ramp(...c),w=ramp('#a8a08c','#e9e2cc','#ffffff');s.line(11,8,14,11,w[2],2);s.ell(14.5,10.4,1.4,1.4,w);s.ell(13,12,1.4,1.3,w);s.ell(7,6,5.6,4.6,r);return s.out(OUT).cv()})}
// 침몰선과 유적
function wreck(){const s=new Spr(270,130),w=ramp('#1d1a1f','#33282a','#523b32','#755239','#9a7048','#bd9560');
  const T=x=>70-((x-120)/150)**2*22+(x>205?-(x-205)*.35:0),B=x=>122-Math.max(0,(x-190))*.55-Math.max(0,30-x)*.9;
  for(let x=8;x<256;x++)for(let y=Math.round(T(x));y<B(x);y++){const p=Math.floor((y-T(x))/8),e=(y-Math.round(T(x)))%8;if(((x-92)/17)**2+((y-98)/11)**2<1+.2*Math.sin(x*1.3+y))continue;if(((x-176)/9)**2+((y-104)/8)**2<1+.2*Math.sin(x*1.7))continue;
    let v=.72-p*.09;if(e==0)v-=.35;if((x+p*37)%46==0)v-=.3;if(((x*7+p*13)%46)==3&&e==4)v-=.3;v+=Math.sin(x*.7+p*3)*.05;s.sh(x,y,w,v)}
  for(let x=4;x<262;x++){const y=Math.round(T(Math.max(8,Math.min(255,x))));for(let k=-3;k<1;k++)s.sh(x,y+k,w,k==-3?.98:.6)}
  for(const[x,h,t]of[[70,62,7],[148,48,-9]])for(let k=0;k<h;k++)for(let j=0;j<5;j++)s.sh(Math.round(x+t*k/h)+j,Math.round(T(x))-k,w,.9-j*.18);
  s.line(48,28,104,20,w[4],3);s.line(126,38,166,46,w[3],2);s.line(256,46,268,34,w[4],3);for(let i=0;i<7;i++)s.line(76,16+i,60+i*2,44+i*3,w[2]);
  const g=ramp('#24522f','#4b7f33','#8fb43e');for(let x=10;x<250;x+=1)if(Math.sin(x*.21)+Math.sin(x*.53)>.7)for(let k=0;k<2+(x*7%5);k++)s.sh(x,Math.round(T(x))-3+k,g,.9-k*.16);
  return s.out(OUT).cv()}
function ruin(){const s=new Spr(220,130),r=ramp('#132832','#1f424c','#35646a','#558b84','#86b39b','#c3d6ac'),g=hex('#8df5d8'),cx=110,cy=86;
  for(const[x,h]of[[8,64],[34,88],[172,92],[198,52]])for(let y=130-h;y<130;y++)for(let j=0;j<16;j++){const cap=y<136-h||y>124;if(!cap&&(j<2||j>13))continue;s.sh(x+j,y,r,(cap?.95:.85)-j*.05-(j%4==0?.22:0)-(y*7+x)%23*.006)}
  for(let y=0;y<130;y++)for(let x=20;x<200;x++){const X=x-cx,Y=y-cy,d=Math.hypot(X,Y),a=Math.atan2(Y,X),t=Math.cos(a*16)>.1?78:70;if(d>t)continue;
    let v=.62-Y/170-X/400;if(d>66)v+=.12;for(const q of[66,50,46,24,20])if(Math.abs(d-q)<.9)v=.08;if(d>50&&d<66&&Math.abs(((a/6.283*24)%1+1)%1-.5)>.46)v=.12;if(d<46&&d>24&&Math.abs(((a/6.283*8)%1+1)%1-.5)>.47)v=.2;v+=((x*13+y*7)%11==0?-.12:0);
    s.sh(x,y,r,v);if(d>54&&d<62&&((Math.floor(a*9)*7+Math.floor(d/2)*3)%5==0)&&Math.abs(((a/6.283*24)%1+1)%1-.5)<.25)s.px(x,y,g);if(d<13)s.sh(x,y,ramp('#0a2a3a','#1f7f8a','#8df5d8','#f0fff4'),1-d/14)}
  return s.out(OUT).cv()}
// 심해 장식: 빛나는 말미잘, 유리 해면, 돌기둥, 관벌레
function deep(rnd){const D=[];const P=[['#123c5a','#1f7f9a','#5fe0d6','#d8fff0'],['#3a2468','#7046b4','#b98cf0','#f0dcff'],['#5a1f50','#a83f7c','#f07fa8','#ffd9dc']];
  for(let k=0;k<6;k++){const s=new Spr(36,34),r=ramp(...P[k%3]);s.poly([[13,33],[15,20],[21,20],[23,33]],r,{f:()=>.3});for(let i=0;i<11;i++){const a=-2.9+i*.265,l=10+rnd()*7;let x=18,y=20;for(let j=0;j<l;j++){x+=Math.cos(a+j*.03);y+=Math.sin(a+j*.03)*.9;s.px(x,y,r[j>l-3?3:2]);s.px(x+1,y,r[1])}}D.push({c:s.cv(),g:hex(P[k%3][2])})}
  for(let k=0;k<4;k++){const s=new Spr(30,46),r=ramp(...P[(k+1)%3]);for(let i=0;i<4;i++){const x=4+i*6,h=16+rnd()*26;for(let y=0;y<h;y++)for(let j=0;j<5;j++)s.sh(x+j,45-y,r,.75-j*.14-(y%5==0?.2:0));s.ell(x+2,45-h,3,1.6,ramp('#0a1a30','#12304a'))}D.push({c:s.out(OUT).cv(),g:null})}
  return D}
// 바다 위 연구기지. 강화한 만큼 시설이 늘어난다
function base(n){const s=new Spr(230,120),m=ramp('#2a2f3a','#454c58','#6b7480','#9aa4a8','#ced4cc'),y=ramp('#7a4a0c','#b87812','#e8a01e','#ffc84a'),w=ramp('#7e98a4','#b7ccd0','#e6efe8','#ffffff'),g=ramp('#1d5a68','#2f98a0','#8fe6dc');
  const box=(x,Y,W,H,r)=>{for(let q=0;q<H;q++)for(let j=0;j<W;j++)s.sh(x+j,Y+q,r,.9-q/H*.5-(j%14==0?.2:0)-(q==0?-.1:0))};
  for(const x of[12,70,150,206])box(x,84,8,36,m);box(4,76,222,9,y);for(let x=4;x<226;x+=12)s.poly([[x,80],[x+6,80],[x+2,85],[x-3,85]],[OUT,OUT]);
  box(22,48,52,28,w);box(18,44,60,5,y);for(const x of[28,44,60])box(x,55,10,9,g);
  if(n>0){box(86,56,30,20,m);s.ell(101,56,15,8,m)}if(n>2){box(122,40,44,36,w);box(118,36,52,5,y);for(const x of[128,144])for(const Y of[45,59])box(x,Y,12,8,g)}if(n>5){box(30,24,36,20,w);box(26,20,44,5,y);box(36,29,24,8,g)}
  if(n>8){s.ell(196,58,18,18,g);s.ell(196,58,18,18,g,{a:255});box(178,66,36,10,m)}else{box(184,60,20,16,m)}
  const ax=n>5?48:62;s.line(ax,n>5?20:44,ax,4,m[2],2);s.ell(ax+1,4,2.4,2.4,ramp('#c03028','#ff7058'));return s.out(OUT).cv()}
