import {cordBonus} from "./bond-state.mjs";
import {spellSum,spellBonuses} from "./spell-state.mjs";
import {body,fatigue as fatigueLevels} from "./layout.mjs";
import {resolveCheck,rollEffects,condition,conditionEffects,resultCard} from "./rolls.mjs";

// ArM4 pp. 177–180. Time is tracked in equivalent quiet minutes and days of care.
const minutes=[0,2,10,30,60,120];
const healing=[[],[],[0,14,10,7,6,5,4,3],[0,60,40,21,18,16,14,12],[0,0,80,45,35,28,25,21]];
export function healingDays(level,total){
  if(level===1) return 1;
  return healing[level]?.[[0,2,5,8,11,14,17,Infinity].findIndex(limit=>total<=limit)]??0;
}
const woundDefaults={total:null,days:0,aid:0,stable:false,decline:0,crisis:false,slow:false,slowest:false,coma:false,dead:false};
export function recoveryState(actor){
  const saved=actor.flags?.["arm4-atelier"]?.recovery??{};
  const {body, fatigue}=actor.system;
  if(actor.system.decrepitude>=10) return {...woundDefaults,body,fatigue,rest:0,dead:true};
  const sick=Math.min(fatigue,actor.flags?.["arm4-atelier"]?.sick||0);
  return {...woundDefaults,...(saved.body===body?saved:{}),body,fatigue,sick,rest:saved.fatigue===fatigue?saved.rest??0:0};
}
function due(s){
  if(s.body===1) return 1;
  if(s.total===null) return 0;
  return healingDays(s.body,s.total)*(s.slow?2:1)*(s.coma?2:1);
}
export function recoverySummary(s){
  if(s.dead) return "Fatal result · Storyguide review required";
  const parts=[];
  if(s.pain)parts.push("Pain "+s.pain+" · "+(minutes[s.pain]-(s.painRest??0))+" min to recover one level");
  if(s.fatigue>s.sick) parts.push((minutes[s.fatigue]-s.rest)+" min quiet rest to "+fatigueLevels[s.fatigue-1]);
  else if(s.sick) parts.push("Disease recovery required");
  if(s.coma) parts.push("Coma");
  if(s.stable) parts.push("Stabilized +"+s.aid);
  if(s.crisis) parts.push("Catastrophe roll required");
  else if(s.body===5) parts.push("Sunrise / sunset · modifier "+(-s.decline));
  else if(due(s)) parts.push((due(s)-s.days)+" day(s) to "+body[s.body<=2?0:s.body-1]);
  else if(s.body) parts.push("Wound recovery roll required");
  return parts.join(" · ") || "Fully rested and unhurt";
}
function actions(s,actor){
  if(actor.flags?.["arm4-atelier"]?.certamen?.duel||s.dead||spellSum(actor,"noRecovery")) return [];
  const list=[];
  if(s.fatigue>s.sick||s.pain) list.push(["rest",s.pain?"Recover Fatigue and pain":"Recover Fatigue"]);
  if(spellSum(actor,"restore")||s.body<=spellSum(actor,"permanentLoss")&&!s.crisis&&s.body<5) return list;
  if(s.crisis) list.push(["crisis","Catastrophe"]);
  else if(s.body){
    list.push(s.body===5?["critical","Sunrise / sunset"]:due(s)?["days","Advance healing"]:["wound","Wound recovery"]);
    list.push(["aid","Tend wounds"]);
  }
  return list;
}
export async function recover(actor,o,d10){
  const s=recoveryState(actor),logs=[],notes=[];
  const {action}=o;
  if(!actions(s,actor).some(([key])=>key===action)) throw new Error("Recovery action unavailable.");
  const number=(label,value)=>({label,value});
  const stamina=[number("Stamina",actor.system.traits.sta.score),...rollEffects(actor,null,"sta").automatic];
  const roll=async(label,mode,bonuses,ease=null)=>{
    const result=await resolveCheck({mode,bonuses,ease,botchDice:o.pool??1},d10);
    logs.push({label,result});
    return result;
  };
  const mod=o.modifier?[number("Modifier",o.modifier)]:[];
  let decrepitude=actor.system.decrepitude,agingDue=0;
  function worsen(count){
    if(s.body+count>5) s.dead=true;
    s.body=Math.min(5,s.body+count);
    s.days=0;s.total=null;s.stable=false;s.aid=0;
  }
  if(action==="rest"){
    if(o.kind==="night"){
      s.fatigue=s.sick;s.rest=0;
      if(s.pain){s.pain=0;s.painRest=0;}
      notes.push("Good meal and full night's sleep");
    }else{
      if(!Number.isSafeInteger(o.time)||o.time<1) throw new Error("Enter whole minutes.");
      let credit=o.time/(o.kind==="active"?2:1);
      if(o.fast && o.kind!=="extreme"){
        const r=await roll("Fatigue recovery","Simple",[...stamina,...conditionEffects(actor,{effort:false}),...mod],9);
        if(r.success) credit*=2;
      }
      credit/=spellSum(actor,"slowRecovery")?2:1;
      if(s.pain){
        s.painRest=(s.painRest??0)+credit;
        while(s.pain&&s.painRest>=minutes[s.pain])s.painRest-=minutes[s.pain--];
        if(!s.pain)s.painRest=0;
      }
      s.rest+=credit;
      while(s.fatigue>s.sick && s.rest>=minutes[s.fatigue]){
        s.rest-=minutes[s.fatigue--];
      }
      if(s.fatigue===s.sick) s.rest=0;
      notes.push(o.time+" min · "+o.kind);
    }
  }else if(action==="days"){
    if(!Number.isSafeInteger(o.time)||o.time<1) throw new Error("Enter whole days.");
    s.days+=o.time/(spellSum(actor,"slowRecovery")?2:1);
    const floor=spellSum(actor,"permanentLoss");
    while(s.body>floor && s.days>=due(s)){
      s.days-=due(s);
      // The worked example on p. 179 ends at full health after the Light row.
      s.body=Math.max(floor,s.body<=2?0:s.body-1);
      if(s.coma && s.body<=2){
        s.coma=false; agingDue+=2; notes.push("Awake · Make two aging rolls.");
      }
    }
    notes.push(o.time+" day(s) of rest and care");
  }else if(action==="aid"){
    if(o.self && condition(actor).blocked) throw new Error("Self-treatment unavailable.");
    const skill=o.skill??0;
    const bonuses=[number(o.method,skill),number("Intelligence",o.intelligence),number("Patient",s.body===5?-6:condition(actor).wounds)];
    if(o.self) bonuses.push(number("Self-treatment",-3),...conditionEffects(actor,{effort:false}),
      ...rollEffects(actor,{type:"ability",name:o.method},"int").automatic);
    const r=await roll("Tend wounds",o.stress?"Stress":"Simple",[...bonuses,...mod]);
    if(r.botches) worsen(r.botches);
    else if(r.total>=3){
      s.stable=true;s.aid=skill;
      if(r.total>=9){s.body--;s.days=0;s.decline=0;}
      notes.push(r.total>=9?"Immediate improvement":"Wounds stabilized");
    }else notes.push("Treatment unsuccessful");
  }else{
    const bonuses=[...stamina,number("Medical care",s.aid),...conditionEffects(actor,{effort:false}),...mod];
    bonuses.push(...spellBonuses(actor,"healing"),...cordBonus(actor,"bronze"));
    if(s.coma) bonuses.push(number("Coma",-2));
    if(action==="critical" && s.decline) bonuses.push(number("Deterioration",-s.decline));
    if(action!=="crisis") bonuses.push(...(rollEffects(actor,null,"sta").optional.get("wound recovery")?.effects??[]));
    const r=await roll({critical:"Incapacitation",wound:"Wound recovery",crisis:"Catastrophe"}[action],"Stress",bonuses);
    const t=r.total;
    if(action==="critical"){
      if(r.botches || t<=0) s.dead=true;
      else if(t>=9){s.body=Math.max(4,spellSum(actor,"permanentLoss"));s.decline=0;}
      else s.decline++;
    }else if(action==="wound"){
      if(r.botches || !healingDays(s.body,t)){
        s.crisis=true;
        if(r.botches) s.slowest=true;
      }else{
        s.total=s.slowest?(s.body===4?3:1):t;
        s.slowest=false;
        for(let i=s.body;i>=2;i--) notes.push(body[i]+" · "+healingDays(i,s.total)*(s.slow?2:1)*(s.coma && i>2?2:1)+" days");
      }
    }else{
      s.crisis=false;
      if(r.botches || t<=0) s.dead=true;
      else if(t===1){s.coma=true;notes.push("Coma · −2 recovery, double time until Light Wounds");}
      else if(t===2) notes.push("Add the Enfeebled Flaw.");
      else if(t<=4) notes.push("Record a permanent three-point affliction.");
      else if(t<=6){worsen(1);notes.push("Festering wounds · Lose one Body level.");}
      else if(t<=10){agingDue++;notes.push("Make an aging roll.");}
      else if(t<=12){decrepitude++;notes.push("Decrepitude +1");}
      else if(t===13){
        const brave=Array.from(actor.items).find(i=>i.type==="personality" && i.name.toLowerCase()==="brave");
        const duration=await roll("Nightmares","Simple",[number("Brave",-(brave?.system.score??0))]);
        notes.push("Nightmares · Stamina 6+ to risk injury for "+Math.max(0,duration.total)+" seasons.");
      }else{s.slow=true;notes.push("Slow recovery · Double healing time.");}
    }
  }
  if(s.coma && s.body<=2){s.coma=false;agingDue+=2;notes.push("Awake · Make two aging rolls.");}
  if(!s.body) Object.assign(s,woundDefaults);
  const patch={"flags.arm4-atelier.recovery":s};
  if(agingDue) patch["flags.arm4-atelier.agingDue"]=(actor.flags?.["arm4-atelier"]?.agingDue??0)+agingDue;
  if(decrepitude>=10) notes.push("Died of old age.");
  if(s.body!==actor.system.body) patch["system.body"]=s.body;
  if(s.fatigue!==actor.system.fatigue) patch["system.fatigue"]=s.fatigue;
  if(decrepitude!==actor.system.decrepitude) patch["system.decrepitude"]=decrepitude;
  notes.push(body[s.body]+" · "+fatigueLevels[s.fatigue],recoverySummary(s));
  return {patch,logs,notes};
}

export function recoveryDialog(actor,publish){
  const s=recoveryState(actor),choices=actions(s,actor);
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-recovery";
  dialog.innerHTML=`<form>
    <h2>Rest &amp; Healing</h2><div class="status"></div>
    <label>Action<select name="task"></select></label>
    <label>Exertion<select name="kind">
      <option value="quiet">Quiet rest</option><option value="active">Still active</option>
      <option value="extreme">Extreme · rest</option><option value="night">Long-term · meal &amp; sleep</option>
    </select></label>
    <label><span>Elapsed minutes</span><input type="number" name="elapsed" min="1" required></label>
    <label><input type="checkbox" name="fast"><span>Storyguide allows Stamina 9+ for half time</span></label>
    <label><input type="checkbox" name="self"><span>Self-treatment (−3)</span></label>
    <label>Care<select name="method"><option>Chirurgy</option><option>Medicine</option></select></label>
    <label>Healer's skill<input type="number" name="skill" min="0" value="0" required></label>
    <label>Intelligence<input type="number" name="intelligence" value="0" required></label>
    <label><input type="checkbox" name="stress"><span>Emergency treatment · Stress</span></label>
    <label>Botch dice<input name="pool" type="number" min="0" max="100" required value="1"></label>
    <label>Modifier<input name="modifier" type="number" required value="0"></label>
    <small></small>
    <footer><button type="button">Close</button><button type="submit">Apply</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements;
  form.querySelector(".status").textContent=body[s.body]+" · "+fatigueLevels[s.fatigue]+" · "+recoverySummary(s);
  if(actor.flags?.["arm4-atelier"]?.certamen?.duel) form.querySelector(".status").textContent+=" · Recovery unavailable during Certámen.";
  if(spellSum(actor,"noRecovery")) form.querySelector(".status").textContent+=" · Recovery suspended by tree form.";
  if(spellSum(actor,"slowRecovery")) form.querySelector(".status").textContent+=" · Time counts half while in stone.";
  if(spellSum(actor,"restore")) form.querySelector(".status").textContent+=" · Wound recovery paused during temporary healing.";
  for(const [key,label] of choices) f.task.add(new Option(label,key));
  const show=(input,visible)=>{input.disabled=input.parentElement.hidden=!visible;};
  function update(event){
    const task=f.task.value, rest=task==="rest",aid=task==="aid",days=task==="days";
    const night=rest && f.kind.value==="night";
    const fast=rest && !night && f.kind.value!=="extreme";
    show(f.task,!!task);
    show(f.kind,rest);
    show(f.elapsed,days || (rest && !night));
    f.elapsed.previousElementSibling.textContent=days?"Days of care":"Elapsed minutes";
    show(f.fast,fast);
    if(!event || [f.task,f.kind].includes(event.target)){
      f.elapsed.value=Math.ceil((days?due(s)-s.days:(s.fatigue>s.sick?minutes[s.fatigue]-s.rest:minutes[s.pain]-(s.painRest??0))*(f.kind.value==="active"?2:1))*(spellSum(actor,"slowRecovery")?2:1));
    }
    show(f.self,aid && !condition(actor).blocked);
    for(const input of [f.method,f.intelligence,f.skill,f.stress]) show(input,aid);
    if(aid && f.self.checked && (!event || [f.self,f.method,f.task].includes(event.target))){
      f.intelligence.value=actor.system.traits.int.score;
      f.skill.value=Array.from(actor.items).find(i=>i.type==="ability" && i.name===f.method.value)?.system.score??0;
    }
    show(f.pool,!!task && !days && !rest && (!aid || f.stress.checked));
    show(f.modifier,!!task && !days && (!rest || (fast && f.fast.checked)));
    form.querySelector("[type=submit]").hidden=!task;
    form.querySelector("small").textContent=({
      rest:night?"Confirm a good meal and a full night of sleep. Illness-related Fatigue remains.":"Active recovery takes twice as long. Enter only elapsed game time.",
      aid:"Enter the healer’s scores. 3+ stabilizes, 9+ also restores one Body level.",
      critical:"Roll at sunrise and sunset. 9+ improves to Heavy Wounds. Zero or less is fatal.",
      wound:"Roll once for the course of healing. Serious wounds require rest and care.",
      days:"Advance only time spent receiving care. Pause during temporary magical healing.",
      crisis:"Resolve the complication before rolling again. See page 178."
    })[task]??"";
  }
  update();
  form.onchange=update;
  form.querySelector("button").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!f.task.value) return;
    const o={action:f.task.value,time:f.elapsed.valueAsNumber,kind:f.kind.value,fast:f.fast.checked,
      self:f.self.checked,method:f.method.value,skill:f.skill.valueAsNumber,intelligence:f.intelligence.valueAsNumber,
      stress:f.stress.checked,pool:f.pool.valueAsNumber,modifier:f.modifier.disabled?0:f.modifier.valueAsNumber};
    const before=JSON.stringify([s,actor.system.decrepitude]);
    function verify(){
      if(before!==JSON.stringify([recoveryState(actor),actor.system.decrepitude])) throw new Error("Condition changed. Reopen recovery before applying changes.");
    }
    dialog.close();
    try{
      verify();
      let patch;
      await publish(async d10=>{
        const outcome=await recover(actor,o,d10);
        patch=outcome.patch;
        const card=document.createElement("div");
        card.className="arm4-result";
        for(const entry of outcome.logs) card.append(resultCard(entry.label,entry.result));
        for(const note of outcome.notes){
          const line=document.createElement("div");
          line.textContent=note;
          card.append(line);
        }
        return card;
      });
      verify();
      await actor.update(patch);
    }catch(error){
      console.error(error);
      if(globalThis.ui?.notifications) ui.notifications.error(error.message);
      else alert(error.message);
    }
  };
  document.body.append(dialog);
  dialog.showModal();
}
