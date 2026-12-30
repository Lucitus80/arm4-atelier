import {labExperience,saveProgress} from "./progress.mjs";
import {ageInfo,ageState,longevityYears} from "./aging.mjs";
import {labTotal,labState} from "./laboratory.mjs";
import {seasonalVis} from "./devices.mjs";
import {visStock} from "./vis.mjs";
import {realmItem} from "./aura.mjs";
import {condition,resultCard} from "./rolls.mjs";
import {experimentControls,rollExperiment,applyExperiment} from "./experiments.mjs";

// ArM4 pp. 89–91, 94, 181–182. Formula belongs to brewer and recipient together.
const lifeKey=a=>a.uuid??a.id;
const lifeTexts=a=>a.flags?.["arm4-atelier"]?.longevityTexts??[];
const lifeRequire=(test,message)=>{if(!test) throw new Error(message);};
const lifeArts=["Creo","Corpus","Vim"];
const lifeDesign={technique:"Intellego",form:"Corpus"};
const lifeWhole=n=>Number.isSafeInteger(n)&&n>=0;
export function longevityPlan(a,target,o){
 const self=lifeKey(a)===lifeKey(target),magus=target.type==="magus",s=ageState(target);
 const {age,quick}=ageInfo(target),slot=o.slot??0,mode=o.mode??"new";
 const effective=quick?(o.effective??age*2):age;
 lifeRequire(a.type==="magus"&&!condition(a).blocked,"An active magus must brew the potion.");
 lifeRequire(age!==null&&lifeWhole(age)&&lifeWhole(effective)&&effective>=age,"Check age on the recipient's sheet and effective age.");
 lifeRequire(!s.pending&&!s.second,"Finish pending aging checks first.");
 lifeRequire(target.system.decrepitude<10&&!target.flags?.["arm4-atelier"]?.recovery?.dead&&!(target.flags?.["arm4-atelier"]?.twilight?.points>=24),"Recipient unavailable.");
 lifeRequire(slot===0||quick&&slot===1,"Only Age Quickly allows two potions.");
 const previous=lifeTexts(a)[o.index],replacement=mode==="replace",retry=mode==="retry";
 lifeRequire(replacement||retry||mode==="new","Choose a formula.");
 if(mode!=="new"){
  lifeRequire(previous&&previous.recipient===lifeKey(target)&&previous.brewer===lifeKey(a),"Choose a personal formula for this recipient.");
  lifeRequire(!retry||previous.anomalies.length,"Only a flawed experimental batch may be reinvented.");
  lifeRequire(!o.experiment,"Only new research can experiment.");
 }
 const boost=replacement?previous.boost:o.boost??0;
 const boostArt=replacement?previous.boostArt:o.boostArt??"Vim";
 const medium=replacement?previous.medium:o.medium?.trim()||"Potion";
 const base=Math.ceil(effective/5),cost=base+boost,stock=visStock(a),paid={};
 lifeRequire(lifeWhole(boost)&&lifeWhole(o.days??0)&&Number.isSafeInteger(o.adjust??0),"Enter non-negative whole pawns, whole days and a whole adjustment.");
 lifeRequire(cost<=seasonalVis(a),"Need "+cost+" pawns · Seasonal limit "+seasonalVis(a)+" (Magic Theory + Vim).");
 const pay=(art,n)=>{
  if(!n)return;
  lifeRequire(Object.hasOwn(stock,art)&&(lifeArts.includes(art)||o.approved),"Confirm approval to substitute this Art.");
  lifeRequire(stock[art]>=n,"Insufficient "+art+" vis.");
  stock[art]-=n;paid[art]=(paid[art]??0)+n;
 };
 pay(boostArt,boost);
 if(o.art&&o.art!=="auto") pay(o.art,base);
 else{
  let left=base;
  for(const k of lifeArts){const n=Math.min(left,stock[k]);pay(k,n);left-=n;}
  lifeRequire(!left,"Need "+left+" more pawns of Creo, Corpus or Vim.");
 }
 const threshold=self?21:30,divisor=magus?5:10;
 const notes=[target.name+" · Age "+effective+" · "+medium,
  (replacement?"Replacement · No season":self?"One season":"One joint season")+" · "+base+" age + "+boost+" extra · "+Object.entries(paid).map(([k,n])=>n+" "+k).join(", ")];
 const theory=Number(realmItem(a,"ability","Magic Theory")?.system.score)||0;
 let total,parts=[],lab=0;
 if(replacement){
  total=previous.total+previous.textBonus;
  notes.push("Recorded potency "+previous.total+" + lab text "+previous.textBonus);
 }else{
  const result=labTotal(a,lifeDesign,{task:"invent",adjust:o.adjust,days:o.days,helpers:o.helpers,experiment:o.experiment,
   outcome:o.outcome,reinvent:retry?previous.theory:undefined});
  parts=result.parts;lab=result.total;
  notes.push(parts.map(p=>p.label+" "+p.value).join(" · ")+(result.major?" · Halved":""),
    "Intellego Corpus "+lab+" · Required "+threshold+(o.experiment&&!o.outcome?" before experimental roll":""));
  if(!o.experiment) lifeRequire(lab>=threshold,"Intellego Corpus "+lab+" · Need "+threshold+" before extra vis.");
  total=lab+boost;
 }
 const success=replacement||lab>=threshold&&!o.outcome?.failed;
 const formula=replacement?previous:{recipient:lifeKey(target),brewer:lifeKey(a),name:target.name,age:effective,medium,boost,boostArt,paid,
  total,theory,textBonus:theory+Number(!!o.specialty),parts,anomalies:o.outcome?.effects??[],experiment:o.outcome?.record??null};
 if(o.experiment&&!o.outcome) notes.push("The experiment decides eligibility. Failure costs the season.");
 else if(success){
  notes.push("Potency "+total+" · Simple aging die −"+Math.floor(total/divisor)+" · Check "+(slot+1));
  if(formula.anomalies.length) notes.push(...formula.anomalies);
  if(s.labs[slot]) notes.push("Replaces active potion · Lab "+s.labs[slot]);
  if(magus) notes.push("Permanent sterility · Twilight on first use and every 20 years");
 }else notes.push("Research failed · No potion or vis expenditure");
 return {s,age,slot,self,magus,divisor,notes,formula,total,success,stock,paid,replacement,lab};
}
export async function resolveLongevity(a,target,o,d10){
 let plan=longevityPlan(a,target,o),x;
 if(o.experiment){
  x=await rollExperiment(a,o,{...lifeDesign,name:"Longevity · "+target.name,level:plan.self?21:30},d10);
  plan=longevityPlan(a,target,{...o,outcome:x});
 }
 const {self,magus,notes,formula,total,slot,age,s,divisor}=plan;
 const patch={},recipient=self?patch:{},out={patch,recipient,notes,checks:[],success:plan.success};
 if(x) applyExperiment(a,out,x);
 if(plan.success){
  patch["flags.arm4-atelier.vis"]=plan.stock;
  if(!plan.replacement) patch["flags.arm4-atelier.longevityTexts"]=[...lifeTexts(a),formula];
  if(s.reliance&&!s.longevity?.some(Boolean)) s.reliance.lastAge=age;
  (s.longevity??=[null,null])[slot]={maker:a.name,medium:formula.medium,age,paid:plan.paid,anomalies:formula.anomalies};
  s.labs[slot]=total;s.divisor=divisor;
  if(magus){s.sterile=true;longevityYears(target,s,age,recipient,notes);}
  recipient["flags.arm4-atelier.aging"]=s;
 }
 const state=labState(a);
 if(!plan.replacement&&(o.days??0)<=10) labExperience(a,out);
 if(!plan.replacement) state.seasons++;
 state.history.unshift({season:state.seasons,task:plan.replacement?"Longevity replacement":"Longevity research",notes:[...notes],rolls:out.checks.map(c=>c.title+" "+c.result.total)});
 patch["flags.arm4-atelier.laboratory"]=state;
 if(!self&&!plan.replacement){
  const state=labState(target);state.seasons++;
  state.history.unshift({season:state.seasons,task:"Longevity with "+a.name,notes:[...notes],rolls:[]});
  recipient["flags.arm4-atelier.laboratory"]=state;
 }
 return out;
}
export function longevityDialog(a,publish,preview){
 const people=[a,...(preview??Array.from(game.actors)).filter(b=>lifeKey(b)!==lifeKey(a)&&b.isOwner!==false&&!a.isToken&&!b.isToken&&!b.pack)];
 const dlg=document.createElement("dialog");
 dlg.className="arm4-check arm4-recovery arm4-device arm4-lab";
 dlg.innerHTML=`<form>
 <h2>Longevity Potions</h2>
 <div class="status"></div>
 <label>Recipient<select name="recipient"></select></label>
 <label>Action<select name="mode"><option value="new">Research new formula</option><option value="replace">Replace from lab text</option><option value="retry">Reinvent flawed formula</option></select></label>
 <label>Personal formula<select name="formula"></select></label>
 <label>Effective age<input name="effective" type="number" min="0" required></label>
 <label>Aging check<select name="slot"><option value="0">First</option><option value="1">Second</option></select></label>
 <label>Medium<input type="text" name="medium" maxlength="70" value="Potion" required></label>
 <label>Age cost<select name="art"><option value="auto">Auto · Creo, Corpus, Vim</option></select></label>
 <label>Extra pawns<input name="boost" type="number" min="0" value="0" required></label>
 <label>Extra vis<select name="boostArt"></select></label>
 <label><input type="checkbox" name="approved">Substitute Art approved by storyguide</label>
 <label>Assistants<select name="helpers" multiple></select></label>
 <label>Days missed<input type="number" name="days" min="0" value="0" required></label>
 <label>Lab adjustment<input type="number" name="adjust" value="0" required></label>
 <label><input type="checkbox" name="specialty">Magic Theory specialty applies to text</label>
 <div class="arm4-effects" aria-live="polite"></div><div class="arm4-blocked" role="alert"></div>
 <label><input type="checkbox" name="confirmBrew" required>Confirm ingredients, costs and application</label>
 <footer><button type="button">Close</button><button type="submit">Brew and apply</button></footer></form>`;
 const form=dlg.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
 const info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked"),experiment=experimentControls(form,a);
 const show=(el,on)=>el.disabled=el.parentElement.hidden=!on;
 const stock=visStock(a),texts=lifeTexts(a);
 for(const art of new Set([...lifeArts,...Object.keys(stock)])){
  for(const field of [f.art,f.boostArt]) field.add(new Option(art+" · "+stock[art],art));
 }
 f.boostArt.value="Vim";
 people.forEach((b,k)=>{
  f.recipient.add(new Option(b.name+(k===0?" (self)":""),String(k)));
  if(k&&b.type==="magus") f.helpers.add(new Option(b.name,String(k)));
 });
 const recipient=()=>people[Number(f.recipient.value)];
 const snapshot=b=>JSON.stringify([b.flags?.["arm4-atelier"],b.system,Array.from(b.items,i=>[i.id,i.name,i.system])]);
 const before=people.map(snapshot);
 function choose(){
  const target=recipient(),{age,quick}=ageInfo(target);
  f.effective.value=age==null?"":age*(quick?2:1);
  f.slot.value="0";
  f.formula.replaceChildren();
  texts.forEach((t,k)=>{
   if(t.recipient===lifeKey(target)&&t.brewer===lifeKey(a)&&(f.mode.value!=="retry"||t.anomalies.length))
    f.formula.add(new Option("#"+(k+1)+" · "+t.medium+" · "+t.total+" + "+t.textBonus+" · "+t.boost+" extra "+t.boostArt,String(k)));
  });
 }
 let busy=false;
 function refresh(){
  err.textContent=info.textContent="";submit.disabled=true;
  const target=recipient(),{age,quick}=ageInfo(target),mode=f.mode.value,replace=mode==="replace",index=f.formula.selectedIndex<0?-1:Number(f.formula.value);
  const boost=replace?texts[index]?.boost??0:f.boost.valueAsNumber,boostArt=replace?texts[index]?.boostArt:f.boostArt.value;
  const substitute=f.art.value!=="auto"&&!lifeArts.includes(f.art.value)||boost>0&&!lifeArts.includes(boostArt);
  show(f.effective,quick);show(f.slot,quick);show(f.formula,mode!=="new");show(f.approved,substitute);
  for(const el of [f.medium,f.boost,f.adjust,f.days,f.specialty]) show(el,!replace);
  show(f.boostArt,!replace&&boost>0);show(f.helpers,!replace&&f.helpers.length);
  form.querySelector(".status").textContent="Age "+(age??"unknown")+" · "+(target.type==="magus"?"Magus ÷ 5":"Mundane ÷ 10")+" · Seasonal limit "+seasonalVis(a)+" pawns";
  const o={mode,index,slot:Number(f.slot.value),effective:f.effective.valueAsNumber,art:f.art.value,boost,boostArt,medium:f.medium.value,
   approved:f.approved.checked,adjust:replace?0:f.adjust.valueAsNumber,days:replace?0:f.days.valueAsNumber,specialty:f.specialty.checked,
   helpers:replace?[]:Array.from(f.helpers.selectedOptions,opt=>people[Number(opt.value)])};
  experiment(o,mode==="new");
  try{
   const plan=longevityPlan(a,target,o);
   info.textContent=plan.notes.join("\n");submit.disabled=false;return o;
  }catch(error){err.textContent=error.message;}
 }
 form.oninput=ev=>{
  if(busy)return;
  if(ev.target!==f.confirmBrew)f.confirmBrew.checked=false;
  if([f.mode,f.recipient].includes(ev.target))choose();
  if([f.mode,f.recipient,f.art,f.boostArt,f.formula].includes(ev.target))f.approved.checked=false;
  refresh();
 };
 form.querySelector("button").onclick=()=>dlg.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const o=refresh(),target=recipient();if(!o||!form.checkValidity())return;
  busy=true;submit.disabled=true;
  const verify=()=>lifeRequire([a,target,...o.helpers].every(b=>snapshot(b)===before[people.indexOf(b)]),"Character changed. Reopen Longevity Potions.");
  try{
   verify();let out;
   await publish(async d10=>{
    out=await resolveLongevity(a,target,o,d10);
    const card=document.createElement("div");card.className="arm4-result";card.textContent="Longevity · "+target.name;
    for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
    for(const note of out.notes){const line=document.createElement("div");line.textContent=note;card.append(line);}
    return card;
   });
   verify();
   await saveProgress(a,out.newTheory?[out.newTheory]:[],async()=>{
   if(target===a||!Object.keys(out.recipient).length) await a.update(out.patch);
   else if(preview){await a.update(out.patch);await target.update(out.recipient);}
   else await a.constructor.updateDocuments([{_id:a.id,...out.patch},{_id:target.id,...out.recipient}]);
   });
   dlg.close();
  }catch(error){err.textContent=error.message;busy=false;submit.disabled=false;}
 };
 choose();refresh();
 dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
}
