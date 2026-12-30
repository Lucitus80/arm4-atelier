import {seasonFields} from "./progress.mjs";
import {studyLibrary,studyArts,studyPlan,resolveStudy} from "./books.mjs";
import {labGrimoire} from "./laboratory.mjs";
import {resultCard} from "./rolls.mjs";
import {visStock} from "./vis.mjs";

export async function openStudies(a,publish){
 const packs=Array.from(game.packs).filter(p=>p.visible!==false&&(p.collection==="arm4-atelier.abilities"||p.collection.startsWith("arm4-atelier.spells-")));
 const catalog=(await Promise.all(packs.map(p=>p.getDocuments()))).flat();
 studyDialog(a,publish,catalog);
}
export function studyDialog(a,publish,catalog,preview){
 const people=[a,...(preview??Array.from(game.actors)).filter(b=>b.id!==a.id&&b.isOwner!==false&&!b.pack&&!b.isToken)];
 const snapshot=b=>JSON.stringify([b.flags?.["arm4-atelier"],b.system,Array.from(b.items,i=>[i.id,i.name,i.system])]);
 const before=new Map(people.map(b=>[b,snapshot(b)]));
 const lib=studyLibrary(a),magus=a.type==="magus",stock=visStock(a);
 const knowledge=[...a.items,...catalog].filter(i=>i.type==="ability"&&i.system.kind==="Knowledge");
 const subjects=Array.from(new Set(knowledge.map(i=>i.name))).sort();
 const dlg=document.createElement("dialog");
 dlg.className="arm4-check arm4-recovery arm4-device arm4-lab";
 dlg.innerHTML=`<form><h2>Books &amp; Arcane Studies</h2>
 <div class="status"></div>
 <label>Activity<select name="task">
 <option value="read">Study a book</option><option value="register">Catalogue an existing book</option>
 <option value="write">Write a book</option><option value="resume">Continue a summa</option>
 <option value="copy">Copy a book</option></select></label>
 <label>Library<select name="owner"></select></label>
 <label>Volume<select name="volume"></select></label>
 <label>Full copies<input name="copies" type="number" min="1" value="1" required></label>
 <label>Manuscript<select name="draft"></select></label>
 <label>Type<select name="kind"><option value="summa">Summa</option><option value="liber">Liber quaestionum</option><option value="tract">Tractatus</option></select></label>
 <label>Title<input name="bookTitle" required></label>
 <label>Author<input name="author" required></label>
 <label>Language<input name="language" required value="Latin"></label>
 <label>Subject<select name="subject"></select></label>
 <label>Level or target<input name="level" type="number" min="0" value="5" required></label>
 <label>Quality<input name="quality" type="number" value="8" required></label>
 <label>Related spell<select name="spell"></select></label>
 <label>Pawns<input name="pawns" type="number" min="1" max="3" value="1" required></label>
 <label>First pawn<select name="first"></select></label>
 <label>Second · Form<select name="second"></select></label>
 <label>Third · different Art<select name="third"></select></label>
 <label>Assistants<select name="helpers" multiple></select></label>
 <label><input type="checkbox" name="distractions">Apply interrupted reading (p. 95) · −1 Quality per two days beyond ten</label>
 <details><summary>Library &amp; study history</summary><div style="white-space:pre-line"></div></details>
 <div class="arm4-effects" aria-live="polite"></div><div class="arm4-blocked" role="alert"></div>
 <label><input type="checkbox" name="confirmStudy" required>Confirm activity and access to the text or vis</label>
 <footer><button type="button">Close</button><button type="submit">Apply</button></footer></form>`;
 const form=dlg.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
 const season=seasonFields(form);
 const info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked");
 const add=(field,label,value)=>field.add(new Option(label,String(value)));
 const describe=b=>b.title+" · "+b.author+" · "+b.language+" · "+b.subject+" · "+({summa:"Summa L"+b.level,liber:"Liber T"+b.level,tract:"Tractatus"})[b.kind]+" Q"+b.quality+(b.spellName?" · "+b.spellName:"")+" ×"+b.copies;
 if(magus){
  add(f.task,"Study vis · Art","vis");add(f.task,"Study vis · Magic Theory","theory");
  for(const field of [f.first,f.second,f.third])for(const k of studyArts)add(field,k+" · "+stock[k],k);
  f.second.value="Animal";f.third.value="Vim";
 }
 people.forEach((b,i)=>{
  add(f.owner,b.name,i);
  if(i&&b.type==="magus")add(f.helpers,b.name,i);
 });
 lib.drafts.forEach((b,i)=>add(f.draft,b.title+" · "+b.subject+" · "+b.progress+"/"+b.level,i));
 form.querySelector("details div").textContent=[...lib.books.map(describe),...lib.history.map(h=>"#"+h.season+" · "+h.notes.join(" · "))].join("\n")||"No books or studies yet.";
 if(!lib.books.length)f.task.value="register";
 let spells=[],busy=false;
 function populate(field){
  if(!field||field===f.owner||field===f.task){
   f.volume.replaceChildren();
   studyLibrary(people[f.owner.value]).books.forEach((b,i)=>add(f.volume,describe(b),i));
  }
  if(!field||field===f.task){
   const prev=f.subject.value;
   f.subject.replaceChildren();
   if(magus)for(const k of studyArts)add(f.subject,k+(f.task.value==="vis"?" · "+stock[k]:""),k);
   if(f.task.value!=="vis")for(const k of subjects)add(f.subject,k,k);
   if(Array.from(f.subject.options).some(opt=>opt.value===prev))f.subject.value=prev;
  }
  if(!field||[f.subject,f.task,f.kind].includes(field)){
   spells=labGrimoire(a);
   if(f.task.value==="register")spells.push(...catalog.filter(i=>i.type==="spell"));
   spells=spells.filter(s=>[s.system.technique,s.system.form].includes(f.subject.value));
   f.spell.replaceChildren();
   spells.forEach((s,i)=>add(f.spell,s.name+" · "+s.system.level,i));
  }
 }
 function refresh(){
  err.textContent=info.textContent="";submit.disabled=true;
  const task=f.task.value,register=task==="register",writing=register||task==="write",book=["read","copy"].includes(task);
  const theory=task==="theory",vis=theory||task==="vis",tract=f.kind.value==="tract",pawns=f.pawns.valueAsNumber;
  const fields={distractions:task==="read",owner:book,volume:book,copies:task==="copy",draft:task==="resume",kind:writing,bookTitle:writing,author:register,language:writing,
   subject:writing||task==="vis",level:writing&&!tract,quality:register,spell:writing&&tract&&studyArts.includes(f.subject.value),
   pawns:vis,first:theory,second:theory&&pawns>1,third:theory&&pawns>2,helpers:vis&&f.helpers.length};
  for(const [k,on] of Object.entries(fields))f[k].disabled=f[k].parentElement.hidden=!on;
  form.querySelector(".status").textContent=lib.books.length+" works · "+lib.drafts.length+" drafts · "+(register?"No season spent":vis?"One season · Vis is consumed even on a zero":"One season · Requires Scribe in the language of the book");
  const o={task,owner:people[f.owner.value],index:task==="resume"?f.draft.selectedIndex:f.volume.selectedIndex,
   copies:f.copies.valueAsNumber,kind:f.kind.value,title:f.bookTitle.value,author:f.author.value,language:f.language.value,
   subject:f.subject.value,quality:f.quality.valueAsNumber,level:f.level.valueAsNumber,spell:spells[f.spell.selectedIndex],knowledge,
   pawns,arts:[f.first.value,f.second.value,f.third.value],helpers:Array.from(f.helpers.selectedOptions,opt=>people[opt.value])};
  try{
   o.distractions=task==="read"&&f.distractions.checked;
   f.away.max=o.distractions?"":"10";
   season(o,!register);
   info.textContent=studyPlan(a,o).notes.join("\n");submit.disabled=false;return o;
  }catch(e){err.textContent=e.message;}
 }
 form.oninput=ev=>{
  if(busy)return;
  if(ev.target!==f.confirmStudy)f.confirmStudy.checked=false;
  populate(ev.target);refresh();
 };
 form.querySelector("button").onclick=()=>dlg.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const o=refresh();if(!o||!form.checkValidity())return;
  busy=true;submit.disabled=true;
  const verify=()=>{
   if([a,o.owner,...o.helpers].some(b=>snapshot(b)!==before.get(b)))throw new Error("Actor changed. Reopen Studies.");
  };
  let created=[];
  try{
   verify();let out;
   await publish(async d10=>{
    out=await resolveStudy(a,o,d10);
    const card=document.createElement("div");card.className="arm4-result";card.textContent="Studies · "+a.name;
    for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
    for(const n of out.notes){const line=document.createElement("div");line.textContent=n;card.append(line);}
    return card;
   });
   verify();
   if(out.items.length){
    created=await a.createEmbeddedDocuments("Item",out.items);
    if(created.length!==out.items.length)throw new Error("Unable to create the Knowledge.");
   }
   await a.update(out.patch);
   dlg.close();
  }catch(e){
   err.textContent=e.message;busy=false;submit.disabled=false;
   if(created.length&&!preview)await a.deleteEmbeddedDocuments("Item",created.map(i=>i.id));
  }
 };
 populate();refresh();dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
}
