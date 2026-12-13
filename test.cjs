const assert=require('node:assert/strict');const PV=require('./engine.js');
const run=(k,over=PV.defaults())=>{const m=new Map();let old=null;for(let t=0;t<=PV.END;t+=PV.DT){const n=PV.tick(k,t,old?.p,over);assert(n.p>=0&&n.p<=Math.min(n.a,n.c)+1e-9);assert(Math.abs(n.d-n.p-n.gap)<1e-9);if(old)assert(n.p-old.p<=.50000001);m.set(t,n);old=n}return m};
let m=run('cap');assert.equal(m.get(240).p,52);assert.equal(m.get(240).mode,'限电上限约束');assert.equal(m.get(780).p,52.5);assert.equal(m.get(1010).p,75);
m=run('agc');assert.equal(m.get(240).p,55.5);assert.equal(m.get(465).p,78);assert.equal(m.get(720).p,77.5);
m=run('cloud');assert(m.get(315).p<44);assert.equal(m.get(315).mode,'可用功率不足');assert.equal(m.get(900).mode,'目标已跟踪');
m=run('mixed');assert.equal(m.get(840).p,56);assert.equal(m.get(840).mode,'限电上限约束');
m=run('agc',{agc:false,target:70,cap:60,manual:40});assert.equal(m.get(1200).p,40);assert.equal(m.get(1200).gap,30);
console.log('5 complete trajectories verified: power constraints, ramp, scenario switching and manual mode');

