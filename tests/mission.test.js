'use strict';
const assert=require('node:assert/strict'),M=require('../mission.js');
const world={sea:90,scale:.2,center:()=>1000,free:()=>true,limit:240};
for (const key of Object.keys(M.routes)){
  const m=M.create(key,world,()=>.2);assert.ok(m);
  const a=M.target(m);assert.equal(M.mark(m,'grab',a.x,a.y),false);
  assert.equal(M.mark(m,'sonar',a.x+180,a.y),false);
  assert.equal(M.mark(m,'sonar',a.x,a.y,false),false);
  assert.equal(M.mark(m,'sonar',a.x,a.y),true);
  const b=M.target(m);assert.notDeepEqual(a,b);
  assert.equal(M.mark(m,'grab',b.x+49,b.y),false);
  assert.equal(M.mark(m,'sonar',b.x,b.y),false);
  assert.equal(M.mark(m,'grab',b.x,b.y),true);
  assert.equal(M.target(m),null);
  assert.equal(M.settle(m,false),M.routes[key].reward);assert.equal(M.settle(m,false),0);
  const f=M.create(key,world);assert.equal(M.settle(f,false),0);
  const r=M.create(key,world);for(const action of ['sonar','grab']){const p=M.target(r);assert.ok(M.mark(r,action,p.x,p.y))}
  assert.equal(M.settle(r,true),0);assert.equal(M.settle(r,false),0);
}
assert.equal(M.create('shore',{...world,free:()=>false}),null);
console.log('PASS: both routes, action/range/line-of-sight checks, progression, rescue, no duplicate rewards, blocked terrain fallback');
