import {cordBonus} from "./bond-state.mjs";
import {heatWard,spellSum} from "./spell-state.mjs";
import {body,fatigue as fatigueLevels,traits} from "./layout.mjs";
import {resolveCheck,confidenceCheck,condition,conditionEffects,burden,defenses,rollEffects,resultCard} from "./rolls.mjs";
import {compareDamage} from "./armor.mjs";
import {recoveryState} from "./recovery.mjs";

// ArM4 pp. 177–180. A submission represents one exposure or one resistance check.
const hazards={damage:"Environmental damage",fire:"Fire",fall:"Falling",poison:"Poison",deprivation:"Deprivation",illness:"Illness",cure:"Disease recovery"};
const surfaces={Normal:1,Hard:2,Soft:0.5,Water:0.25};
function metalSuit(actor){
  const suit=defenses(actor).armor;
  return Array.from(actor.items).some(i=>i.type==="armor" && i.system.equipped==="Yes" &&
    i.name===suit.name && /steel|chain|metal|lorica|iron/i.test(i.system.material));
}
export function perilSummary(actor){
  const {fire,sick}=actor.flags?.["arm4-atelier"]??{};
  return [fire?.active && ("Fire · "+fire.round+" round(s)"+(fire.metal?" · Hot armor":"")),
    sick && actor.system.fatigue && ("Illness · "+Math.min(sick,actor.system.fatigue)+" Fatigue")].filter(Boolean).join(" · ");
}
export async function resolvePeril(actor,o,d10){
  const {kind}=o,flags=actor.flags?.["arm4-atelier"]??{};
  const patch={},logs=[],notes=[],s=recoveryState(actor);
  if(s.dead || !Object.hasOwn(hazards,kind)) throw new Error("Peril unavailable.");
  const bonus=(label,value)=>({label,value});
  const scores=defenses(actor);
  let bodyLoss=0,fatigueLoss=0;
  async function check(label,ease,athletics=false){
    const key=athletics?o.trait||"dex":"sta";
    const ability=athletics && Array.from(actor.items).find(i=>i.type==="ability" && i.name.trim().toLowerCase()==="athletics");
    const effects=rollEffects(actor,ability,key);
    const bonuses=[bonus(traits[key],actor.system.traits[key].score),...effects.automatic,...conditionEffects(actor)];
    if(athletics){
      if(ability) bonuses.push(bonus("Athletics",Number(ability.system.score)||0));
      if(o.specialty && ability?.system.specialty) bonuses.push(bonus("Specialty",1));
      const enc=burden(actor).enc;
      if(enc) bonuses.push(bonus("Encumbrance",enc));
      if(o.balance) bonuses.push(...(effects.optional.get("avoid falling or tripping")?.effects??[]));
    }
    if(kind==="cure") bonuses.push(...(effects.optional.get("disease recovery")?.effects??[]));
    if(kind==="deprivation") bonuses.push(...cordBonus(actor,"bronze"));
    if(o.modifier) bonuses.push(bonus("Modifier",o.modifier));
    const untrained=athletics && !ability;
    const mode=untrained?"Stress":o.mode||"Stress";
    const result=await confidenceCheck({mode,ease,bonuses,botchDice:(o.pool??1)+(untrained?3:0)},d10,
      mode==="Stress" && !condition(actor).blocked?o.stake||0:0,actor.system);
    if(result.confidence){
      patch["system.confidence"]=result.confidence.confidence;
      patch["system.current"]=result.confidence.current;
    }
    logs.push({label:label+(untrained?" · untrained":""),result});
    return result;
  }
  async function damage(mode,value,factor,coverage){
    const result=await resolveCheck({mode,bonuses:[bonus(kind==="fall"?"Height":kind==="fire"?"Heat":"Damage",value)]},d10);
    logs.push({label:hazards[kind],result});
    const total=Math.max(0,result.total*factor);
    const ward=kind==="fire"?heatWard(actor,value):{bonus:0};
    if(ward.immune){notes.push("Heat ward stops the flames.");return;}
    const comparison=compareDamage(scores,total,(o.soak||0)+ward.bonus,coverage);
    notes.push("Damage "+result.total+" × "+factor+" = "+total+" · Protection "+comparison.protection+
      " · Soak "+comparison.soak+" · Excess "+comparison.excess);
    bodyLoss=comparison.loss;
  }
  if(kind==="damage") await damage("Simple",o.amount,1,"full");
  if(kind==="fire"){
    const previous=flags.fire;
    const leaving=o.phase==="leave",first=o.phase==="first";
    if(!first && !previous?.active) throw new Error("No fire exposure to continue.");
    const heat=leaving?previous.heat:o.amount;
    const metal=leaving?previous.metal:!!o.metal;
    if(!leaving || metal) await damage("Simple",heat,1,first?"full":"none");
    const round=first?1:previous.round+1;
    patch["flags.arm4-atelier.fire"]={active:!leaving,heat,metal,round};
    notes.push(leaving?(metal?"Final round from hot armor. Exposure ended.":"Exposure ended."):
      "Fire round "+round+(metal?" · Hot armor will deal one final round on exit.":""));
  }
  if(kind==="fall"){
    if(!Object.hasOwn(surfaces,o.surface) || !(o.feet>0)) throw new Error("Invalid fall.");
    let feet=o.feet;
    if(o.grab && !condition(actor).blocked){
      const r=await check("Break fall",6,true);
      if(r.success) feet=Math.max(0,feet-5);
    }
    notes.push(o.surface+" surface · "+feet+" effective ft");
    if(feet>0) await damage("Quality",Math.floor(feet/2),surfaces[o.surface],"half");
  }
  if(kind==="deprivation"&&o.need==="Underwater"&&spellSum(actor,"waterBreathing"))notes.push("Lungs of the Fish · Breathing underwater");
  else if(kind==="deprivation"){
    const r=await check("Deprivation · "+o.need,o.ease);
    if(!r.success){
      if(s.fatigue===5) bodyLoss=1;
      else fatigueLoss=1;
    }
  }
  if(kind==="poison"){
    const r=await check(o.poison||"Poison",o.ease);
    const margin=o.ease-r.total;
    const key=r.botches?"botch":r.success?"success":margin>=o.severe?"severe":"failure";
    const effect=o.effects[key];
    bodyLoss=effect.body;fatigueLoss=effect.fatigue;
    notes.push((o.onset?o.onset+" · ":"")+key+(r.success || r.botches?"":" · Shortfall "+margin));
    if(effect.note) notes.push(effect.note);
  }
  if(kind==="illness"){
    const r=await check("Illness",o.ease);
    if(!r.success) fatigueLoss=o.loss;
    patch["flags.arm4-atelier.sick"]=Math.min(flags.sick||0,s.fatigue)+Math.min(fatigueLoss,5-s.fatigue);
  }
  if(kind==="cure"){
    if(o.treated || (await check("Disease recovery",o.ease)).success){
      const restored=Math.min(flags.sick||0,s.fatigue);
      s.fatigue-=restored;
      patch["flags.arm4-atelier.sick"]=0;
      notes.push("Illness ended · "+restored+" Fatigue restored");
    }
  }
  for(const n of [bodyLoss,fatigueLoss]) if(!Number.isSafeInteger(n)||n<0) throw new Error("Invalid level loss.");
  if(bodyLoss){
    const next=Math.min(5,s.body+bodyLoss);
    const fresh=recoveryState({system:{...actor.system,body:next}});
    Object.assign(s,fresh,{rest:s.rest,coma:s.coma,crisis:s.crisis,slow:s.slow,slowest:s.slowest,dead:s.body+bodyLoss>5});
  }
  if(fatigueLoss) s.fatigue=Math.min(5,s.fatigue+fatigueLoss);
  if(s.fatigue!==actor.system.fatigue){s.rest=0;patch["system.fatigue"]=s.fatigue;}
  if(s.body!==actor.system.body) patch["system.body"]=s.body;
  if(s.dead || s.body!==actor.system.body || s.fatigue!==actor.system.fatigue) patch["flags.arm4-atelier.recovery"]=s;
  notes.push("Body · "+body[actor.system.body]+" → "+body[s.body],"Fatigue · "+fatigueLevels[actor.system.fatigue]+" → "+fatigueLevels[s.fatigue]);
  if(s.dead) notes.push("Fatal injury · Storyguide review required.");
  return {patch,logs,notes};
}

export function perilDialog(actor,publish){
  const flags=actor.flags?.["arm4-atelier"]??{},fire=flags.fire;
  const athletics=Array.from(actor.items).find(i=>i.type==="ability" && i.name.trim().toLowerCase()==="athletics");
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-recovery arm4-perils";
  dialog.innerHTML=`<form>
    <h2>Other Perils</h2><div class="status"></div>
    <label>Peril<select name="kind"></select></label>
    <label>Exposure<select name="phase"><option value="first">First round</option><option value="next">Next round</option><option value="leave">Leave / extinguish</option></select></label>
    <label><span>Damage bonus</span><input type="number" name="amount" required value="0" min="0"></label>
    <label><input type="checkbox" name="metal"><span>Metal armor · extra round on exit</span></label>
    <label>Height (ft)<input type="number" name="feet" value="10" min="1" required></label>
    <label>Surface<select name="surface"><option>Normal</option><option>Hard</option><option>Soft</option><option>Water</option></select></label>
    <label><input type="checkbox" name="grab"><span>Handhold available · Athletics 6+</span></label>
    <label>Characteristic<select name="trait"><option value="dex">Dexterity</option><option value="sta">Stamina</option><option value="qik">Quickness</option></select></label>
    <label><input type="checkbox" name="specialty"><span>Athletics specialty +1</span></label>
    <label><input type="checkbox" name="balance"><span>Apply Perfect Balance</span></label>
    <label>Soak modifier<input name="soak" type="number" value="0" required></label>
    <label>Missing need<select name="need"><option>Air</option><option>Underwater</option><option>Water</option><option>Warmth</option><option>Food</option><option>Other</option></select></label>
    <label>Poison<input name="poison" type="text" maxlength="80"></label>
    <label>Onset<input name="onset" type="text" placeholder="e.g. 1 hour" maxlength="80"></label>
    <label>Severe if short by<input type="number" name="severe" min="1" value="5" required></label>
    <div class="poison-grid"><b>Outcome</b><b>Body</b><b>Fatigue</b><b>Other effects</b></div>
    <label>Fatigue on failure<input type="number" name="loss" value="1" min="0" max="5" required></label>
    <label><input type="checkbox" name="treated"><span>Recovery confirmed by storyguide</span></label>
    <label><span>Stamina target</span><input name="ease" type="number" value="6" required></label>
    <label>Check die<select name="mode"><option>Stress</option><option>Simple</option><option>Quality</option></select></label>
    <label>Botch dice<input name="pool" type="number" value="1" min="0" max="97" required></label>
    <label>Confidence<input name="stake" type="number" value="0" min="0" required></label>
    <label>Check modifier<input name="modifier" type="number" value="0" required></label>
    <small></small>
    <footer><button type="button">Cancel</button><button type="submit">Roll &amp; apply</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements;
  const grid=form.querySelector(".poison-grid"),dead=recoveryState(actor).dead;
  form.querySelector(".status").textContent=dead?"Fatal result · No further checks":
    [body[actor.system.body],fatigueLevels[actor.system.fatigue],"Soak "+defenses(actor).soak,perilSummary(actor)].filter(Boolean).join(" · ");
  for(const [key,label] of Object.entries(hazards)) if(key!=="cure" || flags.sick) f.kind.add(new Option(label,key));
  const outcomes=["success","failure","severe","botch"];
  for(const key of outcomes){
    const row=document.createElement("span");
    row.textContent=key[0].toUpperCase()+key.slice(1);
    grid.append(row);
    for(const field of ["body","fatigue","note"]){
      const input=document.createElement("input");
      input.name=key+field;input.setAttribute("aria-label",key+" "+field);
      if(field==="note"){input.type="text";input.maxLength=180;}
      else {input.type="number";input.value=0;input.min=0;input.max=field==="body"?6:5;input.required=true;}
      grid.append(input);
    }
  }
  f.metal.checked=metalSuit(actor);
  f.phase.value=fire?.active?"next":"first";
  if(!fire?.active) f.phase.options.length=1;
  else {f.kind.value="fire";f.amount.value=fire.heat;f.metal.checked=fire.metal;}
  f.stake.max=actor.system.current;
  const show=(input,visible)=>{input.disabled=input.parentElement.hidden=!visible;};
  function update(event){
    const k=f.kind.value, burning=k==="fire",fall=k==="fall",poison=k==="poison",leaving=burning && f.phase.value==="leave";
    const grab=fall && f.grab.checked && !condition(actor).blocked;
    const check=grab || poison || k==="deprivation" || k==="illness" || k==="cure" && !f.treated.checked;
    if(event?.target===f.kind || event?.target===f.phase) f.amount.value=burning?(f.phase.value==="first"?6:fire.heat):0;
    show(f.phase,burning);
    show(f.amount,k==="damage" || burning && !leaving);
    f.amount.previousElementSibling.textContent=burning?"Heat bonus":"Damage bonus";
    show(f.metal,burning && !leaving);
    show(f.soak,fall || k==="damage" || burning && (!leaving || fire?.metal));
    show(f.feet,fall);show(f.surface,fall);show(f.grab,fall && !condition(actor).blocked);
    show(f.trait,grab);
    show(f.specialty,grab && !!athletics?.system.specialty);
    show(f.balance,grab && rollEffects(actor,null,"").optional.has("avoid falling or tripping"));
    show(f.need,k==="deprivation");show(f.loss,k==="illness");show(f.treated,k==="cure");
    show(f.poison,poison);show(f.onset,poison);show(f.severe,poison);
    grid.hidden=!poison;
    for(const input of grid.querySelectorAll("input")) input.disabled=!poison;
    show(f.ease,check && !fall);
    f.ease.previousElementSibling.textContent=poison?"Poison strength":"Stamina target";
    show(f.mode,check && !(grab && !athletics));
    const stress=check && (grab && !athletics || f.mode.value==="Stress");
    show(f.pool,stress);
    show(f.stake,stress && !condition(actor).blocked && actor.system.current>0 && actor.system.current<=actor.system.confidence);
    show(f.modifier,check);
    form.querySelector("small").textContent=({
      damage:"Simple die + bonus against Soak. Every full 5 excess points costs one Body level.",
      fire:leaving?(fire?.metal?"Roll one last round without armor.":"End exposure without further damage."):"Simple die + heat. Armor protects only in the first round. Torch +6, burning house +15.",
      fall:"Quality die +1 per full 2 ft. A successful grab removes 5 ft. Half armor applies."+(grab && !athletics?" Untrained Stress · 3 extra botch dice.":""),
      poison:"Roll at onset. Enter direct level losses for each result. The storyguide sets the thresholds and applies other effects.",
      deprivation:"One check per interval set by the storyguide. Failure costs one Fatigue level or, if already unconscious, one Body level.",
      illness:"Record only Fatigue caused by illness. Resolve lasting effects with the storyguide.",
      cure:"Restore illness-related Fatigue on success or after confirmed treatment."
    })[k];
    const submit=form.querySelector("[type=submit]");
    submit.disabled=dead;
    submit.textContent=leaving && !fire?.metal || k==="cure" && f.treated.checked?"Apply":"Roll & apply";
  }
  update();form.onchange=update;
  form.querySelector("button").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  const snapshot=()=>JSON.stringify([recoveryState(actor),actor.system.confidence,actor.system.current,
    actor.flags?.["arm4-atelier"]?.fire,actor.flags?.["arm4-atelier"]?.sick]);
  const before=snapshot();
  form.onsubmit=async event=>{
    event.preventDefault();
    const o={effects:{}};
    for(const input of form.elements){
      if(!input.name || input.disabled) continue;
      o[input.name]=input.type==="checkbox"?input.checked:input.type==="number"?input.valueAsNumber:input.value;
    }
    for(const key of outcomes) o.effects[key]={body:o[key+"body"],fatigue:o[key+"fatigue"],note:o[key+"note"]};
    dialog.close();
    try{
      const verify=()=>{if(snapshot()!==before) throw new Error("Condition changed. Review the sheet before applying damage.");};
      verify();
      let patch;
      await publish(async d10=>{
        const outcome=await resolvePeril(actor,o,d10);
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
      if(Object.keys(patch).length) await actor.update(patch);
    }catch(error){
      console.error(error);
      if(globalThis.ui?.notifications) ui.notifications.error(error.message);
      else alert(error.message);
    }
  };
  document.body.append(dialog);
  dialog.showModal();
}
