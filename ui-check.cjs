const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync(require("node:path").join(__dirname,"index.html"),"utf8");
class Element{constructor(){this.children=[];this.value="";this.textContent="";this.validity={};this.attrs={};} append(...n){this.children.push(...n)} replaceChildren(...n){this.children=n} setAttribute(k,v){this.attrs[k]=String(v)} click(){this.onclick?.()} remove(){}}
const dom=new Map(Array.from(html.matchAll(/\bid="([\w]+)"/g),p=>[p[1],new Element()]));const el=(k)=>{assert(dom.has(k),k);return dom.get(k)};
el("scenario").value="mixed";el("speed").value="60";const intervals=new Map();let id=0, blob;
const doc={getElementById:el,createElement:()=>new Element(),createElementNS:(_,n)=>Object.assign(new Element(),{tag:n}),createTextNode:m=>m,body:new Element()};
const code=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);assert.equal(code.length,2);
const c={document:doc, setInterval:fn=>{intervals.set(++id,fn);return id},clearInterval:n=>intervals.delete(n),Blob,URL:{createObjectURL:b=>{blob=b;return 'blob:offline'},revokeObjectURL(){}},setTimeout:fn=>fn()};c.window=c;vm.createContext(c);code.forEach(s=>vm.runInContext(s,c));
const v=k=>el(k).textContent, click=k=>el(k).click(), change=k=>{el("scenario").value=k;el("scenario").onchange()};
assert.equal(v("clock"),"00:00 / 20:00");
change("cap");click("skip");assert.equal(v("clock"),"04:00 / 20:00");assert.equal(v("p"),"52.0");assert.equal(v("mode"),"限电上限约束");click("skip");assert.equal(v("p"),"52.5");
change("cloud");click("skip");click("skip");assert.equal(v("mode"),"可用功率不足");assert.equal(v("clock"),"05:15 / 20:00");
change("agc");click("skip");click("step");assert.equal(v("p"),"58.5");
el("agc").value="off";el("manual").value="60";click("apply");click("step");assert.equal(v("p"),"60.0");assert.equal(v("mode"),"AGC 退出 · 手动");
el("cap").value="101";click("apply");assert(v("setting").includes("未生效"));
el("cap").value="30";click("apply");assert.equal(v("p"),"30.0");click("clear");assert.equal(v("c"),"100.0");
click("start");assert.equal(intervals.size,1);for(const cb of intervals.values())cb();assert.equal(v("clock"),"05:05 / 20:00");click("start");assert.equal(intervals.size,0);
assert.equal(el("plot").children.filter(n=>n.tag==="path").length,4);assert(el("events").children.length>3);click("download");
blob.text().then(t=>{assert(t.includes("实际(MW)"));assert(t.includes("305,")); console.log("PASS HTML inline JS via mocked DOM: four scenarios, controls, SVG trends and CSV export");});
