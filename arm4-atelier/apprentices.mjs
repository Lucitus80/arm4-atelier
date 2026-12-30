import {fullSeason,seasonFields} from "./progress.mjs";
import {forms,techniques} from "./layout.mjs";
import {condition,conditionEffects,resolveCheck,resultCard,rollEffects} from "./rolls.mjs";
import {realmItem} from "./aura.mjs";
import {labPlan,labState,labGrimoire} from "./laboratory.mjs";
import {twAdvance} from "./twilight.mjs";

// ArM4 pp. 94–95, 100–101, 186–187. The record follows the pupil across transfers.
const pupilArts=[...techniques,...forms];
const pupilKey="flags.arm4-atelier.apprenticeship";
const pupilState=a=>structuredClone(a?.flags?.["arm4-atelier"]?.apprenticeship??
 {master:null,seasons:0,taught:false,free:false,finished:false,texts:[],history:[]});
function pupilCheck(ok,message){if(!ok) throw new Error(message);}
const pupilSkill=(a,name)=>Number(realmItem(a,"ability",name)?.system.score)||0;
const pupilTrait=(a,k)=>Number(a.system.traits[k].score);
const pupilArt=(a,k)=>Number(a.system.arts[k]?.score)||0;
export function pupilLesson(a,b,o,state,plan){
 fullSeason(o);
 const {notes,student,items}=plan;
 if(o.task==="spells"){
  const lesson=labPlan(b,{task:"train",spells:o.spells,teacher:a});
  pupilCheck(lesson.items.length,"Not enough training capacity · "+lesson.notes.join(" · "));
  items.push(...lesson.items);
  notes.push(...lesson.notes);
  Object.assign(student,lesson.patch);
  return;
 }
 const art=o.task==="art",train=o.task==="train",lecture=o.task==="lecture";
 const source=o.ability;
 if(art)pupilCheck(pupilArts.includes(o.art),"Choose an Art.");
 else pupilCheck(Array.from(a.items).includes(source)&&source.type==="ability"&&
  (source.system.kind==="Knowledge"||train&&source.system.kind==="Skill"),"Choose an eligible subject.");
 const name=art?o.art:source.name;
 const known=art?null:realmItem(b,"ability",name);
 const current=art?b.system.arts[name]:known?.system;
 const score=Number(current?.score??0),xp=Number(current?.xp??0);
 pupilCheck([score,xp].every(n=>Number.isSafeInteger(n)&&n>=0)&&xp<=score,"Check the pupil's score and unspent experience.");
 const limit=art?pupilArt(a,name):Number(source.system.score);
 const int=pupilTrait(b,"int"),com=pupilTrait(a,"com");
 let gain,cap=Infinity;
 if(lecture){
  const text=o.text?.trim().toLowerCase(),key=JSON.stringify([a.id,text]);
  pupilCheck(text&&Number.isSafeInteger(o.quality)&&o.quality>=0,"Enter the text and its Quality.");
  pupilCheck(!state.texts.includes(key)&&!b.flags?.["arm4-atelier"]?.advancement?.texts?.includes(key),"Already studied this text with this teacher.");
  const seats=com+pupilSkill(a,"Lectio");
  pupilCheck(seats>=1,"Communication + Lectio must allow at least one student.");
  const total=seats+Math.floor(o.quality/2)+int;
  gain=Math.ceil(total/5);
  state.texts.push(key);
  notes.push("Lectio · "+text+" · Study Total "+total+" · Capacity "+seats);
 }else{
  pupilCheck(limit>score&&limit>=(art?5:3),"Teacher needs at least "+(art?5:3)+" and a higher score than the pupil.");
  if(train){
   gain=1+Number(int>0)+Number(com>0);
   notes.push("Training · Capacity "+Math.max(1,com+limit));
  }else{
   const total=pupilTrait(a,"int")+pupilSkill(a,"Disputatio")+int+6;
   gain=art?total:Math.ceil(total/5);
   cap=Math.min(score+3,limit);
   notes.push("Disputatio · Study Total "+total+" · Score cap "+cap);
  }
 }
 pupilCheck(gain>0,"No experience available.");
 const earned=Math.min(gain,(cap-score)*(cap+score+1)/2-xp);
 const next=twAdvance(score,xp,earned);
 notes.push(name+" · +"+earned+" XP · Score "+score+" → "+next.score+" · "+next.xp+" XP remaining");
 if(art){
  for(const k of ["score","xp"])student["system.arts."+name+"."+k]=next[k];
 }else if(known)student.items=[{_id:known.id,system:next}];
 else items.push({type:"ability",name,img:source.img||"icons/svg/book.svg",
  system:{...JSON.parse(JSON.stringify(source.system)),specialty:"",...next}});
}
export function apprenticePlan(a,b,o){
 const task=o.task,state=pupilState(b),notes=[],student={},master={},items=[],checks=[];
 const plan={student,master,notes,items,checks};
 pupilCheck(a.type==="magus"&&!a.isToken&&!a.pack&&a.isOwner!==false,"Use an editable world Magus.");
 if(["search","accept"].includes(task)){
  const weak=pupilArts.filter(k=>pupilArt(a,k)<5);
  pupilCheck(!weak.length,"Score 5 required in every Art · "+weak.join(", "));
  const self=pupilState(a);
  pupilCheck(!self.master&&!self.free,"An apprentice cannot take a pupil.");
 }
 if(!["other","assist","leave","release","finish"].includes(task))
  pupilCheck(!condition(a).blocked,"Master cannot act.");
 if(task==="search"){
  pupilCheck(Number.isInteger(o.pool)&&o.pool>=0&&o.pool<=240,"Check botch dice.");
  notes.push("One season · Stress + Perception vs 6"+(o.rollAge?" · Age on success D10 + 7":""));
  return plan;
 }
 pupilCheck(b?.type==="magus"&&a.id!==b.id&&b.isOwner!==false&&!b.isToken&&!b.pack,"Choose a different editable world Magus for the pupil.");
 student[pupilKey]=state;
 const learned=pupilArts.every(k=>pupilArt(b,k)>0);
 if(task==="accept"){
  pupilCheck((!state.master||state.free&&state.master!==a.id)&&!state.finished&&o.gift,"Confirm the Gift and choose an unattached pupil.");
  const age=Number(b.system.age);
  pupilCheck(state.free||o.exception||Number.isInteger(age)&&age>=8&&age<=17,"Usual starting age is 8–17. Confirm a storyguide exception.");
  notes.push(state.free?"Transferred · Service retained":"Apprenticeship begins");
  state.master=a.id;state.free=false;
 }else{
  pupilCheck(state.master===a.id,"Choose your own apprentice.");
  if(["leave","release","finish"].includes(task)){
   if(task==="leave")pupilCheck(state.free,"A year without direct instruction entitles the pupil to transfer.");
   if(task==="finish")pupilCheck(learned||o.permission,"All fifteen Arts or permission required for early completion.");
   state.master=null;state.finished=task==="finish";state.free=!state.finished;
   notes.push(state.finished?"Apprenticeship completed · Resolve any gauntlet in play":"Released for transfer");
  }else{
   const direct=["art","dispute","train","lecture","spells"].includes(task);
   if(direct){
    pupilCheck(!condition(b).blocked,"Pupil cannot study.");
    pupilLesson(a,b,o,state,plan);
   }else if(task==="assist"){
    const int=pupilTrait(b,"int"),mt=pupilSkill(b,"Magic Theory");
    pupilCheck(int>0&&mt>0&&!condition(b).blocked,"Assistance requires positive Intelligence and Magic Theory and an active pupil.");
    notes.push("Laboratory assistance · Base +"+(int+mt)+" · Select this helper in Laboratory · No XP");
   }else{
    pupilCheck(task==="other"&&o.note?.trim(),"Describe this season.");
    notes.push(o.note.trim());
   }
   advanceService(state,direct,notes);
   if(direct)pupilSeason(a,plan,"Teach "+b.name);
  }
 }
 notes.push("Service "+state.seasons+"/60 · "+(state.finished?"Complete":state.free?"Free to transfer":state.taught?"Annual teaching fulfilled":"Direct teaching due"));
 state.history.unshift({teacher:a.name,season:state.seasons,notes:[...notes]});
 return plan;
}
export function advanceService(state,direct,notes){
   state.seasons++;
   state.taught||=direct;
   if(state.seasons%4===0){
    if(!state.taught){state.free=true;notes.push("Direct instruction missed · Free to change master");}
    state.taught=false;
   }
   if(state.seasons>=60){
    state.master=null;state.finished=true;state.free=false;
    notes.push("Fifteen years completed · Service ends · Resolve any gauntlet in play");
   }
}
function pupilSeason(a,plan,task){
 const lab=labState(a);
 lab.history.unshift({season:++lab.seasons,task,notes:[...plan.notes],rolls:plan.checks.map(c=>c.title+" "+c.result.total)});
 plan.master["flags.arm4-atelier.laboratory"]=lab;
}
export async function resolveApprentice(a,b,o,d10){
 const plan=apprenticePlan(a,b,o);
 if(o.task==="search"){
  const bonuses=[{label:"Perception",value:pupilTrait(a,"per")},...rollEffects(a,null,"per").automatic,...conditionEffects(a)];
  const result=await resolveCheck({mode:"Stress",bonuses,ease:6,botchDice:o.pool},d10);
  plan.checks.push({title:"Find apprentice",result});
  plan.notes.push(result.botches?"Botch · Possible deception or impostor. Resolve the truth in play.":result.success?"Candidate found · Confirm the Gift before admission":"No candidate found");
  if(result.success&&o.rollAge){
   const age=await resolveCheck({mode:"Simple",bonuses:[{label:"Age offset",value:7}]},d10);
   plan.checks.push({title:"Starting age",result:age});
   plan.notes.push("Age "+age.total);
  }
  pupilSeason(a,plan,"Find apprentice");
 }
 return plan;
}
export function apprenticeDialog(a,publish,preview){
 const people=(preview??Array.from(game.actors)).filter(b=>b.type==="magus"&&a.id!==b.id&&b.isOwner!==false&&!b.isToken&&!b.pack);
 const own=people.find(b=>pupilState(b).master===a.id);
 const snapshot=b=>JSON.stringify([b.flags?.["arm4-atelier"],b.system,Array.from(b.items,i=>[i.id,i.name,i.system])]);
 const before=new Map([a,...people].map(b=>[b,snapshot(b)]));
 const dlg=document.createElement("dialog");
 dlg.className="arm4-check arm4-recovery arm4-device arm4-lab";
 dlg.innerHTML=`<form><h2>Apprentices</h2>
 <div class="status"></div>
 <label>Activity<select name="task">
 <option value="search">Search for a candidate</option><option value="accept">Accept a pupil or transfer</option>
 <option value="art">Disputatio · Art</option><option value="dispute">Disputatio · Knowledge</option>
 <option value="train">Train Skill or Knowledge</option><option value="lecture">Lectio · Knowledge</option>
 <option value="spells">Teach spells</option><option value="assist">Record laboratory assistance</option>
 <option value="other">Record other study or service</option><option value="leave">Leave after missed teaching</option>
 <option value="release">Permit transfer</option><option value="finish">Complete apprenticeship</option></select></label>
 <label>Botch dice<input name="pool" type="number" min="0" max="240" required value="1"></label>
 <label><input type="checkbox" name="rollAge" checked>Roll age on success</label>
 <label>Pupil · Magus<select name="pupil"></select></label>
 <label><input type="checkbox" name="gift">Gift confirmed</label>
 <label><input type="checkbox" name="exception">Storyguide approves unusual age</label>
 <label>Hermetic Art<select name="art"></select></label>
 <label>Subject<select name="subject"></select></label>
 <label>Library<select name="volume"><option value="">Enter another text</option></select></label>
 <label>Text title<input name="book" required></label>
 <label>Quality<input type="number" min="0" value="6" name="quality" required></label>
 <label>Grimoire<select name="spells" multiple></select></label>
 <label>Season notes<input name="note" required></label>
 <label><input type="checkbox" name="permission">Master permits early completion</label>
 <details><summary>Service record</summary><div style="white-space:pre-line"></div></details>
 <div class="arm4-effects" aria-live="polite"></div><div class="arm4-blocked" role="alert"></div>
 <label><input type="checkbox" name="confirmLesson" required>Confirm and record</label>
 <footer><button type="button">Close</button><button type="submit">Apply</button></footer></form>`;
 const form=dlg.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
 const season=seasonFields(form);
 const info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked");
 const volumes=a.flags?.["arm4-atelier"]?.library?.books??[];
 const spells=labGrimoire(a),subjects=Array.from(a.items).filter(i=>i.type==="ability");
 people.forEach((b,i)=>f.pupil.add(new Option(b.name+" · Age "+(b.system.age||"?")+(pupilState(b).master===a.id?" · Your pupil":""),i)));
 pupilArts.forEach(k=>f.art.add(new Option(k,k)));
 spells.forEach((s,i)=>f.spells.add(new Option(s.name+" · "+s.system.level,i)));
 if(own){f.pupil.value=String(people.indexOf(own));f.task.value="art";}
 const pupil=()=>people[f.pupil.selectedIndex];
 function choose(){
  f.subject.replaceChildren();
  subjects.forEach((s,i)=>{
   if(s.system.kind==="Knowledge"||f.task.value==="train"&&s.system.kind==="Skill")
    f.subject.add(new Option(s.name+" · "+s.system.score,i));
  });
  f.gift.checked=f.permission.checked=f.exception.checked=false;
  chooseText();
 }
 function chooseText(){
  f.volume.length=1;
  volumes.forEach((v,i)=>{
   if(v.subject===subjects[f.subject.value]?.name)f.volume.add(new Option(v.title+" · "+v.author+" · Q"+v.quality,i));
  });
  f.book.value="";f.quality.value="6";
 }
 let busy=false;
 function refresh(){
  err.textContent=info.textContent="";submit.disabled=true;
  const task=f.task.value,search=task==="search",accept=task==="accept",lecture=task==="lecture";
  const b=search?null:pupil(),state=pupilState(b??a);
  const fields={pupil:!search,pool:search,rollAge:search,gift:accept,exception:accept&&!state.free,
   permission:task==="finish",art:task==="art",subject:lecture||task==="train"||task==="dispute",
   volume:lecture&&f.volume.length>1,quality:lecture,book:lecture,spells:task==="spells",note:task==="other"};
  for(const [key,on] of Object.entries(fields))f[key].disabled=f[key].parentElement.hidden=!on;
  f.book.readOnly=f.quality.readOnly=lecture&&f.volume.value!=="";
  form.querySelector(".status").textContent=b?
   "Service "+state.seasons+"/60 · "+(state.finished?"Complete":state.free?"Free to transfer":!state.master?"Unattached":state.taught?"Instruction fulfilled":"Instruction due")+" · Arts "+pupilArts.filter(k=>pupilArt(b,k)>0).length+"/15":
   "Search or accept a story candidate on a separate Magus sheet.";
  form.querySelector("details div").textContent=state.history.map(h=>"#"+h.season+" · "+h.teacher+" · "+h.notes.join(" · ")).join("\n")||"No service recorded.";
  const o={task,pool:f.pool.valueAsNumber,rollAge:f.rollAge.checked,gift:f.gift.checked,exception:f.exception.checked,
   permission:f.permission.checked,art:f.art.value,ability:subjects[f.subject.value],text:f.book.value,quality:f.quality.valueAsNumber,
   spells:Array.from(f.spells.selectedOptions,opt=>spells[opt.value]),note:f.note.value};
  try{
   season(o,["art","dispute","train","lecture","spells"].includes(task));
   const plan=apprenticePlan(a,b,o);
   info.textContent=plan.notes.join("\n");submit.disabled=false;return {b,o};
  }catch(e){err.textContent=e.message;}
 }
 form.oninput=ev=>{
  if(busy)return;
  if(ev.target!==f.confirmLesson)f.confirmLesson.checked=false;
  if([f.task,f.pupil].includes(ev.target))choose();
  if(ev.target===f.subject)chooseText();
  if(ev.target===f.volume){
   const volume=volumes[f.volume.value];
   f.book.value=volume?volume.title+" ("+volume.author+")":"";
   f.quality.value=volume?.quality??6;
  }
  refresh();
 };
 form.querySelector("button").onclick=()=>dlg.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const choice=refresh();if(!choice||!form.checkValidity())return;
  const {b,o}=choice;
  const verify=()=>pupilCheck([a,b].filter(Boolean).every(x=>snapshot(x)===before.get(x)),"Actor changed. Reopen Apprentices.");
  busy=true;submit.disabled=true;
  let created=[];
  try{
   verify();let out;
   await publish(async d10=>{
    out=await resolveApprentice(a,b,o,d10);
    const card=document.createElement("div");card.className="arm4-result";card.textContent="Apprentices · "+(b?.name??a.name);
    for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
    for(const n of out.notes){const line=document.createElement("div");line.textContent=n;card.append(line);}
    return card;
   });
   verify();
   if(out.items.length){
    created=await b.createEmbeddedDocuments("Item",out.items);
    pupilCheck(created.length===out.items.length,"Unable to add every lesson item.");
   }
   const updates=[[a,out.master],[b,out.student]].filter(([,patch])=>Object.keys(patch).length);
   if(preview){for(const [actor,patch] of updates)await actor.update(patch);}
   else await a.constructor.updateDocuments(updates.map(([actor,patch])=>({_id:actor.id,...patch})));
   dlg.close();
  }catch(e){
   err.textContent=e.message;busy=false;submit.disabled=false;
   if(created.length&&!preview)await b.deleteEmbeddedDocuments("Item",created.map(i=>i.id));
  }
 };
 choose();refresh();dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
}
