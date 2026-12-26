// Original exploration contracts. No persistent fields or browser dependencies.
const Mission = (() => {
  const routes = Object.freeze({
    shore: Object.freeze({title:'연안 신호',reward:120,depth:[30,52],description:'얕은 바다의 신호 추적'}),
    deep: Object.freeze({title:'심층 잔해',reward:240,depth:[95,135],description:'더 먼 신호와 높은 보상'})
  });
  function findPoint(depth,side,world) {
    const {sea,scale,center,free}=world;
    for (let dy=0;dy<=20;dy+=4) {
      for (const dd of dy?[dy,-dy]:[0]) {
        const d=depth+dd;
        if(d<10||d>world.limit-6)continue;
        const y=sea+26+d/scale,mid=center(y);
        for (const dx of [side*155,side*105,side*205,side*50,0,-side*80,-side*135]) {
          const x=mid+dx;
          if(free(x,y,38))return {x,y,depth:Math.round(d)};
        }
      }
    }
    return null;
  }
  function create(route,world,random=Math.random) {
    const key=routes[route]?route:'shore',ref=routes[key],side=random()<.5?-1:1;
    const points=ref.depth.map((d,i)=>findPoint(Math.min(d,world.limit-12),i?-side:side,world));
    if(points.some(p=>!p)||Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y)<70)return null;
    return {key,title:ref.title,reward:ref.reward,points,stage:'scan',settled:false};
  }
  function target(m) {
    if(!m||m.stage==='return'||m.settled)return null;
    return m.points[m.stage==='scan'?0:1];
  }
  function mark(m,action,x,y,clear=true) {
    const p=target(m);
    if(!p||!clear)return false;
    const radius=m.stage==='scan'?175:48;
    if(Math.hypot(p.x-x,p.y-y)>radius)return false;
    if(m.stage==='scan'&&action==='sonar'){m.stage='recover';return true}
    if(m.stage==='recover'&&action==='grab'){m.stage='return';return true}
    return false;
  }
  function settle(m,rescue) {
    if(!m||m.settled)return 0;
    const reward=!rescue&&m.stage==='return'?m.reward:0;
    m.settled=true;
    return reward;
  }
  function status(m,x,y) {
    if(!m)return '';
    if(m.stage==='return')return m.title+' · 기지 복귀';
    const p=target(m);if(!p)return '';
    const meters=Math.round(Math.hypot(p.x-x,p.y-y)*.2);
    const dx=p.x-x,dy=p.y-y;
    const dir=Math.hypot(dx,dy)<30?'근처':Math.abs(dx)>Math.abs(dy)?(dx>0?'→':'←'):(dy>0?'↓':'↑');
    return (m.stage==='scan'?'소나 조사':'잔해 채집')+' '+dir+' 수심 '+p.depth+'m · 거리 '+meters+'m';
  }
  return {routes,create,target,mark,settle,status};
})();
if(typeof module!=='undefined')module.exports=Mission;
