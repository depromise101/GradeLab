"use strict";
const $=id=>document.getElementById(id);
const clamp=(n,max,min=0)=>Math.min(max,Math.max(min,Number.isFinite(Number(n))?Number(n):min));
const f=n=>Number(n.toFixed(1)).toString();
let scheme=30;
let model={ca:22,exam:43,target:70};
const sliders=[{id:"ca",label:"Continuous assessment (CA)",max:30},{id:"exam",label:"Expected examination marks",max:70},{id:"target",label:"Target final grade",max:100}];
$("controls").innerHTML=sliders.map(s=>`<div class="slider-block"><div class="slider-head"><label class="range-label" for="${s.id}">${s.label}</label><div class="number-wrapper"><input id="${s.id}Number" type="number" min="0" max="${s.max}" step="0.5" aria-label="${s.label} value"><span id="${s.id}Suffix"></span></div></div><input type="range" class="range" id="${s.id}" min="0" max="${s.max}" step="0.5"><div class="ends"><span>0</span><span id="${s.id}End"></span></div></div>`).join("");
function maxFor(k){return k==="ca"?scheme:k==="exam"?100-scheme:100}
function updateControls(){for(const s of sliders){let max=maxFor(s.id),v=clamp(model[s.id],max);model[s.id]=v;let r=$(s.id),n=$(s.id+"Number");r.max=max;n.max=max;r.value=v;n.value=v;r.style.setProperty("--fill",max===0?"0%":v/max*100+"%");$(s.id+"Suffix").textContent=s.id==="target"?"%":"/"+max;$(s.id+"End").textContent=max+(s.id==="target"?"%":" marks")}}
function render(){const {ca,exam,target}=model,total=ca+exam,needed=Math.max(0,target-ca),examMax=100-scheme,possible=needed<=examMax,met=total>=target,gap=Math.max(0,target-total);
$("courseLabel").textContent=$("course").value.trim()||"Your course";
$("total").textContent=f(total);$("gauge").style.setProperty("--score",total+"%");
$("status").textContent=met?"Target achieved":possible?"Below target":"Target not attainable";$("status").classList.toggle("ok",met);
$("caSummary").textContent=f(ca)+"/"+scheme;$("examSummary").textContent=f(exam)+"/"+examMax;
$("needed").innerHTML=possible?f(needed)+"<span>/"+examMax+"</span>":"Not attainable";$("needed").style.fontSize=possible?"30px":"21px";
$("gap").textContent=f(gap)+" pts";$("gap").style.color=met?"#087e78":"#96601c";
$("trackCA").style.width=ca+"%";$("trackExam").style.width=exam+"%";$("marker").style.left=target+"%";$("targetLabel").textContent="Target "+f(target)+"%";
$("guidance").textContent=!possible?`Even a perfect exam score gives you ${f(ca+examMax)}%. Your selected target is not attainable with the current assessment marks.`:met?`Your expected grade meets the target. You need at least ${f(needed)} of ${examMax} exam marks to reach ${f(target)}%.`:`To achieve ${f(target)}%, you need at least ${f(needed)} out of ${examMax} in the exam. That's ${f(gap)} more marks than your current expectation.`;
}
function setScheme(n){const old=scheme,newScheme=clamp(n,99);model.ca=old?Math.round(model.ca/old*newScheme*2)/2:0;model.exam=Math.round(model.exam/(100-old)*(100-newScheme)*2)/2;scheme=newScheme;updateControls();render()}
for(const s of sliders){const r=$(s.id),n=$(s.id+"Number");r.addEventListener("input",()=>{model[s.id]=+r.value;updateControls();render()});n.addEventListener("input",()=>{if(n.value==="")return;model[s.id]=clamp(n.value,maxFor(s.id));r.value=model[s.id];r.style.setProperty("--fill",maxFor(s.id)?model[s.id]/maxFor(s.id)*100+"%":"0%");render()});n.addEventListener("change",()=>{if(n.value==="")model[s.id]=0;updateControls();render()})}
$("course").addEventListener("input",render);
$("scheme").addEventListener("change",()=>{let isCustom=$("scheme").value==="custom";$("customField").hidden=!isCustom;setScheme(isCustom?Math.round(clamp($("custom").value,99)):+$("scheme").value)});
$("custom").addEventListener("change",()=>{$("custom").value=Math.round(clamp($("custom").value,99));setScheme(+$("custom").value)});
$("reset").onclick=()=>{$("course").value="Introduction to Statistics";$("scheme").value="30";$("custom").value=30;$("customField").hidden=true;scheme=30;model={ca:22,exam:43,target:70};updateControls();render()};
updateControls();render();
