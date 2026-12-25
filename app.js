"use strict";
const $=id=>document.getElementById(id);
const clamp=(n,l,h)=>Math.max(l,Math.min(h,Number.isFinite(+n)?+n:l));
const defs=[
 {key:"attendance",label:"Class attendance",max:100,unit:"%",weight:.25,value:80,step:1},
 {key:"hours",label:"Study hours per week",max:40,unit:"hrs",weight:.15,value:12,step:1},
 {key:"previous",label:"Previous average grade",max:100,unit:"%",weight:.30,value:68,step:1},
 {key:"assignments",label:"Assignment / coursework score",max:100,unit:"%",weight:.20,value:75,step:1},
 {key:"habit",label:"Study habits",max:100,unit:"",weight:.10,value:60,step:20}
];
const defaults={student:"My scenario",dept:"Statistics",group:"100 level",target:75,attendance:80,hours:12,previous:68,assignments:75,habit:60};
const norm=(key,v)=>key==="hours"?clamp(v/20*100,0,100):clamp(v,0,100);
const calc=p=>defs.reduce((sum,d)=>sum+norm(d.key,p[d.key])*d.weight,0);
const fmt=n=>n.toFixed(1);
const signed=n=>(n>0?"+":"")+fmt(n);
const band=n=>n>=70?"Strong":n>=60?"Good":n>=50?"Developing":"Needs support";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const id=()=>globalThis.crypto?.randomUUID?.()??Date.now()+Math.random().toString();
function readStore(key){try{let v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[]}catch{return []}}
let records=readStore("gradelab-records-v1"),custom=readStore("gradelab-templates-v1");
const persist=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true}catch{return false}};
const feedback=msg=>{$("saveFeedback").textContent=msg;};
const standard=[
 {title:"Consistent performer",description:"Balanced attendance, regular review and solid coursework.",attendance:85,hours:14,previous:70,assignments:78,habit:80},
 {title:"Exam recovery",description:"Explore improving a low previous average with stronger study habits.",attendance:70,hours:18,previous:48,assignments:66,habit:80},
 {title:"High achiever",description:"Consistent study, strong coursework and prior performance.",attendance:95,hours:20,previous:85,assignments:90,habit:100},
 {title:"Attendance challenge",description:"Test the impact of low attendance despite steady coursework.",attendance:45,hours:12,previous:65,assignments:72,habit:60},
 {title:"Limited study time",description:"A busy student's profile with fewer weekly study hours.",attendance:80,hours:5,previous:65,assignments:70,habit:40},
 {title:"Baseline case",description:"A neutral starting point for sensitivity experiments.",attendance:60,hours:10,previous:60,assignments:60,habit:60}
];
$("sliders").innerHTML=defs.slice(0,4).map(d=>`<div class="slider"><div class="slider-head"><label for="${d.key}">${d.label}</label><div class="value"><input type="number" aria-label="${d.label} value" id="${d.key}Num" min="0" max="${d.max}" step="${d.step}" value="${d.value}"> ${d.unit}</div></div><input type="range" id="${d.key}" min="0" max="${d.max}" step="${d.step}" value="${d.value}"><div class="slider-minmax"><span>0${d.unit==="%"?"%":""}</span><span>${d.max} ${d.unit}</span></div></div>`).join("");
function paintSlider(d){const el=$(d.key);el.style.setProperty("--fill",(el.value/d.max*100)+"%")}
function getProfile(){
 let p={student:$("student").value.trim()||"Unnamed student",dept:$("dept").value,group:$("group").value.trim()||"Unspecified",target:clamp($("target").value,0,100),habit:clamp($("habit").value,20,100)};
 for(const d of defs.slice(0,4))p[d.key]=clamp($(d.key).value,0,d.max);
 return p;
}
function setProfile(p){p={...defaults,...p};for(const key of ["student","dept","group","target","habit"]){$(key).value=p[key]}
 for(const d of defs.slice(0,4)){$(d.key).value=clamp(p[d.key],0,d.max);$(d.key+"Num").value=$(d.key).value;paintSlider(d)}render();
}
for(const d of defs.slice(0,4)){
 $(d.key).addEventListener("input",()=>{$(d.key+"Num").value=$(d.key).value;paintSlider(d);render()});
 $(d.key+"Num").addEventListener("input",()=>{if($(d.key+"Num").value==="")return;$(d.key).value=clamp($(d.key+"Num").value,0,d.max);paintSlider(d);render()});
 $(d.key+"Num").addEventListener("change",()=>{$(d.key+"Num").value=$(d.key).value});
}
for(const k of ["habit","target","student","dept","group"])$(k).addEventListener("input",render);
$("target").addEventListener("change",()=>{$("target").value=clamp($("target").value,0,100);render()});
function bar(label,value,max,shown){return `<div class="bar-row"><div class="bar-label"><span>${esc(label)}</span><strong>${esc(shown)}</strong></div><div class="bar-track" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}"><div class="bar-fill" style="width:${clamp(value/max*100,0,100)}%"></div></div></div>`}
function render(){
 const p=getProfile(),score=calc(p),delta=score-p.previous,gap=p.target-score;
 $("score").textContent=fmt(score);$("gauge").style.setProperty("--score",score+"%");
 $("band").textContent=band(score);$("prevMetric").textContent=p.previous+"%";$("changeMetric").textContent=signed(delta)+" pts";$("changeMetric").style.color=delta>=0?"#087e78":"#ad6d22";
 $("gapMetric").textContent=gap>0?fmt(gap)+" pts":"Target met";$("gapMetric").style.color=gap>0?"#ad6d22":"#087e78";
 const possibilities=[
 {key:"attendance",raise:10,label:"Attendance",detail:"+10 percentage points",max:100},
 {key:"hours",raise:5,label:"Study time",detail:"+5 hours / week",max:40},
 {key:"previous",raise:10,label:"Prior score",detail:"+10 points (scenario)",max:100},
 {key:"assignments",raise:10,label:"Coursework",detail:"+10 percentage points",max:100},
 {key:"habit",raise:20,label:"Study habits",detail:"One rating level higher",max:100}
 ].map(s=>{let v=Math.min(s.max,p[s.key]+s.raise);return {...s,v,gain:calc({...p,[s.key]:v})-score}});
 const best=possibilities.filter(s=>s.key!=="previous").sort((a,b)=>b.gain-a.gain)[0];
 $("interpretation").textContent=gap<=0?"Your scenario meets the selected target. Maintain consistent study habits; the estimate is not a guaranteed result.":`You are ${fmt(gap)} points below your target. ${best.gain>0?best.label+" is the largest improvement among the tested actionable changes (+ "+fmt(best.gain)+" points).":"The tested improvements are at their model limits."}`;
 $("breakdown").innerHTML=defs.map(d=>{const val=norm(d.key,p[d.key])*d.weight;return bar(d.label,val,d.weight*100,`${fmt(val)} / ${d.weight*100}`)}).join("");
 $("sensitivity").innerHTML=possibilities.map(s=>`<div class="sensitivity-card"><b>${s.label}</b><span>${s.detail}</span><strong>+${fmt(s.gain)}</strong><span>estimated points</span><button class="textbtn" data-apply="${s.key}" data-value="${s.v}" ${s.v===p[s.key]?"disabled":""}>Apply test</button></div>`).join("");
}
$("sensitivity").addEventListener("click",e=>{let b=e.target.closest("[data-apply]");if(!b)return;setProfile({...getProfile(),[b.dataset.apply]:+b.dataset.value});feedback("Scenario updated.");});
$("resetBtn").onclick=()=>{setProfile(defaults);feedback("Inputs reset.");};
$("saveBtn").onclick=()=>{records.push({...getProfile(),id:id(),demo:false});feedback(persist("gradelab-records-v1",records)?"Saved to comparison.":"Saved for this session only (browser storage unavailable).");renderComparison()};
$("saveTemplate").onclick=()=>{const p=getProfile();const title=prompt("Name this reusable scenario",p.student);if(title&&title.trim()){custom.push({...p,title:title.trim().slice(0,70),description:"Your saved profile",id:id()});feedback(persist("gradelab-templates-v1",custom)?"Scenario saved.":"Scenario saved for this session only.");renderTemplates()}};
function options(select,vals,placeholder){const old=select.value;select.innerHTML=`<option value="">${placeholder}</option>`+vals.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");select.value=vals.includes(old)?old:"";}
function renderComparison(){
 options($("deptFilter"),[...new Set(records.map(x=>x.dept))].sort(),"All departments");options($("groupFilter"),[...new Set(records.map(x=>x.group))].sort(),"All groups");
 const r=records.filter(x=>(!$("deptFilter").value||x.dept===$("deptFilter").value)&&(!$("groupFilter").value||x.group===$("groupFilter").value));
 const scores=r.map(calc);$("summary").innerHTML=[["Saved profiles",r.length],["Average estimate",r.length?fmt(scores.reduce((a,b)=>a+b,0)/r.length)+"%":"—"],["At or above target",r.length?r.filter(x=>calc(x)>=x.target).length+" / "+r.length:"—"]].map(([a,b])=>`<div class="stat"><span>${a}</span><strong>${b}</strong></div>`).join("");
 $("studentChart").innerHTML=r.length?r.map(x=>bar(x.student+(x.demo?" (demo)":""),calc(x),100,fmt(calc(x))+"%")).join(""):'<div class="empty">No profiles yet. Save the current predictor inputs or add demo profiles.</div>';
 const groups=new Map();for(const x of r){let k=x.dept+" · "+x.group;groups.set(k,[...(groups.get(k)||[]),calc(x)])}
 $("groupChart").innerHTML=groups.size?[...groups].map(([k,v])=>{const avg=v.reduce((a,b)=>a+b,0)/v.length;return bar(k+" ("+v.length+")",avg,100,fmt(avg)+"%")}).join(""):'<div class="empty">Department and group averages will appear here.</div>';
 $("rows").innerHTML=r.map(x=>`<tr><td>${esc(x.student)}${x.demo?" (demo)":""}</td><td>${esc(x.dept)} / ${esc(x.group)}</td><td>${x.attendance}%</td><td>${x.hours}</td><td>${x.previous}%</td><td>${x.assignments}%</td><td class="estimate">${fmt(calc(x))}%</td><td><button class="textbtn" data-load="${esc(x.id)}">Load</button><button class="textbtn" data-delete="${esc(x.id)}">Remove</button></td></tr>`).join("");
}
$("deptFilter").onchange=renderComparison;$("groupFilter").onchange=renderComparison;
$("demoBtn").onclick=()=>{if(records.some(r=>r.demo)){feedback("Example profiles are already loaded.");return}
 const demos=[["Student A","Statistics","100 level",85,15,72,80,80],["Student B","Statistics","100 level",65,8,58,65,60],["Student C","Computer Science","100 level",92,18,78,84,80],["Student D","Information Technology","200 level",72,10,66,74,60]];
 for(const [student,dept,group,attendance,hours,previous,assignments,habit] of demos)records.push({student,dept,group,attendance,hours,previous,assignments,habit,target:75,id:id(),demo:true});
 persist("gradelab-records-v1",records);renderComparison();
};
$("clearBtn").onclick=()=>{if(confirm("Remove all saved comparison records from this browser?")){records=[];persist("gradelab-records-v1",records);renderComparison()}};
$("rows").addEventListener("click",e=>{let b=e.target.closest("button");if(!b)return;
 if(b.dataset.load){let r=records.find(x=>x.id===b.dataset.load);if(r){setProfile(r);location.hash="predictor";feedback("Profile loaded.")}}
 if(b.dataset.delete){records=records.filter(x=>x.id!==b.dataset.delete);persist("gradelab-records-v1",records);renderComparison()}
});
function renderTemplates(){$("templateGrid").innerHTML=[...standard,...custom].map((t,i)=>`<article class="panel template"><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p><div class="template-score">${fmt(calc(t))}%</div><div class="template-details">Attendance ${t.attendance}% · ${t.hours} hrs/wk<br>Prior ${t.previous}% · Coursework ${t.assignments}%</div><div class="button-row"><button class="btn secondary" data-template="${i}">Use scenario</button>${t.id?`<button class="textbtn" data-template-delete="${esc(t.id)}">Remove</button>`:""}</div></article>`).join("")}
$("templateGrid").addEventListener("click",e=>{let b=e.target.closest("button");if(!b)return;
 if(b.dataset.template!==undefined){const t=[...standard,...custom][+b.dataset.template];if(t){setProfile({...t,student:t.student??t.title,dept:t.dept??getProfile().dept,group:t.group??getProfile().group});location.hash="predictor";feedback("Scenario loaded.")}}
 if(b.dataset.templateDelete){custom=custom.filter(x=>x.id!==b.dataset.templateDelete);persist("gradelab-templates-v1",custom);renderTemplates()}
});
function csvCell(s){s=String(s??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function download(filename,rows){const blob=new Blob([rows.map(r=>r.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function exportCSV(){const r=records.length?records:[getProfile()];download("gradelab-scenarios.csv",[["student_alias","department","group","attendance_pct","study_hours_week","previous_grade_pct","assignment_pct","study_habit_score","target_pct","illustrative_estimate_pct","demo"],...r.map(x=>[x.student,x.dept,x.group,x.attendance,x.hours,x.previous,x.assignments,x.habit,x.target,fmt(calc(x)),x.demo?"yes":"no"])])}
$("exportBtn").onclick=exportCSV;$("exportTop").onclick=exportCSV;
$("trainingCsv").onclick=()=>download("gradelab-training-data-template.csv",[["student_alias","department","cohort","semester","attendance_pct","study_hours_week","previous_grade_pct","assignment_pct","study_habit_score","actual_final_grade_pct","consent_confirmed"]]);
$("weights").innerHTML=defs.map(d=>`<span>${d.label}: ${Math.round(d.weight*100)}%</span>`).join("");
const navs=[...document.querySelectorAll(".nav")];navs.forEach(a=>a.addEventListener("click",()=>{navs.forEach(n=>n.classList.toggle("active",n===a))}));
setProfile(defaults);renderComparison();renderTemplates();
