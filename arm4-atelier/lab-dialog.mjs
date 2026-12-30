import {saveProgress} from "./progress.mjs";
import {experimentControls} from "./experiments.mjs";
import {labState,labPlan,resolveLab,labSpell,labGrimoire,labScales,labVariant} from "./laboratory.mjs";
import {resultCard} from "./rolls.mjs";
import {techniques,forms} from "./layout.mjs";

export async function openLaboratory(a,publish){
 const packs=Array.from(game.packs).filter(p=>p.collection.startsWith("arm4-atelier.spells-")&&p.visible!==false);
 const catalog=(await Promise.all(packs.map(p=>p.getDocuments()))).flat();
 const others=Array.from(game.actors).filter(h=>h.type==="magus"&&h.isOwner&&(h.uuid??h.id)!==(a.uuid??a.id)&&h.id!==a.id);
 laboratoryDialog(a,publish,catalog,others);
}
export function laboratoryDialog(a,publish,library,others=[]){
 const state=labState(a),known=labGrimoire(a);
 const dlg=document.createElement("dialog");
 dlg.className="arm4-check arm4-recovery arm4-device arm4-lab";
 dlg.innerHTML=`<form>
 <h2>Laboratory Activities</h2>
 <div class="status"></div>
 <label>Activity<select name="task">
 <option value="invent">Invent spells</option><option value="learn">Learn from readable copies</option>
 <option value="train">Training with a magus</option><option value="translate">Translate private notes</option>
 <option value="write">Write out own spells</option><option value="copy">Copy readable spells</option>
 <option value="obscure">Obscure own spells</option><option value="extract">Extract Vim vis</option></select></label>
 <label>Project<select name="project"></select></label>
 <label>Teacher<select name="teacher"></select></label>
 <label>Source<select name="source"></select></label>
 <label>Filter<input type="search" name="search" placeholder="Name, Technique or Form"></label>
 <label>Spells<select name="pick" multiple size="5"></select></label>
 <small class="lab-hint"></small>
 <label>Spell name<input name="titleText" maxlength="160" required></label>
 <label>Technique<select name="technique"></select></label>
 <label>Form<select name="art"></select></label>
 <label>Base level<input type="number" min="1" value="5" name="level" required></label>
 <label>Range<select name="range"></select></label>
 <label>Duration<select name="duration"></select></label>
 <label>Target<select name="target"></select></label>
 <label>Requisites<input name="req" placeholder="Arts, e.g. Aquam"></label>
 <label>Effect<textarea name="effect" required rows="3"></textarea></label>
 <label><input type="checkbox" name="ritual">Ritual</label>
 <label>Author<input name="author" required></label>
 <label><input type="checkbox" name="obscured">Deliberately obscured</label>
 <label>Author Intelligence<input type="number" name="authorInt" value="0" required></label>
 <label>Extra code difficulty<input type="number" name="code" min="0" value="0" required></label>
 <label>Botch dice<input name="pool" type="number" min="0" max="240" value="1" required></label>
 <label title="Only one category of difference, page 69">Similar spell<select name="similar"></select></label>
 <label>Assistants<select name="helpers" multiple></select></label>
 <label><input type="checkbox" name="ownText">Working from my own laboratory text</label>
 <label>Days missed<input type="number" name="days" min="0" value="0" required></label>
 <label title="Situational modifiers such as a relevant Affinity">Lab adjustment<input type="number" name="adjust" value="0" required></label>
 <div class="arm4-effects"></div>
 <div class="arm4-blocked" role="alert"></div>
 <label><input name="confirmSeason" required type="checkbox">Commit one season and confirm sources</label>
 <footer><button type="button">Close</button><button type="submit">Resolve season</button></footer>
 <details><summary>Manuscripts and seasonal record</summary><div class="log"></div></details>
 </form>`;
 const form=dlg.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
 const experiment=experimentControls(form,a);
 const info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked");
 const add=(field,label,value=label)=>field.add(new Option(label,String(value)));
 const selected=field=>Array.from(field.selectedOptions,x=>x.value);
 const show=(field,on)=>field.disabled=field.parentElement.hidden=!on;
 const describe=i=>i.name+" · "+i.system.technique+" "+i.system.form+" "+(i.system.level||"General");
 const catalog=Array.from(library).sort((x,y)=>x.name.localeCompare(y.name,"en"));
 const snapshot=()=>JSON.stringify([a.flags?.["arm4-atelier"],a.system,Array.from(a.items,i=>[i.id,i.name,i.system])]);
 const before=snapshot();
 form.querySelector(".status").textContent=state.seasons+" seasons · "+state.projects.length+" ongoing · "+state.texts.length+" manuscripts";
 form.querySelector(".log").textContent=[...state.texts.map(t=>t.author+" · "+(t.obscured?"Obscured":"Readable")+" · "+t.spells.map(describe).join(", ")),
  ...state.history.map(h=>"#"+h.season+" · "+h.task+" · "+[...h.notes,...h.rolls].join(" · "))].join("\n\n")||"No seasons recorded.";
 add(f.project,"New design","");
 for(const p of state.projects) add(f.project,(p.redo?"Reinvent · ":"")+p.spells.map(s=>s.name).join(", ")+" · "+p.progress+" points",p.id);
 add(f.similar,"None","");
 for(const i of known) add(f.similar,describe(i),i.id);
 others.forEach((h,i)=>{add(f.teacher,h.name,i);add(f.helpers,h.name,i);});
 for(const k of techniques) add(f.technique,k);
 for(const k of forms) add(f.art,k);
 for(const [k,v] of Object.entries(labScales)) for(const x of [...v.join("/").split("/"),"Special"]) add(f[k],x);
 let sources=[],busy=false;
 function resetSources(){
  f.source.replaceChildren();
  const task=f.task.value;
  if(["write","obscure"].includes(task)) add(f.source,"Grimoire","known");
  else if(task==="train") add(f.source,"Teacher's Grimoire","teacher");
  else{
   add(f.source,"Core Rulebook","core");
   if(task==="invent"){add(f.source,"Variant of core spell","variant");add(f.source,"Variant of known spell","knownVariant");}
   if(["learn","copy"].includes(task)) add(f.source,"Readable manuscripts","texts");
   if(task!=="extract") add(f.source,"Custom spell","custom");
  }
  f.similar.value="";f.project.value="";f.search.value="";
 }
 function populate(){
  const src=f.source.value;
  const teacher=others[f.teacher.value];
  sources=src==="known"||src==="knownVariant"?known:src==="texts"?state.texts.filter(t=>!t.obscured).flatMap(t=>t.spells):
    src==="teacher"?teacher?labGrimoire(teacher):[]:catalog;
  f.pick.replaceChildren();
  f.pick.multiple=!["variant","knownVariant"].includes(src)&&f.task.value!=="translate";
  sources.forEach((i,k)=>{if(describe(i).toLowerCase().includes(f.search.value.trim().toLowerCase())) add(f.pick,describe(i),k);});
  f.pick.selectedIndex=-1;
 }
 function fillVariant(){
  const i=sources[f.pick.value];
  if(!i) return;
  const s=i.system;
  f.titleText.value=i.name+" (variant)";
  for(const k of ["range","duration","target"]) f[k].value=s[k];
  f.level.value=s.level||5;f.req.value=s.requisites||"";f.effect.value=s.effect||"";f.ritual.checked=s.ritual==="Yes";
 }
 function refresh(){
  const task=f.task.value,project=task==="invent"?f.project.value:"",pick=!project&&task!=="extract";
  const src=f.source.value,custom=pick&&src==="custom",variant=pick&&["variant","knownVariant"].includes(src);
  const design=custom||variant,trans=task==="translate",copying=["copy","write","obscure"].includes(task);
  const spells=pick&&!custom?selected(f.pick).map(k=>labSpell(sources[k])):[];
  const general=spells.length===1&&!spells[0].system.level;
  for(const [key,on] of Object.entries({
   project:task==="invent"&&state.projects.length,teacher:task==="train",source:pick&&f.source.length>1,search:pick&&!custom,pick:pick&&!custom,
   titleText:design,technique:custom,art:custom,level:custom||general,range:design,duration:design,target:design,req:design,effect:design,ritual:design,
   author:trans,obscured:trans,authorInt:trans&&f.obscured.checked,code:trans,pool:trans,
   similar:known.length&&["invent","learn"].includes(task)&&spells.length<2,
   helpers:others.length&&!copying&&task!=="train",adjust:!copying,ownText:task==="invent",days:true
  })) show(f[key],!!on);
  const hint=form.querySelector(".lab-hint");
  hint.textContent=task==="train"&&!others.length?"Requires a second owned magus with known spells.":task==="extract"?"Requires a Magic aura.":project?"Continuing the saved spell design.":variant?"Change the parameters to calculate a new level.":custom?"Enter the final level after applying the guidelines.":trans?"Choose one Hermetic spell. The storyguide supplies its true level.":"Ctrl-click to select multiple spells. Confirm access to any required copies.";
  submit.disabled=true;err.textContent="";info.textContent="";
  try{
   if(general) spells[0].system.level=f.level.valueAsNumber;
   if(custom) spells.push({name:"",system:{level:f.level.valueAsNumber,technique:f.technique.value,form:f.art.value}});
   if(design&&spells.length){
    const i=spells[0],s=i.system;
    const params={range:f.range.value,duration:f.duration.value,target:f.target.value};
    if(variant) s.level=labVariant(s,params);
    i.name=f.titleText.value;
    if(variant){
     s.special="R: "+params.range+" · D: "+params.duration+" · T: "+params.target;
     s.extendedRange=s.extendedDuration=s.extendedTarget="";
     s.description=s.special+"\n\n"+f.effect.value;
    }else s.description=f.effect.value;
    Object.assign(s,params,{requisites:f.req.value,effect:f.effect.value,ritual:f.ritual.checked?"Yes":"No"});
   }
   const o={task,spells,project,ownText:f.ownText.checked,days:f.days.valueAsNumber,adjust:copying?0:f.adjust.valueAsNumber,teacher:others[f.teacher.value],
    helpers:f.helpers.disabled?[]:selected(f.helpers).map(k=>others[k]),similar:f.similar.disabled?"":f.similar.value,
    author:f.author.value.trim(),authorInt:f.authorInt.valueAsNumber,code:f.code.valueAsNumber,pool:f.pool.valueAsNumber,obscured:f.obscured.checked};
   experiment(o,task==="invent"&&!state.projects.find(p=>p.id===project)?.redo);
   const plan=labPlan(a,o);
   if(plan.ownText!=null){f.ownText.disabled=true;f.ownText.checked=plan.ownText;}
   info.textContent=plan.notes.join("\n");submit.disabled=false;return o;
  }catch(error){err.textContent=error.message;}
 }
 form.oninput=ev=>{
  if(busy)return;
  if(ev.target!==f.confirmSeason) f.confirmSeason.checked=false;
  if(ev.target===f.task) resetSources();
  if([f.task,f.project].includes(ev.target))f.ownText.checked=!!state.projects.find(p=>p.id===f.project.value)?.ownText;
  if([f.task,f.source].includes(ev.target)){
   f.search.value="";f.titleText.value="";f.req.value="";f.effect.value="";f.ritual.checked=false;
   for(const k of ["range","duration","target"]) f[k].selectedIndex=0;
   f.level.value="5";
  }
  if([f.task,f.source,f.search,f.teacher].includes(ev.target)) populate();
  if(ev.target===f.pick&&["variant","knownVariant"].includes(f.source.value)) fillVariant();
  refresh();
 };
 form.querySelector("button").onclick=()=>dlg.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const o=refresh();if(!o||!form.checkValidity())return;
  busy=true;submit.disabled=true;
  const verify=()=>{if(before!==snapshot())throw new Error("Character changed. Reopen Laboratory Activities.");};
  try{
   verify();let out;
   await publish(async d10=>{
    out=await resolveLab(a,o,d10);
    const card=document.createElement("div");card.className="arm4-result";
    card.textContent=f.task.selectedOptions[0].textContent+" · Season "+out.state.seasons;
    for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
    for(const note of out.notes){const line=document.createElement("div");line.textContent=note;card.append(line);}
    return card;
   });
   verify();
   await saveProgress(a,out.newTheory?[...out.items,out.newTheory]:out.items,()=>a.update(out.patch));
   dlg.close();
  }catch(error){err.textContent=error.message;busy=false;submit.disabled=false;}
 };
 resetSources();populate();refresh();
 dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
}
