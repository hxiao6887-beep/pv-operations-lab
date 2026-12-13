(()=>{"use strict";
const LIMIT=100, DT=5, END=1200, SLEW=6;
const kinds={cloud:{title:"云遮过站",info:"调度目标保持 75 MW。第 4 分钟开始云遮，观察有功缺口是不是 AGC 故障。"},cap:{title:"临时限电",info:"第 4 分钟限额降到 52 MW，第 13 分钟恢复。看限额与调度目标谁先限制出力。"},agc:{title:"AGC 指令阶跃",info:"第 4 分钟目标由 55 升至 78 MW，第 12 分钟下调。看可用功率充足时为什么仍需要时间跟踪。"},mixed:{title:"综合演练",info:"先升目标，再遇云遮和限电。看限制原因如何切换。"}};
const clip=(x,a,b)=>Math.min(b,Math.max(a,x));
const cloud=t=>t<240?0:t<315?(t-240)/75:t<525?1:t<690?(690-t)/165:0;
function inputs(k,t){
 const sky=88+1.8*Math.sin(t/150);
 const a=clip(sky-48*(k==="cloud"?cloud(t):k==="mixed"?cloud(t-120):0),0,LIMIT);
 const d=k==="agc"?(t<240?55:t<720?78:58):k==="mixed"?(t<180?60:79):75;
 const c=(k==="cap"&&t>=240&&t<780)?52:(k==="mixed"&&t>=660&&t<960)?56:LIMIT;
 return {a,d,c};
}
function tick(k,t,previous,over){
 const raw=inputs(k,t);
 const d=over.target??raw.d,c=over.cap??raw.c,a=raw.a;
 const ctl=over.agc?d:over.manual;
 const want=Math.min(ctl,a,c), span=SLEW*DT/60;
 const p=previous==null?want:Math.min(a,c,clip(want,previous-span,previous+span));
 const gap=d-p; let mode;
 if(!over.agc)mode="AGC 退出 · 手动";
 else if(c<d-0.05&&c<=a)mode="限电上限约束";
 else if(a<d-0.05&&a<c)mode="可用功率不足";
 else if(Math.abs(gap)>0.06)mode="正在爬坡跟踪";
 else mode="目标已跟踪";
 return {t,a,d,c,p,want,gap,mode,ctl,agc:over.agc};
}
const defaults=()=>({agc:true,target:null,cap:null,manual:65});
const pv={LIMIT,DT,END,SLEW,kinds,inputs,tick,defaults};
if(typeof module==="object"&&module.exports)module.exports=pv;
if(typeof window==="object")window.PV=pv;
})();

