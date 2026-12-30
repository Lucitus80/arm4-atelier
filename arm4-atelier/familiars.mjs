import {bondData,bondKey,bondBands,bondHas,bondSummary,bondRange} from "./bond-state.mjs";
import {bondQualities,bondTraits,cordCosts,familiarPlan,resolveFamiliar} from "./familiar-rules.mjs";
import {traits,techniques,forms} from "./layout.mjs";
import {experimentControls} from "./experiments.mjs";
import {resultCard} from "./rolls.mjs";

export function familiarDialog(actor,publish,preview){
 const dlg=document.createElement("dialog"),s=bondData(actor),base=actor.type==="magus";
 const others=(preview??Array.from(game.actors)).filter(b=>b.type===(base?"familiar":"magus")&&b.isOwner!==false&&!b.isToken&&!actor.isToken&&!b.pack&&
  (s?b.id===(base?s.animal:s.magus):!bondData(b)));
 dlg.className="arm4-check arm4-recovery arm4-device arm4-lab";
 dlg.innerHTML=`<form>
 <h2>Familiar Bond</h2><div class="status"></div>
 <label>Partner<select name="partner"></select></label>
 <label>Action<select name="task"></select></label>
 <label><input type="checkbox" name="trust">Inherent magic and free mutual trust</label>
 <label><input type="checkbox" name="human">Retain pre-existing human intelligence</label>
 <label>Applicable Affinities<input name="affinity" type="number" min="0" value="0" required></label>
 <label>Golden Cord<select name="gold"></select></label>
 <label>Silver Cord<select name="silver"></select></label>
 <label>Bronze Cord<select name="bronze"></select></label>
 <label>Distance<select name="band"></select></label>
 <label>Acting or affected partner<select name="side"></select></label>
 <label>Power<select name="power"></select></label>
 <label>Transfer lock<select name="lock"></select></label>
 <label>Body levels<input name="loss" type="number" min="1" max="5" value="1" required></label>
 <label>Concentration die<select name="mode"><option>Simple</option><option>Stress</option></select></label>
 <label>Botch dice<input name="pool" type="number" min="0" max="100" value="1" required></label>
 <section class="quality-chooser">
 <label>Quality<select name="quality"></select></label>
 <label>Natural power<select name="attune"></select></label>
 <label>Magus gains<select name="left"></select></label>
 <label>Magus gains<input name="gift" type="text"></label>
 <label>Familiar gains<select name="right"></select></label>
 <label>Magus Art<select name="art"></select></label>
 <label>Power level<input name="level" type="number" min="1" max="15" value="5"></label>
 <label><input name="external" type="checkbox">Power affects others</label>
 <label>Signed cost<input name="cost" type="number" value="5"></label>
 <label>Power, fear or detail<input type="text" name="detail" maxlength="160"></label>
 <button type="button" class="add-quality">Add quality</button><div class="chosen"></div>
 </section>
 <label>Changes and quirks<textarea rows="2" name="note"></textarea></label>
 <div class="arm4-effects"></div><div class="arm4-blocked" role="alert"></div>
 <label><input type="checkbox" name="confirmBond" required>Confirm choices, consequences and storyguide approval</label>
 <footer><button type="button">Close</button><button type="submit">Resolve</button></footer>
 <details><summary>Bond record</summary><div class="log"></div></details>
 </form>`;
 const form=dlg.querySelector("form"),el=form.elements,info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked");
 const submit=form.querySelector("[type=submit]"),box=form.querySelector(".quality-chooser"),experiment=experimentControls(form,actor);
 const add=(field,text,key=text)=>field.add(new Option(text,String(key)));
 const action=(id,label)=>add(el.task,label,id);
 const show=(field,on)=>field.disabled=field.parentElement.hidden=!on;
 const number=k=>el[k].disabled?0:Number(el[k].value);
 const pair=()=>base?[actor,others[Number(el.partner.value)]]:[others[Number(el.partner.value)],actor];
 const snapshots=()=>JSON.stringify(pair().map(b=>b&&[b.system,b.flags?.["arm4-atelier"],Array.from(b.items,i=>[i.id,i.name,i.system])]));
 const choices=[];
 let before,busy=false;
 const labels={strength:"2 · Determine strength",cords:"2 · Forge cords",temper:"3 · Temper bond",close:"4 · Close enchantment"};
 others.forEach((b,k)=>add(el.partner,b.name,k));
 for(const k of ["gold","silver","bronze"])cordCosts.forEach((cost,n)=>add(el[k],"+"+n+" · "+cost+" points",n));
 bondBands.forEach((v,k)=>add(el.band,v,k));el.band.value=String(s?.band??2);
 for(const [key,cost] of Object.entries(bondQualities))add(el.quality,key+" ("+(cost>0?"+":"")+cost+")",key);
 add(el.quality,"Custom");
 for(const k of [...techniques,...forms])add(el.art,k);
 if(!s)action("open","1 · Open enchantment");
 else if(s.phase!=="bound"){action(s.phase,labels[s.phase]);action("interrupt","Interrupt · Lose progress");}
 else{
  action("range","Set distance");action("free","Familiar frees the magus · 9+");action("release","End mental influence");
  action("day","Begin new day");
  for(const [q,id,label] of [["Shared Senses","senses","Borrow a sense"],["Shapechange","shape","Shapechange"],["Shared Magic","borrow","Use shared magic"],
   ["Transfer Fatigue","fatigue","Transfer fatigue already taken"],["Transfer Wounds","wound","Transfer wound already taken"],
   ["Sympathetic Pain","pain","Share pain for one round"],["Sympathetic Wounds","injury","Resist partner’s wound"],["Sympathetic Fatigue","shock","Resist partner’s fatigue"]])
    if(bondHas(s,q)) action(id,label);
  if(s.sense!=null)action("senseEnd","End shared senses");
  if(s.shapes.some(Boolean)){action("hour","Hourly Fatigue check");action("return","Return to natural form");}
  if(s.pain!=null)action("round","End sympathetic pain");
  for(const q of s.qualities)if(["Primary Power","Secondary Power"].includes(q.name))add(el.power,q.name+" · "+q.note,q.name);
  if(el.power.length)action("power","Use familiar power");
  for(const [k,l] of Object.entries(s.transfer))if(l)add(el.lock,s.names[l.recipient]+" · "+l.key,k);
  if(el.lock.length)action("unlock","Confirm permanent recovery");
  action("retemper","Re-temper · One season");action("award","Storyguide quality award");action("death","Death · End bond");
 }
 el.affinity.value=s?.affinity??0;
 form.querySelector(".status").textContent=bondSummary(actor);
 form.querySelector(".log").textContent=s?[...s.qualities.map(q=>q.name+" "+q.cost+" · "+[q.note,q.left,q.right,q.art].filter(Boolean).join(" / ")),
  ...s.history,...(s.experiment?.effects??[]),...(s.shapes??[]).map((active,i)=>active?s.names[i]+" transformed":""),
  s.sense!=null?"Borrowing senses · "+s.names[s.sense]:""].filter(Boolean).join("\n"):"No bond yet.";
 function fields(){
  const [m,f]=pair(),k=el.quality.value,kind=({"Shared Ability":"ability","Mental Communication":"personality","Exchange Virtues":"virtue","Exchange Flaws":"flaw"})[k];
  const power=["Primary Power","Secondary Power"].includes(k),exchange=k.startsWith("Exchange");
  for(const [key,on] of Object.entries({attune:k==="Attunement",gift:exchange,left:bondTraits[k]||kind&&!exchange,right:bondTraits[k]||kind,art:power,level:power,external:power,cost:k==="Custom",detail:k!=="Attunement"}))show(el[key],!!on);
  for(const [field,source] of [[el.left,f],[el.right,m]]){
   field.replaceChildren();
   if(bondTraits[k])for(const stat of bondTraits[k])add(field,traits[stat],stat);
   if(kind&&source)for(const item of source.items)if(item.type===kind)add(field,item.name);
  }
  el.attune.replaceChildren();
  for(const p of s?.powers??[])add(el.attune,p);
 }
 function choosePartner(){
  const [m,f]=pair();before=snapshots();el.side.replaceChildren();
  if(!m||!f)return;
  add(el.side,m.name,0);add(el.side,f.name,1);el.side.value=base?"0":"1";
  fields();
 }
 function display(){
  const list=form.querySelector(".chosen");list.replaceChildren();
  choices.forEach((q,i)=>{
   const button=document.createElement("button");button.type="button";
   button.textContent="× "+q.name+" · "+q.cost+" "+(q.note||"");
   button.onclick=()=>{choices.splice(i,1);display();};list.append(button);
  });
  el.confirmBond.checked=false;refresh();
 }
 form.querySelector(".add-quality").onclick=()=>{
  const name=el.quality.value;
  choices.push({name,cost:bondQualities[name]??number("cost"),note:name==="Attunement"?el.attune.value:el.detail.value.trim(),
   left:name.startsWith("Exchange")?el.gift.value:el.left.value,right:el.right.value,art:el.art.disabled?"":el.art.value,level:number("level"),external:el.external.checked});
  el.detail.value="";display();
 };
 function refresh(){
  const [m,f]=pair(),act=el.task.value;
  submit.disabled=true;err.textContent=info.textContent="";
  const selecting=["temper","retemper","award"].includes(act);
  box.hidden=!selecting;
  for(const field of box.querySelectorAll("input,select"))field.disabled=!selecting||field.parentElement.hidden;
  for(const [k,on] of Object.entries({partner:!s,trust:act==="open",human:act==="open",affinity:["strength","retemper"].includes(act),
   gold:act==="cords",silver:act==="cords",bronze:act==="cords",band:act==="range",power:act==="power",lock:act==="unlock",
   side:["senses","shape","hour","return","borrow","fatigue","wound","injury","shock"].includes(act),loss:["injury","wound"].includes(act),
   mode:["shape","borrow"].includes(act),pool:["shape","hour","borrow","shock","injury","free"].includes(act)})) show(el[k],on);
  const o={action:act,trust:el.trust.checked,human:el.human.checked,affinity:number("affinity"),gold:number("gold"),silver:number("silver"),bronze:number("bronze"),
   band:number("band"),side:["free","power"].includes(act)?1:number("side"),power:el.power.value,lock:el.lock.value,mode:el.mode.value,
   pool:number("pool"),loss:number("loss"),choices,note:el.note.value.trim()};
  experiment(o,act==="strength"&&base);
  if(!m||!f){err.textContent="Create or select a separate owned world actor for each partner. Both must be editable.";return;}
  try{
   const plan=familiarPlan(m,f,o);
   info.textContent=[...plan.notes,...(s?.phase==="bound"?["Day "+s.day+" · Ranged benefits "+(bondRange(s,"positive")?"active":"out of range")]:[])].join("\n");
   submit.disabled=false;return o;
  }catch(error){err.textContent=error.message;}
 }
 form.oninput=ev=>{
  if(busy)return;
  if(ev.target!==el.confirmBond)el.confirmBond.checked=false;
  if(ev.target===el.partner)choosePartner();
  if(ev.target===el.quality)fields();
  if(ev.target===el.task){choices.length=0;display();}else refresh();
 };
 form.querySelector("footer button").onclick=()=>dlg.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const o=refresh();if(!o||!form.checkValidity())return;
  busy=true;submit.disabled=true;
  const actors=pair(),verify=()=>{if(before!==snapshots())throw new Error("Partner changed. Reopen Familiar Bond.");};
  try{
   verify();let out;
   await publish(async d10=>{
    out=await resolveFamiliar(...actors,o,d10);
    const card=document.createElement("div");card.className="arm4-result";
    card.textContent=actors.map(b=>b.name).join(" · ")+" · "+el.task.selectedOptions[0].textContent;
    for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
    for(const text of out.notes){const line=document.createElement("div");line.textContent=text;card.append(line);}
    return card;
   });
   verify();
   const added=[];
   try{
    for(const [i,items] of out.gifts.entries())if(items.length)added.push([actors[i],await actors[i].createEmbeddedDocuments("Item",items)]);
    if(preview){for(const [i,b] of actors.entries())await b.update(out.patches[i]);}
    else await actor.constructor.updateDocuments(actors.map((b,i)=>({_id:b.id,...out.patches[i]})));
   }catch(error){
    if(!preview)for(const [b,items] of added)await b.deleteEmbeddedDocuments("Item",items.map(t=>t.id));
    throw error;
   }
   dlg.close();
  }catch(error){err.textContent=error.message;busy=false;submit.disabled=false;}
 };
 choosePartner();refresh();dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();
}
