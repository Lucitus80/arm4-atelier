import {condition,resolveCheck} from "./rolls.mjs";
import {twAdvance} from "./twilight.mjs";
import {fullSeason} from "./progress.mjs";
import {advanceService,pupilLesson} from "./apprentices.mjs";
import {labState} from "./laboratory.mjs";

// ArM4 pp. 45–46, 75, 185–187. Separate budgets preserve each story's limits.
const advancementKey="flags.arm4-atelier.advancement";
export const advancementState=a=>structuredClone(a.flags?.["arm4-atelier"]?.advancement??{awards:[],history:[],texts:[]});
export const learnsFast=a=>Array.from(a.items).some(i=>i.type==="virtue"&&/^fast learner( \((magi|companions and grogs)\))?$/i.test(i.name.trim()));
const advCheck=(ok,message)=>{if(!ok)throw new Error(message);};
const advLabel=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
export const advSubject=i=>JSON.stringify([i.type,advLabel(i.name),...(i.type==="spell"?[i.system.technique,i.system.form,Number(i.system.level)]:[])]);
export const advCasual=i=>i.type==="ability"&&i.system.kind==="Knowledge"&&/^casual( knowledges?)?$/i.test(i.system.category?.trim());
function advStats(a,i){
 advCheck(i&&Array.from(a.items).includes(i),"Select a subject on this sheet.");
 const spell=i.type==="spell",score=Number(i.system.score??0),xp=Number(i.system.xp??0);
 advCheck(Number.isSafeInteger(xp)&&xp>=0,"Check unspent experience.");
 if(spell){
  advCheck(!Array.from(a.items??[]).some(e=>e.type==="flaw"&&/^(chaotic|unpredictable) magic$/i.test(e.name.trim())),"This Flaw prevents spell mastery.");
  const limit=Math.ceil(Number(i.system.level)/5);
  advCheck(a.type==="magus"&&i.system.mastered!=="Yes"&&Number.isSafeInteger(limit)&&xp<limit,"Choose an unmastered spell with a defined level and valid XP.");
  return {spell,xp,limit};
 }
 advCheck(i.type==="ability"&&Number.isSafeInteger(score)&&score>=xp,"Check Ability score and XP.");
 return {spell,score,xp};
}
function advGain(a,i,gain,plan){
 const {spell,xp,score,limit}=advStats(a,i);
 if(!gain){plan.notes.push(i.name+" · No XP gained");return;}
 if(spell){
  const total=Math.min(limit,xp+gain);
  plan.patch.items=[{_id:i.id,system:{xp:total,mastered:total===limit?"Yes":"No"}}];
  plan.notes.push(i.name+" · Mastery "+total+"/"+limit+(total===limit?" · Mastered":""));
 }else{
  const next=twAdvance(score,xp,gain);
  plan.patch.items=[{_id:i.id,system:next}];
  plan.notes.push(i.name+" · +"+gain+" XP · Score "+score+" → "+next.score+" · Remaining XP "+next.xp);
 }
}
function recordAward(a,o,plan){
 const summer=o.task==="summer",fast=learnsFast(a);
 const title=summer?"Summer "+String(a.system.year??"").trim():o.title?.trim();
 advCheck(title&&(!summer||fast&&/^Summer \d+$/.test(title)),"Enter a story title or check Fast Learner and the saga year.");
 advCheck(!plan.state.awards.some(x=>advLabel(x.title)===advLabel(title)),"Already awarded. Use a distinct story title or spend the existing award.");
 const extra=Number(fast);
 const points=summer?1:o.magnitude+o.roleplay+extra;
 advCheck(summer||[o.magnitude,o.roleplay].every(n=>Number.isSafeInteger(n)&&n>=0)&&Number.isSafeInteger(points)&&points>0,"Enter a positive award in whole XP.");
 const eligible=summer?[]:Array.from(new Set((o.used??[]).map(i=>{advStats(a,i);return advSubject(i);})));
 advCheck(summer||eligible.length,"Select Abilities used or spells cast successfully.");
 const extended=!summer&&!!o.extended;
 plan.state.awards.unshift({title,summer,points,left:points,eligible,extended,spent:[]});
 plan.notes.push(title+" · "+points+" XP"+(fast?" · Includes Fast Learner +1":""));
}
export function advancementPlan(a,o){
 advCheck(a.isOwner!==false&&!a.isToken&&!a.pack,"Use an editable world character.");
 const state=advancementState(a),patch={[advancementKey]:state},notes=[],items=[],checks=[];
 const plan={state,patch,notes,items,checks};
 const task=o.task,i=o.item,int=Number(a.system.traits.int.score);
 if(["story","summer"].includes(task))recordAward(a,o,plan);
 else if(task==="spend"){
  const award=state.awards[o.index];
  advCheck(award?.left>0,"Choose an award with XP remaining.");
  const {spell}=advStats(a,i),key=advSubject(i);
  advCheck(award.summer||award.eligible.includes(key),"This subject was not credited for the story.");
  advCheck(!award.spent.includes(key)||spell&&award.extended,"One XP per subject per story.");
  award.spent.push(key);award.left--;
  advGain(a,i,1,plan);
  notes.push(award.title+" · "+award.left+" XP left");
 }else{
  fullSeason(o,task==="exposure");
  advCheck(!condition(a).blocked,"Character cannot take this activity.");
  plan.season=true;
  if(["train","dispute","art","lecture"].includes(task)){
   const t=o.teacher;
   advCheck(t&&t.id!==a.id&&!condition(t).blocked&&t.isOwner!==false,"Select an available teacher.");
   advCheck(task!=="art"||a.type==="magus"&&t.type==="magus","Hermetic Arts require magi.");
   const pupil=a.flags?.["arm4-atelier"]?.apprenticeship;
   advCheck(pupil?.master!==t.id,"Use Apprentices on the master's sheet for direct instruction.");
   const texts=[...new Set([...state.texts,...(pupil?.texts??[])])];
   pupilLesson(t,a,o,{texts},{student:patch,items,notes});
   state.texts=texts;
   notes.unshift("Teacher · "+t.name);
  }else if(task==="exposure"){
   advCheck(advCasual(i)&&o.daily,"Confirm daily exposure to a Casual Knowledge.");
   const {score,xp}=advStats(a,i);
   advCheck(score<4,"Exposure cannot raise a score above 4.");
   advGain(a,i,Math.min(int>0?2:1,10-score*(score+1)/2-xp),plan);
  }else if(task==="master"){
   advCheck(advStats(a,i).spell&&int>0,"Spell practice requires positive Intelligence.");
   advGain(a,i,int,plan);
  }else{
   const {score,spell}=advStats(a,i);
   advCheck(task==="practice"&&!spell&&score>0&&["Skill","Talent"].includes(i.system.kind),"Practice requires a Skill or Talent at score 1 or higher.");
   advCheck(o.note?.trim()&&Number.isInteger(o.pool)&&o.pool>=0&&o.pool<=240,"Describe the practice and check botch dice.");
   notes.push(i.name+" · "+o.note.trim()+" · Stress die · 1/2/3 XP at "+[score,2*score,3*score].join("/"));
   plan.practice=score;
  }
 }
 return plan;
}
export async function resolveAdvancement(a,o,d10){
 const plan=advancementPlan(a,o),{notes,patch,state,practice,checks}=plan;
 if(practice){
  const result=await resolveCheck({mode:"Stress",botchDice:o.pool},d10);
  checks.push({title:"Practice",result});
  if(result.botches)notes.push("Botch · Season wasted repairing a mistake");
  advGain(a,o.item,result.botches?0:Math.min(3,Math.floor(result.total/practice)),plan);
 }
 const entry={task:o.task,notes:[...notes],rolls:checks.map(c=>c.title+" "+c.result.total)};
 if(plan.season){
  const lab=labState(a);
  entry.season=++lab.seasons;
  lab.history.unshift(entry);
  patch["flags.arm4-atelier.laboratory"]=lab;
  const pupil=structuredClone(a.flags?.["arm4-atelier"]?.apprenticeship);
  if(pupil?.master){
   advanceService(pupil,false,notes);
   pupil.texts=[...new Set([...pupil.texts,...state.texts])];
   notes.push("Service "+pupil.seasons+"/60 · Outside instruction or independent work");
   pupil.history.unshift({teacher:o.teacher?.name??"Independent",season:pupil.seasons,notes:[...notes]});
   patch["flags.arm4-atelier.apprenticeship"]=pupil;
  }
 }
 state.history.unshift(entry);
 return plan;
}
