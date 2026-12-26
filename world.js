// 지형. 1칸 = 0.2m, 바닥까지 약 600m
const WW=2100,WH=3180,SEA=90,M=.2;
const hash=(a,b=0,c=0)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hash(X,Y,s)*(1-a)+hash(X+1,Y,s)*a)*(1-b)+(hash(X,Y+1,s)*(1-a)+hash(X+1,Y+1,s)*a)*b};
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const shaft=y=>1050+Math.sin(y/540+.6)*330+Math.sin(y/210)*90;
const half=y=>250+70*Math.sin(y/330+2)+Math.max(0,640-y)*1.15;
const CAVES=[[620,1],[1010,-1],[1400,1],[1800,-1],[2180,1],[2560,-1]].map(([y,s])=>({y,s,x:shaft(y)+s*(half(y)+120),rx:290,ry:98}));
const LEDGES=[...CAVES.slice(1).map(c=>({y:c.y-60,s:-c.s,l:.86})),{y:820,s:-1,l:.8},{y:1210,s:1,l:.8},{y:1610,s:-1,l:.75},{y:2370,s:1,l:.8}];
const END={x:shaft(2960),y:2930,rx:560,ry:150};
let solid,CHK={},floors=[],ceils=[];const CS=256;
const isSolid=(x,y)=>{x|=0;y|=0;if(y<0)return false;if(x<0||x>=WW||y>=WH)return true;return solid[y*WW+x]===1};
const ZONES=[ // 깊이별 바위와 윗면 색
  [0,ramp('#16263e','#223c56','#33566c','#4b7684','#739a98','#a9c4ac'),ramp('#6b8a3c','#a9b85a','#e3d58c','#fff0b4')],
  [900,ramp('#101d36','#1b3250','#2a4c6c','#3e6a86','#5a8e9c','#8cbcb2'),ramp('#2f6a62','#4f9a80','#8fcf9f','#d2efc0')],
  [1750,ramp('#121936','#1f2850','#333d6e','#4b598c','#6b7dab','#9cadca'),ramp('#3b4f86','#5b7ab0','#8fb0d2','#d4ecf2')],
  [2600,ramp('#0e1d2c','#183347','#244c5e','#356a76','#509190','#8ac0aa'),ramp('#2b6a6a','#46a090','#8adcb4','#e0ffe0')]];
const CW=27,CH=19,PX=new Float32Array(160000),PY=new Float32Array(160000),PV=new Float32Array(160000);for(let i=0;i<160000;i++){PX[i]=.15+hash(i,31)*.7;PY[i]=.15+hash(i,32)*.7;PV[i]=hash(i,33)}
async function buildWorld(tick){
  const col=new Int16Array(WW),cs=[],cw=[];let x=0;while(x<WW){const w=4+Math.floor(hash(x,7)*9);for(let i=0;i<w&&x+i<WW;i++)col[x+i]=cs.length;cs.push(x);cw.push(w);x+=w}
  solid=new Uint8Array(WW*WH);
  for(let c=0;c<cs.length;c++){const xc=cs[c]+cw[c]/2,j=(hash(c,3)-.5)*9,run=new Uint8Array(WH);
    for(let y=0;y<WH;y++){const Y=y+j,cx=shaft(Y),h=half(Y),X=xc-cx;
      let d=Math.abs(X)-h+(vn(xc/90,Y/70,1)-.5)*96+(vn(xc/28,Y/24,2)-.5)*26;
      for(const q of CAVES){if(Math.abs(Y-q.y)>150)continue;const e=Math.hypot((xc-q.x)/q.rx,(Y-q.y)/q.ry);d=Math.min(d,(e-1)*q.ry+(vn(xc/50,Y/40,5)-.5)*34)}
      if(Y>2700){const e=Math.hypot((xc-END.x)/END.rx,(Y-END.y)/END.ry);d=Math.min(d,(e-1)*END.ry+(vn(xc/60,Y/40,6)-.5)*24)}
      for(const L of LEDGES){if(Math.abs(Y-L.y)>110)continue;const len=h*L.l,al=Math.max(0,X*-L.s+h),t=al/len;if(t<1)d=Math.max(d,Math.min(len-al,(Y<L.y?26:26+74*(1-t)**1.4)*(1-t*.25)-Math.abs(Y-L.y)))}
      run[y]=y<SEA-6?0:(d>0||y>WH-60||xc<26||xc>WW-26)?1:0}
    // 가느다란 틈과 조각 없애기
    for(let y=1,s=0;y<=WH;y++)if(y===WH||run[y]!==run[y-1]){if(y-s<16&&s>0&&y<WH)run.fill(run[s-1],s,y);s=y}
    for(let i=0;i<cw[c];i++){const X=cs[c]+i;if(X>=WW)break;for(let y=0;y<WH;y++)solid[y*WW+X]=run[y]}
    if(c%12===0){tick(c/cs.length*.35);await 0}}
  await new Promise(r=>setTimeout(r));
  // 떠 있는 조각 없애기: 벽이나 바닥과 이어진 바위만 남긴다
  {const st=[],k=new Uint8Array(WW*WH);const pu=i=>{if(solid[i]&&!k[i]){k[i]=1;st.push(i)}};for(let y=0;y<WH;y++){pu(y*WW);pu(y*WW+WW-1)}for(let x=0;x<WW;x++)pu((WH-1)*WW+x);
   while(st.length){const i=st.pop(),x=i%WW;if(x>0)pu(i-1);if(x<WW-1)pu(i+1);if(i>=WW)pu(i-WW);if(i<WW*(WH-1))pu(i+WW)}for(let i=0;i<k.length;i++)if(!k[i])solid[i]=0}
  tick(.45);await new Promise(r=>setTimeout(r));
  const D=new Uint8Array(WW*WH);
  for(let i=0;i<D.length;i++)D[i]=solid[i]?70:0;
  for(let y=1;y<WH;y++)for(let x=1;x<WW-1;x++){const i=y*WW+x;if(D[i]){const m=Math.min(D[i-1],D[i-WW],D[i-WW-1],D[i-WW+1])+1;if(m<D[i])D[i]=m}}
  for(let y=WH-2;y>=0;y--)for(let x=WW-2;x>0;x--){const i=y*WW+x;if(D[i]){const m=Math.min(D[i+1],D[i+WW],D[i+WW-1],D[i+WW+1])+1;if(m<D[i])D[i]=m}}
  tick(.55);
  const top=new Uint8Array(WW*WH);for(let y=1;y<WH;y++)for(let x=0;x<WW;x++){const i=y*WW+x;top[i]=solid[i]?Math.min(255,top[i-WW]+1):0}
  for(let cy=0;cy*CS<WH;cy++){
    for(let cx=0;cx*CS<WW;cx++){const c=mk(CS,CS),g=c.getContext('2d'),im=g.createImageData(CS,CS),d=im.data;let any=false;
      for(let j=0;j<CS;j++){const y=cy*CS+j;if(y>=WH)break;
        for(let i=0;i<CS;i++){const x=cx*CS+i;if(x>=WW)break;const q=y*WW+x;if(!solid[q])continue;any=true;
          const k=col[x],lx=(x-cs[k])/cw[k],dd=D[q],tp=top[q],b=BAY[(x&3)+(y&3)*4];
          let z=0;const yy=y+(vn(x/80,y/50,9)-.5)*260+b*90;while(z<3&&yy>ZONES[z+1][0])z++;
          const R=ZONES[z][1],T=ZONES[z][2];let r=R,v;
          // 둥글게 깎인 바위 덩어리: 가까운 덩어리의 중심에서 본 방향으로 빛과 틈을 정한다
          if(dd<=64){const gx=Math.floor(x/CW),gy=Math.floor(y/CH);let e1=9e9,e2=9e9,bx=0,by=0,bi=0;
            for(let m=-1;m<2;m++)for(let n=-1;n<2;n++){const I=((gy+m+400)%400)*400+(gx+n+400)%400,X=x-(gx+n+PX[I])*CW,Y=y-(gy+m+PY[I])*CH,q2=X*X+Y*Y*1.7;if(q2<e1){e2=e1;e1=q2;bx=X;by=Y;bi=I}else if(q2<e2)e2=q2}
            const ed=Math.sqrt(e2)-Math.sqrt(e1);
            v=.74-dd/64*.74+(PV[bi]-.5)*.2-(bx*.011+by*.021);if(ed<1.6)v-=.3;else if(ed<3.4)v+=by<0?.12:-.1;
            v+=(vn(x/3,y/2.2,14)-.5)*.2+(vn(x/40,y/22,19)-.5)*.2}
          if(dd<=1&&tp>1)v-=.3;
          const cap=5+Math.floor(vn(x/7,k*.2,15)*8);
          if(tp>0&&tp<=cap&&D[q]<14){r=T;v=tp===1?1:tp===2?.75:.55-(tp/cap)*.4+(vn(x/3,y/2,16)-.5)*.4}
          else if(tp>cap&&tp<cap+4)v-=.2;
          if(dd>62)v=0;
          const n=r.length-1,p=r[Math.max(0,Math.min(n,Math.round(v*n+b*.5)))],o=(j*CS+i)*4;d[o]=p[0];d[o+1]=p[1];d[o+2]=p[2];d[o+3]=255}}
      if(any){g.putImageData(im,0,0);CHK[cx+','+cy]=c}}
    tick(.55+.4*(cy*CS/WH));await new Promise(r=>setTimeout(r))}
  floors=[];ceils=[];
  for(let x=40;x<WW-40;x+=6)for(let y=SEA+30;y<WH-20;y++){const i=y*WW+x;
    if(solid[i]&&!solid[i-WW]&&!solid[i-WW*44]&&top[(y+10)*WW+x]>8)floors.push({x,y});
    if(!solid[i]&&solid[i-WW]&&!solid[i+WW*50])ceils.push({x,y})}
  tick(1)}
const freeAt=(x,y,r=16)=>y>SEA+14&&!isSolid(x,y)&&!isSolid(x-r,y)&&!isSolid(x+r,y)&&!isSolid(x,y-r)&&!isSolid(x,y+r);
