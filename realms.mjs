import {realms,realmItem,localAura,auraLabel,auraEffect,entryFlaw,regioEase,interaction} from "./aura.mjs";
import {resolveCheck,resultCard,rollEffects,conditionEffects} from "./rolls.mjs";
import {wornArmor} from "./armor.mjs";

export async function auraEntry(actor,a,d10,mode="Stress",pool=1){
  const next={realm:a.realm,rating:a.rating,regio:!!a.regio,ill:false,disoriented:false};
  if(!entryFlaw(actor,a)) return {next};
  const bonuses=[{label:"Stamina",value:actor.system.traits.sta.score},...rollEffects(actor,null,"sta").automatic,
    ...conditionEffects(actor).filter(b=>b.label!=="Infernal illness")];
  const result=await resolveCheck({mode,botchDice:pool,ease:a.rating,bonuses},d10);
  if(!result.success) next[a.realm==="Faerie"?"disoriented":"ill"]=true;
  return {next,result};
}
const sightNames={Magic:["Second Sight","Magic Sensitivity"],Divine:["Sense Holiness and Unholiness"],Infernal:["Sense Holiness and Unholiness"],Faerie:["Faerie Sight"]};
function sightItem(actor,realm,name){
  if(!sightNames[realm]?.includes(name)) return null;
  return realmItem(actor,"ability",name) || (name==="Faerie Sight" && realmItem(actor,"virtue",name));
}
export async function regioCheck(actor,o,d10){
  const a=localAura(actor);
  const ease=regioEase(a.regio?a.rating:0,o.level,o.conditions,o.object);
  const item=o.sight?sightItem(actor,o.realm,o.sight):null;
  if(o.sight && !item) throw new Error("Missing perception talent.");
  const bonuses=[{label:"Perception",value:actor.system.traits.per.score},...rollEffects(actor,item,"per").automatic,...conditionEffects(actor)];
  const armor=wornArmor(actor);
  if(armor.perception) bonuses.push({label:"Helmet",value:armor.perception});
  const effect=auraEffect(actor,item?o.power:"None");
  if(item) bonuses.push({label:item.name,value:Number(item.system.score)||0},...effect.parts);
  return resolveCheck({mode:"Stress",botchDice:o.pool+effect.extra,ease,bonuses},d10);
}
export function realmDialog(actor,publish){
  const current=localAura(actor);
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-casting arm4-realms";
  dialog.innerHTML=`<form><h2>Auras &amp; Regiones</h2>
    <strong></strong>
    <label>Action<select name="task"><option value="set">Set local aura</option><option value="see">Regio boundary</option><option value="power">Power level</option></select></label>
    <label><span>Dominant aura</span><select name="realm"></select></label>
    <label>Rating<input type="number" name="rating" min="1" max="10" required></label>
    <label><input type="checkbox" name="regio">Inside a regio</label>
    <label>Destination level<input name="level" type="number" min="0" max="10" required value="1"></label>
    <label>Perception<select name="sight"></select></label>
    <label>Local difficulty ±10<input name="conditions" type="number" min="-10" max="10" value="0" required></label>
    <label>Associated object<input name="objectBonus" type="number" min="0" max="5" value="0" required></label>
    <label>Power used<select name="power"></select></label>
    <label>Base level<input type="number" min="1" name="base" required value="5"></label>
    <label>Entry die<select name="mode"><option>Stress</option><option>Simple</option></select></label>
    <label>Base botch dice<input name="pool" type="number" min="0" max="100" required value="1"></label>
    <div class="arm4-effects" aria-live="polite"></div><small></small>
    <footer><button type="button">Cancel</button><button type="submit">Apply</button></footer></form>`;
  const form=dialog.querySelector("form"),f=form.elements,info=form.querySelector(".arm4-effects"),submit=form.querySelector("[type=submit]");
  form.querySelector("strong").textContent="Current · "+auraLabel(current);
  for(const name of ["Mundane",...realms]) f.realm.add(new Option(name,name,false,name===current.realm));
  for(const name of realms) f.power.add(new Option(name,name));
  f.rating.value=current.rating||1;
  f.regio.checked=!!current.regio;
  const from=current.regio?current.rating:0;
  f.level.value=from?0:1;
  const show=(field,on)=>field.disabled=field.parentElement.hidden=!on;
  function location(){
    return {realm:f.realm.value,rating:f.realm.value==="Mundane"?0:f.rating.valueAsNumber,regio:f.realm.value!=="Mundane" && f.regio.checked};
  }
  function update(e){
    const set=f.task.value==="set",see=f.task.value==="see",power=f.task.value==="power";
    if(e?.target===f.task){
      f.realm.value=see && !current.rating?"Magic":current.realm;
      f.power.value="Magic";
    }
    f.realm.options[0].disabled=see;
    if(!e || [f.realm,f.task].includes(e.target)){
      f.sight.replaceChildren(new Option("Lost · accidental",""));
      for(const name of sightNames[f.realm.value]??[]) if(sightItem(actor,f.realm.value,name)) f.sight.add(new Option(name,name));
    }
    if(e?.target===f.sight) f.power.value=f.sight.value.startsWith("Sense Holiness")?"Divine":f.sight.value==="Faerie Sight"?"Faerie":"Magic";
    const a=location(),entry=set && entryFlaw(actor,a);
    show(f.realm,!power);
    f.realm.previousElementSibling.textContent=see?"Regio realm":"Dominant aura";
    for(const input of [f.rating,f.regio]) show(input,set && a.realm!=="Mundane");
    for(const input of [f.level,f.sight,f.conditions,f.objectBonus]) show(input,see);
    show(f.mode,entry);
    show(f.pool,see || (entry && f.mode.value==="Stress"));
    show(f.power,power || (see && f.sight.value));
    show(f.base,power);
    submit.textContent=see?"Roll boundary":power?"Close":entry?"Enter & roll Stamina":"Apply";
    const hint=form.querySelector("small");
    hint.textContent=set?"Use only the strongest aura. Applying marks a new entry and clears prior entry conditions.":
      see?"Level 0 is outside. Success permits passage by sight or causes accidental crossing when lost. Set the new aura after crossing.":"Uses the current aura for automatic or at-will powers.";
    submit.disabled=!form.checkValidity() || (see && from===f.level.valueAsNumber);
    if(submit.disabled){info.textContent="Check the ratings and choose different levels.";return;}
    if(set){
      info.textContent=realms.map(r=>r+" "+interaction(a,r).modifier).join(" · ")+
        (a.rating?"\n"+auraEffect(actor,"Magic",a).summary:" · No influence")+
        (entry?"\n"+entry.name+" · Stamina vs "+a.rating:"");
    }else if(see){
      const effect=auraEffect(actor,f.sight.value?f.power.value:"None");
      info.textContent="Level "+from+" → "+f.level.value+" · Ease Factor "+regioEase(from,f.level.valueAsNumber,f.conditions.valueAsNumber,f.objectBonus.valueAsNumber)+
        " · Stress + Perception"+(f.sight.value?" + "+f.sight.value+" · "+effect.summary:"");
    }else{
      const value=f.base.valueAsNumber+interaction(current,f.power.value).modifier;
      info.textContent=value>0?"Effective level "+value:"Level 0 · Power cannot function.";
    }
  }
  form.oninput=update;update();
  form.querySelector("button").onclick=()=>dialog.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    if(submit.disabled) return;
    if(f.task.value==="power"){dialog.close();return;}
    const a=location(),pool=f.pool.valueAsNumber;
    submit.disabled=true;
    try{
      if(f.task.value==="see"){
        const o={level:f.level.valueAsNumber,realm:f.realm.value,sight:f.sight.value,conditions:f.conditions.valueAsNumber,
          object:f.objectBonus.valueAsNumber,power:f.power.value,pool};
        await publish(async d10=>{
          const result=await regioCheck(actor,o,d10);
          const card=resultCard(o.realm+" regio · "+from+" → "+o.level,result);
          card.append(result.success?(o.sight?"Level seen · May enter with up to twelve others.":"Accidental crossing."):"Boundary not crossed.");
          return card;
        });
      }else{
        let next=a;
        if(entryFlaw(actor,a)) await publish(async d10=>{
          const outcome=await auraEntry(actor,a,d10,f.mode.value,pool);
          next=outcome.next;
          return resultCard("Aura entry · "+auraLabel(next),outcome.result);
        });
        await actor.update({"flags.arm4-atelier.aura":{ill:false,disoriented:false,...next}});
      }
      dialog.close();
    }catch(error){info.textContent=error.message;submit.disabled=false;}
  };
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();
}
