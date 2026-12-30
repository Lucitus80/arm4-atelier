import {storyPrompts} from "./spell-limits.mjs";
import {spellGear,extendedDamage} from "./extended-effects.mjs";
import {techniques,forms} from "./layout.mjs";
import {playProfile,spellProfiles,profileInputs,traitChecks,undoTargets,undoSpells} from "./spell-profiles.mjs";
import {liveBond,bondRange,bondHas} from "./bond-state.mjs";
import {actorKey,appliesTo,durationEnds} from "./targets.mjs";
import {sustainedSpells,spellState,expireEffects,spellSum,heatWard} from "./spell-state.mjs";
import {resolveCheck,rollEffects,condition,conditionEffects,burden,defenses,resultCard} from "./rolls.mjs";
import {compareDamage} from "./armor.mjs";
import {recoveryState} from "./recovery.mjs";
import {body,fatigue as fatigueNames,traits} from "./layout.mjs";
import {auraPool} from "./aura.mjs";

// Exceptions in the individual spell descriptions override the normal +X damage rule (p. 180).
const damageSpells={
  "Mighty Torrent of Water":10,"Tower of Whirling Water":15,"Curse of the Desert":15,
  "The Incantation of Lightning":45,"Rain of Stones":15,"Talons of the Winds":5,
  "Strike of the Angered Branch":10,"Piercing Shaft of Wood":10,"Wielding the Invisible Sling":5,
  "Ball of Abysmal Flame":30,"Pilum of Fire":25,"Arc of Fiery Ribbons":20,"Leap of the Fire":10,
  "The Crystal Dart":10,"The Earth’s Carbuncle":10,"Teeth of the Earth Mother":25,
  "Crest of the Earth Wave":10
};
export const secondaryChecks={
  "The Incantation of Lightning":["Direct hit","Bystander only"],
  "Ball of Abysmal Flame":["Direct hit","Hit and looking within five paces","Bystander looking within five paces"],
  "Piercing Shaft of Wood":["Hit","Removing shaft · add Chirurgy to modifier"]
};
const wards={
  "Gift of the Bear’s Fortitude":{soak:10,touch:-3},
  "Ward Against Heat and Flames":{heat:15},
  "Endurance of the Berserkers":{berserk:1},
  "Curse of the Unruly Tongue":{com:-3,spoken:-6,voiceDice:1},
  "Notes of a Delightful Sound":{com:1,music:6},
  "Aura of Ennobled Presence":{influence:3},
  "Intuition of the Forest":{nature:3},
  "Room of Stale Air":{exertion:-3},
  "Bind Wound":{healing:1}
};
const sleepSpells={"The Call to Slumber":12,"Scent of Peaceful Slumber":9};
const drains={
  "Invocation of Weariness":9,"Winter’s Icy Touch":9,"Conjuration of the Indubitable Cold":6,
  "Thief of the Stolen Breath":6,"Grip of the Choking Hand":6,"Wreaths of Foul Smoke":9,
  "Heat of Hell’s Impending Doom":6
};
const healingSpells=["The Chirurgeon’s Healing Touch","Soothe Pains of the Beast","Incantation of the Body Made Whole","Healer’s Ring"];
const repeaters=["Grip of the Choking Hand","Wreaths of Foul Smoke","Heat of Hell’s Impending Doom","The Wound that Weeps","Healer’s Ring","Incantation of the Body Made Whole"];
export function spellRule(c){
  const n=c.spellName;
  if(Object.hasOwn(spellProfiles,n)) return "Spell profile";
  if(Object.hasOwn(damageSpells,n)) return "Damage";
  if(Object.hasOwn(wards,n)) return "Modifier";
  if(Object.hasOwn(drains,n)||n==="The Wound that Weeps") return "Fatigue check";
  if(healingSpells.includes(n)) return "Healing";
  if(Object.hasOwn(sleepSpells,n)||["The Kiss of Death","Clenching Grasp of the Crushed Heart","Stench of the Twenty Corpses","Flash of the Scarlet Flames","The Many-Hued Conflagration"].includes(n)) return "Resistance check";
  if(Object.hasOwn(storyPrompts,n))return "Storyguide";
  return "Record";
}
export function naturalSpec(c){
  const text=c.natural??"";
  const match=text.match(/^([A-Za-z]+)(?: \+ ([A-Za-z]+))? (\d+)\+/);
  const key=name=>Object.keys(traits).find(k=>traits[k]===name);
  if(!match) return null;
  const first=key(match[1]),second=key(match[2]);
  if(!first && match[1]!=="Size") return null;
  if(match[2]&&!second&&match[2]!=="Size") return null;
  return {trait:first??"",second,size:match[1]==="Size"||match[2]==="Size",ease:Number(match[3])};
}
function trackPatch(actor,wounds,fatigue,dead=false){
  const s=recoveryState(actor);
  if(!wounds&&!fatigue&&!dead) return {};
  if(s.dead) throw new Error("Fatal injury already recorded. Storyguide review required.");
  const newBody=Math.max(Math.min(s.body,spellSum(actor,"permanentLoss")),Math.min(5,s.body+wounds)),newFatigue=Math.max(0,Math.min(5,s.fatigue+fatigue));
  const patch={};
  if(dead||s.body+wounds>5) s.dead=true;
  if(newBody!==s.body){
    Object.assign(s,{body:newBody,days:0,total:null,stable:false,aid:0,decline:0,crisis:false});
    patch["system.body"]=newBody;
  }
  if(newFatigue!==s.fatigue){
    Object.assign(s,{fatigue:newFatigue,rest:0});
    patch["system.fatigue"]=newFatigue;
  }
  if(Object.keys(patch).length||s.dead) patch["flags.arm4-atelier.recovery"]=s;
  return patch;
}
export function endSpell(actor,trigger,id){
  const {state,wounds,ended}=expireEffects(actor,trigger,id);
  const removed=spellState(actor).active.filter(e=>!state.active.some(x=>x.id===e.id));
  const sick=removed.reduce((n,e)=>n+(e.restoreSick??0),0);
  const patch=(wounds||sick)&&!recoveryState(actor).dead?trackPatch(actor,wounds,sick):{};
  if(sick)patch["flags.arm4-atelier.sick"]=Math.min(5,(actor.flags?.["arm4-atelier"]?.sick??0)+sick);
  for(const e of removed)if(e.shellId&&Array.from(actor.items).some(i=>i.id===e.shellId))
   (patch.items??=[]).push({_id:e.shellId,flags:{"arm4-atelier":{[e.shellKey??"falseShell"]:0}}});
  const held=sustainedSpells(actor);
  const stopped=held.filter(e=>trigger==="End"&&id===e.id||removed.some(r=>r.id===e.id));
  if(stopped.length){
    patch["flags.arm4-atelier.sustained"]=held.filter(e=>!stopped.includes(e));
    for(const e of stopped){
      if(!removed.some(r=>r.id===e.id))ended.push(e.name);
      if(!state.resolved.includes(e.id))state.resolved=[...state.resolved,e.id].slice(-256);
    }
  }
  return {patch:{...patch,"flags.arm4-atelier.spellState":state},ended};
}
export function alreadyResolved(actor,c){
  return spellState(actor).resolved.includes(c.castId);
}
export function effectDamage(c,paces){
  return (Object.hasOwn(damageSpells,c.spellName)?damageSpells[c.spellName]:0)-(["Pilum of Fire","Arc of Fiery Ribbons"].includes(c.spellName)?Math.floor(paces):0);
}
export async function resolveEffect(actor,c,o,d10){
  const state=structuredClone(spellState(actor)),logs=[],notes=[];
  const old=o.tick?state.active.find(e=>e.id===o.tick && e.repeat):null;
  if(old&&state.active.some(e=>e.suppresses===old.id)) throw new Error("Spell is suppressed.");
  if(!c.castId || !appliesTo(c,actor) || (o.tick?!old:alreadyResolved(actor,c))) throw new Error("This effect is unavailable or already resolved.");
  const n=c.spellName,mode=o.action??"Printed",rule=mode==="Printed"?spellRule(c):mode;
  let wounds=0,fatigue=0,dead=false,keep=false;
  const entry=old?{...old}:{id:c.castId,name:c.name,area:c.area,duration:c.lasting||"Special",text:c.text,caster:c.caster};
  const extraPatch={};
  if(!old) Object.assign(entry,{spellName:n??"",casterKey:c.casterKey??"",level:c.level??0,form:c.form??"",technique:c.technique??""});
  if(old) o={...o,naturalBonuses:old.naturalBonuses,pool:old.pool,power:old.power,soak:old.soakAdjustment};
  const pool=o.pool??1;
  const stat=k=>[{label:traits[k],value:actor.system.traits[k].score},...rollEffects(actor,null,k).automatic];
  async function roll(title,bonuses,ease,die="Stress",botchDice=pool){
    const result=await resolveCheck({mode:die,bonuses,ease,botchDice:botchDice+spellSum(actor,"extraDice")},d10);
    logs.push({title,result});return result;
  }
  async function save(k,ease,extra=[]){
    if(o.priorSave) return o.priorSave;
    return roll("Resistance",[...stat(k),...extra,{label:"Spell effects",value:spellSum(actor,"allRolls")},...(o.naturalBonuses??[]),{label:"Adjustment",value:o.adjust??0}],ease,"Stress",auraPool(actor,pool,o.power??"Magic"));
  }
  function finish(){
    const active=state.active.filter(e=>e.id!==entry.id&&!(wounds>0&&e.spellName==="The Gentle Beast")&&
      (!e.suppresses||state.active.some(a=>a.id===e.suppresses)));
    if(keep){
      if(entry.repeat) Object.assign(entry,{cast:c,naturalBonuses:o.naturalBonuses??[],pool,power:o.power??"Magic",soakAdjustment:o.soak??0});
      active.push(entry);
      notes.push(entry.name+" · "+entry.duration+" · "+(durationEnds[entry.duration]??"See description"));
    }
    const patch={...trackPatch(actor,wounds,fatigue,dead),...extraPatch};
    if(patch["system.body"]!=null) notes.push("Body → "+body[patch["system.body"]]);
    if(patch["system.fatigue"]!=null) notes.push("Fatigue → "+fatigueNames[patch["system.fatigue"]]);
    if(patch["flags.arm4-atelier.recovery"]?.dead) notes.push("Fatal result · Storyguide review required.");
    const bond=liveBond(actor);
    if(!old&&!o.blocked&&!actor.flags?.["arm4-atelier"]?.faithImmune&&bondHas(bond,"Linked Targets")&&bondRange(bond,"positive")&&c.recipients?.some(t=>t.key===actorKey(actor))){
      patch["flags.arm4-atelier.linkedCasts"]=[...(actor.flags?.["arm4-atelier"]?.linkedCasts??[]),c.castId].slice(-256);
      notes.push("Linked Targets · Resolve this effect on the partner through Resist Magic.");
    }
    const maintained=sustainedSpells(actor);
    if(maintained.some(h=>h.id===c.castId)&&!keep&&(!c.recipients?.length||c.recipients.every(t=>t.self)))
      patch["flags.arm4-atelier.sustained"]=maintained.filter(h=>h.id!==c.castId);
    patch["flags.arm4-atelier.spellState"]={active,resolved:old?state.resolved:[...state.resolved,c.castId].slice(-256)};
    return {patch,logs,notes,secret:n==="Circular Ward Against Demons"&&logs.length>0};
  }
  if(o.blocked || actor.flags?.["arm4-atelier"]?.faithImmune && !old){
    notes.push("Resisted · No effect.");return finish();
  }
  if(o.natural&&rule!=="Spell profile"){
    const spec=naturalSpec(c);
    if(!spec) throw new Error("Choose a natural resistance check manually.");
    const extra=[...(spec.second?stat(spec.second):[]),...(spec.size?[{label:"Size",value:actor.system.size}]:[])];
    const r=await roll("Natural resistance",[...(spec.trait?stat(spec.trait):[]),...extra,...(o.naturalBonuses??[]),{label:"Adjustment",value:o.adjust??0}],spec.ease,"Stress",auraPool(actor,pool,o.power??"Magic"));
    if(r.success){notes.push("Natural resistance succeeded.");return finish();}
  }
  if(rule==="Spell profile"){
    const damage=async(amount,{half=false,fire=false,bonus=0,fall=false}={})=>{
      const ward=heatWard(actor,amount);
      if(fire&&ward.immune){notes.push("Heat ward stops the flames.");return 0;}
      const scores=defenses(actor);
      const magic=scores.situational.filter(b=>["Spell damage","Direct magical damage"].includes(b.label)).reduce((v,b)=>v+b.value,0);
      const r=await roll(fall?"Fall":"Spell damage",[{label:"Damage",value:amount}],null,fall?"Quality":"Simple");
      const hit=compareDamage(scores,r.total,bonus+(fall?0:magic)+(fire?ward.bonus:0)+(o.soak??0),half?"half":"full");
      notes.push("Damage "+r.total+" · Soak "+hit.soak+" · Body loss "+hit.loss);
      return hit.loss;
    };
    let restored=0;
    const undo=e=>{
      state.active=state.active.filter(a=>a.id!==e.id);
      restored=e.restore??0;
    };
    ({keep,wounds,fatigue,dead}=await playProfile({actor,c,o,entry,old,stat,roll,notes,state,damage,extraPatch,undo}));
    wounds+=restored;
  }else if(rule==="Storyguide"){
    const [label,scope]=storyPrompts[n],detail=o.detail?.trim().slice(0,240);
    notes.push(scope);
    if(detail){notes.push(label+" · "+detail);entry.name+=" · "+detail;entry.detail=detail;}
    keep=!["Instant","Momentary"].includes(entry.duration);
  }else if(rule==="Damage"){
    const size={label:"Size",value:(actor.system.size??0)+spellSum(actor,"sizeChange")};
    if(mode==="Printed"&&o.variant){
      if(n==="The Incantation of Lightning"){
        const r=await roll("Stay upright",[size,...(o.naturalBonuses??[]),{label:"Adjustment",value:o.adjust??0}],6);
        if(!r.success) notes.push("Knocked down.");
        return finish();
      }
      if(n==="Piercing Shaft of Wood"){
        wounds=Number(!(await save("sta",6)).success);
        return finish();
      }
      if(n==="Ball of Abysmal Flame"){
        const r=await save("sta",12);
        if(!r.success){keep=true;entry.name+=" · Blind";entry.duration=r.botches?"Lasting injury":"One round";}
        if(o.variant===2) return finish();
      }
    }
    const distance=o.paces??c.recipients?.find(t=>t.key===actorKey(actor))?.paces??0;
    let amount=o.amount??effectDamage(c,distance),factor=1;
    const fire=o.fire??(c.form==="Ignem");
    const shield=heatWard(actor,amount);
    if(fire && shield.immune){notes.push("Heat ward stops the flames.");return finish();}
    if(n==="Arc of Fiery Ribbons" && o.dodge){
      const r=await roll("Dive for cover",[...stat("qik"),...conditionEffects(actor),{label:"Encumbrance",value:burden(actor).enc},{label:"Distance",value:Math.floor(distance)}],18);
      if(r.success) factor=0.5;
      if(r.botches) amount+=5;
    }
    if(n==="Crest of the Earth Wave" && (await save("dex",9)).success){notes.push("Wave avoided.");return finish();}
    const scores=defenses(actor);
    const limited=n==="Curse of the Desert";
    const magic=scores.situational.filter(b=>["Spell damage","Direct magical damage"].includes(b.label)).reduce((v,b)=>v+b.value,0);
    const resist=limited?{base:stat("sta").reduce((v,b)=>v+b.value,actor.system.size??0),protection:0}:scores;
    const r=await roll("Spell damage",[{label:"Damage",value:amount}],null,"Simple");
    const hit=compareDamage(resist,r.total*factor,limited?0:magic+(fire?shield.bonus:0)+(o.soak??0));
    wounds=hit.loss;
    if(mode==="Printed"&&n==="Mighty Torrent of Water"&&!(await save("str",9,[size])).success) notes.push("Sent flying back.");
    if(mode==="Printed"&&n==="Tower of Whirling Water"&&!(await save("qik",6)).success){
      keep=true;entry.block="Caught in waterspout";entry.name+=" · Drowning";
      notes.push("Drowning · resolve fall when the spout fails.");
    }
    notes.push("Damage "+r.total*factor+" · Soak "+hit.soak+" · Body loss "+wounds);
  }else if(rule==="Healing"||rule==="Heal"){
    const full=n==="Incantation of the Body Made Whole",ring=n==="Healer’s Ring";
    const bonuses=[...stat("sta")];
    if(n==="The Chirurgeon’s Healing Touch") bonuses.push({label:"Chirurgy",value:o.aid??0},{label:"Wounds",value:condition(actor).wounds});
    bonuses.push({label:"Adjustment",value:o.adjust??0});
    const r=full||rule==="Heal"?{success:true}:await roll("Healing",bonuses,3);
    const healed=r.success?Math.min(Math.max(0,actor.system.body-spellSum(actor,"permanentLoss")),rule==="Heal"?o.amount:1):0;
    wounds=ring&&r.botches?1:-healed;
    if(ring && entry.duration==="Special") entry.duration="Sun";
    if(healed && entry.duration!=="Instant"){
      entry.restore=(entry.restore??0)+healed;
      notes.push("Temporary healing · Natural wound recovery suspended.");
    }
    entry.repeat=rule==="Healing" && (ring||full&&actor.system.body>healed);
    keep=!!(entry.restore||entry.repeat);
    if(!healed) notes.push("No wounds healed.");
  }else if(rule==="Modifier"){
    Object.assign(entry,wards[n]);
    if(n==="Aura of Ennobled Presence") entry.pre=Math.max(1,-actor.system.traits.pre.score);
    if(entry.berserk && spellSum(actor,"berserk")>=actor.system.size+2){notes.push("Berserker limit reached.");return finish();}
    keep=true;
    if(entry.healing && entry.duration==="Instant") entry.duration="Until wound heals";
  }else if(rule==="Fatigue check"){
    const bleed=n==="The Wound that Weeps",choke=n==="Grip of the Choking Hand";
    const r=bleed?await roll("Bleeding",[...stat("sta"),...conditionEffects(actor),{label:"Activity",value:o.adjust??0}],9):
      await save("sta",drains[n],n==="Invocation of Weariness"?[...conditionEffects(actor),{label:"Encumbrance",value:burden(actor).enc}]:[]);
    if(bleed) fatigue=r.botches?2:r.total<=2?1:0;
    else if(choke) fatigue=1;
    else fatigue=Number(!r.success)+Number(["Thief of the Stolen Breath","Conjuration of the Indubitable Cold"].includes(n));
    if((choke||n==="Wreaths of Foul Smoke"||n==="Heat of Hell’s Impending Doom") && actor.system.fatigue===5){wounds=fatigue;fatigue=0;}
    keep=entry.repeat=repeaters.includes(n)&&(!(choke||bleed)||!r.success);
    if(keep && entry.duration==="Momentary") entry.duration="Until stopped";
  }else if(rule==="Resistance check"){
    const ease=sleepSpells[n]??({"The Kiss of Death":12,"Clenching Grasp of the Crushed Heart":15,"Flash of the Scarlet Flames":9})[n]??6;
    const r=await save("sta",ease);
    if(n==="The Kiss of Death"||n==="Clenching Grasp of the Crushed Heart"){
      dead=!r.success;
      if(r.success&&n.startsWith("Clenching")){entry.sta=-5;entry.duration="Lasting injury";keep=true;}
    }else if(!r.success){
      keep=true;
      if(n==="Stench of the Twenty Corpses"){entry.penalty=-3;entry.duration="Until dispersed";if(r.botches) entry.block="Vomiting";}
      else if(sleepSpells[n]){entry.block="Asleep";entry.duration="Until awakened";}
      else{entry.duration=r.botches&&n.startsWith("Flash")?"Lasting injury":n.startsWith("Flash")?"Until sight returns":"One round";entry.name+=" · Blind";}
    }
  }else if(rule==="Body loss") wounds=o.amount;
  else if(rule==="Fatigue loss") fatigue=o.amount;
  else if(rule==="Track"||rule==="Record"){
    keep=rule==="Track"||!["Momentary","Instant"].includes(entry.duration);
    if(rule==="Track"&&o.stat){
      if(![...Object.keys(traits),"soak","penalty"].includes(o.stat)||!Number.isSafeInteger(o.amount)) throw new Error("Invalid effect modifier.");
      entry[o.stat]=o.amount;
    }
    if(!keep) notes.push("Immediate effect · Resolve the description at the table.");
  }
  if(![wounds,fatigue].every(Number.isSafeInteger)) throw new Error("Check effect values.");
  return finish();
}
export function appendEffect(card,out){
  if(out.secret)card.secret=true;
  for(const log of out.logs){
    const line=resultCard(log.title,log.result);
    line.className="casting-check";
    card.append(line);
  }
  for(const note of out.notes){
    const div=document.createElement("div");div.textContent=note;card.append(div);
  }
}
export function effectControls(form,actor){
  const area=form.querySelector("[data-apply]");
  area.innerHTML=`<details><summary>Spell description</summary><p></p></details>
    <label><input type="checkbox" name="applyHit"><span>Resolve on this character</span></label>
    <label>Effect<select name="effectMode"><option>Printed</option><option>Damage</option><option>Body loss</option><option>Fatigue loss</option><option>Heal</option><option>Track</option></select></label>
    <label>Modifier to<select name="stat"><option value="">Record only</option><option value="soak">Soak</option><option value="penalty">Action rolls</option></select></label>
    <label><span>Amount</span><input type="number" name="amount" required value="1"></label>
    <label><input type="checkbox" name="flames">Heat or fire</label>
    <label>Soak adjustment<input type="number" name="soak" value="0" required></label>
    <label><input type="checkbox" name="dodge">Dive for cover</label>
    <label>Best successful Chirurgy<input name="aid" type="number" min="0" required value="0"></label>
    <label><input type="checkbox" name="naturalCheck">Also roll natural resistance</label>
    <label>Circumstance<select name="variant"></select></label>
    <label><span>Outcome</span><input type="text" name="detail" maxlength="240"></label>
    <label>Target item<select name="gearId" required></select></label>
    <label>Art of collected vis<select name="visArt"></select></label>
    <label><span>Parameter</span><input type="number" required name="parameter"></label>
    <label><span>Count</span><input type="number" name="participants" min="2" max="100" required value="2"></label>
    <label><span>Combined level</span><input type="number" name="combined" required></label>
    <label>Signed Personality Trait<input type="number" name="personality" list="arm4-personality-values" required value="0"></label>
    <datalist id="arm4-personality-values"></datalist>
    <label>Effect to remove<select name="undoId" required></select></label>
    <label>Effect roll modifier<input name="adjust" type="number" required value="0"></label>
    <small></small>`;
  const f=form.elements;
  for(const i of actor.items??[]) if(i.type==="personality"){
    const option=document.createElement("option");option.value=i.system.score;option.label=i.name;
    area.querySelector("datalist").append(option);
  }
  for(const k of [...techniques,...forms])f.visArt.add(new Option(k,k));
  for(const [key,name] of Object.entries(traits)) f.stat.add(new Option(name,key));
  const show=(el,on)=>el.disabled=el.parentElement.hidden=!on;
  function refresh(c,reset){
    const faith=["miracle","endFaith","faith"].includes(f.kind.value);
    area.hidden=!c?.castId||faith;
    const finished=c&&alreadyResolved(actor,c);
    if(reset){
      f.applyHit.checked=!!c?.recipients?.length&&!finished;
      f.effectMode.value="Printed";f.stat.value="";
      f.flames.checked=c?.form==="Ignem"&&!["Winter’s Icy Touch","Conjuration of the Indubitable Cold"].includes(c?.spellName);
      f.dodge.checked=false;f.adjust.value=0;f.soak.value=0;f.aid.value=0;
      f.naturalCheck.checked=!!(c&&naturalSpec(c)&&spellRule(c)==="Record");
      area.querySelector("p").textContent=c?.text||"No additional text.";
    }
    const apply=!area.hidden && !finished && f.applyHit.checked;
    show(f.applyHit,!area.hidden && !finished);
    show(f.effectMode,apply);
    const rule=c&&f.effectMode.value==="Printed"?spellRule(c):f.effectMode.value;
    const damage=rule==="Damage";
    const profile=apply&&rule==="Spell profile",n=c?.spellName;
    const input=profileInputs[n];
    if(reset){
      f.gearId.replaceChildren(new Option("Choose a target item",""));
      if(["Decay Fur and Hide","Shell of Opaque Mysteries","Shell of False Determinations"].includes(n))
        for(const i of spellGear(actor,n))f.gearId.add(new Option(i.name,i.id));
      f.variant.replaceChildren();f.undoId.replaceChildren();f.personality.value=0;
      if(Object.hasOwn(secondaryChecks,n)) secondaryChecks[n].forEach((label,i)=>f.variant.add(new Option(label,String(i))));
      if(c&&Object.hasOwn(spellProfiles,n)){
        spellProfiles[n].forEach((label,i)=>f.variant.add(new Option(label,String(i))));
        if(undoSpells.includes(n)){
          const targets=undoTargets(actor,c);
          f.undoId.add(new Option(targets.length?"Select effect":"No matching effect · choose Track for manual resolution",""));
          for(const e of targets) f.undoId.add(new Option(e.name+" · "+e.level,e.id));
        }
        if(input){
          f.parameter.previousElementSibling.textContent=input[0];f.parameter.value=input[1]??"";
          f.parameter.min=input[2]??0;f.parameter.max=input[3]??9999;
        }
      }
    }
    const communion=n==="Wizard’s Communion",split=n==="The Sorcerer’s Fork";
    if(reset){
      f.participants.value=2;f.combined.value="";
      f.participants.previousElementSibling.textContent=communion?"Participating magi":"Resulting spells";
      f.combined.previousElementSibling.textContent=communion?"Sum of Communion levels":"Original Penetration";
    }
    show(f.participants,profile&&(communion||split));show(f.combined,profile&&(communion||split));
    const secondary=apply&&damage&&f.effectMode.value==="Printed"&&Object.hasOwn(secondaryChecks,n);
    const skipDamage=secondary&&Number(f.variant.value)>0&&(n!=="Ball of Abysmal Flame"||f.variant.value==="2");
    show(f.variant,profile||secondary);
    if(n==="Suppressing the Wizard’s Handiwork") f.undoId.previousSibling.textContent="Effect to suppress";
    else f.undoId.previousSibling.textContent="Effect to remove";
    if(reset)f.detail.value="";
    show(f.detail,apply&&rule==="Storyguide");
    if(rule==="Storyguide")f.detail.previousElementSibling.textContent=storyPrompts[n][0];
    const gear=profile&&["Decay Fur and Hide","Shell of Opaque Mysteries","Shell of False Determinations"].includes(n)&&f.variant.value==="1";
    const gather=profile&&n==="Gather the Essence of the Beast"&&f.variant.value==="1";
    show(f.gearId,gear);show(f.visArt,gather);
    show(f.parameter,profile&&!!input&&!gear&&(n!=="Gather the Essence of the Beast"||gather));
    if(gather)f.parameter.min=1;
    show(f.personality,profile&&traitChecks.includes(n));
    show(f.undoId,profile&&undoSpells.includes(n));
    show(f.stat,apply&&rule==="Track");
    show(f.amount,apply&&(damage&&!skipDamage||["Body loss","Fatigue loss","Heal"].includes(rule)||rule==="Track"&&f.stat.value));
    if(reset || f.amount.dataset.rule!==rule) f.amount.value=damage?effectDamage(c,c.recipients?.find(t=>t.key===actorKey(actor))?.paces??0):1;
    f.amount.dataset.rule=rule;
    f.amount.min=damage||rule==="Track"?-100:0;
    f.amount.previousElementSibling.textContent=damage?"Damage bonus":"Amount";
    show(f.flames,apply&&damage&&!skipDamage);
    const canHarm=profile&&[...extendedDamage,"The Hunter’s Lethal Arrow","Deluge of Rushing and Dashing","Ice of Drowning","Infernal Smoke of Death","Wings of the Soaring Wind","Wall of Thorns","Dance of the Staves","Tangle of Wood and Thorns","Heat of the Searing Forge","Circle of Encompassing Flames","Prison of Flames","Tremulous Vault of the Torch’s Flame","Burst of the Sweeping Flames","The Earth Split Asunder","Palm of Flame","Incantation of Putrid Wine"].includes(n);
    show(f.soak,apply&&(damage&&!skipDamage||canHarm));
    show(f.dodge,apply&&damage&&c?.spellName==="Arc of Fiery Ribbons");
    show(f.aid,apply&&c?.spellName==="The Chirurgeon’s Healing Touch");
    show(f.naturalCheck,apply&&!!naturalSpec(c)&&rule==="Record"&&f.kind.value!=="natural");
    show(f.adjust,apply&&(profile||secondary||["Mighty Torrent of Water","Tower of Whirling Water"].includes(n)||rule==="Healing"||rule==="Resistance check"||rule==="Fatigue check"||!f.naturalCheck.disabled||c?.spellName==="Crest of the Earth Wave"));
    area.querySelector("small").textContent=finished?"Already resolved for this character.":c?
      [c.caster,c.reach,c.area,c.lasting,rule==="Storyguide"?storyPrompts[n][1]:rule==="Record"?"Storyguide resolves the description":rule,c.page&&"p. "+c.page].filter(Boolean).join(" · "):"";
    return apply;
  }
  return {refresh,read:()=>({action:f.effectMode.value,detail:f.detail.value,amount:f.amount.disabled?undefined:f.amount.valueAsNumber,adjust:f.adjust.disabled?0:f.adjust.valueAsNumber,
    count:f.participants.valueAsNumber,combined:f.combined.valueAsNumber,variant:Number(f.variant.value),parameter:f.parameter.disabled?0:f.parameter.valueAsNumber,gearId:f.gearId.value,visArt:f.visArt.value,
    personality:f.personality.valueAsNumber,undoId:f.undoId.value,stat:f.stat.value,fire:f.flames.checked,dodge:f.dodge.checked,soak:f.soak.disabled?0:f.soak.valueAsNumber,aid:f.aid.valueAsNumber,
    natural:!f.naturalCheck.disabled&&f.naturalCheck.checked})};
}
// pp. 73–75. Check the caster once, even when several subjects are affected.
export async function maintainEffect(actor,id,ease,pool,adjust,d10){
  const held=sustainedSpells(actor).find(e=>e.id===id);
  if(!held||![6,9,12,15].includes(ease)||!Number.isInteger(pool)||pool<0||pool>100)
    throw new Error("Check the ongoing spell and distraction.");
  const skill=Array.from(actor.items??[]).find(i=>i.type==="ability"&&i.name.trim().toLowerCase()==="concentration");
  const bonuses=[{label:"Intelligence",value:actor.system.traits.int.score},
    {label:"Concentration",value:Number(skill?.system.score)||0},...rollEffects(actor,null,"int").automatic,
    ...(skill?rollEffects(actor,skill,"").automatic:[]),...conditionEffects(actor),
    {label:"Mastery",value:held.mastered?1:0},{label:"Adjustment",value:adjust}];
  const result=await resolveCheck({mode:"Stress",ease,bonuses,botchDice:pool+spellSum(actor,"extraDice")},d10);
  const patch=result.success?{}:endSpell(actor,"End",id).patch;
  if(result.botches){
    const tired=trackPatch(actor,0,1);
    if(patch["flags.arm4-atelier.recovery"])Object.assign(patch["flags.arm4-atelier.recovery"],{fatigue:tired["system.fatigue"]??actor.system.fatigue,rest:0});
    else Object.assign(patch,tired);
    patch["system.fatigue"]=tired["system.fatigue"]??actor.system.fatigue;
  }
  return {patch,logs:[{title:"Concentration",result}],notes:[result.success?"Spell maintained.":"Concentration lost · End on other affected sheets."+(result.botches?" Fatigue −1.":"")]};
}
export function spellDialog(actor,publish){
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-casting";
  dialog.innerHTML=`<form><h2>Spell Effects</h2><label>Active effect<select name="active"></select></label>
    <div class="arm4-effects"></div><details><summary>Description</summary><p></p></details>
    <label>Action<select name="event"><option value="End">End selected</option><option value="tick">Next round</option>
    <option value="Diameter">Two minutes passed</option><option value="Sun">Sunrise or sunset</option>
    <option>New moon</option><option>Full moon</option><option value="Season">Solstice or equinox</option>
    <option>One round</option><option>Break ring</option>
    <option value="Arms">Arms lowered</option><option value="Contradiction">Illusion contradicted</option>
    <option value="Move">Movement</option><option value="Touch">Touched</option><option value="Stop">Stop traveling</option>
    <option value="Long halt">Halt over ten minutes</option><option value="Sight">End blind navigation</option>
    <option value="Threat">Animal threatened or aroused</option><option value="Submerge">Submerged</option></select></label>
    <label title="Use the highest applicable difficulty">Distraction<select name="interruption"><option value="6">Walking · 6</option><option value="9">Jostled, noise or flash · 9</option><option value="12">Running or knocked down · 12</option><option value="15">Dodging or damaged · 15</option></select></label>
    <label>Botch dice<input name="risk" type="number" min="0" max="100" required value="1"></label>
    <label>Roll modifier<input type="number" name="adjust" required value="0"></label>
    <footer><button type="button">Close</button><button type="submit">Apply</button></footer></form>`;
  const form=dialog.querySelector("form"),f=form.elements,info=form.querySelector(".arm4-effects");
  const held=sustainedSpells(actor),local=spellState(actor).active;
  const list=[...local,...held.filter(h=>!local.some(e=>e.id===h.id))];
  const concentration=new Option("Check concentration","Maintain");
  f.event.add(concentration);
  list.forEach((e,i)=>f.active.add(new Option(e.name,String(i))));
  const get=()=>list[f.active.value];
  function update(){
    const e=get();
    info.textContent=e?[e.caster,e.duration,durationEnds[e.duration],e.restore&&"Temporary Body levels "+e.restore,
      e.seasons&&"Seasons left "+e.seasons,e["Full moon"]&&"Full moon seen",e["New moon"]&&"New moon seen"].filter(Boolean).join(" · "):"No active effects. Use Resist Magic to resolve an incoming spell.";
    form.querySelector("p").textContent=e?.text??"";
    for(const opt of Array.from(f.event.options).slice(9))opt.disabled=!list.some(x=>x.ends?.includes(opt.value));
    const ongoing=held.find(h=>h.id===e?.id);
    concentration.disabled=!ongoing;
    if(ongoing)info.textContent+=" · Maintaining · "+(ongoing.recipients.join(", ")||"Scene");
    if(f.event.selectedOptions[0]?.disabled&&f.event.value!=="tick")f.event.value="End";
    f.event.options[1].textContent=e?.next??"Next round";
    const suppressed=list.some(s=>s.suppresses===e?.id&&e?.id);
    if(suppressed) info.textContent+=" · Suppressed";
    f.event.options[1].disabled=!e?.repeat||suppressed;
    if((!e?.repeat||suppressed) && f.event.value==="tick") f.event.value="End";
    for(const field of [f.interruption,f.risk])field.disabled=field.parentElement.hidden=f.event.value!=="Maintain";
    f.adjust.disabled=f.adjust.parentElement.hidden=!["tick","Maintain"].includes(f.event.value);
    form.querySelector("[type=submit]").disabled=!e;
  }
  form.oninput=update;update();
  form.querySelector("button").onclick=()=>dialog.close();
  const before=spellSnapshot(actor);
  form.onsubmit=async ev=>{
    ev.preventDefault();
    const e=get(),trigger=f.event.value;
    if(!e) return;
    if(before!==spellSnapshot(actor)){info.textContent="Character changed. Reopen this dialog.";return;}
    dialog.close();
    let patch;
    await publish(async d10=>{
      const card=document.createElement("div");card.className="arm4-result";
      if(trigger==="Maintain"){
        const out=await maintainEffect(actor,e.id,Number(f.interruption.value),f.risk.valueAsNumber,f.adjust.valueAsNumber,d10);
        patch=out.patch;card.textContent=e.name;appendEffect(card,out);
      }else if(trigger==="tick"){
        const out=await resolveEffect(actor,e.cast,{tick:e.id,adjust:f.adjust.valueAsNumber},d10);
        patch=out.patch;
        card.textContent=e.name+" · "+(e.next??"Next round");
        appendEffect(card,out);
      }else{
        const out=endSpell(actor,trigger,e.id);patch=out.patch;
        const remaining=patch["flags.arm4-atelier.spellState"].active;
        const checks=[];
        for(const mount of list.filter(m=>m.shock&&!remaining.some(x=>x.id===m.id))){
          const result=await resolveCheck({mode:"Stress",ease:9,bonuses:[{label:"Stamina",value:actor.system.traits.sta.score},...rollEffects(actor,null,"sta").automatic]},d10);
          checks.push({title:mount.name+" · Shock",result});
          if(!result.success&&!recoveryState(actor).dead) Object.assign(patch,trackPatch(actor,0,0,true));
        }
        card.textContent=trigger+" · Ended "+(out.ended.join(", ")||"none");
        appendEffect(card,{logs:checks,notes:checks.some(l=>!l.result.success)?["Fatal shock."]:[]});
      }
      return card;
    });
    if(before===spellSnapshot(actor)) await actor.update(patch);
    else globalThis.ui?.notifications?.warn("Character changed. Effects unchanged.");
  };
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
export const spellSnapshot=actor=>JSON.stringify([actor.system,actor.flags?.["arm4-atelier"],Array.from(actor.items??[],i=>[i.id,i.name,i.system,i.flags?.["arm4-atelier"]])]);
