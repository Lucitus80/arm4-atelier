import {cordBonus,liveBond} from "./bond-state.mjs";
import {spellBonuses,spellSum,effectsOf} from "./spell-state.mjs";
import {auraEffect,localAura,realms,talentPower} from "./aura.mjs";
import {armorStats,wornArmor,defenseScores} from "./armor.mjs";
import {traits,body,fatigue as fatigueLevels} from "./layout.mjs";

export const checkTypes = new Set(["ability","personality","reputation"]);

export async function resolveCheck({mode,botchDice=1,bonuses=[],ease=null},d10) {
  if (!["Simple","Quality","Stress"].includes(mode) || !Number.isSafeInteger(botchDice) || botchDice<0 || botchDice>240)
    throw new Error("Invalid die or botch pool.");
  const face=async()=>{
    const n=await d10();
    if (!Number.isInteger(n) || n<1 || n>10) throw new Error("Invalid d10.");
    return n%10;
  };
  const dice=[await face()], checks=[];
  if(mode!=="Simple") {
    while(dice.at(-1)===1) {
      if(dice.length>=50) throw new Error("Too many doublings.");
      dice.push(await face());
    }
  }
  const danger=mode==="Stress" && dice[0]===0;
  if(danger) for(let i=0;i<botchDice;i++) checks.push(await face());
  const botches=checks.filter(n=>n===0).length;
  const multiplier=2**(dice.length-1);
  const base=danger ? 0 : (dice.at(-1)||10)*multiplier;
  const total=bonuses.reduce((sum,b)=>sum+b.value,base);
  if(!Number.isSafeInteger(total)) throw new Error("Invalid total.");
  const success=botches ? false : ease===null ? null : total>=ease;
  return {mode,dice,checks,danger,botches,multiplier,base,bonuses,total,ease,success};
}

// ArM4 p. 192. Resolve the growth die in the same message as the action.
export async function confidenceCheck(options,d10,points,{confidence,current}){
  if(points===0) return resolveCheck(options,d10);
  if(options.mode!=="Stress" || !Number.isSafeInteger(points) || points<1 ||
     !Number.isSafeInteger(current) || !Number.isSafeInteger(confidence) || points>current || current>confidence)
    throw new Error("Check available Confidence before rolling.");
  const bonuses=[...(options.bonuses??[]),{label:"Confidence",value:points}];
  const result=await resolveCheck({...options,bonuses},d10);
  const next={confidence,current};
  let note="Success · All points retained";
  if(result.success===false){
    next.current-=points;
    // A botch converts one of the lost points to permanent loss, down to one.
    if(result.botches && confidence>1) next.confidence--;
    const permanent=confidence-next.confidence;
    note=(permanent?"1 permanent loss · ":"")+(points-permanent)+" temporary loss";
  }else if(result.success===null){
    note="Open roll · Resolve Confidence manually after comparison";
  }else if(result.total===result.ease){
    const growth=await resolveCheck({mode:"Simple"},d10);
    const gain=growth.base>confidence;
    if(gain){next.confidence++;next.current++;}
    note="Simple die "+growth.base+" vs "+confidence+(gain?" · Permanent gain +1":" · No gain");
  }
  result.confidence={...next,note};
  return result;
}

const signed=n=>n>=0?"+"+n:String(n);
const normalized=text=>String(text??"").trim().toLowerCase().replace(/\s+/g," ");

// Only complete, signed identifier lines in owned Virtues and Flaws are rules.
export function rollEffects(actor,item,key) {
  const automatic=Object.hasOwn(traits,key)?spellBonuses(actor,key):[],optional=new Map();
  if(item?.type==="personality") automatic.push(...spellBonuses(actor,"personality"),...cordBonus(actor,"silver"));
  else if(cordBonus(actor,"silver").length) optional.set("mental influence",{name:"Resist mental influence",effects:cordBonus(actor,"silver")});
  if(item?.type==="ability"&&normalized(item.name)==="tracking") automatic.push(...spellBonuses(actor,"tracking"));
  if(item?.type==="ability"&&normalized(item.name)==="hunt"&&spellSum(actor,"tracking"))
    optional.set("tracking",{name:"Tracking the glowing trail",effects:spellBonuses(actor,"tracking")});
  if(item?.type==="ability"&&normalized(item.name)==="swim") automatic.push(...spellBonuses(actor,"swim"));
  if(item?.type==="ability"&&normalized(item.name)==="concentration") automatic.push(...spellBonuses(actor,"thought"));
  for(const [field,name] of Object.entries({strongest:"Strongest feature",investigate:"Investigation",despair:"Affected Personality Trait",thought:"Thought (except Concentration)",music:"Music",nature:"Forest",touch:"Sensitive touch",influence:"Influence",exertion:"Physical exertion"})){
    const effects=spellBonuses(actor,field);
    if(effects.length) optional.set(name.toLowerCase(),{name,effects});
  }
  for(const source of actor.items??[]) {
    const {type,system}=source;
    const text=type==="virtue"?system.benefit:type==="flaw"?system.consequence:null;
    if(!text) continue;
    for(const line of text.split(/\r?\n/)){
      const match=line.trim().match(/^\[(trait|ability|personality|reputation|situational)\.([^\[\]]+?)\s+([+-]\d+)\]$/i);
      if(!match) continue;
      const scope=normalized(match[1]), target=normalized(match[2]), value=Number(match[3]);
      if(!target || !Number.isSafeInteger(value) || !value) continue;
      const effect={label:source.name,value};
      if(scope==="situational"){
        if(!optional.has(target)) optional.set(target,{name:match[2].trim(),effects:[]});
        optional.get(target).effects.push(effect);
      } else if(scope==="trait"){
        if(!Object.hasOwn(traits,key)) continue;
        if(target==="chosen"){
          const choice=normalized(system.selection);
          if(choice!==key && choice!==normalized(traits[key])) continue;
          // Core characteristic adjustments start from +3 or -3.
          if(actor.system.traits[key].score!==Math.sign(value)*3) continue;
        } else if(target!==key) continue;
        automatic.push(effect);
      } else if(scope===item?.type && target===normalized(item.name)) automatic.push(effect);
    }
  }
  if(item?.type==="ability"&&normalized(item.name)==="finesse"&&actor.flags?.["arm4-atelier"]?.twilight?.marks?.includes("Clumsy Magic")&&
      !automatic.some(b=>b.label==="Clumsy Magic")) automatic.push({label:"Clumsy Magic",value:-3});
  return {automatic,optional};
}

export function resultCard(title,r) {
  const card=document.createElement("div");
  card.className="arm4-result";
  function line(text,tag="div"){
    const child=document.createElement(tag);
    child.textContent=text;
    card.append(child);
  }
  line(title,"strong");
  const faces=r.dice.map(n=>n===0 && !r.danger?"0 (10)":n);
  line(r.mode+" · "+faces.join(" → ")+(r.multiplier>1?" × "+r.multiplier:"")+" = "+r.base);
  if(r.danger || r.forcedBotch) line("Botch dice · "+(r.checks.join(", ")||"None"));
  if(r.bonuses.length) line(r.bonuses.map(b=>b.label+" "+signed(b.value)).join(" · "));
  if(r.confidence){
    const c=r.confidence;
    line("Confidence · "+c.note+" · "+c.current+"/"+c.confidence+" available");
  }
  const target=r.ease===null?"":" / "+r.ease;
  line(r.botches ? "Botch × "+r.botches+" · Failure" :
    "Total "+r.total+target+(r.success===null?"":r.success?" · Success":" · Failure"),"strong");
  return card;
}

// ArM4 pp. 41, 177–179. Each track uses only its current level.
export function condition(actor){
  const {body:b=0,fatigue:f=0}=actor.system;
  const enduring=Array.from(actor.items??[]).some(item=>item.type==="virtue" &&
    (item.flags?.["arm4-atelier"]?.entry==="b0f99efe82e4932f" || normalized(item.name)==="enduring constitution"));
  const penalty=index=>Math.min(0,([0,0,-1,-3,-5,0][index]??0)+(enduring?1:0));
  const berserk=b<5&&f<5&&spellSum(actor,"berserk");
  const pain=actor.flags?.["arm4-atelier"]?.recovery?.pain??0;
  const wounds=berserk?0:Math.min(penalty(b),liveBond(actor)?.pain??0)+penalty(pain), fatigue=berserk?0:penalty(f);
  const recovery=actor.flags?.["arm4-atelier"]?.recovery;
  const special=recovery?.body===b && (recovery.dead?"Fatal result":recovery.coma?"Coma":"");
  const twilight=actor.flags?.["arm4-atelier"]?.twilight;
  const blocked=[actor.flags?.["arm4-atelier"]?.lostFamiliar&&"Familiar lost",actor.flags?.["arm4-atelier"]?.certamen?.duel&&"Certámen trance",twilight?.points>=24&&"Final Twilight",twilight?.out&&"Unconscious after magical botch",actor.system.decrepitude>=10 && "Died of old age",special,pain>=5&&"Incapacitated by pain",effectsOf(actor).find(e=>e.block)?.block,b===5 && body[b],f===5 && fatigueLevels[f]].filter(Boolean).join(" / ");
  const summary=blocked ? blocked+" · No actions" :
    "Wounds "+wounds+" · Fatigue "+fatigue+" · Total "+(wounds+fatigue);
  return {wounds,fatigue,blocked,enduring,summary:summary+(enduring?" · Enduring Constitution":"")};
}

export function conditionEffects(actor,{action=true,effort=true,soak=false}={}){
  if(!action || soak) return [];
  const state=condition(actor);
  const effects=spellBonuses(actor,"penalty");
  if(localAura(actor).ill) effects.push({label:"Infernal illness",value:-1});
  const suffix=state.enduring?" (Enduring Constitution)":"";
  if(effort && state.wounds) effects.push({label:(actor.flags?.["arm4-atelier"]?.recovery?.pain?"Wounds and magical pain":body[actor.system.body])+suffix,value:state.wounds});
  if(state.fatigue) effects.push({label:fatigueLevels[actor.system.fatigue]+suffix,value:state.fatigue});
  return effects;
}

// ArM4 pp. 63, 167. Sum signed tenths before dropping the fractional part.
export function burden(actor){
  let tenths=0;
  for(const {type,system:s} of actor.items??[]){
    const gear=type==="equipment";
    if(gear ? s.carried!=="Yes" :
      !["armor","weapon"].includes(type) || !["Yes","Carried"].includes(s.equipped)) continue;
    const quantity=gear ? Math.max(0,s.quantity==null || s.quantity==="" ? 1 : Number(s.quantity)) : 1;
    const load=type==="armor"?armorStats(s).load:Number(s.load)||0;
    tenths-=Math.round(Math.abs(load)*10)*quantity;
  }
  const raw=tenths/10, load=Math.trunc(raw)||0;
  const strength=rollEffects(actor,null,"str").automatic.reduce((n,e)=>n+e.value,actor.system.traits.str.score);
  const mounted=actor.system.mounted==="Yes";
  return {raw,load,strength,mounted,enc:mounted || !load ? 0 : Math.min(0,strength+load)};
}

export function defenses(actor){
  return defenseScores(actor,rollEffects(actor,null,"sta").automatic);
}
const movementAbilities=new Set(["athletics","climb","swim","stealth","contortions"]);
export function movementCheck(key,item){
  return key==="qik" || (item?.type==="ability" && movementAbilities.has(normalized(item.name)));
}

export function checkDialog(actor,item,publish,traitKey,fatigue=false) {
  if(item && !checkTypes.has(item.type)) return;
  if(fatigue) traitKey="sta";
  const carried=burden(actor);
  const state=condition(actor);
  const ability=item?.type==="ability";
  const data=item?.system;
  const direct=!item && Object.hasOwn(traits,traitKey);
  const title=fatigue ? "Fatigue test" : direct ? traits[traitKey] : item?.name || "General roll";
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check";
  dialog.innerHTML=`<form>
    <h2></h2>
    <label>Die<select name="mode"><option>Simple</option><option>Quality</option><option>Stress</option></select></label>
    <label>Characteristic<select name="trait"><option value="">None</option></select></label>
    <label>Talent power<select name="power"></select></label>
    <label>Untrained attempt<select name="training"><option value="">None</option><option>Talent</option><option>Skill</option></select></label>
    <label><input type="checkbox" name="specialty"> <span></span></label>
    <label><input type="checkbox" name="movement"><span>Free, fast movement</span></label>
    <label><input type="checkbox" name="effort" checked><span>Physical or mental effort</span></label>
    <div role="status" class="arm4-blocked"></div>
    <div class="arm4-effects"></div>
    <label>Modifier<input name="modifier" type="number" value="0" required></label>
    <label>Ease Factor<input name="ease" type="number" placeholder="Optional"></label>
    <label><span>Confidence</span><input name="stake" type="number" min="0" value="0" required></label>
    <label>Base botch dice<input name="pool" type="number" value="1" min="0" max="97" required></label>
    <small></small>
    <footer><button type="button">Cancel</button><button type="submit">Roll</button></footer>
  </form>`;
  const form=dialog.querySelector("form"), f=form.elements;
  const power=talentPower(item);
  f.power.parentElement.hidden=power===null;
  for(const name of ["None",...realms]) f.power.add(new Option(name,name,false,name===power));
  const influence=()=>auraEffect(actor,power===null?"None":f.power.value);
  const addedDice=()=>influence().extra+spellSum(actor,"extraDice")+(ability&&normalized(item.name)==="swim"?spellSum(actor,"swimDice"):0);
  const {confidence,current}=actor.system;
  const available=current>=0 && current<=confidence ? current : 0;
  f.stake.max=available;
  f.stake.previousElementSibling.textContent="Confidence ("+available+"/"+confidence+")";
  f.stake.title="Commit up to your current score. Each point adds +1 before the roll.";
  const score=direct ? actor.system.traits[traitKey].score : Number(data?.score||0);
  form.querySelector("h2").textContent=title+(item || direct?" ("+signed(score)+")":"");
  for(const [key,label] of Object.entries(traits)) {
    const option=new Option(label+" "+signed(actor.system.traits[key].score),key);
    option.selected=direct ? key===traitKey : ability && data.characteristic===label;
    f.trait.add(option);
  }
  f.trait.parentElement.hidden=direct || (!!item && !ability);
  f.training.parentElement.hidden=direct || !!item;
  if(fatigue){
    f.mode.value="Stress";
    f.ease.value="6";
  }
  function defaultMovement(){
    f.movement.checked=fatigue || movementCheck(f.trait.value,item);
  }
  defaultMovement();
  f.movement.parentElement.hidden=fatigue || !carried.enc || (!!item && !ability);
  f.movement.nextElementSibling.textContent+=" (ENC "+carried.enc+")";
  f.specialty.parentElement.hidden=!ability || !data.specialty?.trim();
  f.specialty.nextElementSibling.textContent=(data?.specialty||"")+" (+1)";
  const panel=form.querySelector(".arm4-effects");
  const describe=list=>list.map(b=>b.label+" "+signed(b.value)).join(" · ");
  const active=document.createElement("div");
  panel.append(active);
  const conditions=[];
  for(const {name,effects} of rollEffects(actor,item,"").optional.values()){
    if(normalized(name)==="aging") continue;
    const label=document.createElement("label"), box=document.createElement("input");
    box.type="checkbox";
    if(fatigue && normalized(name)==="fatigue") box.checked=true;
    const detail=document.createElement("span");
    detail.textContent=name+" · "+describe(effects);
    label.append(box,detail);
    panel.append(label);
    conditions.push({box,effects});
  }
  if(item?.type!=="reputation") for(const a of actor.flags?.["arm4-atelier"]?.aging?.afflictions??[]){
    if(!a.score) continue;
    const label=document.createElement("label"),box=document.createElement("input"),detail=document.createElement("span");
    box.type="checkbox";
    detail.textContent=a.name+(a.score>=6?" · Crippling":" · −"+a.score);
    label.append(box,detail);
    panel.append(label);
    conditions.push({box,crippling:a.score>=6,effects:a.score>=6?[]:[{label:a.name,value:-a.score}]});
  }
  const crippled=()=>conditions.some(c=>c.crippling && c.box.checked);
  function isAction(){
    if(item) return item.type!=="reputation";
    return !!(direct || f.trait.value || f.training.value || f.movement.checked ||
      conditions.some(c=>c.box.checked));
  }
  function applied(){
    const effects=rollEffects(actor,item,f.trait.value).automatic.concat(
      conditions.filter(c=>c.box.checked).flatMap(c=>c.effects));
    if(f.movement.checked) effects.push(...spellBonuses(actor,"motion"));
    if(f.movement.checked && carried.enc) effects.push({label:"Encumbrance",value:carried.enc});
    effects.push(...conditionEffects(actor,{action:isAction(),effort:fatigue || f.effort.checked}));
    if(f.trait.value==="per"){
      const armor=wornArmor(actor);
      if(armor.perception) effects.push({label:armor.name+" · helmet",value:armor.perception});
    }
    effects.push(...influence().parts);
    return effects;
  }
  function update(event){
    if(event?.target===f.trait) defaultMovement();
    const action=isAction();
    f.effort.parentElement.hidden=!state.wounds || fatigue || !action || !!state.blocked;
    const blocked=crippled() || (action && !!state.blocked);
    form.querySelector("[type=submit]").disabled=blocked;
    form.querySelector(".arm4-blocked").textContent=crippled()?"Crippling affliction · This action is impossible.":
      actor.system.decrepitude>=10 && action?"Died of old age.":blocked ?
      state.blocked+" · No actions possible. Use a plain die for recovery rolls.":"";
    const effects=applied();
    active.textContent=effects.length?"Applied · "+describe(effects):"";
    if(f.mode.value==="Stress" && addedDice()) active.textContent+=" · Extra botch dice "+addedDice();
    panel.hidden=!effects.length && !conditions.length;
    const untrained=f.training.value;
    if(untrained) f.mode.value="Stress";
    const eligible=f.mode.value==="Stress" && item?.type!=="reputation" && !state.blocked;
    f.stake.parentElement.hidden=!eligible;
    f.stake.disabled=!eligible || !available;
    if(f.stake.disabled) f.stake.value="0";
    f.mode.disabled=fatigue || !!untrained;
    f.pool.disabled=f.pool.parentElement.hidden=f.mode.value!=="Stress";
    form.querySelector("small").textContent=eligible && current>confidence ?
      "Current Score exceeds permanent Confidence. Correct the sheet to use points." :
      eligible && f.stake.valueAsNumber>0 && f.ease.value==="" ?
      "No Ease Factor. Resolve Confidence manually after comparison unless you botch." : untrained ?
      (untrained==="Skill"?"−3 to the roll · ":"Ordinary Talents only · ")+"3 extra botch dice" :
      "Leave Ease Factor blank to compare totals.";
  }
  form.onchange=update;
  f.stake.oninput=update;
  f.ease.oninput=update;
  update();
  form.querySelector("button").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  form.onsubmit=async event=>{
    event.preventDefault();
    if(crippled() || (isAction() && condition(actor).blocked)) return;
    const bonuses=[];
    if(item) bonuses.push({label:"Score",value:score});
    const key=f.trait.value;
    if(key) bonuses.push({label:traits[key],value:actor.system.traits[key].score});
    bonuses.push(...applied());
    if(f.specialty.checked) bonuses.push({label:"Specialty",value:1});
    if(f.training.value==="Skill") bonuses.push({label:"Untrained",value:-3});
    if(f.modifier.valueAsNumber) bonuses.push({label:"Modifier",value:f.modifier.valueAsNumber});
    const options={mode:f.mode.value,bonuses,ease:f.ease.value===""?null:f.ease.valueAsNumber,
      botchDice:f.pool.disabled?0:f.pool.valueAsNumber+(f.training.value?3:0)+addedDice()};
    const label=item || fatigue ? title:f.training.value?"Untrained "+f.training.value:traits[key]||title;
    const points=f.stake.disabled?0:f.stake.valueAsNumber;
    const changed=()=>actor.system.current!==current || actor.system.confidence!==confidence;
    dialog.close();
    try {
      if(points && changed()) throw new Error("Confidence changed. Reopen the roll dialog.");
      let next;
      await publish(async d10=>{
        const result=await confidenceCheck(options,d10,points,{confidence,current});
        next=result.confidence;
        return resultCard(label,result);
      });
      if(next && (next.current!==current || next.confidence!==confidence)){
        if(changed()) throw new Error("Confidence changed during the roll. Reconcile this result manually.");
        await actor.update({"system.confidence":next.confidence,"system.current":next.current});
      }
    } catch(error) {
      console.error(error);
      if(globalThis.ui?.notifications) ui.notifications.error(error.message);
      else alert(error.message);
    }
  };
  document.body.append(dialog);
  dialog.showModal();
}

export async function postCheck(actor,build) {
  const mode=game.settings.get("core","messageMode");
  const rolls=[];
  const card=await build(async()=>{
    const roll=await new foundry.dice.Roll("1d10").evaluate({allowInteractive:mode!=="blind"});
    rolls.push(roll);
    return roll.total;
  });
  const Message=foundry.utils.getDocumentClass("ChatMessage");
  const message=new Message({speaker:Message.getSpeaker({actor}),author:game.user.id,
    content:card.outerHTML,rolls,sound:rolls.length?CONFIG.sounds.dice:null,
    flags:card.casting && mode!=="blind"?{"arm4-atelier":{casting:card.casting}}:{}});
  if(card.secret)message.updateSource({whisper:[game.user.id]});
  else message.applyMode(mode);
  const posted=await Message.create(message);
  if(!posted) throw new Error("Message cancelled. Actor unchanged.");
  return posted;
}
