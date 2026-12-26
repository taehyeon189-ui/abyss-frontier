// 소리는 전부 코드로 만든다
const Snd=(()=>{let A,out,mus,lp,eng,engG,nz,on=true,next=0,step=0,dp=0,hush=0;
  const S=[[220,261.6,329.6,392,493.9],[196,233.1,293.7,349.2,440],[146.8,174.6,220,261.6,329.6]];
  const tone=(f,t,d,v,ty='sine',to,dst)=>{const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.04,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dst||out);o.start(t);o.stop(t+d+.05)};
  const noise=(t,d,v,f,q=1)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=nz;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(out);s.start(t);s.stop(t+d)};
  const init=()=>{if(A){A.resume&&A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();out=A.createGain();out.gain.value=on?.8:0;out.connect(A.destination);
    nz=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nz.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.04*(Math.random()*2-1))/1.02;d[i]=l*9}
    mus=A.createGain();mus.gain.value=.55;lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;const dl=A.createDelay(1),fb=A.createGain();dl.delayTime.value=.46;fb.gain.value=.42;mus.connect(lp);lp.connect(out);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(out);
    const w=A.createBufferSource(),wf=A.createBiquadFilter(),wg=A.createGain();w.buffer=nz;w.loop=true;wf.type='lowpass';wf.frequency.value=260;wg.gain.value=.12;w.connect(wf);wf.connect(wg);wg.connect(out);w.start();
    eng=A.createOscillator();eng.type='sawtooth';eng.frequency.value=48;const ef=A.createBiquadFilter();ef.type='lowpass';ef.frequency.value=190;engG=A.createGain();engG.gain.value=0;eng.connect(ef);ef.connect(engG);engG.connect(out);eng.start();next=A.currentTime+.2};
  addEventListener('pointerup',()=>A&&A.state!=='running'&&A.resume(),{passive:true});
  document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():A.resume()});
  const p=f=>(...a)=>{if(A&&on)f(A.currentTime,...a)};
  return{init,set(v){on=v;if(out)out.gain.value=v?.8:0},get on(){return on},
    tick(depth,spd,giant){if(!A||A.state!=='running')return;const t=A.currentTime;dp=depth;hush+=((giant?1:0)-hush)*.02;lp.frequency.setTargetAtTime(Math.max(420,2100-depth*2.4),t,.5);mus.gain.setTargetAtTime(.55-hush*.38,t,.4);engG.gain.setTargetAtTime(spd<0?0:.03+spd*.0007,t,.1);eng.frequency.setTargetAtTime(44+Math.max(0,spd)*.28,t,.1);
      while(next<t+.3){const z=depth<160?0:depth<360?1:2,c=S[z],b=[.42,.5,.66][z];if(step%16===0){const r=c[[0,3,1,2][(step>>4)%4]]/2;for(const m of[1,1.5,2.01])tone(r*m,next,b*15,.05,'triangle',0,mus)}
        if(Math.random()<[.62,.45,.3][z])tone(c[Math.floor(Math.random()*5)]*(Math.random()<.35?2:1),next,1.9,.06,'sine',0,mus);next+=b;step++}},
    ping:p(t=>{tone(980,t,1.3,.22,'sine',940);tone(980,t+.5,1,.07)}),echo:p((t,i)=>tone(1300,t+i*.12,.35,.08)),
    dash:p(t=>{noise(t,.3,1,700,.6);tone(180,t,.22,.1,'triangle',420)}),growl:p(t=>{tone(150,t,.28,.13,'sawtooth',70)}),fire:p(t=>{noise(t,.12,.9,900);tone(420,t,.12,.12,'square',120)}),stab:p(t=>{noise(t,.08,.9,500);tone(230,t,.09,.12,'triangle',120)}),kill:p(t=>{noise(t,.2,1.1,260,.8);tone(320,t,.2,.16,'triangle',70)}),clink:p(t=>tone(1500,t,.07,.05,'square',900)),
    get:p(t=>{tone(660,t,.14,.13,'triangle');tone(990,t+.09,.25,.13,'triangle')}),rare:p(t=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.11,.9,.12,'triangle'))),
    hit:p(t=>{noise(t,.35,1.3,120,.7);tone(110,t,.25,.3,'square',45)}),creak:p(t=>tone(90+Math.random()*50,t,.9,.1,'sawtooth',60)),alarm:p(t=>{tone(700,t,.12,.08,'square');tone(560,t+.16,.12,.08,'square')}),
    bubble:p(t=>{for(let i=0;i<5;i++)tone(300+Math.random()*300,t+i*.07,.1,.09,'sine',900)}),whale:p(t=>{tone(95,t,3.2,.3,'sine',170);tone(170,t+2.8,3.4,.26,'sine',72);tone(190,t+3,3,.05,'triangle',84)}),buy:p(t=>{tone(440,t,.1,.12,'square');tone(660,t+.1,.1,.12,'square');tone(880,t+.2,.3,.12,'square')}),no:p(t=>tone(160,t,.18,.13,'square',110))}})();
