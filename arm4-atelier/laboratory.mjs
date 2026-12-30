import {labExperience,seasonLedger} from "./progress.mjs";
import {rollExperiment,applyExperiment} from "./experiments.mjs";
import {deviceLab,deviceTexts} from "./devices.mjs";
import {realmItem,localAura} from "./aura.mjs";
import {condition,resolveCheck,rollEffects} from "./rolls.mjs";
import {visStock} from "./vis.mjs";
import {forms,techniques} from "./layout.mjs";
import {twDefect} from "./twilight.mjs";

// ArM4 pp. 69, 80–82, 94–95, 103–105, 187 and 239.
export const labScales={
 range:["Personal","Touch/Eye","Reach","Near","Far","Sight","Arcane Connection"],
 duration:["Momentary","Concentration/Diameter","Sun","Moon/Ring","Season","Year","Permanent/Instant"],
 target:["Small","Individual","Group/Room","Circle/Structure","Boundary","Sight"]
};
const labRequire=(ok,msg)=>{if(!ok) throw new Error(msg);};
const labName=s=>String(s??"").trim().toLowerCase();
const labSkill=(a,k)=>Number(realmItem(a,"ability",k)?.system.score)||0;
const labTrait=(a,k)=>Number(a.system.traits[k]?.score)||0;
export const labState=seasonLedger;
export const labGrimoire=a=>Array.from(a.items).filter(i=>i.type==="spell");
const labKey=i=>JSON.stringify([labName(i.name),i.system.technique,i.system.form,Number(i.system.level)]);
const labNames=items=>items.map(i=>i.name+" ("+i.system.level+")").join(", ");
export const labScribe=a=>Array.from(a.items).find(i=>i.type==="ability"&&
 (/^scribe\s*\(?latin\)?$/i.test(i.name.trim())||/^scribe( \(language\))?$/i.test(i.name.trim())&&/latin/i.test(i.system.specialty)));
export function labVariant(s,changes){
 let steps=0;
 for(const [key,scale] of Object.entries(labScales)){
  if(!changes[key]||changes[key]===s[key]) continue;
  const rank=v=>scale.findIndex(group=>group.split("/").includes(v));
  labRequire(rank(s[key])>=0&&rank(changes[key])>=0,"Assign a custom level for special parameters.");
  steps+=rank(changes[key])-rank(s[key]);
 }
 let level=Number(s.level);
 while(steps<0){level=Math.max(1,level-(level>=10?5:1));steps++;}
 return level+5*steps;
}
export function labSpell(item){
 const system=JSON.parse(JSON.stringify(item.system));
 return {type:"spell",name:item.name.trim(),img:"icons/svg/daze.svg",system:{...system,level:Number(system.level),xp:0,mastered:"No"}};
}
function labMods(a,task){
 const pairs=[];
 if(task==="invent") pairs.push(["Inventive Genius",3],["Creative Block",-3]);
 if(["learn","train"].includes(task)) pairs.push(["Adept Student",6],["Poor Student",-6]);
 return pairs.filter(([name,v])=>realmItem(a,v>0?"virtue":"flaw",name)).map(([label,value])=>({label,value}));
}
const labSumParts=parts=>parts.reduce((sum,p)=>sum+p.value,0);
function labHelp(a,o,task){
 const helpers=o.helpers??[];
 labRequire(helpers.length<=Math.max(1,labSkill(a,"Leadership")),"Too many assistants for Leadership.");
 const used=new Set([a.uuid??a.id]);
 return helpers.map(h=>{
  const id=h.uuid??h.id;
  const int=labTrait(h,"int"),theory=labSkill(h,"Magic Theory");
  labRequire(!used.has(id)&&h.type==="magus"&&!condition(h).blocked&&int>0&&theory>0,"Each assistant needs the Gift, positive Intelligence and Magic Theory.");
  used.add(id);
  return {label:h.name,value:int+theory+labSumParts(labMods(h,task).filter(x=>x.value>0))};
 });
}
export function labTotal(a,s,o){
 // Casting requisites apply only when the spell is used (p. 71).
 const task=o.task,base=deviceLab(a,{...s,castingRequisites:""},0,task==="invent");
 // Only invention lists the aura. Other activities use the basic total.
 const parts=base.parts.filter(p=>p.label!=="Adjustment");
 parts.push(...labMods(a,task));
 if(o.experiment){
  if(realmItem(a,"virtue","Inventive Genius")) parts.push({label:"Inventive Genius · experiment",value:3});
  for(const h of o.helpers??[]) if(realmItem(h,"virtue","Inventive Genius")) parts.push({label:h.name+" · experiment",value:3});
  if(o.outcome) parts.push({label:"Experiment",value:o.outcome.bonus});
 }
 if(o.reinvent!=null) parts.push({label:"Reinvention",value:o.reinvent});
 if(task==="train"){
  parts.push({label:"Teacher",value:labTrait(o.teacher,"com")+labSkill(o.teacher,"Magic Theory")});
 }else parts.push(...labHelp(a,o,task));
 if(o.similar&&["learn","invent"].includes(task)){
  const match=labGrimoire(a).find(i=>i.id===o.similar);
  labRequire(match&&Number(match.system.level)>0,"Choose a known similar spell.");
  parts.push({label:match.name,value:Math.floor(Number(match.system.level)/5)});
 }
 parts.push({label:"Adjustment",value:o.adjust??0},{label:"Days missed",value:-Math.max(0,(o.days??0)-10)});
 return {parts:parts.filter(p=>p.value),major:base.major,total:Math.floor(labSumParts(parts)/(base.major?2:1))};
}
export function labPlan(a,o){
 labRequire(a.type==="magus"&&!condition(a).blocked,"An active magus is required.");
 labRequire(!o.experiment||o.task==="invent","Only spell invention can be experimental here.");
 const state=labState(a),task=o.task,days=o.days??0,adjust=o.adjust??0;
 labRequire(Number.isSafeInteger(days)&&days>=0&&Number.isSafeInteger(adjust),"Enter whole days and modifiers.");
 const notes=[],items=[],patch={"flags.arm4-atelier.laboratory":state};
 const plan={state,notes,items,patch,checks:[]};
 if(task==="extract"){
  const aura=localAura(a);
  labRequire(aura.realm==="Magic"&&aura.rating>0,"Extraction requires a Magic aura.");
  const art=k=>Math.floor(a.system.arts[k].score/(twDefect(a,k)===1?2:1));
  const sum=art("Creo")+art("Vim")+labSkill(a,"Magic Theory")+3*aura.rating+labSumParts(labHelp(a,o,task))+adjust-Math.max(0,days-10);
  const total=["Creo","Vim"].some(k=>twDefect(a,k)===2)?Math.floor(sum/2):sum;
  const stock=visStock(a),gain=Math.max(0,Math.floor(total/10));
  stock.Vim+=gain;
  labRequire(stock.Vim<=999999,"Vim stock too high.");
  patch["flags.arm4-atelier.vis"]=stock;
  notes.push("Creo + Vim + Magic Theory + 3 × Aura · "+total+" · +"+gain+" Vim vis · Stock "+stock.Vim);
  return plan;
 }
 const project=task==="invent"?state.projects.find(p=>p.id===o.project):null;
 if(o.project) labRequire(project,"Project unavailable.");
 if(project)plan.ownText=project.ownText;
 if(project?.redo){
  labRequire(!o.experiment,"Reinvent using ordinary laboratory methods.");
  o={...o,reinvent:project.theory};
 }
 const spells=(project?.spells??o.spells??[]).map(labSpell);
 labRequire(spells.length,"Select a spell.");
 const ids=spells.map(labKey),first=spells[0].system;
 labRequire(new Set(ids).size===ids.length,"Duplicate spell.");
 for(const {name,system:s} of spells){
  labRequire(name&&Number.isSafeInteger(s.level)&&s.level>0&&forms.includes(s.form)&&techniques.includes(s.technique),"Check spell name, Arts and positive level.");
  if(!project?.redo&&["learn","invent","train"].includes(task)) labRequire(!labGrimoire(a).some(i=>labKey(i)===labKey({name,system:s})),"Already known · "+name);
 }
 if(["learn","invent"].includes(task)&&realmItem(a,"flaw","Unstructured Caster"))
   labRequire(!spells.some(i=>i.system.ritual==="Yes"),"Unstructured Caster cannot learn ritual spells.");
 const levels=spells.reduce((n,i)=>n+i.system.level,0);
 plan.design={name:labNames(spells),level:levels,technique:first.technique,form:first.form};
 notes.push(labNames(spells)+" · "+levels+" levels");
 const copying=["write","copy","obscure"].includes(task);
 if(spells.length>1){
  labRequire(task!=="translate"&&!o.similar,"Use one spell for translation or a similarity bonus.");
  if(!copying&&task!=="train") labRequire(spells.every(i=>i.system.technique===first.technique&&i.system.form===first.form),"Use the same Technique and Form.");
  if(days>10){notes.push("Interrupted · Multiple activities lost this season.");return plan;}
 }
 const scribe=labScribe(a),score=Number(scribe?.system.score)||0;
 if(copying){
  if(task!=="copy") labRequire(ids.every(k=>labGrimoire(a).some(i=>labKey(i)===k)),"Select your own spells.");
  const strong=realmItem(a,"virtue","Strong Writer"),weak=realmItem(a,"flaw","Weak Writer");
  const rate=task==="obscure"?20:task==="write"?strong?40:weak?10:20:strong?90:weak?30:60;
  const limit=score*rate;
  notes.push("Scribe Latin "+score+" × "+rate+" · Capacity "+limit);
  if(levels<=limit){
   state.texts.push({spells,author:a.name,obscured:task==="obscure"});
   notes.push(task==="obscure"?"Obscured manuscript":"Readable copy completed");
  }else notes.push("Insufficient capacity · No copy");
  return plan;
 }
 labRequire(["train","learn","invent","translate"].includes(task),"Select an activity.");
 if(task==="train"){
  const t=o.teacher;
  labRequire(t?.type==="magus"&&(t.uuid??t.id)!==(a.uuid??a.id)&&ids.every(k=>labGrimoire(t).some(i=>labKey(i)===k)),"Choose a different teacher who knows every selected spell.");
 }
 const labs=spells.map(i=>labTotal(a,i.system,o));
 const lab=labs.reduce((x,y)=>x.total<=y.total?x:y);
 plan.total=lab.total;
 notes.push(lab.parts.map(p=>p.label+" "+p.value).join(" · ")+(lab.major?" · Halved":""),"Lab Total "+lab.total);
 if(task==="translate"){
  const author=labName(o.author),key=o.archive?"lab-"+o.archive.id:JSON.stringify([author,ids[0]]);
  labRequire(author,"Enter the author's name.");
  const ease=6+(o.obscured?o.authorInt:0)+(o.code??0);
  labRequire(Number.isSafeInteger(ease)&&Number.isSafeInteger(o.pool??1)&&(o.pool??1)>=0&&(o.pool??1)<=240,"Check code and botch dice.");
  const bonus=state.authors.includes(author)?3:0;
  plan.translation={author,key,spells,ease,decoded:state.decoded.includes(key),bonuses:[
   {label:"Intelligence",value:labTrait(a,"int")},{label:"Scribe Latin",value:score},
   ...rollEffects(a,null,"int").automatic,...(scribe?rollEffects(a,scribe,"").automatic:[]),{label:"Familiar author",value:bonus}]};
  notes.push(plan.translation.decoded?"Already decoded":"Simple die + "+labSumParts(plan.translation.bonuses)+" vs "+ease,"Stress die + Lab Total must exceed "+levels);
  return plan;
 }
 if(task==="invent"){
  if(!project) labRequire(!state.projects.some(p=>p.spells.some(i=>ids.includes(labKey(i)))),"Continue the saved project.");
  const x=o.outcome;
  if(o.experiment&&!x){notes.push("Base before die and risk · Roll even if the total falls short");return plan;}
  if(x?.failed||x?.noBenefit&&lab.total<=levels){
   if(x.abandon||x.noBenefit){state.projects=state.projects.filter(p=>p!==project);notes.push("Project abandoned");}
   else notes.push("No progress this season");
   return plan;
  }
  const records=[...(project?.experiments??[]),...(x?[x.record]:[])];
  const gain=Math.max(0,lab.total-levels),progress=(project?.progress??0)+gain;
  notes.push("Progress "+Math.min(progress,levels)+" / "+levels+" (+"+gain+")");
  if(progress<levels){
   if(project){project.progress=progress;project.experiments=records;}
   if(gain&&!project) state.projects.push({id:String(state.seasons+1),progress,spells,experiments:records,ownText:!!o.ownText});
   if(!gain) notes.push("Lab Total must exceed level · No progress");
   return plan;
  }
  state.projects=state.projects.filter(p=>p!==project);
  if(project?.redo){
   const old=labGrimoire(a).find(i=>labKey(i)===ids[0]);
   if(old){
    const text=old.system.description??"";
    patch.items=[{_id:old.id,flags:{"arm4-atelier":{experiments:[]}},system:{description:text.replace(project.anomaly,"")}}];
    notes.push("Reinvented · Original spell corrected");return plan;
   }
  }
  if(records.length) plan.records=records;
  for(const i of spells) if(a.system.notes?.sigil) i.system.description=[i.system.description,"Wizard's Sigil · "+a.system.notes.sigil].filter(Boolean).join("\n");
 }else if(lab.total<levels){notes.push("Insufficient total · No spells learned");return plan;}
 const replaced=state.projects.filter(p=>p.spells.some(i=>ids.includes(labKey(i))));
 labRequire(replaced.every(p=>p.spells.every(i=>ids.includes(labKey(i)))),"Complete the existing joint project or learn the entire set.");
 if(replaced.length) notes.push("Learning these spells closes their invention projects.");
 state.projects=state.projects.filter(p=>!replaced.includes(p));
 if(plan.records){
  const marks=plan.records.flatMap(r=>r.effects);
  spells.forEach((i,k)=>{
   i.flags={"arm4-atelier":{experiments:plan.records}};
   if(!marks.length)return;
   const anomaly="\nExperiment · "+marks.join(" · ");
   const last=plan.records.filter(r=>r.effects.length).at(-1);
   state.projects.push({id:"redo-"+(state.seasons+1)+"-"+k,redo:true,progress:0,spells:[labSpell(i)],theory:last.theory,anomaly});
   i.system.description=(i.system.description??"")+anomaly;
  });
 }
 items.push(...spells);
 notes.push("Added to Grimoire · "+labNames(items));
 return plan;
}
export async function resolveLab(a,o,d10){
 let plan=labPlan(a,o);
 if(o.experiment){
  const outcome=await rollExperiment(a,o,plan.design,d10);
  plan=labPlan(a,{...o,outcome});
  applyExperiment(a,plan,outcome);
 }
 const {translation:t,state,notes,checks,patch}=plan;
 if(t){
  if(!t.decoded){
   const result=await resolveCheck({mode:"Simple",ease:t.ease,bonuses:t.bonuses},d10);
   checks.push({title:"Decode",result});
   if(result.success){
    if(!state.authors.includes(t.author)) state.authors.push(t.author);
    state.decoded.push(t.key);
    t.decoded=true;
   }else notes.push("Decoding failed · Season lost");
  }
  if(t.decoded){
   const result=await resolveCheck({mode:"Stress",ease:t.spells[0].system.level+1,bonuses:[{label:"Lab Total",value:plan.total}],botchDice:o.pool??1},d10);
   checks.push({title:"Translate",result});
   if(result.success){
    if(o.archive){
     patch["flags.arm4-atelier.labTexts"]=[...deviceTexts(a),o.archive.imported];
     notes.push("Laboratory text translated · Use for an identical project");
    }else{
     state.texts.push({author:o.author,spells:t.spells,obscured:false});
     notes.push("Readable translation · Learn in a separate season");
    }
   }else notes.push(result.botches?"Botch · Resolve damage to the copy or accidental magic with the storyguide.":"Translation failed · Retry without decoding");
  }
 }
 if(o.task==="invent"&&(o.days??0)<=10)labExperience(a,plan,plan.ownText??!!o.ownText);
 state.seasons++;
 state.history.unshift({season:state.seasons,task:o.archive?"Translate laboratory text":o.task,notes:[...notes],rolls:checks.map(c=>c.title+" "+c.result.total+(c.result.success?" passed":" failed"))});
 return plan;
}
