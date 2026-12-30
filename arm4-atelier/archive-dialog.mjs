import {archivePlan,archiveText,resolveArchive} from "./archive.mjs";
import {deviceTexts} from "./devices.mjs";
import {resultCard} from "./rolls.mjs";

export function archiveDialog(a,publish,preview){
 const others=(preview??Array.from(game.actors)).filter(b=>b.id!==a.id&&b.type==="magus"&&b.isOwner!==false&&!b.isToken&&!b.pack);
 const snapshot=b=>JSON.stringify([b.flags?.["arm4-atelier"],b.system,Array.from(b.items,i=>[i.id,i.name,i.system])]);
 const before=new Map([a,...others].map(b=>[b,snapshot(b)]));
 const dlg=document.createElement("dialog");
 dlg.className="arm4-check arm4-recovery arm4-device arm4-lab";
 dlg.innerHTML=`<form><h2>Laboratory Texts</h2>
 <details open><summary>My archive</summary><div style="white-space:pre-line"></div></details>
 <label>Activity<select name="task"><option value="write">Prepare legible copies</option><option value="translate">Acquire or translate a project</option></select></label>
 <label>Author<select name="source"></select></label>
 <label>Projects<select name="projects" size="4" multiple></select></label>
 <label><input type="checkbox" name="obscured">Deliberately obscured</label>
 <label>Extra code difficulty<input name="code" type="number" min="0" value="0" required></label>
 <label>Translation botch dice<input name="pool" type="number" min="0" max="240" value="1" required></label>
 <label>Assistants<select name="helpers" multiple></select></label>
 <label>Lab adjustment<input name="adjust" type="number" value="0" required></label>
 <label>Days away<input name="days" type="number" min="0" value="0" required></label>
 <div class="arm4-effects"></div><div class="arm4-blocked" role="alert"></div>
 <label><input type="checkbox" name="confirmText" required>Confirm access and apply</label>
 <footer><button type="button">Close</button><button type="submit">Apply</button></footer></form>`;
 const form=dlg.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
 const info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked");
 const describe=t=>[t.name,t.kind,t.spell.technique+" "+t.spell.form,t.level,"+"+t.bonus,t.foreign?t.author:t.legible?"Legible":"Personal"].join(" · ");
 const summary=deviceTexts(a).map((_,i)=>{
  const t=archiveText(a,i);
  return [describe(t),t.material,t.shape,t.trigger,"Vis "+t.cost+" "+(t.visArt??""),"Boost "+t.boost,...(t.records??[]).map(r=>"Lab "+r.total+" ("+r.parts.filter(p=>p.value).map(p=>p.label+" "+p.value).join(", ")+")")].filter(Boolean).join(" · ");
 });
 for(const t of a.flags?.["arm4-atelier"]?.longevityTexts??[])summary.push("Longevity · "+t.name+" · Personal formula · See Longevity Potions");
 form.querySelector("details div").textContent=summary.join("\n")||"Complete an enchantment or potion to record a project.";
 others.forEach((b,i)=>{f.source.add(new Option(b.name,i));f.helpers.add(new Option(b.name,i));});
 const source=()=>f.task.value==="write"?a:others[f.source.value];
 function populate(){
  const b=source(),write=b===a;
  f.projects.multiple=write;f.projects.replaceChildren();
  if(b)deviceTexts(b).forEach((t,i)=>{
   if(!t.foreign&&(!write||!t.legible))f.projects.add(new Option(write||t.legible?describe(archiveText(b,i)):"Private notes #"+(i+1),i));
  });
  f.projects.selectedIndex=0;
 }
 let busy=false;
 function refresh(){
  err.textContent=info.textContent="";submit.disabled=true;
  const b=source(),write=b===a,index=Number(f.projects.value||"-1");
  const translate=b&&!write&&!deviceTexts(b)[index]?.legible;
  const fields={source:!write,code:translate,pool:translate,obscured:translate,helpers:translate&&others.length,adjust:translate,days:write||translate};
  for(const [k,on] of Object.entries(fields))f[k].parentElement.hidden=f[k].disabled=!on;
  const ids=el=>Array.from(el.selectedOptions,opt=>Number(opt.value));
  const o={task:f.task.value,source:b,index,selected:ids(f.projects),pool:f.pool.valueAsNumber,days:f.days.disabled?0:f.days.valueAsNumber,
   code:f.code.valueAsNumber,obscured:f.obscured.checked,adjust:f.adjust.valueAsNumber,helpers:ids(f.helpers).map(k=>others[k])};
  try{
   if(!b)throw new Error("Requires another editable magus.");
   info.textContent=archivePlan(a,o).notes.join("\n");submit.disabled=false;return o;
  }catch(e){err.textContent=e.message;}
 }
 form.oninput=ev=>{
  if(busy)return;
  if(ev.target!==f.confirmText)f.confirmText.checked=false;
  if([f.task,f.source].includes(ev.target))populate();
  refresh();
 };
 form.querySelector("button").onclick=()=>dlg.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const o=refresh();if(!o||!form.checkValidity())return;
  busy=true;submit.disabled=true;
  const verify=()=>{
   if([a,o.source,...o.helpers].some(b=>snapshot(b)!==before.get(b)))throw new Error("Actor changed. Reopen Laboratory Texts.");
  };
  try{
   verify();let out;
   await publish(async d10=>{
    out=await resolveArchive(a,o,d10);
    const card=document.createElement("div");card.className="arm4-result";card.textContent="Laboratory texts · "+a.name;
    for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
    for(const n of out.notes){const line=document.createElement("div");line.textContent=n;card.append(line);}
    return card;
   });
   verify();await a.update(out.patch);dlg.close();
  }catch(e){err.textContent=e.message;busy=false;submit.disabled=false;}
 };
 populate();refresh();dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
}
