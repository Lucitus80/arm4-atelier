import {fullSeason} from "./progress.mjs";
import {techniques,forms} from "./layout.mjs";
import {realmItem,localAura} from "./aura.mjs";
import {visStock} from "./vis.mjs";
import {twAdvance,twilightState,writingLimits} from "./twilight.mjs";
import {condition,resolveCheck} from "./rolls.mjs";
import {labState,labGrimoire} from "./laboratory.mjs";
import {advanceService} from "./apprentices.mjs";

// ArM4 pp. 34, 36, 40, 54, 95, 183, 186, 188–191. Work identity survives copying.
export const studyArts=[...techniques,...forms];
export const studyLibrary=a=>structuredClone(a.flags?.["arm4-atelier"]?.library??
 {books:[],drafts:[],read:[],written:[],history:[]});
const studyRequire=(ok,msg)=>{if(!ok)throw new Error(msg);};
const studyName=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
const studyKey=b=>JSON.stringify([studyName(b.author),studyName(b.title)]);
const studySpell=s=>JSON.stringify([studyName(s.name),s.system.technique,s.system.form,Number(s.system.level)]);
const studyTrait=(a,k)=>Number(a.system.traits[k]?.score)||0;
const studySkill=(a,k)=>Number(realmItem(a,"ability",k)?.system.score)||0;
const studyMod=(a,v,f)=>Number(!!realmItem(a,"virtue",v))-Number(!!realmItem(a,"flaw",f));
const studyArt=(a,key)=>Number(a.system.arts?.[key]?.score)||0;
function studySubject(a,subject){
 const art=studyArts.includes(subject);
 const item=art?null:realmItem(a,"ability",subject);
 studyRequire(subject&&(art?a.type==="magus":!item||item.system.kind==="Knowledge"),"Choose an Art or Knowledge available to this character.");
 const data=art?a.system.arts[subject]:item?.system;
 const score=Number(data?.score??0),xp=Number(data?.xp??0);
 studyRequire([score,xp].every(n=>Number.isSafeInteger(n)&&n>=0)&&xp<=score,"Check the subject score and remaining XP.");
 return {art,item,score,xp};
}
function studyGain(a,o,plan,subject,points,levels=Infinity){
 const {art,item,score,xp}=studySubject(a,subject);
 const cap=score+levels;
 const gain=Math.max(0,Math.min(points,(cap-score)*(cap+score+1)/2-xp));
 const next=twAdvance(score,xp,gain);
 plan.notes.push(subject+" · +"+gain+" XP · Score "+score+" → "+next.score+" · Remaining XP "+next.xp);
 if(!gain)return;
 if(art){
  for(const key of ["score","xp"])plan.patch["system.arts."+subject+"."+key]=next[key];
 }else if(item)plan.patch.items=[{_id:item.id,system:next}];
 else{
  const source=o.knowledge?.find(i=>i.name===subject&&i.type==="ability"&&i.system.kind==="Knowledge");
  plan.items.push({type:"ability",name:subject,img:"icons/svg/book.svg",system:{
   ...JSON.parse(JSON.stringify(source?.system??{})),kind:"Knowledge",specialty:"",...next}});
 }
}
function studyScribe(a,language){
 const lang=studyName(language);
 const skill=Array.from(a.items).find(i=>i.type==="ability"&&
  (["scribe "+lang,"scribe ("+lang+")"].includes(studyName(i.name))||
   ["scribe","scribe (language)"].includes(studyName(i.name))&&studyName(i.system.specialty)===lang));
 const n=Number(skill?.system.score);
 studyRequire(lang&&n>0,"Requires Scribe ("+language+") in this language.");
 return n;
}
function studyWrite(a,o,plan){
 const {lib,notes}=plan,register=o.task==="register",resume=o.task==="resume";
 const draft=resume?lib.drafts[o.index]:null;
 if(resume)studyRequire(draft,"Select a manuscript.");
 const b=draft??{title:o.title?.trim(),author:register?o.author?.trim():a.name,language:o.language?.trim(),
  kind:o.kind,subject:o.subject,level:o.kind==="tract"?0:o.level,quality:o.quality,copies:1};
 const {kind,subject,level}=b;
 const {art,score}=studySubject(a,subject);
 studyRequire(b.title&&b.author&&b.language&&["summa","liber","tract"].includes(kind),"Enter title, author, type and language.");
 studyRequire(Number.isSafeInteger(level)&&level>=(kind==="summa"?1:0),"Check level or target.");
 studyRequire(![...lib.books,...lib.drafts].some(x=>x!==draft&&studyKey(x)===studyKey(b)),"Title and author already in your library.");
 const spell=o.spell;
 if(kind==="tract"&&art){
  studyRequire(spell&&[spell.system.technique,spell.system.form].includes(subject)&&Number(spell.system.level)>0,"Choose a spell using this Art.");
  b.spell=studySpell(spell);b.spellName=spell.name;
 }
 if(!register){
  const scribe=studyScribe(a,b.language),base=scribe+studyTrait(a,"com");
  const strong=!!realmItem(a,"virtue","Strong Writer"),weak=!!realmItem(a,"flaw","Weak Writer");
  const quality=strong?3:0;
  if(kind==="summa"){
   const tier=art?twilightState(a).understanding[subject]??0:0;
   const [n,d]=tier?writingLimits[tier]:weak?[1,3]:writingLimits[0];
   const max=Math.floor(score*n/d),rate=base+2*(Number(strong)-Number(weak));
   studyRequire(resume||level<=max,"Maximum summa level "+max);
   studyRequire(rate>0,"No writing progress possible.");
   b.progress=(b.progress??0)+rate;
   notes.push(b.title+" · Writing "+b.progress+"/"+level+" · +"+rate+" per season");
   if(b.progress<level){if(!resume)lib.drafts.push(b);return;}
   if(resume)lib.drafts.splice(o.index,1);
   delete b.progress;
   b.quality=base+3+quality;
  }else if(kind==="liber"){
   studyRequire(level<=Math.floor(score/3),"Maximum target "+Math.floor(score/3));
   b.quality=base+6+quality;
  }else if(art){
   const mag=Math.ceil(spell.system.level/5);
   studyRequire(labGrimoire(a).some(i=>studySpell(i)===b.spell&&i.system.mastered==="Yes"),"Master this spell first.");
   studyRequire(score===Math.max(studyArt(a,spell.system.technique),studyArt(a,spell.system.form)),"Choose the higher scoring Art of the spell.");
   studyRequire(mag<=base,"Magnitude exceeds Communication + Scribe.");
   studyRequire(!lib.written.some(x=>x.spell===b.spell),"Already wrote about this spell.");
   b.quality=mag+quality;
  }else{
   studyRequire(lib.written.filter(x=>x.subject===subject).length<Math.floor(score/2),"Knowledge tractatus limit reached.");
   b.quality=base+quality;
  }
  if(kind==="tract")lib.written.push({subject,spell:b.spell??null});
 }
 studyRequire(Number.isSafeInteger(b.quality),"Enter whole Quality.");
 lib.books.push(b);
 notes.push((register?"Registered":"Completed")+" · "+b.title+" · "+subject+" · Quality "+b.quality);
}
function studyVolume(a,o,plan){
 const {lib,notes}=plan;
 const b=studyLibrary(o.owner??a).books[o.index];
 studyRequire(b,"Select a book.");
 const {kind,subject,quality,level}=b,key=studyKey(b);
 const scribe=studyScribe(a,b.language);
 notes.push(b.title+" · "+b.author+" · "+subject+" · Quality "+quality);
 if(o.task==="copy"){
  const rate=(scribe+studyTrait(a,"dex"))*(3+studyMod(a,"Strong Writer","Weak Writer"));
  const projects=lib.copying??=[];
  const project=projects.find(x=>x.key===key);
  const completed=project?.progress??0;
  if(kind==="summa"){
   studyRequire(rate>0,"No copying progress possible.");
   if(completed+rate<level){
    studyRequire(o.copies===1,"Continue a single copy of this summa.");
    if(project)project.progress+=rate;
    else projects.push({key,progress:rate});
    notes.push("Copy in progress · "+(completed+rate)+"/"+level+" levels");
    return;
   }
   if(project)projects.splice(projects.indexOf(project),1);
  }
  const max=kind==="summa"?Math.floor((completed+rate)/level):scribe;
  studyRequire(Number.isSafeInteger(o.copies)&&o.copies>=1&&o.copies<=max,"Full copies per season · "+Math.max(0,max));
  const local=lib.books.find(x=>studyKey(x)===key);
  if(local)local.copies+=o.copies;
  else lib.books.push({...b,copies:o.copies});
  notes.push("Copies +"+o.copies+" · Capacity "+max);
  return;
 }
 const {art,score}=studySubject(a,subject);
 if(kind==="summa")studyRequire(score<level,"Summa level reached.");
 else studyRequire(!lib.read.includes(key),"Already studied this work.");
 if(b.spell)studyRequire(labGrimoire(a).some(s=>studySpell(s)===b.spell),"Learn "+b.spellName+" before studying this tractatus.");
 const lost=o.distractions?Math.max(0,Math.floor(((o.days??0)-10)/2)):0;
 if(lost)notes.push("Distractions · Quality −"+lost);
 const mod=2*studyMod(a,"Book Learner","Poor Reader")-lost;
 const penalty=kind==="liber"?5*Math.abs(score-level):0;
 const total=studyTrait(a,"int")+studySkill(a,"Concentration")+quality+mod-penalty;
 notes.push("Effective Quality "+(quality+mod)+" · Target penalty "+penalty+" · Study Total "+total);
 studyRequire(total>0,"No benefit at this score.");
 studyGain(a,o,plan,subject,art?total:Math.ceil(total/5),kind==="summa"?Math.min(3,level-score):kind==="liber"?3:Infinity);
 if(kind!=="summa")lib.read.push(key);
}
function studyVis(a,o,plan){
 const {notes,patch}=plan,theory=o.task==="theory",n=o.pawns;
 studyRequire(a.type==="magus"&&Number.isInteger(n)&&n>=1&&n<=3,"Choose one to three pawns.");
 const arts=theory?o.arts.slice(0,n):Array(n).fill(o.subject);
 const stock=visStock(a);
 studyRequire(arts.length===n&&new Set(arts).size===(theory?n:1)&&
  (!theory||n===1||techniques.includes(arts[0])&&forms.includes(arts[1])),"Use a Technique, a Form, then a different Art.");
 for(const art of arts){
  studyRequire(studyArts.includes(art)&&stock[art]>0,"Insufficient vis · "+art);
  stock[art]--;
 }
 const subject=theory?"Magic Theory":o.subject;
 const {score}=studySubject(a,subject);
 const helpers=o.helpers??[];
 studyRequire(helpers.length<=Math.max(1,studySkill(a,"Leadership")),"Too many assistants.");
 const used=new Set([a.id]);
 for(const h of helpers){
  studyRequire(!used.has(h.id)&&h.type==="magus"&&studyTrait(h,"int")>0&&studySkill(h,"Magic Theory")>0&&!condition(h).blocked,"Use distinct active assistants with positive Intelligence and Magic Theory.");
  used.add(h.id);
 }
 const aura=localAura(a),bonus=helpers.length+studyMod(a,"Free Study","Unimaginative Learner")+
  Number(!!(realmItem(a,"virtue","Fast Learner (magi)")||realmItem(a,"virtue","Fast Learner")));
 const rating=aura.realm==="Magic"?aura.rating:0;
 notes.push("Spend "+arts.join(" + ")+" · (Stress + "+bonus+") × "+n+" + Magic aura "+rating+" · Botch dice "+n);
 patch["flags.arm4-atelier.vis"]=stock;
 plan.vis={subject,n,bonus,rating,theory,score};
}
export function studyPlan(a,o){
 studyRequire(!a.isToken&&!a.pack&&a.isOwner!==false,"Use an editable world character.");
 const lib=studyLibrary(a),plan={lib,notes:[],patch:{"flags.arm4-atelier.library":lib},checks:[],items:[]};
 if(o.task==="read"&&o.distractions){
  studyRequire(Number.isSafeInteger(o.days)&&o.days>=0,"Check days away.");
  fullSeason({...o,days:0});
 }else if(o.task!=="register")fullSeason(o);
 if(o.task!=="register")studyRequire(!condition(a).blocked,"Character cannot study or work.");
 if(["write","register","resume"].includes(o.task))studyWrite(a,o,plan);
 else if(["read","copy"].includes(o.task))studyVolume(a,o,plan);
 else if(["vis","theory"].includes(o.task))studyVis(a,o,plan);
 else throw new Error("Choose a study activity.");
 return plan;
}
export async function resolveStudy(a,o,d10){
 const plan=studyPlan(a,o),{notes,patch,lib,checks,vis}=plan;
 if(vis){
  const {subject,n,bonus,rating,theory,score}=vis;
  const result=await resolveCheck({mode:"Stress",botchDice:n,bonuses:[{label:"Study modifiers",value:bonus}]},d10);
  checks.push({title:"Study "+subject,result});
  if(result.danger){
   notes.push("Initial zero · Vis consumed · No XP");
   if(result.botches){
    const s=twilightState(a);
    const source=subject+" · Vis study · "+result.botches+" botch(es)";
    s.queue.push({kind:"botch",source,checked:false,pawns:n,aura:localAura(a).rating});
    s.history.push(source);patch["flags.arm4-atelier.twilight"]=s;
    notes.push("Storyguide · Resolve consequences and any Twilight check in Wizard’s Twilight.");
   }
  }else{
   const total=result.total*n+rating;
   notes.push("Study Total "+total);
   const gain=theory?(total<=score?0:total>=3*score?3:total>=2*score?2:1):total;
   studyGain(a,o,plan,subject,gain,3);
  }
 }
 if(o.task!=="register"){
  const lab=labState(a);
  const entry={season:++lab.seasons,task:"Studies · "+o.task,notes:[...notes],rolls:checks.map(c=>c.title+" "+c.result.total)};
  lab.history.unshift(entry);
  patch["flags.arm4-atelier.laboratory"]=lab;
  lib.history.unshift(entry);
  const pupil=structuredClone(a.flags?.["arm4-atelier"]?.apprenticeship);
  if(pupil?.master){
   advanceService(pupil,false,notes);
   notes.push("Service "+pupil.seasons+"/60 · Independent study");
   pupil.history.unshift({teacher:"Independent",season:pupil.seasons,notes:[...notes]});
   patch["flags.arm4-atelier.apprenticeship"]=pupil;
  }
 }
 return plan;
}
