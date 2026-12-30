import {bondData,bondKey,bondHas,bondRange,bondBands,cordValue,goldPool} from "./bond-state.mjs";
import {techniques,forms,traits} from "./layout.mjs";
import {visStock} from "./vis.mjs";
import {seasonalVis} from "./devices.mjs";
import {twDefect} from "./twilight.mjs";
import {labState} from "./laboratory.mjs";
import {rollExperiment,applyExperiment} from "./experiments.mjs";
import {condition,conditionEffects,burden,rollEffects,resolveCheck} from "./rolls.mjs";
import {spellSum} from "./spell-state.mjs";

// ArM4 pp. 94–100. The two budgets are independent. Only closing grants permanent changes.
export const bondQualities=Object.fromEntries([
 [5,"Attunement|Awareness|Exchange Virtues|Extended Bond|Linked Targets|Material Bond|Mental Bond|Primary Power|Shared Ability|Shared Languages|Shared Protection|Sympathetic Emotions"],
 [10,"Mental Communication|Secondary Power|Shared Senses|Shared Speech|Transfer Fatigue|Unlimited Bond"],
 [15,"Shapechange|Shared Magic|Transfer Wounds"],
 [-5,"Exchange Flaws|Independence|Limited Bond|Sympathetic Fatigue|Sympathetic Pain"],
 [-10,"At Odds|Tight Bond|Sympathetic Wounds"]
].flatMap(([cost,list])=>list.split("|").map(name=>[name,cost])));
export const bondTraits={"Material Bond":["str","sta","pre","dex","qik"],"Mental Bond":["int","per","com"]};
const bondAssert=(ok,message)=>{if(!ok)throw new Error(message);};
const bondInt=n=>Number.isSafeInteger(n)&&n>=0;
const bondArt=(m,k)=>Math.floor((m.system.arts[k]?.score??0)/(twDefect(m,k)===1?2:1));
const bondScore=(m,f,affinity)=>{
 const arts=["Animal","Mentem","Intellego"];
 return Math.floor((arts.reduce((n,k)=>n+bondArt(m,k),0)+affinity-f.system.resistance-f.system.size)/(arts.some(k=>twDefect(m,k)===2)?2:1));
};
const bondLines=s=>String(s??"").split("\n").map(x=>x.trim()).filter(Boolean);
const bondStat=(a,k)=>a.system.traits[k].score;
export const bondCost=q=>q.reduce((n,c)=>n+c.cost,0);
export const cordCosts=[0,5,15,30];
const bondFind=(a,type,name)=>Array.from(a.items).find(i=>i.type===type&&i.name.toLowerCase()===name?.trim().toLowerCase());
function validateQualities(s,choices,limit,extra){
 const all=[...s.qualities];
 for(const c of choices){
  const key=c.name;
  bondAssert(Object.hasOwn(bondQualities,key)||key==="Custom"&&c.note?.trim()&&Number.isSafeInteger(c.cost)&&c.cost,"Choose a quality.");
  c.cost=bondQualities[key]??c.cost;
  bondAssert(!extra||c.cost>0,"Re-tempering adds only positive qualities.");
  const repeat=["Attunement","Shared Ability","Mental Bond","Material Bond","Custom"].includes(key);
  bondAssert(repeat||!all.some(q=>q.name===key),"Cannot repeat "+key);
  if(key==="Attunement") bondAssert(!extra&&s.powers.includes(c.note)&&!all.some(q=>q.name===key&&q.note===c.note),"Choose a different natural power.");
  if(["Primary Power","Secondary Power"].includes(key)){
   bondAssert([...techniques,...forms].includes(c.art)&&c.note?.trim(),"Specify the granted power and related Art.");
   bondAssert(bondInt(c.level)&&c.level>0&&c.level<=(key==="Primary Power"?10:15),"Power level exceeds the limit.");
  }
  all.push(c);
 }
 const names=all.map(q=>q.name);
 for(const set of [["Unlimited Bond","Extended Bond","Limited Bond","Tight Bond"],["Shared Speech","Shared Languages"]])
  bondAssert(set.filter(k=>names.includes(k)).length<=1,"Overlapping qualities · "+set.join(" / "));
 const count=all.filter(q=>q.name==="Attunement").length;
 bondAssert(count===s.powers.length||count===all.length,"Attune all natural magical powers before choosing other qualities.");
 bondAssert(bondCost(choices)<=limit,"Quality cost "+bondCost(choices)+" exceeds "+limit);
}
function grantBond(m,f,changes,out,close,s){
 const actors=[m,f],patches=out.patches;
 const stat=(i,k)=>patches[i]["system.traits."+k+".score"]??bondStat(actors[i],k);
 if(close&&!s.human) patches[1]["system.traits.int.score"]=stat(0,"int")-1;
 function grant(i,type,name,system){
  bondAssert(name?.trim(),"Name both exchanged traits or items.");
  const old=bondFind(actors[i],type,name);
  bondAssert(!out.gifts[i].some(g=>g.type===type&&g.name===name),"Already granted · "+name);
  if(old){
   if(type==="ability"){
    bondAssert(Number(old.system.score)<Number(system.score)&&!patches[i].items?.some(g=>g._id===old.id),"Share a different, higher Ability.");
    (patches[i].items??=[]).push({_id:old.id,system:{score:Number(system.score),xp:0}});
   }
  }else out.gifts[i].push({name,type,system:JSON.parse(JSON.stringify(system))});
 }
 for(const q of changes){
  const k=q.name;
  if(Object.hasOwn(bondTraits,k)){
   const x=q.left,y=q.right;
   bondAssert([x,y].every(t=>bondTraits[k].includes(t))&&stat(0,x)<stat(1,x)&&stat(1,y)<stat(0,y)&&stat(0,x)<7&&stat(1,y)<7,"Each recipient needs a lower eligible score below +7.");
   patches[0]["system.traits."+x+".score"]=stat(0,x)+1;
   patches[1]["system.traits."+y+".score"]=stat(1,y)+1;
  }
  if(k==="Shared Ability"||k==="Mental Communication"){
   const type=k==="Shared Ability"?"ability":"personality";
   for(const i of [0,1]){
    const src=bondFind(actors[1-i],type,i?q.right:q.left);
    bondAssert(src,"Choose a "+type+" from each partner.");
    grant(i,type,src.name,{...JSON.parse(JSON.stringify(src.system)),...(type==="ability"?{xp:0}:{})});
   }
  }
  if(k==="Exchange Virtues"||k==="Exchange Flaws"){
   const type=k==="Exchange Virtues"?"virtue":"flaw";
   const src=bondFind(m,type,q.right);
   bondAssert(src,"Choose a "+type+" to grant to the familiar.");
   grant(1,type,src.name,src.system);
   grant(0,type,q.left,bondFind(f,type,q.left)?.system??{description:q.note||"Bond quality"});
  }
  if(k==="Primary Power"||k==="Secondary Power"){
   const art="system.arts."+q.art+".score";
   patches[0][art]=(patches[0][art]??m.system.arts[q.art].score)+(k==="Primary Power"?2:4);
  }
  if(k==="At Odds") grant(0,"personality","Loyalty to Familiar",{score:3});
  if(k==="Sympathetic Wounds")for(const i of [0,1])grant(i,"personality",q.note||"Instinctive fear",{score:3});
  if(k==="Sympathetic Emotions"){
   const trait=Array.from(f.items).filter(i=>i.type==="personality").sort((x,y)=>Math.abs(y.system.score)-Math.abs(x.system.score))[0];
   bondAssert(trait,"Give the familiar a Personality Trait.");
   grant(0,"personality",trait.name,trait.system);
   for(const field of ["confidence","current"]) patches[1]["system."+field]=f.system[field]+1;
  }
 }
}
export function familiarPlan(m,f,o){
 bondAssert(m?.type==="magus"&&f?.type==="familiar"&&m.id&&f.id,"Select an owned magus and familiar.");
 const old=bondData(m),other=bondData(f),action=o.action;
 const a={},b={},notes=[],out={patches:[a,b],gifts:[[],[]],notes,checks:[]};
 const spend=n=>{
  const stock=visStock(m);
  bondAssert(bondInt(n)&&n<=seasonalVis(m),"Exceeds Magic Theory + Vim per season.");
  bondAssert(stock.Vim>=n,"Need "+n+" Vim vis.");
  stock.Vim-=n;a["flags.arm4-atelier.vis"]=stock;notes.push("Spend "+n+" Vim · "+stock.Vim+" left");
 };
 const season=label=>{
  const lab=labState(m);lab.seasons++;
  lab.history.unshift({season:lab.seasons,task:"Familiar · "+label,notes:[f.name,...notes],rolls:[]});
  a["flags.arm4-atelier.laboratory"]=lab;
 };
 let s=structuredClone(old);
 const affinity=o.affinity??0;
 bondAssert(bondInt(affinity),"Use a nonnegative Affinity score.");
 if(action==="open"){
  bondAssert(!f.flags?.["arm4-atelier"]?.lostFamiliar,"This creature was lost in an experiment.");
  bondAssert(!old&&!other,"Only one familiar bond is possible.");
  bondAssert(o.trust,"Confirm free mutual trust and inherent magic.");
  bondAssert(bondArt(m,"Animal")>=10,"Animal 10 required.");
  const powers=bondLines(f.system.powers);
  bondAssert(new Set(powers).size===powers.length,"Use distinct magical power names.");
  spend(12+f.system.size);
  s={id:m.id+"-"+f.id,magus:m.id,animal:f.id,names:[m.name,f.name],phase:"strength",seasons:1,
   human:!!o.human,powers,qualities:[],band:2,day:1,uses:{},shapes:[false,false],transfer:{},minds:[false,false],history:[]};
  notes.push("Opening · Rudimentary speech with the magus");season("Opening");
 }else{
  bondAssert(s&&s.id===other?.id&&s.magus===m.id&&s.animal===f.id&&s.revision===other.revision,"Bond changed or partner unavailable.");
  if(action==="interrupt"||action==="death"){
   bondAssert((action==="death")===(s.phase==="bound"),"Choose the appropriate end of the bond.");
   a[bondKey]=b[bondKey]=null;notes.push(action==="death"?"Bond ended · Resolve shock and grief with the storyguide.":"Interrupted · Restart from opening. Spent vis is lost.");
   return out;
  }
  if(s.phase==="strength"&&action==="strength"){
   const total=bondScore(m,f,affinity);
   s.score=total+(o.outcome?.bonus??0);s.affinity=affinity;
   notes.push("Animal + Mentem + Intellego + Affinities − Resistance − Size · "+total+" · Bond "+s.score);
   s.seasons=2;s.phase="cords";season("Strength");
   if(o.outcome){
    s.experiment=o.outcome.record;
    if(o.outcome.failed||s.score<0){
     a[bondKey]=b[bondKey]=null;
     if(o.outcome.destroy)b["flags.arm4-atelier.lostFamiliar"]=true;
     notes.push(o.outcome.destroy?"Familiar destroyed":"Enchantment failed · Restart from opening");return out;
    }
   }else bondAssert(s.score>=0||o.experiment,"Insufficient bond strength.");
  }else if(s.phase==="cords"&&action==="cords"){
   const cords={gold:o.gold,silver:o.silver,bronze:o.bronze};
   const cost=Object.values(cords).reduce((n,k)=>n+(bondInt(k)?cordCosts[k]:NaN),0);
   bondAssert(cost<=s.score,"Cord cost "+cost+" exceeds "+s.score);
   s.cords=cords;s.phase="temper";notes.push("Cords · "+cost+" / "+s.score+" · Full quality budget retained");
  }else if(s.phase==="temper"&&action==="temper"||s.phase==="bound"&&["retemper","award"].includes(action)){
   const first=action==="temper",again=action==="retemper",next=bondScore(m,f,affinity);
   const limit=first?s.score:again?next-s.score:Infinity;
   const choices=structuredClone(o.choices??[]);
   bondAssert(first||choices.length,"Add at least one quality.");
   validateQualities(s,choices,limit,again);
   notes.push("Qualities · "+bondCost(choices)+(action==="award"?" · Story award":" / "+limit),...choices.map(q=>q.name+(q.note?" · "+q.note:"")));
   if(first){
    grantBond(m,f,choices,{patches:[{},{}],gifts:[[],[]]},true,s);
    s.phase="close";s.seasons=3;season("Tempering");
   }else{
    if(again){spend(3);s.score=next;s.affinity=affinity;season("Re-tempering");}
    grantBond(m,f,choices,out,false,s);
   }
   s.qualities.push(...choices);
  }else if(s.phase==="close"&&action==="close"){
   spend(3);
   grantBond(m,f,s.qualities,out,true,s);
   const retained=s.qualities.filter(q=>q.name==="Attunement").map(q=>q.note);
   const lost=s.powers.filter(p=>!retained.includes(p));
   if(lost.length)notes.push("Lost powers · "+lost.join(", "));
   b["system.powers"]=retained.join("\n");s.powers=retained;
   b["system.mightLeft"]=f.system.might;
   s.phase="bound";s.seasons=4;notes.push("Bond closed · Permanent");season("Closing");
  }else if(s.phase==="bound"){
   if(action==="range"){
    bondAssert(bondInt(o.band)&&o.band<5,"Choose distance.");s.band=o.band;notes.push(bondBands[s.band]);
    if(!bondRange(s,"positive"))s.sense=null;
   }else if(action==="day"){
    s.day++;s.uses={free:0,"Primary Power":0,"Secondary Power":0};notes.push("Day "+s.day+" · Daily uses restored");
   }else if(action==="release"){s.minds=[false,false];notes.push("Mental influence ended");}
   else if(action==="round"){s.pain=null;notes.push("Sympathetic pain ended");}
   else if(action==="senseEnd"){s.sense=null;notes.push("Shared senses ended");}
   else if(action==="unlock"){
    const lock=s.transfer[o.lock],receiver=lock&&[m,f][lock.recipient];
    bondAssert(lock&&receiver.system[lock.key]<=lock.prior&&(lock.key!=="body"||!spellSum(receiver,"restore")),"Permanent recovery required.");
    s.transfer[o.lock]=null;notes.push("Recovery confirmed");
   }
   else if(!["free","power","hour","return","fatigue","wound","pain","shock","injury","senses","borrow","shape"].includes(action)) throw new Error("Choose a bond action.");
  }else throw new Error("Follow the four seasons in order.");
 }
 if(["open","strength","temper","close","retemper"].includes(action))bondAssert(!condition(m).blocked&&!condition(f).blocked,"Both partners must be able to work.");
 s.resistance=f.system.resistance;
 s.forms=Object.fromEntries(forms.map(k=>[k,bondArt(m,k)]));
 s.revision=(s.revision??0)+1;
 if(o.note?.trim())s.history.push(o.note.trim());
 a[bondKey]=b[bondKey]=s;
 out.state=s;return out;
}

// Direction always names the actor using the power or bearing the new loss.
export async function resolveFamiliar(m,f,o,d10){
 const actors=[m,f],i=o.side??0,j=1-i,who=actors[i],act=o.action;
 bondAssert(who,"Choose a partner.");
 let out=familiarPlan(m,f,o);
 if(o.experiment){
  bondAssert(act==="strength","Experiment in the second season.");
  const x=await rollExperiment(m,o,{name:"Bond · "+f.name,level:Math.max(1,out.state.score),technique:"Intellego",form:"Animal",device:true},d10);
  out=familiarPlan(m,f,{...o,outcome:x});
  applyExperiment(m,{patch:out.patches[0],checks:out.checks,notes:out.notes},x);
  if(out.state)out.state.baseExperiment=x.bonus;
 }
 const {state:s,patches,checks,notes}=out;
 if(!s||s.phase!=="bound")return out;
 const need=(name,range)=>{
  const q=s.qualities.find(e=>e.name===name);
  bondAssert(q,"Requires "+name);
  if(range)bondAssert(bondRange(s,range),"Outside bond range.");
  return q;
 };
 const stat=k=>[{label:traits[k],value:bondStat(who,k)},...rollEffects(who,null,k).automatic];
 const skill=bondFind(who,"ability","Concentration");
 const focus=k=>[...stat(k),{label:"Concentration",value:Number(skill?.system.score)||0},...rollEffects(who,skill,"").automatic,...conditionEffects(who)];
 const roll=async(title,bonuses,ease,mode="Stress")=>{
  const result=await resolveCheck({mode,ease,bonuses,botchDice:o.pool??1},d10);
  checks.push({title,result});notes.push(who.name+" · "+title+" · "+(result.botches?"Botch":result.success?"Success":"Failure"));return result;
 };
 const level=(n,key,delta)=>{
  const result=actors[n].system[key]+delta;
  bondAssert(result>=0,"No level to transfer.");
  patches[n]["system."+key]=Math.min(5,result);
  if(result>=5)s.shapes[n]=false;
  if(result>5&&key==="body"){
   patches[n]["flags.arm4-atelier.recovery"]={body:5,dead:true};
   notes.push("Fatal wound · Review with storyguide");
  }
  notes.push(actors[n].name+" · "+key+" "+Math.min(5,result));
 };
 const fatigue=()=>[...stat("sta"),...conditionEffects(who),{label:"Encumbrance",value:burden(who).enc},
  ...(rollEffects(who,null,"sta").optional.get("fatigue")?.effects??[])];
 const might=n=>{
  bondAssert(f.system.mightLeft>=n&&f.system.mightLeft<=f.system.might,"Check remaining Magic Might.");
  patches[1]["system.mightLeft"]=f.system.mightLeft-n;
  notes.push("Magic Might −"+n);
 };
 if(["shape","borrow","senses","power","free"].includes(act))bondAssert(!condition(who).blocked,"Acting partner cannot act.");
 if(act==="free"){
  bondAssert(i===1&&bondRange(s)&&s.uses.free!==s.day,"Only the familiar may try once per day in cord range.");
  s.uses.free=s.day;
  bondAssert(!s.minds[1],"End the familiar’s mental influence before trying again.");
  const r=await roll("Break mental control",[{label:"Silver Cord",value:s.cords.silver}],9);
  s.minds=[!r.success,!!r.botches];
  if(r.botches)notes.push("Both minds overcome");
 }else if(act==="senses"){
  need("Shared Senses","positive");
  bondAssert(s.sense==null,"End the existing sensory link first.");
  if((await roll("Shared Senses",focus("per"),9,"Simple")).success)s.sense=i;
 }else if(act==="shape"){
  need("Shapechange");bondAssert(!s.shapes[i],"Already transformed.");
  const ok=i===1||(await roll("Shapechange",focus("int"),9,o.mode??"Simple")).success;
  if(ok){
   s.shapes[i]=true;
   if(i===1&&f.system.might)might(5);else level(i,"fatigue",1);
   notes.push(s.shapes[i]?"Transformed · Test each hour":"Unconscious · Natural form");
  }
 }else if(act==="hour"||act==="return"){
  bondAssert(s.shapes[i],"Not transformed.");
  if(act==="return"||condition(who).blocked)s.shapes[i]=false;
  else if(!(await roll("Hourly Fatigue",fatigue(),9)).success){level(i,"fatigue",1);s.shapes[i]=false;}
  if(!s.shapes[i])notes.push("Natural form restored");
 }else if(act==="borrow"){
  need("Shared Magic","positive");
  if(i===1){
   if(f.system.might)might(1);else level(1,"fatigue",1);
   notes.push("Level 5 spontaneous magic · Resolve within the strongest Art");
  }else if((await roll("Shared Magic",focus("int"),9,o.mode??"Simple")).success){
   level(0,"fatigue",1);notes.push("Use the agreed natural ability or power");
  }
 }else if(act==="power"){
  bondAssert(i===1&&["Primary Power","Secondary Power"].includes(o.power),"Choose a familiar power.");
  const q=need(o.power),primary=q.name==="Primary Power";
  if(f.system.might)might((primary?2:1)+Number(!!q.external));
  else{
   const max=(primary?3:4)-Number(!!q.external),used=s.uses[q.name]??0;
   bondAssert(used<max,"No daily uses left.");
   s.uses[q.name]=used+1;
   notes.push((max-used-1)+" uses left today");
  }
  notes.push(q.note+" · Level "+q.level);
 }else if(act==="fatigue"||act==="wound"){
  const wound=act==="wound",key=wound?"body":"fatigue",lock=act+i;
  need(wound?"Transfer Wounds":"Transfer Fatigue","positive");
  const loss=wound?o.loss:1;
  bondAssert(bondInt(loss)&&loss>0&&who.system[key]>=loss,"Enter the loss already taken after Soak.");
  bondAssert(!s.transfer[lock],"The previous recipient must recover first.");
  bondAssert(actors[j].system[key]+loss<=(wound?5:4),"Transfer would kill or knock out the recipient.");
  bondAssert(!wound||!spellSum(who,"restore"),"Resolve temporary healing first.");
  level(i,key,-loss);level(j,key,loss);
  s.transfer[lock]={recipient:j,prior:actors[j].system[key],key};
 }else if(act==="shock"){
  need("Sympathetic Fatigue","negative");
  const r=await roll("Sympathetic Fatigue",fatigue(),6);
  if(!r.success)level(i,"fatigue",r.botches?2:1);
 }else if(act==="injury"){
  need("Sympathetic Wounds","negative");
  bondAssert(bondInt(o.loss)&&o.loss>=1&&o.loss<=5,"Enter the triggering Body levels.");
  const r=await roll("Sympathetic Wounds",[...stat("sta"),{label:"Size",value:who.system.size},...conditionEffects(who)],6);
  if(!r.success)level(i,"body",o.loss+Number(!!r.botches));
 }else if(act==="pain"){
  need("Sympathetic Pain","negative");
  s.pain=Math.min(...actors.map(actor=>[0,0,-1,-3,-5,0][actor.system.body]));
  notes.push("Both partners · Wound penalty "+s.pain+" for one round");
 }
 if(s.phase==="bound"){
  const affected=actors.filter((actor,k)=>s.shapes[k]&&(actor.system.body===5||actor.system.fatigue===5));
  for(const actor of affected)s.shapes[actors.indexOf(actor)]=false;
 }
 return out;
}
