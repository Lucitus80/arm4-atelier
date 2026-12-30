import {deviceTexts,frequencies,chargeMods,penModes} from "./devices.mjs";
import {deviceActorKey} from "./device-state.mjs";
import {labScribe,labState,labPlan,resolveLab} from "./laboratory.mjs";
import {condition} from "./rolls.mjs";
import {realmItem} from "./aura.mjs";

// ArM4 pp. 82, 90–91. Read pre-0.4.17 records without rewriting their matching keys.
const archiveRequire=(ok,msg)=>{if(!ok)throw new Error(msg);};
export function archiveText(a,index){
 const record=deviceTexts(a)[index];
 archiveRequire(record,"Select a laboratory text.");
 if(record.spell)return structuredClone(record);
 const [kind,shape,name,base,technique,form,range,duration,target,requisites,castingRequisites,effect,
  frequency,charges,penetration,openRange,openDuration,maintain,rechargeable,selfOnly,users,boost]=JSON.parse(record.key);
 const level=kind==="brew"?base:Math.ceil((base+frequencies[frequency]+chargeMods[charges]+penModes[penetration]+
  3*(Number(openRange)+Number(openDuration)+Number(!!users.length))+5*(Number(maintain)+Number(rechargeable)))/(selfOnly?2:1));
 return {...structuredClone(record),kind,author:a.name,level,boost,shape:shape?.[1]??"",material:shape?.[0]??"",
  spell:{level:base,technique,form,range,duration,target,requisites,castingRequisites,effect}};
}
export function archivePlan(a,o){
 archiveRequire(a.type==="magus"&&!a.isToken&&!a.pack&&a.isOwner!==false&&!condition(a).blocked,"Use an active, editable world magus.");
 const state=labState(a),texts=structuredClone(deviceTexts(a)),notes=[],patch={"flags.arm4-atelier.labTexts":texts,"flags.arm4-atelier.laboratory":state};
 const out={state,notes,patch,checks:[]};
 const days=o.days??0;
 archiveRequire(Number.isSafeInteger(days)&&days>=0,"Check days away.");
 if(o.task==="write"){
  const n=Number(labScribe(a)?.system.score)||0;
  archiveRequire(o.selected.length&&new Set(o.selected).size===o.selected.length&&o.selected.length<=n,"Choose up to "+n+" projects · Scribe Latin.");
  const list=o.selected.map(i=>archiveText(a,i));
  archiveRequire(list.every(t=>!t.foreign&&!t.legible),"Choose unpublished personal notes.");
  if(days>10)notes.push("Interrupted · No legible copies this season");
  else list.forEach((t,i)=>{
   texts[o.selected[i]]={...t,legible:true};
   notes.push(t.name+" · Legible copy ready");
  });
  return out;
 }
 const source=o.source,author=source&&deviceActorKey(source);
 archiveRequire(source?.type==="magus"&&author!==deviceActorKey(a)&&source.isOwner!==false&&!source.isToken&&!source.pack,"Choose another editable magus.");
 const t=archiveText(source,o.index);
 archiveRequire(!t.foreign,"Choose the original author.");
 const id=JSON.stringify([author,o.index,t.key]);
 archiveRequire(!texts.some(r=>r.origin===id),"Already in your archive.");
 const imported={...t,author:source.name,origin:id,foreign:true,legible:true};
 const learn=()=>texts.push(imported);
 const theory=Number(realmItem(a,"ability","Magic Theory")?.system.score)||0;
 const label=t.name+" · "+source.name+" · Magic Theory "+t.theory+" · Bonus "+t.bonus;
 if(t.legible){
  learn();notes.push(label,"Legible copy · No translation season needed");
  out.instant=true;return out;
 }
 const options={task:"translate",author:source.name,spells:[{name:t.name,system:{...t.spell,level:t.level}}],
  days,pool:o.pool,code:o.code,obscured:o.obscured,authorInt:Number(source.system.traits.int.score),helpers:o.helpers,adjust:o.adjust};
 options.archive={id,imported};
 const plan=labPlan(a,options);
 notes.push(...plan.notes);
 if(theory<=t.theory)notes.push("Use later · Requires Magic Theory above "+t.theory);
 out.options=options;
 return out;
}
export async function resolveArchive(a,o,d10){
 const out=archivePlan(a,o);
 if(out.options)return resolveLab(a,out.options,d10);
 if(!out.instant){
  const {state,notes}=out;
  state.history.unshift({season:++state.seasons,task:"Write laboratory texts",notes:[...notes],rolls:[]});
 }
 return out;
}
