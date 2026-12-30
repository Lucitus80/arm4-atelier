import {talismanOptions} from "./device-state.mjs";
import {certamenSummary,checkVictorySpell,victoryPatch} from "./certamen.mjs";
import {twilightSummary,twDefect,spellBotch} from "./twilight.mjs";
import {endSpell} from "./spell-effects.mjs";
import {spellBonuses,spellSum,sustainedSpells} from "./spell-state.mjs";
import {targetControls,checkTargets,aimAt} from "./targets.mjs";
import {visStock,visSummary,visPlan,castDice} from "./vis.mjs";
import {castingControls} from "./casting-controls.mjs";
import {wornArmor} from "./armor.mjs";
import {auraEffect,realmItem} from "./aura.mjs";
import {parmaState,penetration} from "./resistance.mjs";
import {techniques,forms,traits,fatigue as fatigueLevels} from "./layout.mjs";
import {rollEffects,condition,conditionEffects,burden,resolveCheck,confidenceCheck,resultCard} from "./rolls.mjs";
import {recoveryState} from "./recovery.mjs";

// ArM4 pp. 68–71, 75–77, 265. Casting uses working Art scores, never XP.
const voiceMods={Booming:1,Firm:0,Soft:-5,None:-10};
const gestureMods={Vigorous:1,Bold:0,Subtle:-2,None:-5};
const allArts=[...techniques,...forms];
const simpleName=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function parseArts(text=""){
  const words=simpleName(text).split(/[^a-z]+/);
  return allArts.filter(a=>words.includes(simpleName(a)));
}
const elementalArts=["Aquam","Auram","Ignem","Terram"];
export function affinityParts(actor,arts,formulaic=false){
  const elemental=realmItem(actor,"virtue","Elementalist");
  const parts=[],seen=new Set();
  for(const item of Array.from(actor.items??[])){
    if(item.type!=="ability")continue;
    const match=simpleName(item.name).match(/^affinity(?: with)?\s*[:(]?\s*(\w+)\)?$/);
    if(!match||seen.has(match[1]))continue;
    const key=match[1],score=Number(item.system.score)||0;
    seen.add(key);
    if(key==="elements"){
      if(arts.some(k=>elementalArts.includes(k)))parts.push({label:item.name,value:score});
      else if(elemental&&formulaic)parts.push({label:"Elementalist",value:-score});
    }else if(!elemental&&arts.some(k=>k&&simpleName(k)===key))parts.push({label:item.name,value:score});
  }
  if(elemental&&!seen.has("elements")){
    const value=arts.some(k=>elementalArts.includes(k))?1:formulaic?-1:0;
    if(value)parts.push({label:"Elementalist",value});
  }
  return parts;
}
function castingRestriction(actor,o){
  const arts=[o.technique,o.form,...(o.requisites??[])];
  if(o.kind==="Ritual"&&realmItem(actor,"virtue","Elementalist")&&!arts.some(k=>elementalArts.includes(k)))return "Elementalist · Ritual must involve an element.";
  if(o.kind==="Ritual"&&o.nativeRitual&&realmItem(actor,"flaw","Unstructured Caster"))return "Unstructured Caster cannot learn ritual spells.";
  return "";
}
function comparisonSpell(actor,o){
  if(!o.analogue)return null;
  const item=Array.from(actor.items??[]).find(i=>i.type==="spell"&&i.id===o.analogue);
  if(!item||item.system.ritual==="Yes"||!(item.system.level>0)||o.kind!=="Spontaneous"||o.fast)
    throw new Error("Choose a known formulaic spell for unhurried spontaneous magic.");
  return item;
}
export function castingBase(actor,o){
  const {arts}=actor.system;
  if(actor.type!=="magus" || !arts) throw new Error("Hermetic magic requires a Magus.");
  if(!techniques.includes(o.technique) || !forms.includes(o.form)) throw new Error("Select a Technique and a Form.");
  const parts=[];
  const add=(label,value)=>parts.push({label,value});
  for(const [primary,group] of [[o.technique,techniques],[o.form,forms]]){
    const choices=[primary,...(o.requisites??[]).filter(a=>group.includes(a))];
    const effective=k=>twDefect(actor,k)===1?Math.floor(arts[k].score/2):arts[k].score;
    const lowest=choices.reduce((a,b)=>effective(b)<effective(a)?b:a);
    add(lowest===primary?primary:primary+" limited by "+lowest,effective(lowest));
  }
  const key=o.kind==="Spontaneous"?"int":"sta";
  add(traits[key],actor.system.traits[key].score);
  parts.push(...rollEffects(actor,null,key).automatic,...conditionEffects(actor));
  const ritual=o.kind==="Ritual";
  const gesture=ritual?"Bold":o.gesture??"Bold";
  parts.push(...spellBonuses(actor,"aegis"));
  const voice=spellSum(actor,"silent")?"None":ritual?"Firm":o.voice??"Firm";
  if(gesture!=="None") add("Encumbrance",burden(actor).enc);
  if(gestureMods[gesture] && !realmItem(actor,"virtue","Subtle Magic")) add(gesture+" gestures",gestureMods[gesture]);
  const voiceMod=realmItem(actor,"virtue","Silent Magic")?0:realmItem(actor,"virtue","Quiet Magic")?(voice==="None"?-5:0):voiceMods[voice];
  if(voice!=="None") parts.push(...spellBonuses(actor,"spoken"));
  if(voiceMod) add(voice+" voice",voiceMod);
  if(o.usableBoost) add("Raw vis",5*o.usableBoost);
  parts.push(...affinityParts(actor,[o.technique,o.form,...(o.requisites??[])],o.kind==="Formulaic"));
  const poor=realmItem(actor,"flaw","Poor Formulaic Magic");
  if(poor&&o.kind==="Formulaic")add(poor.name,-Math.abs(Number(poor.system.value)||0));
  const model=comparisonSpell(actor,o);
  if(model)add("Similar spell · "+model.name,Math.ceil(model.system.level/5));
  if(o.fast) add("Fast casting",-5);
  if(o.copies>1) add("Multiple casting",-o.copies);
  if(ritual || o.care){
    const concentration=Array.from(actor.items??[]).find(i=>i.type==="ability" && i.name.trim().toLowerCase()==="concentration");
    add("Concentration",Number(concentration?.system.score)||0);
    if(concentration) parts.push(...rollEffects(actor,concentration,"").automatic);
  }
  if(Number.isInteger(o.attunement)){
    const att=talismanOptions(actor).find(e=>e.index===o.attunement);
    if(att) add(att.label,att.bonus);
  }
  if(o.focus) add("Spell focus",o.focus);
  parts.push(...auraEffect(actor).parts);
  if(o.modifier) add("Modifier",o.modifier);
  const personal=!!(o.reach&&o.reach!=="Personal"&&realmItem(actor,"flaw","Personal Magic"));
  const major=[o.technique,o.form,...(o.requisites??[])].some(a=>twDefect(actor,a)===2);
  const base=parts.reduce((sum,b)=>sum+b.value,0);
  const divide=(major?2:1)*(personal?2:1);
  return {parts,major,personal,divide,base:Math.floor(base/divide)};
}

export function castingPreview(actor,technique="Creo",form="Ignem"){
  const options=(list,key)=>list.map(name=>({name,selected:name===key,score:actor.system.arts[name].score}));
  const totals=["Spontaneous","Formulaic","Ritual"].map(kind=>({kind,value:castingBase(actor,{kind,technique,form}).base}));
  return {certamen:certamenSummary(actor),twilight:twilightSummary(actor),techniques:options(techniques,technique),forms:options(forms,form),totals,vis:visSummary(visStock(actor)),parma:parmaState(actor).summary};
}
export function refreshCasting(root,actor){
  const tech=root.querySelector("[data-cast-art=technique]"),form=root.querySelector("[data-cast-art=form]");
  if(!tech || !form) return;
  const data=castingPreview(actor,tech.value,form.value);
  root.querySelector("[data-parma]").textContent=data.parma;
  root.querySelector("[data-vis]").textContent=data.vis;
  root.querySelector("[data-twilight]").textContent=data.twilight;
  root.querySelector("[data-certamen]").textContent=data.certamen;
  for(const t of data.totals) root.querySelector('[data-base="'+t.kind+'"]').textContent=t.value;
  for(const select of [tech,form]) for(const opt of select.options) opt.textContent=opt.value+" "+actor.system.arts[opt.value].score;
  return [tech.value,form.value];
}
export function ritualCost(level){
  const pawns=Math.ceil(level/5);
  return {pawns,minutes:pawns*15};
}
function abilityParts(actor,name){
  const item=realmItem(actor,"ability",name);
  const effects=rollEffects(actor,item??{type:"ability",name,system:{}},"").automatic;
  return [{label:name,value:Number(item?.system.score)||0},...effects];
}
export function fastDefense(level,penetration){
  if(penetration!=null) return level>0 && level*2>=penetration?"Spell warded off":"Spell penetrates";
  return level>=25?"All attacks":level>=20?"All known attacks":level>=15?"Up to three known attacks":level>=10?"One attack":"No protection";
}
export function targetingEase(o){
  return 3+(o.motion??0)+(o.cover?3:0)+(o.distance??0)-(o.size??0);
}
export async function castSpell(actor,o,d10){
  const state=condition(actor);
  if(spellSum(actor,"noCasting"))throw new Error("Blessing of Childlike Bliss · Cannot cast.");
  if(state.blocked) throw new Error(state.blocked+" · Cannot cast.");
  const {kind,level}=o;
  const spontaneous=kind==="Spontaneous",ritual=kind==="Ritual";
  if(!spontaneous && !ritual && kind!=="Formulaic") throw new Error("Unknown casting method.");
  if(!(spontaneous && level==null) && (!Number.isSafeInteger(level)||level<1)) throw new Error("Enter a positive spell level.");
  const invalid=castingRestriction(actor,o)||checkTargets(o)||checkVictorySpell(actor,o);
  if(invalid) throw new Error(invalid);
  const model=comparisonSpell(actor,o);
  if(model&&!o.difference)throw new Error("Identify the single difference.");
  const sustained=sustainedSpells(actor).find(e=>e.id===o.sustaining);
  if(o.sustaining&&!sustained)throw new Error("Maintained spell no longer available.");
  const plan=visPlan(actor,o);
  if(plan.waste && !o.acceptWaste) throw new Error("Confirm the excess vis before casting.");
  const copies=o.copies??1;
  const notes=[],checks=[],patch={},attacks=[];
  let loss=0,result=null,achieved=0,bodyCost=0,pain=0;
  let urge=actor.flags?.["arm4-atelier"]?.addiction;
  const addicted=realmItem(actor,"flaw","Magic Addiction");
  const linked=spontaneous&&o.spend&&realmItem(actor,"virtue","Life-Linked Spontaneous Magic");
  const chaotic=spontaneous&&realmItem(actor,"flaw","Chaotic Magic");
  if(o.victory){
    Object.assign(patch,victoryPatch(actor));
    notes.push("Certámen · Victory spell spent. Ignore Parma, retain Form resistance.");
  }
  if(plan.total) patch["flags.arm4-atelier.vis"]=plan.next;
  if(plan.summary) notes.push(plan.summary);
  function finish(){
    if(loss||bodyCost||pain){
      const s=patch["flags.arm4-atelier.recovery"]??recoveryState(actor);
      if(bodyCost){
        if(s.body+bodyCost>5)s.dead=true;
        Object.assign(s,{body:Math.min(5,s.body+bodyCost),days:0,total:null,stable:false,aid:0,decline:0,crisis:false});
        patch["system.body"]=s.body;
        notes.push("Life-linked · Body −"+bodyCost+(s.dead?" · Fatal result":s.body===5?" · Incapacitated":""));
      }
      if(pain){
        const levels=Math.min(5,(s.pain??0)+pain);
        s.pain=levels;s.painRest=0;
        notes.push("Painful Magic · "+levels+" pain level(s) · Recover with rest");
      }
      const overflow=Math.max(0,s.fatigue+loss-5);
      s.fatigue=Math.min(5,s.fatigue+loss);
      if(loss)s.rest=overflow?-60*overflow:0;
      patch["system.fatigue"]=s.fatigue;
      patch["flags.arm4-atelier.recovery"]=s;
      if(s.fatigue===5&&addicted)patch["flags.arm4-atelier.addiction"]=null;
      if(loss)notes.push("Fatigue −"+loss+" · "+fatigueLevels[s.fatigue]+(overflow?" · Extra hours unconscious "+overflow:""));
    }else notes.push("No Fatigue lost");
    return {result:result??checks.at(-1)?.result,achieved,loss,notes,patch,checks,attacks,attack:attacks[0]??null};
  }
  async function check(title,key,skill,ease,extra=[],mode="Stress"){
    const bonuses=[{label:traits[key],value:actor.system.traits[key].score},...rollEffects(actor,null,key).automatic,
      ...abilityParts(actor,skill),...conditionEffects(actor),...extra];
    if(key==="per" && wornArmor(actor).perception) bonuses.push({label:"Helmet",value:wornArmor(actor).perception});
    if(skill==="Concentration" && (o.mastered||title==="Maintain another spell"&&sustained?.mastered)) bonuses.push({label:"Mastery",value:1});
    const r=await resolveCheck({mode,ease,bonuses,botchDice:(o.pool??1)+spellSum(actor,"extraDice")},d10);
    if(title.endsWith("Targeting")&&r.dice[0]===0&&
      (realmItem(actor,"flaw","Clumsy Magic")||actor.flags?.["arm4-atelier"]?.twilight?.marks?.includes("Clumsy Magic"))){
      r.botches=Math.max(1,r.botches);r.success=false;notes.push("Clumsy Magic · Automatic targeting botch.");
    }
    checks.push({title,result:r});
    return r;
  }
  if(o.reach) notes.push([o.reach,o.lasting,o.area,...(o.recipients??[]).map(t=>t.name+(t.paces!=null?" ("+t.paces+" paces)":""))].join(" · "));
  if(o.maintain){
    const c=await check("Maintain another spell","int","Concentration",15,o.same?[{label:"Same spell or target",value:3}]:[]);
    if(!c.success){
      if(c.botches){
        loss++;
        if(sustained)Object.assign(patch,endSpell(actor,"End",sustained.id).patch);
      }
      notes.push(c.botches?"Both spells lost.":"Second spell lost. First spell maintained.");
      return finish();
    }
  }
  if(copies>1){
    const gate=await check("Multiple casting","int","Finesse",10,[{label:"Copies",value:-copies}]);
    if(!gate.success){notes.push("Action wasted · No copies cast.");return finish();}
  }
  let late=false;
  if(o.fast){
    if(o.recognize){
      const r=await check("Recognize spell","per","Awareness",9,o.recognize==="Hermetic"?abilityParts(actor,"Magic Theory"):[]);
      if(!r.success) notes.push("Form unknown · Defense relies on a guess. Storyguide must confirm the match.");
    }
    const speed=await check("Fast-cast speed","qik","Finesse",o.speed,[{label:"Encumbrance",value:burden(actor).enc}]);
    late=!speed.success;
    if(late){
      notes.push("Incoming attack acts first · No timely defense.");
      if(!o.continueLate) return finish();
    }
  }
  if(model){
    const comparison=o.disturbed?await check("Contemplation","int","Concentration",6):null;
    notes.push(model.name+" · "+o.difference+(comparison&&!comparison.success?" · No similarity bonus":" · Similar spell +"+Math.ceil(model.system.level/5)));
    if(comparison?.botches)loss++;
    if(comparison&&!comparison.success)o={...o,analogue:""};
    if(actor.system.fatigue+loss>=5){notes.push("Unconscious before casting.");return finish();}
  }
  let interrupted=false;
  for(let round=1;round<=o.drawing&&!interrupted;round++){
    const c=await check("Trace ring · Round "+round,"int","Concentration",6);
    interrupted=!c.success;
    if(c.botches) loss++;
  }
  if(!interrupted && (o.distraction || late)){
    const c=await check("Distraction","int","Concentration",o.distraction||6);
    interrupted=!c.success;
    if(c.botches) loss++;
  }
  const dice=castDice(actor,o,plan,interrupted);
  const divisor=o.spend?2:5;
  let remaining=plan.effective;
  for(let i=0;i<copies;i++){
    const label=copies>1?"Copy "+(i+1)+" · ":"";
    const paid=Math.min(remaining,plan.per);
    remaining-=paid;
    const failed=interrupted || paid<plan.cost || o.missingFocus;
    const {parts,major,personal,divide}=castingBase(actor,{...o,usableBoost:Math.max(0,paid-plan.cost)});
    const target=spontaneous?(level??1)*divisor:o.text?level:level-10;
    result=await confidenceCheck({mode:dice.mode,ease:target*divide,bonuses:parts,botchDice:dice.pool},d10,
      dice.mode==="Stress" && !failed && !o.text?o.stake??0:0,actor.system);
    if(divide>1){
      const adjusted=Math.floor(result.total/divide);
      result.bonuses.push({label:[major&&"Major Magical Deficiency",personal&&"Personal Magic"].filter(Boolean).join(" · "),value:adjusted-result.total});
      result.total=adjusted;result.ease=target;
    }
    if(result.confidence){
      patch["system.confidence"]=result.confidence.confidence;
      patch["system.current"]=result.confidence.current;
    }
    if(o.broken){
      result.botches=Math.max(1,result.botches);
      result.success=false;
      notes.push("Ring broken before completion · Automatic botch.");
    }
    if(o.text){
      loss+=Math.max(0,Math.ceil((level-result.total)/5));
      const unconscious=actor.system.fatigue+loss>=5;
      if(unconscious && !result.danger){
        for(let j=0;j<dice.pool;j++) result.checks.push((await d10())%10);
        result.botches=result.checks.filter(n=>!n).length;
        result.forcedBotch=true;
      }
      result.success=!unconscious && !result.botches;
      result.ease=null;
    }else loss+=spontaneous?Number(!!o.spend):Number(ritual)+Number(failed||result.botches>0||result.total<=level);
    if(failed) result.success=false;
    checks.push({title:label+kind,result});
    const raw=spontaneous?Math.max(0,Math.floor(result.total/divisor)):level;
    achieved=failed||result.botches||(!spontaneous&&!result.success)?0:o.care?Math.min(raw,level):raw;
    if(linked&&!failed&&raw<level){
      bodyCost=Math.ceil((level-raw)/5);
      if(!result.botches&&actor.system.body+bodyCost<5&&actor.system.fatigue+loss<5){
        achieved=level;result.success=true;
      }else{achieved=0;result.success=false;}
    }
    if(achieved&&realmItem(actor,"flaw","Painful Magic"))pain++;
    if(addicted){
      const required=result.botches?(level??Math.max(1,raw)):spontaneous?achieved:level;
      const addiction=dice.mode==="Stress"?await check(label+"Magic Addiction","int","Concentration",Math.ceil(required/2)):null;
      if(addiction?.botches)loss++;
      urge=urge?.compelled||addiction&&!addiction.success?{level:Math.max(1,required),compelled:!!(urge?.compelled||addiction?.botches)}:null;
      patch["flags.arm4-atelier.addiction"]=urge;
      if(urge)notes.push("Magic Addiction · Cast again "+(urge.compelled?"until unconscious":"now")+" · Formulaic "+urge.level+"+ or fatiguing spontaneous magic.");
    }
    if(result.botches){
      await spellBotch(actor,{checks,notes,patch},d10,result.botches,label+(o.spellName||kind)+" · "+o.technique+" "+o.form);
      notes.push("Open Wizard’s Twilight to resolve the botch.");
      if(patch["flags.arm4-atelier.twilight"]?.points>=24) break;
    }
    else if(failed) notes.push(label+"Casting failed · "+(interrupted?"Concentration broken":o.missingFocus?"Required focus absent":"Insufficient effective vis"));
    else if(spontaneous) notes.push("Casting total "+result.total+" ÷ "+divisor+" · Level "+achieved+" · "+
      (!achieved?"No effect":result.success?"Effect level reached":"A lesser effect may be possible"));
    else notes.push(label+"Spell level "+level+" · "+(result.success?"Cast successfully":"Casting failed"));
    if(chaotic&&!failed&&!result.botches&&Math.abs(raw-level)>5){
      notes.push("Chaotic Magic · Uncontrolled effect · Storyguide determines the outcome.");
      continue;
    }
    if(o.fast && !late && achieved>0) notes.push("Fast defense · "+fastDefense(achieved,o.incoming)+" · Requires an appropriate effect.");
    if(!achieved) continue;
    const selected=o.recipients??[];
    const recipients=selected.length && copies>1 && ["Small","Individual"].includes(o.area)?[selected[i%selected.length]]:selected;
    if(o.aim){
      const bonuses=[{label:"Aiming",value:o.aimBonus??0}];
      if(copies>1) bonuses.push({label:"Separate targets",value:-(o.targets??1)});
      const aim=await check(label+"Targeting","per","Finesse",targetingEase(aimAt(o,recipients[0])),bonuses,o.aimMode);
      if(!aim.success){notes.push(label+"Miss · Spell takes effect off target.");continue;}
    }
    const attack={...penetration(actor,o,result.total),mastered:!!o.mastered,victory:!!o.victory,personal:!!o.personal,copy:copies>1?i+1:null,
      level:achieved,casterKey:actor.uuid??actor.id,recipients,reach:o.reach,area:o.area,lasting:o.lasting,spellName:o.spellName};
    if(copies>1 && recipients.length) notes.push(label+recipients.map(t=>t.name).join(", "));
    if(o.spellName==="The Gift of Vigor") Object.assign(attack,{sourceFatigue:actor.system.fatigue,castingLoss:loss});
    if(o.spellName==="Coerce the Spirits of the Night") attack.leadership=[...abilityParts(actor,"Leadership"),
      ...rollEffects(actor,null,"com").automatic].reduce((v,b)=>v+b.value,actor.system.traits.com?.score??0);
    if(o.lasting==="Concentration"){
      attack.castId=globalThis.foundry?.utils?.randomID?.()??crypto.randomUUID();
      const pending=patch["flags.arm4-atelier.sustained"]??=sustainedSpells(actor).slice();
      pending.push({id:attack.castId,name:(o.spellName||kind)+" · "+o.technique+" "+o.form+(attack.copy?" #"+attack.copy:""),
        duration:"Concentration",mastered:attack.mastered,recipients:recipients.map(t=>t.name)});
      notes.push("Maintaining · Check distractions in Spell Effects.");
    }
    attacks.push(attack);
    if(attack.personal) notes.push(label+"Personal range · Bypasses Magic Resistance.");
    else notes.push(label+"Penetration "+attack.total+" · Casting "+attack.roll+(attack.weak?" (Weak Magic, halved)":"")+" · Ability and modifiers "+attack.bonus+" · Resist with "+o.form);
    if(attack.natural) notes.push("Natural Resistance · "+attack.natural);
    if(attack.weak) notes.push("Weak Magic · +3 to natural resistance.");
  }
  return finish();
}

export function castingDialog(actor,spell,publish,selection=[],others){
  if(actor.type!=="magus" || (spell && spell.type!=="spell")) return;
  const s=spell?.system??{};
  const spontaneous=!spell,ritual=!spontaneous && (s.ritual==="Yes" || !!realmItem(actor,"flaw","Unstructured Caster"));
  const kind=spontaneous?"Spontaneous":ritual?"Ritual":"Formulaic";
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-recovery arm4-casting arm4-spell";
  dialog.innerHTML=`<form>
    <h2></h2>
    <section>
    <div class="casting-pair">
      <label>Technique<select name="technique" required></select></label>
      <label>Form<select name="artForm" required></select></label>
    </div>
    <label hidden>Talisman in hand<select name="attunement"><option value="">None</option></select></label>
    <label hidden><input type="checkbox" name="victory"><span></span></label>
    <label><span>Spell level</span><input name="level" type="number" min="1"></label>
    <label><input name="spend" type="checkbox"><span>Expend one Fatigue · divide by 2</span></label>
    <label>Die<select name="mode"><option>Simple</option><option>Stress</option></select></label>
    <label>Base botch dice<input name="pool" type="number" min="0" max="100" required value="1"></label>
    <label>Confidence<input name="stake" type="number" min="0" required value="0"></label>
    <label><input name="focus" type="checkbox"><span></span></label>
    <details><summary>Requisites &amp; casting conditions</summary>
      <small></small>
      <div class="requisite-list"></div>
      <label>Voice<select name="voice"></select></label>
      <label>Gestures<select name="gesture"></select></label>
    </details>
    </section><section>
    <div data-options></div>
    <label>Other modifier<input name="modifier" type="number" required value="0"></label>
    <details data-recipients></details>
    <label>Penetration modifier<input name="penModifier" type="number" required value="0"></label>
    </section><div class="arm4-effects" aria-live="polite"></div>
    <div class="status"></div>
    <footer><button type="button">Cancel</button><button type="submit">Cast</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements;
  for(const t of talismanOptions(actor)){f.attunement.parentElement.hidden=false;f.attunement.add(new Option(t.label,t.index));}
  const prize=actor.flags?.["arm4-atelier"]?.certamen?.prize;
  if(prize){
    f.victory.parentElement.hidden=false;
    f.victory.nextElementSibling.textContent="Use Certámen victory spell · "+prize.technique+" "+prize.form+" → "+prize.name;
  }
  form.querySelector("h2").textContent=kind+" · "+(spell?.name??"Magic");
  for(const [input,group,key] of [[f.technique,techniques,spontaneous?selection[0]:s.technique],[f.artForm,forms,spontaneous?selection[1]:s.form]]){
    if(!key) input.add(new Option("Choose…",""));
    for(const a of group) input.add(new Option(a+" "+actor.system.arts[a].score,a,false,a===key));
    input.disabled=!!key && !spontaneous;
  }
  for(const [input,mods,standard] of [[f.voice,voiceMods,"Firm"],[f.gesture,gestureMods,"Bold"]]){
    for(const [name,value] of Object.entries(mods)) input.add(new Option(name+" ("+value+")",name,false,name===standard));
    input.parentElement.hidden=ritual;
  }
  const fixed=parseArts(s.requisites);
  const optional=parseArts(s.castingRequisites);
  const boxes=allArts.map(a=>{
    const label=document.createElement("label"),box=document.createElement("input");
    box.type="checkbox";box.value=a;box.checked=box.disabled=fixed.includes(a);
    label.append(box,a+(optional.includes(a)?" *":""));
    form.querySelector(".requisite-list").append(label);
    return box;
  });
  form.querySelector("details small").textContent=[
    s.requisites && "Required · "+s.requisites,s.castingRequisites && "Casting (*) · "+s.castingRequisites,
    "Select any other applicable Arts. The lowest score in each group counts."
  ].filter(Boolean).join(" ");
  form.querySelector("details").open=!!(s.requisites || s.castingRequisites);
  f.level.required=!spontaneous;
  f.level.value=s.level??"";
  f.level.readOnly=!!s.level;
  if(spontaneous){
    f.level.previousElementSibling.textContent="Desired level";
    f.level.placeholder="Optional";
  }
  f.spend.parentElement.hidden=!spontaneous;
  f.stake.max=actor.system.current;
  f.focus.parentElement.hidden=!Number(s.focusBonus);
  f.focus.nextElementSibling.textContent=(s.focus||"Spell focus")+" ("+s.focusBonus+")";
  const readControls=castingControls(form,actor,s,kind);
  const readTargets=targetControls(form,actor,spell,others);
  function update(){
    const {o,plan,dice,error}=readControls();
    f.pool.disabled=f.pool.parentElement.hidden=o.mode!=="Stress"&&!o.disturbed&&!o.fast&&!o.maintain&&!o.distraction&&!o.aim&&o.copies===1;
    f.stake.disabled=f.stake.parentElement.hidden=o.mode!=="Stress"||o.text||o.copies>1||actor.system.current<=0||actor.system.current>actor.system.confidence;
    if(f.stake.disabled) f.stake.value="0";
    o.attunement=f.attunement.value===""?null:Number(f.attunement.value);
    o.victory=f.victory.checked;
    const targetError=readTargets(o)||checkVictorySpell(actor,o);
    f.penModifier.disabled=f.penModifier.parentElement.hidden=o.personal;
    Object.assign(o,{stake:f.stake.valueAsNumber,focus:!f.focus.disabled&&f.focus.checked?Number(s.focusBonus):0,
      modifier:f.modifier.valueAsNumber,voice:f.voice.value,gesture:f.gesture.value,
      penModifier:o.personal?0:f.penModifier.valueAsNumber,natural:s.resistance,requisites:boxes.filter(b=>b.checked).map(b=>b.value)});
    o.nativeRitual=s.ritual==="Yes";
    const blocked=condition(actor).blocked||castingRestriction(actor,o)||(spellSum(actor,"noCasting")?"Blessing of Childlike Bliss":"");
    const valid=o.technique && o.form && form.checkValidity() && dice;
    const submit=form.querySelector("[type=submit]");
    submit.disabled=!!blocked || !valid || !!error || !!targetError;
    const box=form.querySelector(".arm4-effects");
    box.textContent="";
    if(valid){
      const {parts,base,major,personal,divide}=castingBase(actor,o);
      const line=document.createElement("strong");
      line.textContent=(o.mastered?"Mastered · ":"")+"Casting total · "+o.mode+" die "+(base+o.stake>=0?"+ ":"− ")+Math.abs(base+o.stake);
      if(divide>1)line.textContent=[major&&"Major Magical Deficiency",personal&&"Personal Magic"].filter(Boolean).join(" · ")+" · Divide total including die by "+divide;
      box.append(line,document.createElement("br"),parts.map(b=>b.label+" "+b.value).join(" · ")+(o.stake?" · Confidence +"+o.stake:""));
      const pen=penetration(actor,o,0);
      box.append(document.createElement("br"),o.personal?"Bypasses Magic Resistance":"Penetration · "+(pen.weak?"Half casting roll":"Casting roll")+" + ("+pen.bonus+")");
      if(o.mode==="Stress") box.append(document.createElement("br"),"Total botch dice "+dice.pool);
      if(o.copies>1) box.append(document.createElement("br"),"Finesse + Intelligence − "+o.copies+" · Need 10+");
      if(o.aim) box.append(document.createElement("br"),"Targeting EF "+targetingEase(o));
    }
    if(o.disturbed)box.append(document.createElement("br"),"Similarity bonus conditional on Intelligence + Concentration 6+.");
    if(plan?.summary) box.append(document.createElement("br"),plan.summary);
    form.querySelector(".status").textContent=blocked?"Cannot cast · "+blocked:targetError||error||(!valid?"Check the Arts, level and modifiers.":
      spontaneous?"Divide by "+(o.spend?2:5)+(o.care?" · Level cap "+o.level:" · Round down."):
      o.text?"Lose one Fatigue per five points short, rounded up. Unconsciousness fails the spell.":
      "Cast at "+(o.level-10)+"+ · Fatigue "+(ritual?"1 / 2":"0 / 1")+" (above level / otherwise)");
    return submit.disabled?null:o;
  }
  form.oninput=update;
  update();
  form.querySelector("button").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  const snapshot=()=>JSON.stringify([actor.flags?.["arm4-atelier"]?.addiction,sustainedSpells(actor),actor.flags?.["arm4-atelier"]?.spellState,recoveryState(actor),actor.system.confidence,actor.system.current,visStock(actor),actor.system.arts,actor.flags?.["arm4-atelier"]?.twilight,actor.flags?.["arm4-atelier"]?.certamen]);
  const before=snapshot();
  form.onsubmit=async event=>{
    event.preventDefault();
    const o=update();
    if(!o) return;
    dialog.close();
    try{
      const verify=()=>{if(snapshot()!==before) throw new Error("Caster state changed. Check Arts, vis, Fatigue and Confidence.");};
      verify();
      let patch;
      await publish(async d10=>{
        const outcome=await castSpell(actor,o,d10);
        patch=outcome.patch;
        const card=document.createElement("div");
        const title=spell?.name??kind+" "+o.technique;
        for(const [index,c] of outcome.checks.entries()){
          const part=resultCard((index?"":title+" · "+o.form+" · ")+c.title,c.result);
          part.className="casting-check";
          card.append(part);
        }
        card.className="arm4-result";
        const hits=outcome.attacks.map(a=>({...a,castId:a.castId??globalThis.foundry?.utils?.randomID?.()??crypto.randomUUID(),caster:actor.name,
          text:s.effect||s.description||"",page:s.page||"",name:title+(a.copy?" #"+a.copy:"")}));
        if(hits.length) card.casting=hits.length===1?hits[0]:hits;
        for(const text of outcome.notes){
          const line=document.createElement("div");
          line.textContent=text;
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
