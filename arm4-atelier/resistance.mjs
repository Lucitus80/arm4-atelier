import {liveBond,bondPartner,bondHas,bondRange,cordBonus} from "./bond-state.mjs";
import {charmResistance} from "./device-state.mjs";
import {twDefect} from "./twilight.mjs";
import {spellSum} from "./spell-state.mjs";
import {appliesTo,linkedCast} from "./targets.mjs";
import {spellRule,effectControls,resolveEffect,appendEffect,spellSnapshot,naturalSpec} from "./spell-effects.mjs";
import {auraEffect,auraPool,localAura,realms,realmItem} from "./aura.mjs";
import {forms,traits} from "./layout.mjs";
import {resolveCheck,rollEffects,resultCard} from "./rolls.mjs";

// ArM4 pp. 36–37, 40, 42–47, 53, 55, 71–73, 247.
const magicName=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();
const magicItem=(actor,type,name)=>Array.from(actor.items??[]).find(i=>i.type===type && magicName(i.name)===magicName(name));
const magicScore=(actor,name)=>Number(magicItem(actor,"ability",name)?.system.score)||0;
const innate=a=>!!magicItem(a,"virtue","Magic Resistance");
const formBonus=(a,key)=>magicItem(a,"flaw","Limited Magic Resistance")?0:Math.floor((a.system.arts?.[key]?.score??0)/(twDefect(a,key)===1?2:1));
export function penetration(actor,o,total){
  const skill=magicItem(actor,"ability","Penetration");
  const weak=Array.from(actor.items??[]).some(i=>i.type==="flaw" && magicName(i.name)==="weak magic" &&
    [o.technique,o.form,...(o.requisites??[])].some(a=>magicName(a)===magicName(i.system.selection)));
  const roll=weak?Math.floor(total/2):total;
  const bonus=magicScore(actor,"Penetration")+(skill?rollEffects(actor,skill,"").automatic.reduce((n,b)=>n+b.value,0):0)+(o.penModifier??0);
  return {form:o.form,technique:o.technique,roll,bonus,weak,total:roll+bonus,natural:o.natural??""};
}

export function parmaState(actor){
  const saved=actor.flags?.["arm4-atelier"]?.parma;
  const score=magicScore(actor,"Parma Magica");
  const guests=saved?.guests??[];
  const valid=actor.type==="magus" && !innate(actor) && score>0 && (!guests.length || (score>=4 && guests.length<=score));
  const mode=valid && ["active","suppressed"].includes(saved?.mode)?saved.mode:"inactive";
  const bonus=mode==="active"?5*(score-(guests.length?3:0)):0;
  return {score,guests,mode,bonus,summary:"Parma Magica "+score+" · "+mode+" · +"+bonus+(guests.length?" · Shared with "+guests.length:"")};
}
export function parmaChange(actor,action,ids=[]){
  const p=parmaState(actor);
  if(action==="end") return {mode:"inactive",guests:[]};
  if(action==="renew"){
    if(actor.type!=="magus" || innate(actor) || !p.score || ids.length>p.score || (ids.length && p.score<4) ||
       new Set(ids).size!==ids.length || ids.includes(actor.id)) throw new Error("Invalid Parma Magica ritual.");
    return {mode:"active",guests:ids};
  }
  if((action==="drop" && p.mode==="active") || (action==="resume" && p.mode==="suppressed"))
    return {mode:action==="drop"?"suppressed":"active",guests:p.guests};
  throw new Error("Parma Magica is unavailable.");
}
const worldActors=()=>Array.from(globalThis.game?.actors??[]).filter(a=>a.visible!==false);
export function parmaDialog(actor,others=worldActors()){
  const p=parmaState(actor);
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-casting";
  dialog.innerHTML=`<form><h2>Parma Magica</h2><strong></strong>
    <p>One minute · All guests must be present. End or renew at the next sunrise or sunset.</p>
    <div class="requisite-list"></div><div class="arm4-effects"></div>
    <footer><button type="button">Cancel</button><button value="renew">Perform ritual</button>
    <button value="toggle"></button><button value="end">End</button></footer></form>`;
  const form=dialog.querySelector("form"),toggle=form.querySelector("[value=toggle]");
  form.querySelector("strong").textContent=p.summary;
  toggle.hidden=p.mode==="inactive";
  form.querySelector("[value=end]").hidden=p.mode==="inactive" && !p.guests.length;
  toggle.textContent=p.mode==="active"?"Suppress":"Resume";
  for(const a of others.filter(a=>a.id!==actor.id && !innate(a))){
    const box=document.createElement("input"),label=document.createElement("label");
    box.type="checkbox";box.value=a.id;box.checked=p.guests.includes(a.id);
    box.disabled=p.score<4;
    label.append(box,a.name);
    form.querySelector(".requisite-list").append(label);
  }
  const ids=()=>Array.from(form.querySelectorAll("input:checked"),b=>b.value);
  form.oninput=()=>{
    const n=ids().length;
    const hint=innate(actor)?"Incompatible with innate Magic Resistance.":!p.score?"Add the Parma Magica Ability and set its score.":
      n>p.score?"Too many guests.":n && p.score<4?"Sharing requires score 4+.":"Ritual bonus +"+5*(p.score-(n?3:0))+
      (p.score>=4?" · "+n+"/"+p.score+" guests · Share your Form within 15 paces.":" · Sharing requires score 4+.");
    form.querySelector(".arm4-effects").textContent=hint;
    form.querySelector("[value=renew]").disabled=innate(actor)||!p.score||n>p.score||!!(n && p.score<4);
  };
  form.oninput();
  form.querySelector("button").onclick=()=>dialog.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    let action=e.submitter.value;
    if(action==="toggle") action=p.mode==="active"?"drop":"resume";
    const next=parmaChange(actor,action,ids());
    await actor.update({"flags.arm4-atelier.parma":next});
    dialog.close();
  };
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();
}

export function resistanceBase(actor,o){
  const parts=[];
  const add=(label,value)=>parts.push({label,value});
  const natural=o.kind==="natural";
  if(natural){
    if(o.form==="Mentem"||o.mental) parts.push(...cordBonus(actor,"silver"));
    if(o.trait){
      if(!Object.hasOwn(traits,o.trait)) throw new Error("Unknown Characteristic.");
      add(traits[o.trait],actor.system.traits[o.trait].score);
      parts.push(...rollEffects(actor,null,o.trait).automatic);
    }
    if(o.second && Object.hasOwn(traits,o.second)){
      add(traits[o.second],actor.system.traits[o.second].score);
      parts.push(...rollEffects(actor,null,o.second).automatic);
    }
    if(o.useSize) add("Size",actor.system.size+spellSum(actor,"sizeChange"));
    if(o.weak) add("Weak Magic",3);
    if(/^(goblin|sidhe)\b/.test(magicName(magicItem(actor,"virtue","Faerie Blood")?.system.selection))) add("Faerie Blood",3);
    if(magicItem(actor,"virtue","Withstand Magic (companions and grogs)") || magicItem(actor,"virtue","Withstand Magic")) add("Withstand Magic",6);
  }else{
    if(!forms.includes(o.form)) throw new Error("Select the primary Form.");
    const p=parmaState(actor);
    if(innate(actor)) add("Magic Resistance",20);
    if(actor.type==="magus") add(o.form,formBonus(actor,o.form));
    if(!o.victory && !o.provider && p.bonus) add("Parma Magica",p.bonus);
    if(o.might!=null) add("Base Might",o.might);
    if(parts.length && ["Infernal","Faerie"].includes(o.realm) && magicItem(actor,"flaw","Susceptibility to "+o.realm+" Power")){
      const score=parts.reduce((sum,b)=>sum+b.value,0);
      add(o.realm+" susceptibility",-Math.ceil(score/2));
    }
    if(o.provider&&!o.victory){
      const shared=parmaState(o.provider);
      if(innate(actor)||!shared.bonus||!shared.guests.includes(actor.id)) throw new Error("Shared Parma unavailable.");
      add("Shared Parma",shared.bonus);
      add("Protector’s "+o.form,formBonus(o.provider,o.form));
    }
    const bond=liveBond(actor),partner=bond&&bondPartner(actor);
    const shared=bond&&bondHas(bond,"Shared Protection")&&bondRange(bond,"positive");
    if(actor.type==="familiar"||shared){
      const animal=actor.type==="familiar"?actor:partner;
      const magus=actor.type==="magus"?actor:partner;
      const resistance=animal?.system.resistance??bond?.resistance??0;
      const art=magus?formBonus(magus,o.form):bond?.forms?.[o.form]??0;
      const inherited=art+(shared&&magus&&!o.victory?parmaState(magus).bonus:0);
      const best=Math.max(resistance,inherited);
      if(best>parts.reduce((sum,p)=>sum+p.value,0))
        parts.splice(0,parts.length,{label:best===resistance?"Familiar resistance":"Familiar bond · "+o.form,value:best});
    }
    const charm=charmResistance(actor);
    if(charm>0 && (!parts.length || charm>parts.reduce((sum,p)=>sum+p.value,0)+auraEffect(actor,o.power??"Magic").modifier))
      parts.splice(0,parts.length,{label:"Charm Against Magic",value:charm});
    if(!parts.length && !o.otherSource) return null;
  }
  if(magicItem(actor,"flaw","Magic Susceptibility")) add("Magic Susceptibility",-3);
  const sensitivity=magicScore(actor,"Magic Sensitivity") || (magicItem(actor,"virtue","Magic Sensitivity")?1:0);
  if(sensitivity) add("Magic Sensitivity",-sensitivity);
  if(!parts.some(p=>p.label==="Charm Against Magic")) parts.push(...auraEffect(actor,o.power??"Magic").parts);
  if(localAura(actor).ill) add("Infernal illness",-1);
  if(o.modifier) add("Modifier",o.modifier);
  return parts;
}
export async function resistMagic(actor,o,d10){
  if(o.kind==="miracle") return {note:"Miracle · No Magic Resistance roll."};
  if(o.kind==="endFaith") return {note:"Encounter ended · Faith immunity cleared.",immune:false};
  if(actor.flags?.["arm4-atelier"]?.faithImmune) return {note:"True Faith · Immune for this encounter."};
  if(o.kind==="faith"){
    const points=o.faith+o.relic;
    if(!Number.isSafeInteger(points)||points<1) throw new Error("Enter Faith or relic points.");
    const result=await resolveCheck({mode:"Simple"},d10);
    result.success=result.total<=points;
    return {result,immune:result.success,note:"Faith · "+points+" or lower · "+(result.success?"Immune for the encounter, including beneficial magic.":"No immunity. Check other defenses.")};
  }
  const natural=o.kind==="natural";
  if(!natural && ["personal","indirect","willing"].includes(o.kind))
    return {note:"Magic Resistance bypassed · "+o.kind+"."};
  const bonuses=resistanceBase(actor,o);
  if(!bonuses) return {note:"No magical protection · Check natural resistance if applicable."};
  if(!Number.isSafeInteger(o.target)) throw new Error("Enter a whole number.");
  const penalty=spellSum(actor,"allRolls");
  if(penalty) bonuses.push({label:"Spell effects",value:penalty});
  const result=await resolveCheck({mode:"Stress",bonuses,ease:natural?o.target:null,botchDice:auraPool(actor,o.pool??1,o.power??"Magic")+spellSum(actor,"extraDice")},d10);
  if(!natural&&!bonuses.some(p=>p.label==="Charm Against Magic")&&(actor.type==="magus"&&twDefect(actor,o.form)===2||!o.victory&&o.provider&&twDefect(o.provider,o.form)===2)){
    const half=Math.floor(result.total/2);
    result.bonuses.push({label:"Major Magical Deficiency",value:half-result.total});
    result.total=half;
  }
  if(!natural && !result.botches) result.success=result.total===o.target?null:result.total>o.target;
  const note=result.success===null?"Tie · Storyguide decides.":
    result.success?o.kind==="vision"?"Detection noticed · Vision continues.":"Spell blocked."+(natural?"":" Magic repelled · Source unknown."):
    (result.botches?"Botch · Storyguide determines complications. ":"")+(natural?"Natural resistance failed.":"Magic penetrates · Check natural resistance if applicable.");
  return {result,note};
}

export function recentMagic(actor){
  return (globalThis.game?.messages?.contents??[]).slice().reverse()
    .filter(m=>m.visible && m.isContentVisible && !m.blind)
    .map(m=>[m.flags?.["arm4-atelier"]?.casting].flat().filter(c=>
      c && forms.includes(c.form) && Number.isSafeInteger(c.total) && (!actor || appliesTo(c,actor))))
    .filter(hits=>hits.length).slice(0,12).flat();
}

export function resistanceDialog(actor,publish,history=recentMagic(actor),others=worldActors()){
  history=history.filter(c=>appliesTo(c,actor));
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-casting";
  dialog.innerHTML=`<form><h2>Resist Magic</h2>
    <label>Incoming spell<select name="incoming"></select></label>
    <small></small>
    <label>Defense<select name="kind">
      <option value="magic">Magic Resistance</option><option value="natural">Natural Resistance</option>
      <option value="faith">True Faith / relic</option><option value="miracle">Miracle</option>
      <option value="vision">Intellego · vision only</option><option value="indirect">Indirect effect</option>
      <option value="personal">Personal range</option><option value="willing">Voluntary suppression</option>
    </select></label>
    <label>Faith points<input type="number" min="0" name="faith" required value="0"></label>
    <label>Relic points<input type="number" min="0" name="relic" required value="0"></label>
    <div data-apply></div>
    <label>Defense power<select name="power"></select></label>
    <label>Primary Form<select name="art"></select></label>
    <label>Magic source<select name="realm"><option>Hermetic / other</option><option>Faerie</option><option>Infernal</option></select></label>
    <label><span>Penetration</span><input type="number" name="threshold" required></label>
    <label>Characteristic<select name="trait"><option value="">None</option></select></label>
    <label>Protection<select name="source"><option value="">Own</option></select></label>
    <label><input type="checkbox" name="near">Protector within 15 paces</label>
    <label>Base Might<input type="number" min="0" placeholder="Optional" name="might"></label>
    <label><input type="checkbox" name="other">Other magical protection</label>
    <label><input type="checkbox" name="weak">Weak Magic (+3 natural)</label>
    <label>Modifier<input name="modifier" type="number" required value="0"></label>
    <label>Base botch dice<input name="pool" type="number" required min="0" max="100" value="1"></label>
    <div class="arm4-effects" aria-live="polite"></div>
    <footer><button type="button">Cancel</button><button type="submit">Resist</button></footer></form>`;
  const form=dialog.querySelector("form"),f=form.elements;
  const immune=!!actor.flags?.["arm4-atelier"]?.faithImmune;
  if(immune) f.kind.add(new Option("End encounter immunity","endFaith"));
  f.faith.value=realmItem(actor,"virtue","True Faith")?1:0;
  history.forEach((c,i)=>f.incoming.add(new Option(c.name+" · "+c.form+" "+c.total,String(i))));
  f.incoming.add(new Option("Manual entry",""));
  for(const name of realms) f.power.add(new Option(name,name));
  for(const key of forms) f.art.add(new Option(key,key));
  for(const [key,name] of Object.entries(traits)) f.trait.add(new Option(name,key));
  const protectors=others.filter(a=>!innate(actor) && parmaState(a).bonus && parmaState(a).guests.includes(actor.id));
  for(const a of protectors) f.source.add(new Option(a.name,a.id));
  const incoming=()=>history[f.incoming.value];
  const effects=effectControls(form,actor);
  const before=spellSnapshot(actor);
  function loadSpell(){
    const c=incoming();
    f.art.value=c?.form??forms[0];
    f.kind.value=c?.personal?"personal":"magic";
    f.weak.checked=!!c?.weak;
    effects.refresh(c,true);
    f.threshold.value=c?.total??"";
    form.querySelector("small").textContent=c?.natural?"Natural Resistance · "+c.natural:"";
  }
  function options(){
    const spec=incoming()&&naturalSpec(incoming());
    return {victory:!!incoming()?.victory,second:spec?.second,useSize:spec?.size,kind:f.kind.value,faith:f.faith.valueAsNumber,relic:f.relic.valueAsNumber,form:f.art.value,realm:f.realm.value,power:f.power.value,target:f.threshold.valueAsNumber,trait:f.trait.value,
      provider:f.near.checked?protectors.find(a=>a.id===f.source.value):null,
      might:f.might.value===""?null:f.might.valueAsNumber,weak:f.weak.checked,otherSource:f.other.checked,
      modifier:f.modifier.valueAsNumber,pool:f.pool.valueAsNumber};
  }
  function update(e){
    if(e?.target===f.incoming) loadSpell();
    const linked=linkedCast(incoming(),actor);
    f.kind.disabled=(!!incoming()?.potion||!!linked)&&!immune;
    if(f.kind.disabled) f.kind.value=linked?"indirect":"magic";
    if(linked)form.querySelector("small").textContent="Linked Targets · Partner already affected.";
    const natural=!immune && f.kind.value==="natural",magic=!immune && ["magic","vision"].includes(f.kind.value);
    const faith=!immune && f.kind.value==="faith";
    if(e?.target===f.kind){
      const spec=incoming()&&naturalSpec(incoming());
      f.threshold.value=natural?spec?.ease??"":incoming()?.total??"";
      if(natural) f.trait.value=spec?.trait??"";
    }
    const apply=effects.refresh(incoming(),false);
    if(e?.target===f.source) f.near.checked=false;
    const show=(field,on)=>field.disabled=field.parentElement.hidden=!on;
    for(const field of [f.faith,f.relic]) show(field,faith);
    for(const field of [f.trait,f.weak]) show(field,natural);
    for(const field of [f.art,f.might,f.other]) show(field,magic);
    show(f.realm,magic && ["Faerie","Infernal"].some(r=>magicItem(actor,"flaw","Susceptibility to "+r+" Power")));
    show(f.source,magic && protectors.length&&!incoming()?.victory);
    show(f.near,magic && f.source.value&&!incoming()?.victory);
    f.threshold.previousElementSibling.textContent=natural?"Ease Factor":"Penetration";
    const parts=natural||magic?resistanceBase(actor,options()):null;
    for(const field of [f.threshold,f.pool,f.modifier,f.power]) show(field,!!parts);
    form.querySelector(".arm4-effects").textContent=parts?"Stress die · "+(parts.map(b=>b.label+" "+b.value).join(" · ")||"No modifiers"):
      magic?"No magical protection. Choose Natural Resistance only if the spell allows it.":"Bypass Magic Resistance for this effect only.";
    if(apply && magic && !parts) form.querySelector(".arm4-effects").textContent="No magical protection. Resolve the selected effect directly.";
    if(parts) form.querySelector(".arm4-effects").textContent+=" · Total botch dice "+(auraPool(actor,f.pool.valueAsNumber,f.power.value)+spellSum(actor,"extraDice"));
    if(incoming()?.victory&&magic) form.querySelector(".arm4-effects").textContent+=" · Certámen · Parma bypassed";
    if(immune) form.querySelector(".arm4-effects").textContent="True Faith · Immune until you end the encounter.";
    if(f.kind.value==="miracle") form.querySelector(".arm4-effects").textContent="Miracles allow no Magic Resistance roll.";
    if(faith) form.querySelector(".arm4-effects").textContent="Simple die ≤ Faith + relic points · Includes beneficial magic.";
    const submit=form.querySelector("[type=submit]");
    const secret=apply&&incoming()?.spellName==="Circular Ward Against Demons"&&f.effectMode.value==="Printed"&&globalThis.game?.user&&!game.user.isGM;
    if(secret)form.querySelector(".arm4-effects").textContent="The storyguide resolves this secret roll.";
    submit.disabled=!!secret||faith && f.faith.valueAsNumber+f.relic.valueAsNumber<1;
    submit.textContent=apply?"Resolve effect":faith?"Roll Faith":parts?"Roll resistance":f.kind.value==="endFaith"?"End immunity":"Report";
  }
  loadSpell();update();form.oninput=update;
  form.querySelector("button").onclick=()=>dialog.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    const o=options(),title=(incoming()?.name??"Manual")+" · "+(o.kind==="natural"?"Natural Resistance":o.form+" · Magic Resistance");
    const c=incoming(),apply=effects.refresh(c,false),settings=effects.read();
    if(apply && before!==spellSnapshot(actor)){form.querySelector(".arm4-effects").textContent="Character changed. Reopen this dialog.";return;}
    dialog.close();
    let next,patch;
    await publish(async d10=>{
      const {result,note,immune}=await resistMagic(actor,o,d10);
      next=immune;
      const card=result?resultCard(title,result):document.createElement("div");
      if(!result){card.className="arm4-result";card.textContent=title;}
      const line=document.createElement("div");
      line.textContent=(result && o.kind!=="natural"?"Penetration "+o.target+" · ":"")+note;
      card.append(line);
      if(apply){
        if(result?.success===null) card.append(" Tie · Resolve after the storyguide ruling.");
        else{
          const naturalBonuses=resistanceBase(actor,{...o,kind:"natural",trait:"",second:null,useSize:false,modifier:0});
          const out=await resolveEffect(actor,c,{...settings,naturalBonuses,pool:o.pool,power:o.power,
            priorSave:o.kind==="natural"?result:null,blocked:!!result?.success && o.kind!=="vision" && !(o.kind==="natural" && (["Spell profile","Damage"].includes(spellRule(c))||["Clenching Grasp of the Crushed Heart","Conjuration of the Indubitable Cold","Thief of the Stolen Breath","Grip of the Choking Hand"].includes(c.spellName)))},d10);
          appendEffect(card,out);
          patch=out.patch;
        }
      }
      return card;
    });
    if(patch){
      if(before===spellSnapshot(actor)) await actor.update(patch);
      else globalThis.ui?.notifications?.warn("Character changed. Effect not applied.");
    }
    if(next!==undefined) await actor.update({"flags.arm4-atelier.faithImmune":next});
  };
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();
}
