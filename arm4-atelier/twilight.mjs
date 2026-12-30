import {localAura,realmItem} from "./aura.mjs";
import {resolveCheck,resultCard,rollEffects} from "./rolls.mjs";
import {techniques,forms} from "./layout.mjs";

// ArM4 pp. 35–36, 74, 182–185. Keep the original free-text notes and primary scores intact.
const twilightKey="flags.arm4-atelier.twilight";
const twilightArts=[...techniques,...forms];
const goodTable=["Increased understanding","Increased understanding","Increased understanding","Affinity","Affinity","Increase in Art","Magic Theory","Arcane Ability","Special"];
const badTable=["Blatant Gift","Blatant Gift","Deficiency","Deficiency","Clumsy Magic","Mental defect","Physical defect","Automatic magic","Special"];
export const writingLimits=[[1,2],[2,3],[3,4],[5,6],[1,1]];
export const twilightState=a=>structuredClone({points:0,queue:[],history:[],marks:[],understanding:{},defects:{},...a.flags?.["arm4-atelier"]?.twilight});
const wisdom=a=>Number(realmItem(a,"ability","Enigmatic Wisdom")?.system.score)||0;
const twHas=(a,s,name)=>s.marks.includes(name)||!!realmItem(a,"flaw",name);
export function twilightSummary(actor){
  const s=twilightState(actor);
  return [s.points+" / 24 Twilight",s.points>=24?"Final Twilight":s.queue.length?s.queue.length+" pending":"",s.out?"Unconscious":""].filter(Boolean).join(" · ");
}
export function addTwilight(s,n,reason){
  if(!Number.isSafeInteger(n)||n<1||s.points>=24) throw new Error("Check Twilight points.");
  s.points+=n;
  s.history.push(reason+" · +"+n+" → "+s.points);
  if(s.points>=24){s.queue=[];s.history.push("Final Twilight · Departed from the mortal realm");}
}
export function vimProgress(actor,next){
  if(actor.type!=="magus"||next==null) return;
  const s=twilightState(actor),prev=actor.system.arts.Vim.score;
  const from=Math.max(s.vimPeak??0,prev);
  if(s.points>=24||!Number.isSafeInteger(Number(next))) return;
  const gain=Math.floor(Number(next)/5)-Math.floor(from/5);
  if(gain>0) addTwilight(s,gain,"Vim "+next);
  s.vimPeak=Math.max(from,Number(next));
  return s;
}
function twRoll(checks,d10,pool=1){
  return async(title,mode="Simple",bonuses=[],ease=null)=>{
    const result=await resolveCheck({mode,botchDice:pool,bonuses,ease},d10);
    checks.push({title,result});return result;
  };
}
async function exposure(actor,s,source,roll,notes,event){
  const w=wisdom(actor);
  const r=await roll("Twilight check","Stress",[{label:"Twilight points",value:s.points},{label:"Enigmatic Wisdom",value:w}],24);
  if(!r.success){
    const text=source+" · No Twilight ("+r.total+"). Any botch still applies.";
    notes.push(text);s.history.push(text);return;
  }
  await enterTwilight(actor,s,source,roll,notes,event?.pawns??0,source+" · Twilight check "+r.total);
  if(event?.pawns&&s.queue.at(-1)?.kind==="control")s.queue.at(-1).aura=event.aura;
}
export async function enterTwilight(actor,s,source,roll,notes,magnitude=0,reason=source){
  if(s.points>=24) return;
  const w=wisdom(actor);
  const gain=Math.max(1,(await roll("Twilight gain","Simple",[{label:"Enigmatic Wisdom",value:-w}])).total);
  addTwilight(s,gain,reason);
  const aura=localAura(actor);
  if(s.points<24) s.queue.push({kind:"control",source,aura:aura.rating,magnitude});
  notes.push("Twilight +"+gain+" → "+s.points+(s.points>=24?" · Final Twilight":" · Control pending"));
}
export async function spellBotch(actor,out,d10,count,source){
  const s=out.patch[twilightKey]??twilightState(actor);
  if(s.points>=24) return;
  const text=source+" · "+count+" botch"+(count>1?"es":"")+" · "+(count===1?"Inconvenient":count===2?"Dangerous":"Potentially deadly");
  s.history.push(text);out.notes.push(text);
  s.queue.push({kind:"botch",source:text,checked:count>=2&&s.points>0});
  if(count>=2&&s.points>0) await exposure(actor,s,source,twRoll(out.checks,d10),out.notes);
  out.patch[twilightKey]=s;
}
export function twAdvance(score,xp,gain,art=false){
  const before=score;
  xp+=gain;
  while(xp>score&&(!art||score-before<3)) xp-=++score;
  if(art&&score===before){score++;xp=0;}
  if(art&&score===before+3) xp=0;
  return {score,xp};
}
function eligibleXP(item,name){
  if(item.type!=="ability") return false;
  if(name==="Magic Theory") return item.name==="Magic Theory";
  if(name==="Affinity") return /affinity/i.test(item.name);
  return name==="Arcane Ability"&&item.system.category==="Arcane";
}
const twBonus=(label,value)=>({label,value});
export async function resolveTwilight(actor,o,d10){
  if(actor.type!=="magus") throw new Error("Only magi undergo Wizard’s Twilight.");
  const s=twilightState(actor),patch={[twilightKey]:s},notes=[],checks=[];
  const roll=twRoll(checks,d10,o.pool??1);
  const log=text=>{s.history.push(text);notes.push(text);};
  const action=o.action,task=s.queue[o.index??0],art=o.art;
  const selectedArt=()=>{if(!twilightArts.includes(art)) throw new Error("Choose an Art.");return actor.system.arts[art];};
  const mark=name=>{s.marks.push(name);log(name);};
  const context=o.note?.trim()||"";
  if(s.points>=24) throw new Error("Final Twilight is permanent.");
  if(action==="check") await exposure(actor,s,context||"Wild magic",roll,notes);
  else if(action==="points"||action==="potion"){
    const label=action==="potion"?"Longevity potion · "+(s.potions?20*s.potions+" years":"first year"):context||"Storyguide award";
    if(action==="potion") s.potions=(s.potions??0)+1;
    addTwilight(s,action==="potion"?1:o.amount,label);notes.push(label);
  }else if(action==="wake"&&s.out){s.out=false;log("Conscious again");}
  else if(action==="note"&&context) log(context);
  else{
    if(!task||task.kind!==action) throw new Error("Select a pending event.");
    s.queue.splice(o.index??0,1);
    const source=task.source;
    const queueControl=()=>s.queue.unshift({kind:"control",source,aura:task.aura,magnitude:task.magnitude??0});
    async function table(good){
      const list=good?goodTable:badTable;
      for(let attempts=0;attempts<100;attempts++){
        const face=(await roll(good?"Good effect":"Bad effect")).total;
        if(face===10){
          queueControl();
          log("Zero · Roll again on this table and make another control check.");
          // A zero on the replacement table die only repeats that die.
          return drawReplacement(good);
        }
        if(await award(list[face-1],good)) return;
      }
      throw new Error("Effect reroll limit reached.");
    }
    async function drawReplacement(good){
      for(let i=0;i<100;i++){
        const face=(await roll(good?"Good effect":"Bad effect")).total;
        if(face!==10&&await award((good?goodTable:badTable)[face-1],good)) return;
      }
      throw new Error("Effect reroll limit reached.");
    }
    async function award(name,good){
      if(["Blatant Gift","Clumsy Magic"].includes(name)&&twHas(actor,s,name)){log(name+" already present · reroll");return false;}
      if(name==="Blatant Gift"&&realmItem(actor,"virtue","Gentle Gift")&&!s.marks.includes("Gentle Gift lost")) name="Gentle Gift lost";
      let amount=0;
      if(["Magic Theory","Arcane Ability","Affinity","Increase in Art"].includes(name)){
        amount=(await roll(name+" · award")).total*(name==="Increase in Art"?3:1);
      }
      const title=(good?"Good":"Bad")+" · "+name+(amount?" · "+amount+" XP":"");
      if(["Clumsy Magic","Blatant Gift","Gentle Gift lost"].includes(name)) mark(name);
      else s.queue.unshift({kind:"apply",source,name,amount,good});
      log(source+" · "+title);
      return true;
    }
    if(action==="botch"){
      if(!o.choice) throw new Error("Choose a consequence.");
      log(source+" · "+o.choice);
      if(o.choice==="Roll for Twilight"){
        if(task.checked) throw new Error("Twilight was already checked.");
        const before=s.points;
        await exposure(actor,s,source,roll,notes,task);
        if(s.points===before) s.queue.push({...task,checked:true});
      }else if(o.choice==="Caster overwhelmed"){
        const r=await roll("Resist collapse","Stress",[twBonus("Stamina",actor.system.traits.sta.score),...rollEffects(actor,null,"sta").automatic],6);
        if(!r.success){s.out=true;log("Unconscious until awakened");}
      }else if(o.choice==="Caster addled") mark("Simple-Minded · indefinite");
      if(o.amount&&s.points<24) addTwilight(s,o.amount,"Storyguide · spell botch");
    }else if(action==="control"){
      const a=await roll("Twilight control","Stress",[twBonus("Intelligence",actor.system.traits.int.score),...rollEffects(actor,null,"int").automatic,
        twBonus("Strong-Willed",realmItem(actor,"virtue","Strong-Willed")?3:0),twBonus("Enigmatic Wisdom",wisdom(actor)),twBonus("Assistance",o.help??0)]);
      const b=await roll("Intensity","Simple",[twBonus("Dominant aura",task.aura),twBonus("Experiment magnitude",task.magnitude??0),twBonus("Circumstances",o.intensity??0)]);
      log(source+" · Control "+a.total+" vs intensity "+b.total+(a.botches?" · Botch":""));
      if(!a.botches&&a.total===b.total){s.queue.unshift({...task,kind:"tie"});log("Tie · storyguide decides");}
      else await table(!a.botches&&a.total>b.total);
    }else if(action==="tie") await table(o.choice==="Good");
    else if(action==="apply"){
      const {name,amount}=task;
      if(o.choice==="Record ruling"){
        if(!context) throw new Error("Describe the storyguide ruling.");
        mark(name+" · "+context);
      }else if(name==="Increase in Art"){
        const a=selectedArt(),next=twAdvance(a.score,a.xp??0,amount,true);
        patch["system.arts."+art+".score"]=next.score;patch["system.arts."+art+".xp"]=next.xp;
        if(art==="Vim"){
          const gained=vimProgress(actor,next.score);
          if(gained){s.vimPeak=gained.vimPeak;if(gained.points>s.points) addTwilight(s,gained.points-s.points,"Vim "+next.score);}
        }
        log(art+" → "+next.score+" · "+next.xp+" XP");
      }else if(name==="Increased understanding"){
        const a=selectedArt();
        if(a.score<Math.max(...Object.values(actor.system.arts).map(v=>v.score))) throw new Error("Select a highest Art.");
        const tier=s.understanding[art]=Math.min(4,(s.understanding[art]??0)+1);
        const [num,den]=writingLimits[tier];
        log(art+" · Summa limit "+num+"/"+den+" · level "+Math.floor(a.score*num/den));
      }else if(name==="Deficiency"){
        selectedArt();
        const prior=twDefect(actor,art);
        if(prior>=2) throw new Error("Choose another Art.");
        s.defects[art]=prior+1;log((prior?"Major":"Minor")+" Magical Deficiency · "+art);
      }else if(name==="Physical defect"&&o.choice==="Decrepitude"){
        patch["system.decrepitude"]=actor.system.decrepitude+1;log("Decrepitude +1");
      }else if(["Physical defect","Mental defect"].includes(name)){
        if(!context) throw new Error("Enter an affliction.");
        const list=structuredClone(actor.flags?.["arm4-atelier"]?.aging?.afflictions??[]);
        list.push({name:context,kind:name.split(" ")[0],score:1});
        patch["flags.arm4-atelier.aging.afflictions"]=list;log("Affliction · "+context+" +1");
      }else if(amount){
        if(o.choice==="New Affinity"){
          if(!context) throw new Error("Name the new Affinity.");
          mark("New Affinity · "+context+" · "+Math.floor(amount/2)+" XP to spend");
        }else{
          const item=Array.from(actor.items).find(i=>i.type==="ability"&&i.id===o.item);
          if(!item||!eligibleXP(item,name)) throw new Error("Import the appropriate Ability first or record a ruling.");
          const next=twAdvance(Number(item.system.score)||0,Number(item.system.xp)||0,amount);
          patch.items=[{_id:item.id,system:next}];log(item.name+" → "+next.score+" · "+next.xp+" XP");
        }
      }else throw new Error("Record the storyguide ruling.");
    }
    if(context&&(action!=="apply"||!["Record ruling","New Affinity","Add affliction"].includes(o.choice))) log(context);
  }
  notes.push(s.points+" / 24 Twilight · "+(s.points>=24?"Final Twilight":s.queue.length+" pending"));
  return {patch,notes,checks};
}
export function twDefect(actor,art){
  const existing=Array.from(actor.items??[]).find(i=>i.type==="flaw"&&/magic(al)? deficiency/i.test(i.name)&&
    (i.name+" "+i.system.selection).toLowerCase().includes(art.toLowerCase()));
  if(art==="Vim"&&Array.from(actor.items??[]).some(i=>i.type==="virtue"&&/^elementalist$/i.test(i.name.trim())))return 2;
  const grade=existing?(/major/i.test(existing.name+" "+existing.system.selection)?2:1):0;
  return Math.max(grade,actor.flags?.["arm4-atelier"]?.twilight?.defects?.[art]??0);
}

const botchChoices=["Attract unwanted attention","Caster addled","Caster overwhelmed","Connection with target","Debilitating","Flawed creation","Incomplete or improper effect","Out of control","Related but unwanted effect","Reverse effect","Roll for Twilight","Spell affects caster","Too powerful","Undying spell","Wrong target","Storyguide ruling"];
export function twilightDialog(actor,publish){
  const s=twilightState(actor),dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-twilight";
  dialog.innerHTML=`<form>
    <h2>Wizard’s Twilight</h2><div class="arm4-effects"></div>
    <p class="tw-marks"></p>
    <label>Event<select name="event"></select></label>
    <p class="tw-guide"></p>
    <label>Consequence<select name="choice"></select></label>
    <label>Art<select name="art"></select></label>
    <label>Ability<select name="ability"></select></label>
    <label>Points awarded<input type="number" name="amount" min="0" required value="0"></label>
    <label>Control modifier<input type="number" name="help" required value="0"></label>
    <label>Intensity modifier<input type="number" name="intensity" required value="0"></label>
    <label>Botch dice<input type="number" name="pool" min="0" max="100" required value="1"></label>
    <label>Duration, touch of magic or ruling<textarea name="note" rows="2" maxlength="600"></textarea></label>
    <details><summary>History</summary><ol reversed></ol></details>
    <div class="arm4-blocked"></div>
    <footer><button type="button">Close</button><button type="submit">Resolve</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
  form.querySelector(".arm4-effects").textContent=twilightSummary(actor)+" · Wisdom "+wisdom(actor)+" · "+(realmItem(actor,"virtue","Strong-Willed")?"Strong-Willed +3 · ":"")+ "Aura "+localAura(actor).rating;
  const marks=[...s.marks,...Object.entries(s.defects).map(([k,v])=>k+" · "+(v===1?"Minor":"Major")+" deficiency")];
  for(const [k,v] of Object.entries(s.understanding)){
    const [n,d]=writingLimits[v];
    marks.push(k+" · Summa "+n+"/"+d+" (level "+Math.floor(actor.system.arts[k].score*n/d)+")");
  }
  if(realmItem(actor,"flaw","Twilight Points")) marks.push("Apprenticeship · assign points and adverse effects with the storyguide.");
  form.querySelector(".tw-marks").textContent=marks.join(" / ");
  for(const line of s.history.slice().reverse()){
    const li=document.createElement("li");li.textContent=line;form.querySelector("ol").append(li);
  }
  const add=(name,key)=>f.event.add(new Option(name,key));
  s.queue.forEach((e,i)=>add(({botch:e.pawns?"Vis study botch":"Spell botch",control:"Control",tie:"Tie",apply:"Apply"})[e.kind]+" · "+(e.name||e.source),String(i)));
  if(s.out) add("End unconsciousness","wake");
  add("Check for Twilight","check");add("Award Twilight points","points");if(!actor.flags?.["arm4-atelier"]?.aging?.reliance) add("Longevity potion","potion");add("Record an episode note","note");
  for(const k of twilightArts.slice().sort((x,y)=>actor.system.arts[y].score-actor.system.arts[x].score)) f.art.add(new Option(k+" "+actor.system.arts[k].score,k));
  const show=(el,on)=>el.disabled=el.parentElement.hidden=!on;
  const selected=()=>s.queue[f.event.value];
  function update(reset){
    const task=selected(),action=task?.kind??f.event.value,name=task?.name;
    const final=s.points>=24;
    if(reset){
      let choices=[];
      if(action==="botch") choices=(task.pawns?["Storyguide ruling","Roll for Twilight"]:botchChoices).filter(c=>!task.checked||c!=="Roll for Twilight");
      if(action==="tie") choices=["Good","Bad"];
      if(action==="apply"){
        choices=["Record ruling"];
        if(["Increased understanding","Increase in Art","Deficiency"].includes(name)) choices.unshift("Apply to Art");
        else if(name==="Physical defect") choices.unshift("Add affliction","Decrepitude");
        else if(name==="Mental defect") choices.unshift("Add affliction");
        else if(task.amount){
          f.ability.replaceChildren();
          for(const i of actor.items) if(eligibleXP(i,name)) f.ability.add(new Option(i.name,i.id));
          if(name==="Affinity") choices.unshift("New Affinity");
          if(f.ability.length) choices.unshift("Grant XP");
        }
      }
      f.choice.replaceChildren(...choices.map(k=>new Option(k,k)));
      f.amount.min=f.amount.value=action==="points"?1:0;
    }
    const choice=f.choice.value;
    show(f.event,!final);show(f.choice,!final&&f.choice.length>0);
    show(f.amount,!final&&["points","botch"].includes(action));
    show(f.art,!final&&choice==="Apply to Art");
    show(f.ability,!final&&choice==="Grant XP");
    show(f.help,!final&&action==="control");show(f.intensity,!final&&action==="control");
    show(f.pool,!final&&["botch","control","check"].includes(action));
    show(f.note,!final);
    f.note.required=action==="note"||["Record ruling","New Affinity","Add affliction","Storyguide ruling"].includes(choice);
    form.querySelector(".tw-guide").textContent=final?"Final Twilight · This magus has departed.":({
      check:"Stress + Twilight points + Enigmatic Wisdom. At 24+ gain at least one point.",
      points:"Irreversible. At 24 points this magus enters Final Twilight.",
      potion:s.potions?"Confirm another 20 years of reliance.":"Confirm the first year of reliance.",
      control:"Intelligence vs intensity · aura "+task?.aura+(task?.magnitude?" + experiment magnitude "+task.magnitude:"")+" at exposure. Resolve when the storyguide is ready.",
      tie:"Neither side won. Use the storyguide’s ruling.",
      botch:task?.source,apply:task?.source+" · "+name+(task?.amount?" · "+task.amount+" XP":""),
      note:"Record duration, bodily control or a lasting change.",wake:"End the collapse caused by a spell botch."
    })[action];
    submit.hidden=final;
    submit.textContent=({control:"Roll control",check:"Check Twilight",points:"Add points",note:"Record",potion:"Add one point"})[action]??"Resolve";
  }
  f.event.onchange=()=>update(true);f.choice.onchange=()=>update(false);update(true);
  form.querySelector("button").onclick=()=>dialog.close();
  const snapshot=()=>JSON.stringify([twilightState(actor),actor.system.arts,actor.system.decrepitude,actor.flags?.["arm4-atelier"]?.aging,Array.from(actor.items,i=>[i.id,i.name,i.system.score,i.system.xp])]);
  const before=snapshot();
  form.onsubmit=async ev=>{
    ev.preventDefault();
    if(submit.disabled||s.points>=24) return;
    submit.disabled=true;
    const o={action:selected()?.kind??f.event.value,index:Number(f.event.value),note:f.note.value,choice:f.choice.value,art:f.art.value,item:f.ability.value,
      amount:f.amount.valueAsNumber,help:f.help.valueAsNumber,intensity:f.intensity.valueAsNumber,pool:f.pool.valueAsNumber};
    try{
      const verify=()=>{if(snapshot()!==before) throw new Error("Character changed. Reopen Twilight.");};
      verify();
      let patch;
      await publish(async d10=>{
        const out=await resolveTwilight(actor,o,d10);
        patch=out.patch;
        const card=document.createElement("div");card.className="arm4-result";card.textContent="Wizard’s Twilight";
        for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
        for(const line of out.notes){const p=document.createElement("div");p.textContent=line;card.append(p);}
        return card;
      });
      verify();await actor.update(patch);dialog.close();
    }catch(error){form.querySelector(".arm4-blocked").textContent=error.message;submit.disabled=false;}
  };
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
