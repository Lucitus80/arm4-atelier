import {goldPool} from "./bond-state.mjs";
import {localAura,realmItem} from "./aura.mjs";
import {resolveCheck,rollEffects} from "./rolls.mjs";
import {enterTwilight,twilightState,twAdvance,vimProgress} from "./twilight.mjs";
import {resolvePeril} from "./perils.mjs";

// ArM4 pp. 34–35, 92–94. One season shares a bonus and all chart results.
const expPart=(label,value)=>({label,value});
const expTheory=a=>Number(realmItem(a,"ability","Magic Theory")?.system.score)||0;
const expSides=["Exaggerated sigil","Minor flaw","Minor flaw","Minor side effect","Minor side effect","Minor benefit","Major flaw","Major side effect","Major benefit","Fatal flaw"];
export function experimentSetup(a,risk=0){
 if(!Number.isInteger(risk)||risk<0||risk>3) throw new Error("Risk must be 0 to 3.");
 const aura=localAura(a);
 return {risk,pool:goldPool(a,1+risk+(aura.realm==="Magic"?aura.rating:0)),draws:realmItem(a,"flaw","Creative Block")?2:1};
}
export function experimentControls(form,a){
 const box=document.createElement("section");
 box.className="exp-options";
 box.innerHTML=`<label><input type="checkbox" name="experiment">Arcane experimentation</label>
 <div><label>Exceptional risk<select name="risk"><option value="0">None</option><option>1</option><option>2</option><option>3</option></select></label>
 <label>Discovery Art<select name="awardArt"><option value="technique">Technique</option><option value="form">Form</option></select></label>
 <label title="Choose a related Arcane Ability or Mental Skill">Discovery Ability<select name="awardAbility"><option value="">Record for later</option></select></label>
 <label>Lab valuables<textarea name="valuables" rows="2" placeholder="One per line for explosion checks"></textarea></label>
 <small></small></div>`;
 form.querySelector(".arm4-effects").before(box);
 const f=form.elements;
 const history=a.flags?.["arm4-atelier"]?.experiments??[];
 if(history.length){
  const archive=document.createElement("details");
  archive.innerHTML="<summary>Experiment record</summary><div class='log'></div>";
  archive.lastElementChild.textContent=history.map(r=>r.name+" · Risk "+r.risk+" · Bonus "+r.bonus+"\n"+r.notes.join(" · ")+"\n"+r.rolls.map(([name,total,botches])=>name+" "+total+(botches?" (botch)":"")).join(" · ")).join("\n\n");
  form.append(archive);
 }
 for(const i of a.items) if(i.type==="ability") f.awardAbility.add(new Option(i.name,i.id));
 return (o,available)=>{
  box.hidden=!available;
  const on=available&&f.experiment.checked;
  box.querySelector("div").hidden=!on;
  if(!on) return;
  const {risk,pool,draws}=experimentSetup(a,Number(f.risk.value));
  Object.assign(o,{experiment:true,risk,awardArt:f.awardArt.value,awardAbility:f.awardAbility.value,valuables:f.valuables.value.split("\n").map(v=>v.trim()).filter(Boolean)});
  box.querySelector("small").textContent="Simple die + "+risk+" to Lab Total · "+draws+" chart roll(s) · "+pool+" botch dice. Disasters can destroy items, injure the magus or cause Twilight.";
 };
}
export async function rollExperiment(a,o,design,d10){
 const {risk,pool,draws}=experimentSetup(a,o.risk);
 const {level,technique,form,device=false,name}=design;
 const checks=[],notes=[],patch={},effects=[];
 const x={checks,notes,patch,effects,bonus:0,failed:false,abandon:false,destroy:false,theory:expTheory(a)};
 const mod=expPart("Risk",risk);
 async function roll(title,mode="Simple",bonuses=[mod]){
  if(checks.length>=300) throw new Error("Experiment roll limit exceeded.");
  const result=await resolveCheck({mode,botchDice:pool,bonuses},d10);
  checks.push({title,result});return result;
 }
 x.bonus=(await roll("Experiment bonus")).total;
 const noteEffect=text=>{effects.push(text);notes.push(text);};
 function award(n){
  if(n<=6){
   const item=n<=4?realmItem(a,"ability","Magic Theory"):Array.from(a.items).find(i=>i.type==="ability"&&i.id===o.awardAbility);
   if(!item){notes.push("Pending · +3 XP in "+(n<=4?"Magic Theory":"a related Arcane Ability or Mental Skill"));return;}
   const list=patch.items??=[];
   let change=list.find(c=>c._id===item.id);
   if(!change){change={_id:item.id,system:item.system};list.push(change);}
   change.system=twAdvance(Number(change.system.score)||0,Number(change.system.xp)||0,3);
   notes.push(item.name+" +3 XP · Score "+change.system.score+" · XP "+change.system.xp);
   return;
  }
  const art=o.awardArt==="form"?form:technique,base=a.system.arts[art],key="system.arts."+art+".";
  let score=patch[key+"score"]??base.score,xp=patch[key+"xp"]??base.xp??0;
  const gain=n===9?Math.max(3,score+1-xp):3;
  xp+=gain;
  while(xp>score) xp-=++score;
  patch[key+"score"]=score;patch[key+"xp"]=xp;
  notes.push(art+" +"+gain+" XP · Score "+score+" · XP "+xp);
 }
 async function failure(){
  x.failed=true;
  notes.push("Complete failure · Season lost");
  if(device&&(await roll("Item survival · 0 destroys","Simple",[])).base===10) x.destroy=true;
 }
 async function disaster(){
  x.failed=true;
  const per=Number(a.system.traits.per?.score)||0;
  const mods=rollEffects(a,null,"per").automatic.map(p=>expPart(p.label,-p.value));
  const n=(await roll("Disaster","Simple",[mod,expPart("Subtract Perception",-per),...mods])).total;
  if(n<=0){notes.push("Disaster spotted in time");await failure();}
  else if(n<=4){
   x.destroy=true;x.abandon=true;
   notes.push("Creation destroyed"+(n>=3?" · Storyguide selects another valuable to destroy":""));
  }else if(n<=6){
   notes.push("Explosion · Laboratory equipment ruined");
   for(const v of o.valuables??[]){
    const lost=(await roll("Explosion · "+v,"Simple",[])).base===10;
    notes.push(v+(lost?" · Destroyed":" · Survived"));
   }
   const victim={system:{...a.system,body:patch["system.body"]??a.system.body},items:a.items,flags:a.flags};
   if(!patch["flags.arm4-atelier.recovery"]?.dead){
    const harm=await resolvePeril(victim,{kind:"damage",amount:level},d10);
    checks.push(...harm.logs.map(l=>({title:l.label,result:l.result})));
    notes.push(...harm.notes);Object.assign(patch,harm.patch);
   }
  }else if(n<=8) notes.push("Covenant in danger · Storyguide determines the threat");
  else if(n<=10){
   const s=patch["flags.arm4-atelier.twilight"]??=twilightState(a);
   await enterTwilight(a,s,"Experiment · "+name,roll,notes,Math.ceil(level/5));
  }else{await disaster();await disaster();}
 }
 async function discovery(repeat=false){
  let n;
  do{n=(await roll("Discovery")).total;}while(repeat&&n>=10);
  if(n>=10){await discovery(true);await discovery(true);}
  else award(n);
 }
 async function chart(){
  const r=await roll("Extraordinary results","Stress"),n=r.total;
  if(r.botches){await disaster();return;}
  if(n<=3) await failure();
  else if(n<=5){x.bonus=0;x.noBenefit=true;notes.push("No benefit · Recalculate without die and risk");}
  else if(n<=7) notes.push("No extraordinary effects");
  else if(n===8){
   const side=(await roll("Side effect")).total;
   noteEffect("Side effect · "+expSides[Math.min(side,10)-1]);
  }else if(n===9) notes.push("Special or story event · Storyguide ruling");
  else if(n===10) await discovery();
  else if(n===11){
   const v=(await roll("Modified effect")).total;
   noteEffect("Modified effect · "+(v<=3?"Reduced":v<=6?"Increased":v<=8?"Restricted":v<=10?"Changed":"Replaced within the same Arts"));
  }else{await chart();await chart();}
 }
 for(let i=0;i<draws;i++) await chart();

 x.record={name,risk,bonus:x.bonus,theory:x.theory,effects,notes,rolls:checks.map(c=>[c.title,c.result.total,c.result.botches])};
 return x;
}
export function applyExperiment(a,out,x){
 const changes=x.patch.items??[];
 const {items,...patch}=x.patch;
 if(changes.length) (out.patch.items??=[]).push(...changes);
 Object.assign(out.patch,patch);
 if(patch["system.arts.Vim.score"]!=null&&patch["flags.arm4-atelier.twilight"]){
  const key="flags.arm4-atelier.twilight";
  out.patch[key]=vimProgress({type:a.type,system:a.system,flags:{"arm4-atelier":{twilight:patch[key]}}},patch["system.arts.Vim.score"])??patch[key];
 }
 out.checks.unshift(...x.checks);
 out.notes.unshift("Arcane experiment · Risk "+x.record.risk+" · Bonus "+x.bonus,...x.notes);
 out.patch["flags.arm4-atelier.experiments"]=[x.record,...(a.flags?.["arm4-atelier"]?.experiments??[])];
}
