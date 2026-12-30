import {cordBonus} from "./bond-state.mjs";
import {spellBonuses} from "./spell-state.mjs";
import {enchantedBonus} from "./aura.mjs";
// ArM4 pp. 161, 168, 171 and 177. A coverage entry represents a complete outfit.
export function armorStats(s,actor={}){
  const base=Number(s.protection)||0;
  const requested=Number(s.reinforcement)||0;
  const extra=Math.min(base,Math.max(0,requested));
  const cuirass=s.coverage==="Hauberk" && s.cuirass==="Yes";
  const protection=Math.max(0,Math.max(0,base+extra-(cuirass?2:0))+enchantedBonus(actor,s,"protectionBonus")-(Number(s.protectionLoss)||0));
  const load=Math.min(0,-Math.abs(Number(s.load)||0)-extra+(cuirass?1:0))||0;
  const defaultPenalty=({Half:-1,Full:-3})[s.coverage]??0;
  const perception=s.helmet==="No"?0:Number(s.perception==null || s.perception===""?defaultPenalty:s.perception);
  const warning=requested>base?"Reinforcement capped at base Protection.":
    s.cuirass==="Yes" && !cuirass?"Only a Hauberk can be reduced to a cuirass.":"";
  return {protection,load,perception,warning};
}
export function armorText(s,actor={}){
  const a=armorStats(s,actor);
  return ["Protection "+a.protection,"Load "+a.load,"Perception "+a.perception,s.equipped,a.warning].filter(Boolean).join(" · ");
}
export function wornArmor(actor){
  const suits=Array.from(actor.items??[]).filter(i=>i.type==="armor" && i.system.equipped==="Yes")
    .map(i=>({name:i.name,...armorStats(i.system,actor)})).sort((a,b)=>b.protection-a.protection || a.perception-b.perception);
  const active=suits[0]??{name:"Unarmored",protection:0,perception:0,warning:""};
  return {...active,multiple:suits.length>1};
}
export function defenseScores(actor,staminaEffects=[]){
  const armor=wornArmor(actor);
  const stamina=staminaEffects.reduce((n,e)=>n+e.value,actor.system.traits.sta.score);
  const size=Number(actor.system.size)||0;
  const automatic=spellBonuses(actor,"soak"),situational=[];
  for(const item of actor.items??[]){
    if(!["virtue","flaw"].includes(item.type)) continue;
    const {name,type,system:s}=item;
    const text=type==="virtue"?s.benefit:s.consequence;
    const tags=String(text??"").split(/\r?\n/).map(line=>line.trim().match(/^\[soak\s+([+-]\d+)\]$/i)).filter(Boolean);
    if(tags.length){
      for(const tag of tags) automatic.push({label:name,value:Number(tag[1])});
      continue;
    }
    const key=name.trim().toLowerCase();
    if(type==="virtue" && key==="tough") automatic.push({label:name,value:3});
    if(key==="berserk") situational.push({label:"Berserk",value:2});
    if(["skinchanger","lycanthrope"].includes(key)) situational.push({label:name+" · animal form",value:3});
    if(key.startsWith("withstand magic")) situational.push({label:"Spell damage",value:6});
    if(key==="magic susceptibility") situational.push({label:"Direct magical damage",value:-3});
  }
  automatic.push(...cordBonus(actor,"bronze"));
  const base=stamina+size+automatic.reduce((n,e)=>n+e.value,0);
  const soak=base+armor.protection;
  const detail=[armor.name,"Stamina "+stamina,"Size "+size,"Protection "+armor.protection,
    ...automatic.map(e=>e.label+" "+(e.value>=0?"+":"")+e.value),"Perception "+armor.perception,armor.warning,
    armor.multiple?"Multiple suits equipped. Only the strongest protects.":""].filter(Boolean).join(" · ");
  return {armor,protection:armor.protection,base,soak,detail,situational};
}
export function compareDamage(scores,damage,modifier=0,mode="full",step=5){
  const protection=mode==="none"?0:mode==="half"?scores.protection/2:scores.protection;
  const soak=scores.base+protection+modifier;
  const excess=Math.max(0,damage-soak);
  return {protection,soak,excess,loss:Math.floor(excess/step)};
}
export function soakDialog(scores,publish){
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-recovery";
  dialog.innerHTML=`<form>
    <h2>Soak</h2><div class="status"></div>
    <label>Damage Total<input type="number" name="damage" step="any" required min="0" value="0"></label>
    <label>Protection<select name="coverage"><option value="full">Normal</option><option value="half">Half · fall</option><option value="none">Ignore armor</option></select></label>
    <label>Soak modifier<input name="modifier" type="number" value="0" required></label>
    <div class="situations"></div>
    <label><input type="checkbox" name="missile"><span>Optional longbow / crossbow rule</span></label>
    <div class="arm4-effects"></div>
    <small>Preview only. Body levels stay unchanged.</small>
    <footer><button type="button">Close</button><button type="submit">Post result</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements;
  form.querySelector(".status").textContent=scores.detail;
  const choices=scores.situational.map(effect=>{
    const label=document.createElement("label"),box=document.createElement("input"),text=document.createElement("span");
    box.type="checkbox";
    text.textContent=effect.label+" "+(effect.value>0?"+":"")+effect.value;
    label.append(box,text);
    form.querySelector(".situations").append(label);
    return {box,...effect};
  });
  function update(){
    const active=choices.filter(e=>e.box.checked);
    const modifier=active.reduce((n,e)=>n+e.value,Number(f.modifier.value));
    const step=f.missile.checked?2:5;
    const d=compareDamage(scores,Number(f.damage.value),modifier,f.coverage.value,step);
    const summary=["Damage "+f.damage.value,"Applied Protection "+d.protection,
      ...active.map(e=>e.label+" "+e.value),"Modifier "+f.modifier.value,"Soak "+d.soak,
      "Excess "+d.excess,"Body levels lost ("+step+" per level) "+d.loss].join(" · ");
    form.querySelector(".arm4-effects").textContent=summary;
    return summary;
  }
  form.oninput=update;
  update();
  form.querySelector("button").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  form.onsubmit=async event=>{
    event.preventDefault();
    const card=document.createElement("div");
    card.className="arm4-result";
    for(const text of ["Soak · "+scores.detail,update(),"No Body levels applied."]){
      const line=document.createElement("div");
      line.textContent=text;
      card.append(line);
    }
    dialog.close();
    try{await publish(async()=>card);}
    catch(error){if(globalThis.ui?.notifications) ui.notifications.error(error.message);else alert(error.message);}
  };
  document.body.append(dialog);
  dialog.showModal();
  f.damage.select();
}
