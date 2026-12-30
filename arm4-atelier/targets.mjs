import {bondPartner} from "./bond-state.mjs";
import {spellSum} from "./spell-state.mjs";
// ArM4 pp. 71–73 and 103–105. The area affected and the casting range are separate.
export const actorKey=a=>a.uuid??a.id;
export const durationEnds={
  Momentary:"Immediate consequences remain",Concentration:"Until concentration ends",Diameter:"Two minutes",
  Sun:"Next sunrise or sunset",Ring:"Leaving the ring or breaking it",Moon:"After both new and full moon",
  Season:"Next solstice or equinox",Year:"Fourth solstice or equinox",Permanent:"Until dispelled",
  Instant:"Lasting mundane result",Special:"See spell description"
};
const areaRules={Small:"A hand-carried object",Individual:"One discrete person or thing",Group:"One coherent group, usually up to twelve",
  Room:"An enclosed chamber and contents",Circle:"Within the traced circle",Structure:"One connected structure and contents",
  Boundary:"One defined area, most of it visible unless using an arcane connection",Sight:"Everything in sight",Special:"See spell description"};
const rangeRules={Personal:"Centered on caster",Touch:"Physical contact",Eye:"Eye contact",Reach:"Within about two paces",Near:"Within 15 paces",Far:"Within 100 paces",Sight:"Visible", "Arcane Connection":"Matching arcane connection",Special:"See spell description"};
export function aimAt(o,t){
  const distance=t?.paces==null||o.manualDistance?o.distance:t.paces<=15?0:t.paces<=100?3:6;
  return {...o,distance,size:o.manualSize?o.size:t?.size??o.size};
}
export function checkTargets(o){
  const list=o.recipients??[],copies=o.copies??1;
  if((o.kind==="Spontaneous"||o.spellName==="Spontaneous") && ["Season","Year","Permanent","Instant"].includes(o.lasting)) return "Spontaneous duration cannot exceed Moon.";
  if(!o.link&&o.reach==="Arcane Connection")return "Confirm physical arcane connection.";
  if(o.unseen&&!o.link)return "An unseen target requires an arcane connection.";
  if(o.kind==="Spontaneous"&&o.ritualOnly)return "This effect requires a ritual.";
  if(!list.length) return "";
  if(new Set(list.map(a=>a.key)).size!==list.length) return "Duplicate target.";
  if(["Individual","Small"].includes(o.area) && list.length>copies) return "One recipient per copy.";
  const limit=({"Pilum of Fire":25,"Arc of Fiery Ribbons":15,"The Crystal Dart":100,"Wielding the Invisible Sling":100})[o.spellName]??({Reach:2,Near:15,Far:100})[o.reach];
  for(const a of list){
    if(o.reach==="Personal" && !a.self && o.area==="Individual") return "Personal range requires the caster.";
    if(!a.self && limit && (a.paces==null || !Number.isFinite(a.paces) || a.paces<0 || a.paces>limit)) return "Enter distance up to "+limit+" paces for "+a.name+".";
  }
  if(!o.confirmed && (["Touch","Eye","Sight","Special"].includes(o.reach) || !["Individual","Small"].includes(o.area) || list.length>12))
    return "Confirm range, area and any special requirements.";
  return "";
}
export function linkedCast(c,a){
  const partner=bondPartner(a);
  return !!c?.castId&&partner?.flags?.["arm4-atelier"]?.linkedCasts?.includes(c.castId)&&
    c.recipients?.some(t=>t.key===actorKey(partner))&&!c.recipients.some(t=>t.key===actorKey(a));
}
export function appliesTo(c,a){
  return !c.recipients?.length || c.recipients.some(t=>t.key===actorKey(a))||!!linkedCast(c,a);
}
export function targetControls(form,actor,spell,others){
  const f=form.elements,s=spell?.system??{},panel=form.querySelector("[data-recipients]");
  const tokens=Array.from(globalThis.game?.user?.targets??[]).map(t=>t.actor).filter(Boolean);
  const candidates=[actor,...tokens,...(others??Array.from(globalThis.game?.actors??[]).filter(a=>a.visible))];
  const actors=Array.from(new Map(candidates.map(a=>[actorKey(a),a])).values());
  const custom=!spell;
  panel.innerHTML=`<summary>Targets &amp; duration</summary>
    <label>Range<select name="reach"></select></label><label>Duration<select name="lasting"></select></label>
    <label>Target<select name="area"></select></label><small></small>
    <div class="recipient-list"></div>
    <label><input name="unseen" type="checkbox">Unseen target</label>
    <label><input name="link" type="checkbox">Physical arcane connection available</label>
    <label><input name="ritualOnly" type="checkbox">Ritual effect, area beyond sight or looking into the past</label>
    <label><input name="confirmRange" type="checkbox">Confirm contact, visibility and area as required</label>
    <label>Extra drawing rounds<input name="drawing" type="number" min="0" max="100" required value="0"></label>
    <label><input name="broken" type="checkbox">Ring broken before completion</label>`;
  for(const [field,choices,base] of [[f.reach,rangeRules,s.range],[f.lasting,durationEnds,s.duration],[f.area,areaRules,s.target]]){
    for(const name of Object.keys(choices)) field.add(new Option(name,name,false,name===(base||"Special")));
    field.disabled=!custom && !!base;
  }
  if(s.extendedTarget) f.area.disabled=false;
  if(s.extendedTarget) for(const opt of f.area.options) opt.disabled=![s.target,s.extendedTarget].includes(opt.value);
  const rows=actors.map(a=>{
    const row=document.createElement("label"),box=document.createElement("input"),dist=document.createElement("input");
    const self=actorKey(a)===actorKey(actor);
    box.type="checkbox";box.checked=tokens.some(t=>actorKey(t)===actorKey(a));
    box.dataset.recipient=actorKey(a);
    dist.type="number";dist.min="0";dist.step="any";dist.placeholder="Paces";dist.setAttribute("aria-label",a.name+" paces");
    const name=document.createElement("span");name.textContent=a.name+(self?" (self)":"");
    row.append(box,name,dist);panel.querySelector(".recipient-list").append(row);
    return {box,dist,self,a};
  });
  if(tokens.length) panel.open=true;
  f.targetSize.oninput=()=>{f.targetSize.dataset.manual="1";};
  return o=>{
    if(!custom && s.range) f.reach.value=o.range||s.range;
    if(!custom && s.duration) f.lasting.value=o.duration||s.duration;
    const reach=f.reach.value,area=f.area.value,lasting=f.lasting.value;
    f.ritualOnly.disabled=f.ritualOnly.parentElement.hidden=!custom;
    f.link.disabled=f.link.parentElement.hidden=!f.unseen.checked&&reach!=="Arcane Connection";
    o.unseen=f.unseen.checked;o.link=f.link.checked;o.ritualOnly=custom&&f.ritualOnly.checked;
    const centered=reach==="Personal" && area==="Individual";
    const recipients=[];
    for(const {box,dist,a,self} of rows){
      if(box.disabled && !centered && self) box.checked=false;
      box.disabled=centered;
      const chosen=centered?self:box.checked;
      box.parentElement.hidden=centered&&!self;
      if(centered && self) box.checked=true;
      dist.disabled=dist.hidden=!chosen||self;
      if(chosen) recipients.push({key:actorKey(a),name:a.name,self,size:(a.system.size??0)+spellSum(a,"sizeChange"),paces:self?0:dist.value===""?null:dist.valueAsNumber});
    }
    const ring=area==="Circle"||lasting==="Ring";
    for(const field of [f.drawing,f.broken]) field.disabled=field.parentElement.hidden=!ring;
    Object.assign(o,{reach,area,lasting,recipients,spellName:spell?.name??"Spontaneous",confirmed:f.confirmRange.checked,
      drawing:ring?f.drawing.valueAsNumber:0,broken:ring&&f.broken.checked,personal:reach==="Personal"&&(!recipients.length||recipients.every(t=>t.self))});
    o.manualDistance=!!f.distance.dataset.manual;
    o.manualSize=!!f.targetSize.dataset.manual;
    if(o.aim && recipients.length){
      const aimed=aimAt(o,recipients[0]);
      o.distance=aimed.distance;o.size=aimed.size;
      f.distance.value=String(o.distance);f.targetSize.value=String(o.size);
    }
    if(o.copies>1 && recipients.length) o.targets=recipients.length;
    f.targets.readOnly=!!recipients.length;
    if(f.targets.readOnly) f.targets.value=recipients.length;
    const special={"The Crystal Dart":"Dart travels up to 100 paces","Wielding the Invisible Sling":"Projectile travels up to 100 paces","Arc of Fiery Ribbons":"15 paces in a 60-degree arc","Pilum of Fire":"Up to 25 paces"}[o.spellName];
    panel.querySelector("small").textContent=(special||rangeRules[reach])+" · "+areaRules[area]+" · "+durationEnds[lasting]+
      (centered?" · Self":recipients.length?"":" · No actor selected. Resolve externally or on an affected sheet.");
    const error=checkTargets(o);
    if(error) panel.open=true;
    return error;
  };
}
