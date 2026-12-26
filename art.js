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

function fishes(){
  const F={};
  { const s=new Spr(30,24),y=ramp('#8a5a12','#c98a1c','#f0b92e','#ffd955','#fff0a0'),k=ramp('#141d33','#22304e','#384a6c');
    s.poly([[1,5],[9,11],[9,14],[1,20],[4,12]],y);s.poly([[11,5],[17,1],[24,6]],y);s.poly([[12,18],[16,22],[20,18]],y);
    s.ell(17,12,10.5,7.6,y,{pat:(u)=>(u>-.62&&u<-.34)||(u>.02&&u<.3)||(u>.62&&u<.74)?k:null});eye(s,23,10);s.line(26,14,27,14,OUT);s.poly([[14,13],[18,13],[13,17]],y,{f:()=>.95});F.stripe=s.out(OUT).sway(6,2.2) }
  { const s=new Spr(24,11),r=ramp('#2f4f6c','#5f8aa4','#9cc3cf','#d9eeee','#ffffff'),b=ramp('#1c4468','#2c6c92','#45a0b8');
    s.poly([[1,1],[7,5],[1,9],[3,5]],b);s.ell(13,5,8.6,3.4,r,{pat:(u,v)=>v<-.25?b:null});eye(s,18,4);s.px(15,6,r[1]);F.sardine=s.out(OUT).sway(6,1.6,.2) }
  { const sh=ramp('#26401f','#3f6a2c','#67923a','#9ab84f','#d3d878'),sk=ramp('#2a5a50','#478970','#7fb98a','#c3dfa5');F.turtle=[];
    for(let i=0;i<8;i++){const a=Math.sin(i/8*6.283),s=new Spr(58,42);
      s.poly([[34,22],[41,23],[30+a*3,32+a*9],[25+a*3,31+a*9]],sk);s.poly([[13,22],[18,24],[9,29+a*3],[6,27+a*3]],sk);
      s.ell(48,17,6.5,5,sk);s.poly([[38,17],[46,14],[46,21],[38,24]],sk);
      s.ell(26,18,18,11.5,sh,{pat:(u,v)=>{const g=Math.abs(((u*3+(v>.0?.5:0))%1+1)%1-.5);return v>.62?sk:(g>.44||Math.abs(v)<.06||Math.abs(v-.62)<.07)?ramp('#1c3218','#2b4a20','#44672a'):null}});
      eye(s,50,15);s.line(53,20,49,20,OUT);F.turtle.push(s.out(OUT).cv())} }
  { const r=ramp('#1f2f52','#30497a','#4a6fa3','#7a9fc6','#b9d3e2'),b=ramp('#8fa9bd','#c9dae0','#f3f8f4');F.ray=[];
    for(let i=0;i<8;i++){const a=Math.sin(i/8*6.283),s=new Spr(72,48);s.line(0,25+a*2,24,24,r[1],2);
      s.poly([[24,25],[52,24],[36,30-a*13],[26,29-a*10]],b,{f:()=>.35});s.poly([[20,24],[34,20],[56,20],[62,24],[56,28],[34,29]],r);
      s.poly([[26,23],[52,21],[36,16+a*15],[27,19+a*11]],r,{f:(x,y)=>.85-Math.abs(y-22)*.03});for(const[x,y]of[[34,22],[39,24],[44,22],[31,25]])s.px(x,y,r[4]);eye(s,56,21);F.ray.push(s.out(OUT).cv())} }
  { const r=ramp('#1b5b86','#2b93b5','#54cfd6','#a5f4e6','#f0fff4');F.jelly=[];
    for(let i=0;i<8;i++){const a=Math.sin(i/8*6.283),s=new Spr(34,54),w=12+a*2.2,h=10-a*1.4;
      for(let t=0;t<7;t++){const x0=7+t*3.3;for(let y=0;y<34-Math.abs(t-3)*5;y++){const x=x0+Math.sin(y*.24+i/8*6.283+t)*(1+y*.07);s.px(x,16+y,r[t%2?2:3],225-y*5);if(t%3==0&&y<20)s.px(x+1,16+y,r[1],180)}}
      for(let y=0;y<=h;y++)for(let x=-w;x<=w;x++)if((x/w)**2+((y-h)/h)**2<=1){s.sh(17+x|0,5+y|0,r,.35+.6*(1-y/h)-(Math.abs((x+20)%6-3)<.6?.2:0)-.15*x/w,235)}
      for(let x=-w;x<=w;x+=4)s.px(17+x,6+h,r[4]);F.jelly.push(s.cv())} }
  { const r=ramp('#1a1420','#33222f','#573a3d','#82584a','#ad8058'),t=ramp('#c8c49a','#fbf6cf');F.angler=[];
    for(let i=0;i<8;i++){const a=Math.sin(i/8*6.283),s=new Spr(58,46);s.poly([[2,18+a*2],[12,24],[12,30],[2,38+a*2],[6,28]],r);s.poly([[16,16],[22,8],[34,14]],r);s.poly([[18,37],[24,44],[31,38]],r);
      s.ell(29,27,18,13.5,r);s.poly([[34,27],[47,24],[49,33],[36,36]],ramp('#190811','#2a0d18'));for(let k=0;k<5;k++){s.line(37+k*2.6,27-k*.5,37.5+k*2.6,30-k*.4,t[1]);s.line(37+k*2.6,35-k*.4,37+k*2.6,32-k*.2,t[0])}
      s.ell(37,20,3.4,3.4,ramp('#6f8f7a','#c9e6b7','#f4ffe0'));s.px(38,20,BLK);s.px(39,20,BLK);s.px(38,21,BLK);
      const lx=50+a,ly=9+a*1.4;s.line(30,14,37,5,r[3]);s.line(37,5,46,4,r[3]);s.line(46,4,lx,ly,r[3]);s.out(OUT);s.ell(lx,ly,2.8,2.8,ramp('#7fe6b8','#d8ffd6','#ffffff'));F.angler.push(s.cv())} }
  { const r=ramp('#5d2f63','#9b4b86','#da7ba6','#f7b7c4','#fff0ea');F.squid=[];
    for(let i=0;i<8;i++){const a=Math.sin(i/8*6.283),s=new Spr(62,24);for(let k=0;k<6;k++)for(let x=0;x<20+(k%3)*4;x++)s.px(26-x,9+k*1.3+Math.sin(x*.28+i/8*6.283+k)*(x*.1),r[k%2?2:3]);
      s.poly([[44,12],[52,3-a],[59,12],[52,21+a]],r);s.ell(42,12,16,6-a*.5,r,{a:225,pat:(u,v)=>Math.abs((u*7%1+1)%1-.5)<.09&&Math.abs(v)<.6?ramp('#fff3b8','#ffe07a'):null});s.ell(26,12,5,5,r);eye(s,27,11,1);F.squid.push(s.out(hex('#2a1536')).cv())} }
  { const r=ramp('#6b2c3f','#b0504a','#e98d52','#ffc877','#fff1b5');F.seahorse=[];
    for(let i=0;i<8;i++){const a=Math.sin(i/8*6.283),s=new Spr(26,44);for(let t=0;t<=1;t+=.02){const y=12+t*22,x=13-Math.sin(t*3.4)*4+(t>.7?(t-.7)*9:0);s.ell(x,y,4.6*(1-t*.72),3,r)}
      for(let q=0;q<5;q+=.12)s.ell(14.5+Math.cos(q)*(3.4-q*.4),35+Math.sin(q)*(3.4-q*.4),1.1,1.1,r);
      s.ell(13,9,4.6,4.4,r);s.poly([[16,8],[23,10],[23,12],[16,12]],r);s.poly([[9,5],[11,1],[13,5],[15,2],[16,6]],r);s.poly([[9,16],[3,15+a*2],[3,21+a*2],[9,22]],r,{f:()=>.9});for(let y=16;y<32;y+=3)s.px(12,y,r[1]);eye(s,15,8);F.seahorse.push(s.out(OUT).cv())} }
  { const r=ramp('#0f3550','#1a6a86','#2fb6b4','#8ff5d0','#f2ffe2');F.eel=[];
    for(let i=0;i<10;i++){const s=new Spr(92,30);for(let x=2;x<88;x++){const y=15+Math.sin(x*.105-i/10*6.283)*(9-x*.075),w=x>76?3.6-(x-80)**2*.03:1.2+x*.032;for(let j=-w-2;j<=w+1;j++){const f=j<-w;s.sh(x,Math.round(y+j),r,f?.95:.62-j/w*.35)}if(x%7==0&&x<76)s.ell(x,y,1.2,1.2,ramp('#f2ffe2','#ffffff'))}
      const hy=Math.round(15+Math.sin(82*.105-i/10*6.283)*2.8);eye(s,82,hy-2);F.eel.push(s.out(hex('#06202f')).cv())} }
  // 등불고래: 멀리 지나가는 큰 생명체
  { const s=new Spr(330,120),r=ramp('#0d2743','#143a5c','#1d5377','#2a7093','#43939f'),L=hex('#bff7e4');
    for(let x=10;x<322;x++){const u=(x-10)/312,top=58-Math.sin(Math.min(1,u*1.12)**.8*3.0)*34*(u>.86?1-(u-.86)*1.7:1),bot=60+Math.sin(u**.9*3.05)*36*(u>.9?1-(u-.9)*2:1);
      for(let y=top;y<=bot;y++){const v=(y-top)/(bot-top);let q=.72-v*.6;if(v>.62&&u>.45&&(Math.round(y+u*14)%5)<2)q-=.18;s.sh(x,Math.round(y),r,q)}}
    s.poly([[2,28],[34,54],[34,64],[4,88],[18,58]],r);s.poly([[196,84],[222,84],[186,117],[172,116]],r);s.poly([[96,30],[118,16],[126,27]],r);
    for(let i=0;i<26;i++){const x=34+i*10.5,u=(x-10)/312;s.ell(x,60-Math.sin(u*3)*9+(i%3)*2,i%4?1:1.9,i%4?1:1.9,[L,L])}for(let i=0;i<14;i++)s.px(60+i*17,72+(i%3)*4,L);
    s.line(262,70,314,64,r[0],2);s.ell(272,56,3,2.4,ramp('#bff7e4','#ffffff'));s.px(273,56,BLK);s.px(272,56,BLK);F.whale=s.sway(10,9,.012) }
  return F;
}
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

// ---- 화면 부품: 잠수정과 같은 쇠와 노란 철판 ----
const ST=ramp('#12161d','#232a33','#39424d','#566270','#7f8d98','#b4c0c4'),YE=ramp('#5a3206','#96590c','#c98417','#eaa625','#ffc84a','#ffe59a'),GL=ramp('#06131f','#0a2234','#0f3247','#17485e'),TE=ramp('#0d4450','#1d7f88','#49c4c0','#b6fff0');
const url=c=>`url(${c.toDataURL()})`;
// 9조각으로 늘려 쓰는 판
function plate(fr,bg,rivet=true,n=24){const s=new Spr(n,n),e=n-1;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.min(x,y,e-x,e-y),cut=Math.min(x+y,e-x+y,x+e-y,e-x+e-y);if(cut<3)continue;if(d===0||cut===3)s.px(x,y,OUT);else if(d<4){const lit=(x<y?x:y)===d&&(x+y<n);s.px(x,y,fr[d===1?(lit?5:2):d===2?(lit?4:2):(lit?2:1)])}else if(d===4)s.px(x,y,OUT);else s.px(x,y,bg[d===5&&y<6?Math.min(bg.length-1,2):1])}
  if(rivet)for(const x of[3,n-4])for(const y of[3,n-4]){s.px(x,y,fr[5]);s.px(x+(x<9?1:-1),y,fr[1])}return s.cv()}
function btn(fr,face,down){const n=20,e=n-1,s=new Spr(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const cut=Math.min(x+y,e-x+y,x+e-y,e-x+e-y);if(cut<2)continue;const d=Math.min(x,y,e-x,e-y);if(d===0||cut===2)s.px(x,y,OUT);else if(y===1)s.px(x,y,fr[down?1:5]);else if(!down&&y>e-4)s.px(x,y,fr[1]);else s.px(x,y,face)}return s.cv()}
// 둥근 조작 버튼
function knob(n,ring,face){const s=new Spr(n,n),c=(n-1)/2;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x-c,Y=y-c,d=Math.hypot(X,Y),l=.5-(X*.5+Y*.85)/n;if(d>c+.3)continue;if(d>c-.8)s.px(x,y,OUT);else if(d>c-3.6)s.sh(x,y,ring,l+.12);else if(d>c-4.6)s.px(x,y,OUT);else s.sh(x,y,face,.35+l*.5-(d/c)*.25)}
  for(let i=0;i<4;i++){const a=.785+i*1.571;s.px(c+Math.cos(a)*(c-2)+.5,c+Math.sin(a)*(c-2)+.5,ring[0])}return s.cv()}
// 아이콘 16x16. 글자마다 색이 정해져 있다
const IP={'.':null,k:'#0b1626',w:'#f4f8ef',g:'#9fb0b8',d:'#4c5a68',y:'#ffc84a',o:'#d98a1c',t:'#5fe0d6',b:'#2b93b5',r:'#ff8064',p:'#b98cf0'};
const IC={
cam:['................','................','.....wwww.......','....wggggw......','.wwwwwwwwwwwwww.','.wggggggggggyyw.','.wgggkkkkgggyyw.','.wggkttttkggggw.','.wgkttwwttkgggw.','.wgkttwtttkgggw.','.wgkttttttkgggw.','.wggkttttkggggw.','.wgggkkkkgggggw.','.wwwwwwwwwwwwww.','................','................'],
gun:['................','.............www','...........wwwww','............gww.','...........gg.w.','..........gg....','.........gg.....','..yy....gg......','..yyy..gg.......','...yyygg........','....ygyy........','...ddooyy.......','..ddd.ooyy......','.ddd...oo.......','.dd.............','................'],
claw:['.......ww.......','.......gg.......','......wggw......','.....wggggw.....','....wgg..ggw....','...wgg....ggw...','..wgg......ggw..','..wg........gw..','..wg........gw..','..wgg......ggw..','...wgg.yy.ggw...','....wgyyyygw....','......yooy......','.......oo.......','................','................'],
sonar:['................','.....tttttt.....','...tt......tt...','..t...tttt...t..','..t..t....t..t..','.t..t......t..t.','.t..t..ww..t..t.','.t....wwww....t.','.......ww.......','......gwwg......','......gggg......','.....gggggg.....','....dddddddd....','................','................','................'],
lamp:['................','................','.........y......','..www......yy...','..wgww...y......','.wwggww....yyy..','wgwggyw.yy......','wgwggyyw..yyyyy.','wgwggyyw..yyyyy.','wgwggyw.yy......','.wwggww....yyy..','..wgww...y......','..www......yy...','.........y......','................','................'],
boost:['................','................','..yy...yy...yy..','...yy...yy...yy.','....yy...yy...yy','.....yy...yy...y','......yy...yy...','.......yy...yy..','.......yy...yy..','......oo...oo...','.....oo...oo...o','....oo...oo...oo','...oo...oo...oo.','..oo...oo...oo..','................','................'],
oxy:['......wwww......','.......gg.......','.....wwwwww.....','....wbttttbw....','....btwtttbb....','....btwtttbb....','....btwtttbb....','....btttttbb....','....yyyyyyyy....','....btwtttbb....','....btwtttbb....','....btttttbb....','....btttttbb....','....wbttttbw....','.....bbbbbb.....','................'],
pow:['................','.........yy.....','........yyy.....','.......yyy......','......yyy.......','.....yyyy.......','....yyyyyyyy....','...yyyyyyyy.....','.......yyyo.....','......yyyo......','......yyo.......','.....yyo........','.....yo.........','....yo..........','................','................'],
hull:['................','.wwwwww..wwwwww.','.wrrrrrwwrrrrrw.','.wrwrrrrrrrrrrw.','.wrwrrrrrrrrrrw.','.wrwrrrrrrrrrrw.','.wrrrrrrrrrrrrw.','.wrrrrrrrrrrrrw.','.wrrrrrrrrrrrrw.','..wrrrrrrrrrrw..','..wrrrrrrrrrrw..','...wrrrrrrrrw...','....wrrrrrrw....','.....wwrrww.....','.......ww.......','................'],
bag:['................','................','..wwwwwwwwwwww..','.wooooooooooooo.','.woooooyyoooooo.','.wwwwwwyywwwwww.','.oooooykkyooooo.','.oyyyooyyooyyyo.','.oyyyooooooyyyo.','.oooooooooooooo.','.oyyyooooooyyyo.','.oyyyooooooyyyo.','.oooooooooooooo.','.kkkkkkkkkkkkkk.','................','................'],
eng:['................','......ddd.......','.....dwwgd......','.....dwggd......','.....dwggd......','......dgd.......','.ddd...yy..ddd..','dwwgd.yyyydwwgd.','dwgggdyooydgggd.','.dggd.yooy.dggd.','..dd...yy...dd..','......dgd.......','.....dwggd......','.....dwggd......','.....dgggd......','......ddd.......'],
coin:['................','.....yyyyyy.....','...yywwyyyyoo...','..yywyyyyyyyoo..','..ywyyyooyyyyo..','.yyyyyooooyyyoo.','.yyyyyooyyyyyoo.','.yyyyyyooyyyyoo.','.yyyyyyyooyyyoo.','.yyyyyooooyyyoo.','..yyyyyooyyyoo..','..yyyyyyyyyyoo..','...ooyyyyyooo...','.....oooooo.....','................','................'],
book:['................','.wwwwww.wwwwwww.','.wbbbbbwwbbbbbw.','.wbttbbwwbtttbw.','.wbttbbwwbbbbbw.','.wbbbbbwwbtttbw.','.wbtttbwwbbbbbw.','.wbbbbbwwbttbbw.','.wbtttbwwbttbbw.','.wbbbbbwwbbbbbw.','.wbttbbwwbtttbw.','.wbbbbbwwbbbbbw.','.wwwwwwwwwwwwww.','.......ww.......','................','................'],
pause:['................','................','....www..www....','....wgg..wgg....','....wgg..wgg....','....wgg..wgg....','....wgg..wgg....','....wgg..wgg....','....wgg..wgg....','....wgg..wgg....','....wgg..wgg....','....wgg..wgg....','....ggg..ggg....','................','................','................']};
const icon=n=>{const s=new Spr(18,18);IC[n].forEach((r,y)=>[...r].forEach((c,x)=>IP[c]&&s.px(x+1,y+1,hex(IP[c]))));return s.out(OUT).cv()};
function dressUI(){const r=document.documentElement.style,v=(k,c)=>r.setProperty('--'+k,url(c));
  v('plate',plate(ST,GL));v('plateY',plate(YE,GL));v('slot',plate(ramp('#0a0f16','#141a22','#1d2630','#2b3642','#3d4a56','#4f5e6a'),GL,false));
  v('bY',btn(YE,YE[4]));v('bYd',btn(YE,YE[3],1));v('bS',btn(ST,ST[2]));v('bSd',btn(ST,ST[1],1));
  v('kn',knob(34,ST,GL));v('knOn',knob(34,ST,TE));v('knHot',knob(34,YE,ramp('#8a4d08','#c98417','#eaa625','#ffd263')));v('knBig',knob(42,ST,GL));v('knBigHot',knob(42,YE,ramp('#8a4d08','#c98417','#eaa625','#ffd263')));v('ball',knob(24,YE,YE));
  for(const k in IC)v('i-'+k,icon(k))}
