'use strict';
// Node-only integration of mission hooks and real generated terrain, not a rendered UI test.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const {resolve}=require('node:path'),root=resolve(__dirname,'..');
const stub=()=>{};
const fakeCtx=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop:stub}),createRadialGradient:()=>({addColorStop:stub})},{get:(t,k)=>k in t?t[k]:stub});
const els=new Map();function element(){const e={hidden:false,style:{},classList:{toggle:stub,add:stub,remove:stub},addEventListener:stub,setAttribute:stub,append:stub,replaceWith:stub,getContext:()=>fakeCtx};e.parentNode=e;e.firstChild=e;return e}
const get=id=>{if(!els.has(id))els.set(id,element());return els.get(id)};
const saved=new Map();
const c=vm.createContext({console,Math,Date,Uint8Array,Uint8ClampedArray,Float32Array,Int16Array,Int32Array,ImageData:class{},document:{getElementById:get,createElement:element,addEventListener:stub,documentElement:{style:{setProperty:stub}}},window:{},innerWidth:844,innerHeight:390,devicePixelRatio:1,addEventListener:stub,requestAnimationFrame:stub,setTimeout:(fn)=>setImmediate(fn),localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},assert});
function run(s){return vm.runInContext(s,c)}
function src(n){return fs.readFileSync(resolve(root,n),'utf8')}
for(const f of ['art.js','world.js','sound.js','mission.js'])run(src(f));
const game=src('game.js'),end=game.indexOf('(async()=>{fit();');assert.ok(end>0);
run(game.slice(0,end));
// Visual base redraw deliberately skipped; real game logic otherwise used.
run('drawBase=()=>{};');
(async()=>{
 await run('buildWorld(()=>{})');
 run(`
  CAVES[2].fy=CAVES[2].y+50;END.fy=END.y+50;
  // Ensure both sides of both routes can generate points with clearance for every submarine tier.
  for(const T of SUB)for(const key of Object.keys(Mission.routes))for(const chance of [.2,.8]){
    const m=Mission.create(key,{sea:SEA,scale:M,center:shaft,free:(x,y,r)=>freeAt(x,y,Math.max(r,T.w*.4+6)),limit:240},()=>chance);
    assert.ok(m,'mission placement failed: '+key);
    for(const p of m.points)assert.ok(freeAt(p.x,p.y,Math.max(38,T.w*.4+6)));
  }
  for(const key of ['shore','deep']){
    missionRoute=key;newDive(false);assert.ok(mission);const wanted=mission.reward;
    const first=Mission.target(mission);sub.x=first.x;sub.y=first.y;const power=sub.p;
    sonar();assert.equal(mission.stage,'recover');assert.equal(sub.p,power-5);
    const next=Mission.target(mission);sub.x=next.x;sub.y=next.y;grab();assert.equal(mission.stage,'return');
    const money=sv.money;sub.y=SEA+25;home(false);assert.equal(sv.money,money+wanted);
    assert.equal(st,'base');assert.ok($('res').textContent.includes('의뢰 완료 +'+wanted));
    newDive(false);const a=Mission.target(mission);sub.x=a.x;sub.y=a.y;sonar();
    const b=Mission.target(mission);sub.x=b.x;sub.y=b.y;grab();const before=sv.money;
    home(true);assert.equal(sv.money,before);
  }
  assert.ok(localStorage.getItem('abyss1'));
  assert.equal(Object.keys(JSON.parse(localStorage.getItem('abyss1')).lv).sort().join(','),'bag,eng,hull,lamp,oxy,pow');
 `);
 console.log('PASS: real map placement (12 combinations); game sonar, recovery, safe return, rescue and original save key');
})().catch(e=>{console.error(e);process.exitCode=1});
