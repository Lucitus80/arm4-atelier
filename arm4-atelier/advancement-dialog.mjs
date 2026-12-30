import {advancementState,advancementPlan,resolveAdvancement,advSubject,advCasual,learnsFast} from "./advancement.mjs";
import {seasonFields,saveProgress} from "./progress.mjs";
import {techniques,forms} from "./layout.mjs";
import {resultCard} from "./rolls.mjs";

export function advancementDialog(a,publish,preview){
 const state=advancementState(a),magus=a.type==="magus";
 const others=(preview??Array.from(game.actors)).filter(b=>b.id!==a.id&&b.isOwner!==false&&!b.pack&&!b.isToken);
 const snapshot=b=>JSON.stringify([b.flags?.["arm4-atelier"],b.system,Array.from(b.items,i=>[i.id,i.name,i.system])]);
 const before=new Map([a,...others].map(b=>[b,snapshot(b)]));
 const dlg=document.createElement("dialog");
 dlg.className="arm4-check arm4-recovery arm4-device arm4-lab";
 dlg.innerHTML=`<form><h2>Advancement</h2><div class="status"></div>
 <label>Activity<select name="task">
 <option value="story">Award story experience</option><option value="spend">Spend awarded XP</option>
 <option value="practice">Practice a Skill or Talent</option><option value="exposure">Daily exposure</option>
 <option value="train">Training · Skill or Knowledge</option><option value="lecture">Lectio · Knowledge</option>
 <option value="dispute">Disputatio · Knowledge</option></select></label>
 <label>Story title<input name="storyTitle" required></label>
 <label>Magnitude XP<input type="number" min="0" name="magnitude" value="1" required></label>
 <label>Roleplaying XP<input type="number" min="0" name="roleplay" value="1" required></label>
 <label>Abilities used and spells successfully cast<select name="used" multiple size="5" required></select></label>
 <label><input type="checkbox" name="extended">Storyguide allows multiple XP per spell for a season or longer</label>
 <label>Award<select name="award"></select></label>
 <label>Teacher<select name="teacher"></select></label>
 <label>Subject<select name="subject"></select></label>
 <label>Art<select name="art"></select></label>
 <label>Text title<input name="book" required></label>
 <label>Text Quality<input type="number" name="quality" min="0" value="6" required></label>
 <label>Practice activity<input name="note" required></label>
 <label>Botch dice<input name="pool" type="number" min="0" max="240" value="1" required></label>
 <label><input type="checkbox" name="daily">Storyguide confirms daily exposure</label>
 <details><summary>Advancement history</summary><div style="white-space:pre-line"></div></details>
 <div class="arm4-effects" aria-live="polite"></div><div class="arm4-blocked" role="alert"></div>
 <label><input type="checkbox" name="confirmXP" required>Confirm and apply</label>
 <footer><button type="button">Close</button><button type="submit">Apply</button></footer></form>`;
 const form=dlg.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
 const season=seasonFields(form),info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked");
 const add=(field,label,value)=>field.add(new Option(label,String(value)));
 if(magus){
  add(f.task,"Practice spell mastery","master");add(f.task,"Disputatio · Art","art");
  for(const k of [...techniques,...forms])add(f.art,k,k);
 }
 if(learnsFast(a))add(f.task,"Fast Learner · Summer "+a.system.year,"summer");
 const own=Array.from(a.items).filter(i=>i.type==="ability"||magus&&i.type==="spell"&&i.system.mastered!=="Yes"&&Number(i.system.level)>0);
 const label=i=>i.name+(i.type==="spell"?" · Level "+i.system.level:" · Score "+i.system.score)+" · "+(i.system.xp||0)+" XP";
 own.forEach((i,k)=>add(f.used,label(i),k));
 others.forEach((t,k)=>add(f.teacher,t.name,k));
 state.awards.forEach((x,k)=>{if(x.left)add(f.award,x.title+" · "+x.left+"/"+x.points+" XP",k);});
 if(f.award.length)f.task.value="spend";
 form.querySelector("details div").textContent=state.history.map(h=>[h.task,...h.notes,...h.rolls].join(" · ")).join("\n")||"No awards or activities yet.";
 let busy=false,choices=[];
 const lesson=()=>["train","dispute","art","lecture"].includes(f.task.value);
 function populate(){
  const task=f.task.value,award=state.awards[f.award.value];
  f.subject.replaceChildren();
  choices=lesson()?Array.from(others[f.teacher.value]?.items??[]).filter(i=>i.type==="ability"&&(i.system.kind==="Knowledge"||task==="train"&&i.system.kind==="Skill")):
   own.filter(i=>{
    if(task==="spend")return award&&(award.summer||award.eligible.includes(advSubject(i)))&&
     (!award.spent.includes(advSubject(i))||i.type==="spell"&&award.extended);
    if(task==="exposure")return advCasual(i);
    if(task==="master")return i.type==="spell";
    return i.type==="ability"&&["Skill","Talent"].includes(i.system.kind)&&Number(i.system.score)>0;
   });
  choices.forEach((i,k)=>add(f.subject,label(i),k));
 }
 function refresh(){
  err.textContent=info.textContent="";submit.disabled=true;
  const task=f.task.value,story=task==="story",practice=task==="practice",lecture=task==="lecture",spend=task==="spend";
  const active=!story&&!spend&&task!=="summer";
  const fields={storyTitle:story,magnitude:story,roleplay:story,used:story,extended:story&&magus,award:spend,
   teacher:lesson(),subject:spend||active&&task!=="art",art:task==="art",book:lecture,quality:lecture,note:practice,pool:practice,daily:task==="exposure"};
  for(const [k,on] of Object.entries(fields))f[k].disabled=f[k].parentElement.hidden=!on;
  form.querySelector(".status").textContent=story?"Trifling 0 · Moderate 1–2 · High 2–3 · Extreme 3+ · Roleplaying 0–2. Select all eligible subjects.":
   spend?"One XP per subject per story. Unspent points stay with the award.":task==="exposure"?"Import or create a Casual Knowledge first. Exposure stops at score 4.":
   active?"One season · For direct instruction by an apprentice’s master, use Apprentices.":"One extra XP per summer.";
  const item=choices[f.subject.selectedIndex];
  const o={task,title:f.storyTitle.value,magnitude:f.magnitude.valueAsNumber,roleplay:f.roleplay.valueAsNumber,
   used:Array.from(f.used.selectedOptions,opt=>own[opt.value]),extended:f.extended.checked,index:Number(f.award.value),
   item,teacher:lesson()?others[f.teacher.value]:null,ability:item,art:f.art.value,text:f.book.value,quality:f.quality.valueAsNumber,
   note:f.note.value,pool:f.pool.valueAsNumber,daily:f.daily.checked};
  season(o,active,task==="exposure");
  try{
   info.textContent=advancementPlan(a,o).notes.join("\n");submit.disabled=false;return o;
  }catch(e){err.textContent=e.message;}
 }
 form.oninput=ev=>{
  if(busy)return;
  if(ev.target!==f.confirmXP)f.confirmXP.checked=false;
  if([f.task,f.award,f.teacher].includes(ev.target))populate();
  refresh();
 };
 form.querySelector("button").onclick=()=>dlg.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const o=refresh();if(!o||!form.checkValidity())return;
  busy=true;submit.disabled=true;
  const verify=()=>{
   if([a,o.teacher].filter(Boolean).some(b=>snapshot(b)!==before.get(b)))throw new Error("Actor changed. Reopen Advancement.");
  };
  try{
   verify();let out;
   await publish(async d10=>{
    out=await resolveAdvancement(a,o,d10);
    const card=document.createElement("div");card.className="arm4-result";card.textContent="Advancement · "+a.name;
    for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
    for(const n of out.notes){const line=document.createElement("div");line.textContent=n;card.append(line);}
    return card;
   });
   verify();
   await saveProgress(a,out.items,()=>a.update(out.patch));
   dlg.close();
  }catch(e){err.textContent=e.message;busy=false;submit.disabled=false;}
 };
 populate();refresh();dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
}
