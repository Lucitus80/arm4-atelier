import {realmItem} from "./aura.mjs";
import {twAdvance} from "./twilight.mjs";

export const seasonLedger=a=>structuredClone(a.flags?.["arm4-atelier"]?.laboratory??
 {projects:[],authors:[],decoded:[],texts:[],history:[],seasons:0});

// ArM4 pp. 185–186. Exposure may occur during obligatory service.
export function fullSeason(o,exposure=false){
 const days=o.days??0;
 if(!Number.isSafeInteger(days)||days<0||days>10)throw new Error("A full season allows at most ten days away.");
 if(o.service&&!exposure&&!o.override)throw new Error("Obligatory service requires a storyguide exception.");
}
export function seasonFields(form){
 const box=document.createElement("div");
 box.innerHTML=`<label>Days away<input name="away" type="number" min="0" max="10" value="0" required></label>
 <label><input name="service" type="checkbox">Obligatory service this season</label>
 <label><input name="override" type="checkbox">Storyguide permits study during service</label>`;
 const ref=form.querySelector(".arm4-effects");
 ref.before(...box.children);
 const f=form.elements;
 return (o,active,exposure=false)=>{
  for(const [el,on] of [[f.away,active],[f.service,active],[f.override,active&&f.service.checked&&!exposure]])
   el.disabled=el.parentElement.hidden=!on;
  if(active)Object.assign(o,{days:f.away.valueAsNumber,service:f.service.checked,override:f.override.checked});
 };
}
// p. 191. Merge an experimental discovery into the same embedded item change.
export function labExperience(a,out,ownText=false){
 if(ownText){out.notes.push("Own laboratory text · No seasonal Magic Theory XP");return;}
 const item=realmItem(a,"ability","Magic Theory");
 if(!item){
  out.newTheory={type:"ability",name:"Magic Theory",img:"icons/svg/book.svg",system:{kind:"Knowledge",category:"Arcane",score:1,xp:0}};
  out.notes.push("Magic Theory +1 XP · New score 1");
  return;
 }
 const updates=out.patch.items??=[];
 let change=updates.find(c=>c._id===item.id&&c.system?.score!=null);
 if(!change){change={_id:item.id,system:{}};updates.push(change);}
 const {score,xp}=twAdvance(Number(change.system.score??item.system.score??0),Number(change.system.xp??item.system.xp??0),1);
 Object.assign(change.system,{score,xp});
 out.notes.push("Magic Theory +1 XP · Score "+score+" · Remaining XP "+xp);
}
export async function saveProgress(a,items,save){
 const created=items.length?await a.createEmbeddedDocuments("Item",items):[];
 try{
  if(created.length!==items.length)throw new Error("Could not create all study items.");
  await save();
 }catch(e){
  if(created.length&&a.deleteEmbeddedDocuments)await a.deleteEmbeddedDocuments("Item",created.map(i=>i.id));
  throw e;
 }
}
