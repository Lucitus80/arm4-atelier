import {saveProgress} from "./progress.mjs";
import {experimentControls} from "./experiments.mjs";
import {deviceMaterials,deviceSizes,frequencies,chargeMods,penModes,devicePlan,resolveDevice,deviceUses,seasonalVis,deviceWorkLab,deviceTexts,combinedPlan,resolveCombined,deviceRound} from "./devices.mjs";
import {deviceItems,deviceState,deviceActorKey} from "./device-state.mjs";
import {deviceBonuses} from "./device-bonuses.mjs";
import {resultCard} from "./rolls.mjs";
import {visStock} from "./vis.mjs";

export function deviceDialog(a,publish,others=Array.from(game.actors).filter(x=>x.visible!==false)){
  const gear=deviceItems(a),spells=Array.from(a.items).filter(i=>i.type==="spell");
  const people=Array.from(new Map([a,...others].map(x=>[deviceActorKey(x),x])).values());
  const magus=a.type==="magus",dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-recovery arm4-device";
  dialog.innerHTML=`<form>
    <h2>Enchanted Items</h2>
    <label>Object<select name="object"></select></label>
    <div class="status"></div>
    <label>Action<select name="task"></select></label>
    <label>Power<select name="power"></select></label>
    <label title="Use a known protective power if applicable">Item protection<select name="ward"></select></label>
    <label>Shape or vessel<input name="shape" type="text" maxlength="80"></label>
    <label>Material<select name="material"></select></label>
    <label>Size<select name="size"></select></label>
    <label>Effect<select name="effect"></select></label>
    <label>Charm resistance<input name="charmLevel" type="number" value="10" min="1" required></label>
    <label>Form and effect<select name="bonus"></select></label>
    <label>Frequency<select name="frequency"></select></label>
    <label><span>Trigger</span><input name="trigger" type="text" maxlength="140" required></label>
    <label>Penetration<select name="pen"></select></label>
    <label>Charges<select name="charges"></select></label>
    <label><input name="rechargeable" type="checkbox">Rechargeable (+5)</label>
    <label><input name="selfOnly" type="checkbox">Device alone (half level)</label>
    <label><input name="openRange" type="checkbox">Allow range vis (+3)</label>
    <label><input name="openDuration" type="checkbox">Allow duration vis (+3)</label>
    <label><input name="maintain" type="checkbox">Device concentrates (+5)</label>
    <label><input name="restrict" type="checkbox">Restricted users (+3)</label>
    <label>Allowed users<select name="users" multiple required></select></label>
    <label>Boost pawns<input name="boost" value="0" type="number" min="0" required></label>
    <label><input type="checkbox" name="extended">Brew with extended duration</label>
    <label>Spend vis from<select name="payment"><option value="tech">Technique</option><option value="form">Form</option></select></label>
    <label><input type="checkbox" name="rebrew">Reinvent flawed potion</label>
    <label><input type="checkbox" name="useText">Use matching lab text</label>
    <label>Source text<select name="textIndex"><option value="-1">Best personal match</option></select></label>
    <label><input type="checkbox" name="specialty">Record Magic Theory specialty in new text</label>
    <label>Target(s)<select name="recipients" multiple></select></label>
    <label>Distance in paces<input name="paces" type="number" min="0" value="0" required></label>
    <label><input type="checkbox" name="range">Extend range</label>
    <label><input type="checkbox" name="duration">Extend duration</label>
    <label>Technique pawns<input name="techPawns" type="number" min="0" value="0" required></label>
    <label>Motion EF<input name="motion" type="number" min="0" value="0" required></label>
    <label><input name="cover" type="checkbox">Cover (+3 EF)</label>
    <label>Die<select name="die"><option>Stress</option><option>Simple</option></select></label>
    <label>Base botch dice<input name="pool" type="number" value="1" min="0" max="90" required></label>
    <label><span>Lab adjustment</span><input name="adjust" type="number" value="0" required></label>
    <label>Assistants<select name="helpers" multiple></select></label>
    <label>Days away<input type="number" name="days" min="0" value="0" required></label>
    <div class="combined"><small></small>
     <button type="button" class="queue">Set aside and add another</button>
     <button type="button" class="undo">Remove last</button></div>
    <div class="arm4-effects"></div>
    <label><input type="checkbox" name="confirmed" required><span></span></label>
    <div class="arm4-blocked"></div>
    <footer><button type="button">Close</button><button type="submit">Confirm</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
  const experiment=experimentControls(form,a);
  const show=(el,on)=>el.disabled=el.parentElement.hidden=!on;
  const add=(el,text,value)=>el.add(new Option(text,String(value)));
  const list=(el,obj,fmt)=>Object.entries(obj).forEach(([k,v])=>add(el,fmt(k,v),k));
  const signedDevice=v=>v<0?v:"+"+v;
  const assistants=people.filter(b=>b.type==="magus"&&b.id!==a.id&&!b.isToken&&!b.pack&&b.isOwner!==false);
  assistants.forEach((b,k)=>add(f.helpers,b.name,k));
  deviceTexts(a).forEach((t,k)=>add(f.textIndex,t.name+" · "+(t.foreign?t.author:"Personal")+" +"+t.bonus+" · "+(t.shape||t.kind||"#"+(k+1)),k));
  const queue=[],bar=form.querySelector(".combined"),stage=bar.querySelector(".queue"),undo=bar.querySelector(".undo");
  const season=o=>({experiment:!!o.experiment,risk:o.risk,days:o.days,helpers:o.helpers,awardArt:o.awardArt,awardAbility:o.awardAbility,valuables:o.valuables});
  const orders=o=>[...queue,{item:get(),o}];
  for(const i of gear) add(f.object,i.name+(deviceState(i)?" ✦":""),i.id);
  for(const i of spells) add(f.effect,i.name+" · "+(i.system.level||"General"),i.id);
  add(f.effect,"Charm Against Magic · ReVi","charm");
  list(f.material,deviceMaterials,(k,v)=>k+" · "+v);
  list(f.size,deviceSizes,(k,v)=>k+" ×"+v);
  list(f.frequency,frequencies,(k,v)=>k+(/^[0-9]/.test(k)?" per day":"")+" · "+signedDevice(v));
  list(f.charges,chargeMods,(k,v)=>k==="0"?"No charge limit":k+" · "+signedDevice(v));
  list(f.pen,penModes,(k,v)=>k+" · "+signedDevice(v));
  add(f.bonus,"No matching bonus",-1);
  deviceBonuses.forEach(([shape,n,kind],i)=>add(f.bonus,shape+" +"+n+" · "+kind,i));
  for(const x of people){
    add(f.users,x.name,deviceActorKey(x));
    add(f.recipients,x.name+(x===a?" (self)":""),deviceActorKey(x));
  }
  const get=()=>gear.find(i=>i.id===f.object.value);
  const snapshot=()=>JSON.stringify([assistants.map(h=>[h.id,h.system,h.flags?.["arm4-atelier"],Array.from(h.items,i=>[i.name,i.system])]),a.flags?.["arm4-atelier"],a.system.arts,a.system.body,a.system.fatigue,a.system.traits,deviceRound(),Array.from(a.items,i=>[i.id,i.name,i.system,deviceState(i)])]);
  const before=snapshot();
  const status=form.querySelector(".status"),info=form.querySelector(".arm4-effects"),err=form.querySelector(".arm4-blocked");
  const known=p=>p.known.includes(deviceActorKey(a))||globalThis.game?.user?.isGM;
  function choose(){
    const item=get(),d=deviceState(item);
    f.task.replaceChildren();f.power.replaceChildren();f.ward.replaceChildren();
    add(f.ward,"Automatic charms only",-1);
    f.shape.value=item?.name||"";
    if(!item||d?.broken) return;
    if(d?.powers.length){
      if(d.powers.some(p=>!p.charm)) add(f.task,"Activate / apply","use");
      if(d.powers.some(p=>Number(p.frequency))) add(f.task,"Begin new day","reset");
      d.powers.forEach((p,i)=>add(f.power,known(p)?p.name+" · "+deviceUses(p):"Unknown power "+(i+1),i));
      d.powers.forEach((p,i)=>{if(known(p)&&!p.charm)add(f.ward,p.name+" · "+p.base,i);});
      f.power.value=String(Math.max(0,d.powers.findIndex(p=>!p.charm)));
    }
    if(magus){
      if(!d){
        add(f.task,"Prepare for enchantment","prepare");add(f.task,"Lesser device","lesser");add(f.task,"Brew potion","brew");
      }else{
        if(d.kind==="invested"){
          add(f.task,d.project?"Continue investment":"Invest effect",d.project?"continue":"invest");
          if(!d.owner&&!d.project) add(f.task,"Make personal talisman","attune");
          if(d.owner===deviceActorKey(a)) add(f.task,"Add attunement","bonus");
        }
        if(d.powers.some(p=>p.rechargeable)) add(f.task,"Recharge","recharge");
        if(d.kind!=="brew") add(f.task,"Investigate","investigate");
      }
    }
    if(d) add(f.task,"Break permanently","break");
  }
  function refresh(){
    const item=get(),d=deviceState(item),action=f.task.value,index=Number(f.power.value),p=d?.powers[index];
    const brew=action==="brew",use=action==="use",design=["invest","lesser"].includes(action);
    const create=design||brew,lab=create||action==="continue",probe=action==="investigate";
    const charm=design&&f.effect.value==="charm",normal=design&&!charm;
    const spell=spells.find(i=>i.id===f.effect.value),s=spell?.system;
    const constant=f.frequency.value==="Constant"||charm;
    const aimed=use&&p?.spell.aimed==="Yes"&&d.kind!=="brew";
    const setup=action==="prepare"||action==="lesser";
    const roll=use&&!p?.selfOnly;
    for(const [key,visible] of Object.entries({
      task:!!action,power:use||action==="recharge",shape:setup||brew,material:setup,size:setup,effect:create,charmLevel:charm,
      bonus:design||action==="bonus",frequency:normal,trigger:brew||normal&&!constant,pen:normal,charges:design&&!constant,
      rechargeable:design&&!constant&&Number(f.charges.value),selfOnly:normal,openRange:normal&&s?.extendedRange,
      openDuration:normal&&s?.extendedDuration,maintain:normal&&s?.duration==="Concentration",restrict:design,users:design&&f.restrict.checked,
      days:lab||probe,helpers:(lab||probe)&&assistants.length,textIndex:create&&f.useText.checked,rebrew:brew,boost:brew,extended:brew&&s?.extendedDuration,payment:create,specialty:lab,useText:create,recipients:roll,paces:roll&&d.kind!=="brew",
      range:use&&p?.openRange,duration:use&&p?.openDuration,techPawns:use&&(p?.openRange&&f.range.checked||p?.openDuration&&f.duration.checked),
      motion:aimed,cover:aimed,die:roll,pool:probe||roll&&f.die.value==="Stress",adjust:lab||probe||aimed,confirmed:!!action
    })) show(f[key],!!visible);
    f.trigger.previousElementSibling.textContent=brew?"Application":"Physical trigger";
    f.adjust.previousElementSibling.textContent=aimed?"Targeting modifier":"Lab adjustment";
    const check=k=>!f[k].disabled&&f[k].checked,num=k=>f[k].disabled?0:f[k].valueAsNumber;
    const selected=k=>Array.from(f[k].selectedOptions,x=>x.value);
    const recipients=people.filter(x=>selected("recipients").includes(deviceActorKey(x))).map(x=>({
      key:deviceActorKey(x),name:x.name,self:x===a,size:x.system.size??0,paces:x===a?0:num("paces")}));
    const o={action,index,spell,charm,charmLevel:num("charmLevel"),material:f.material.value,shape:f.shape.value,size:f.size.value,
      bonus:Number(f.bonus.value),frequency:f.frequency.value,trigger:f.trigger.value,penetration:f.pen.value,charges:f.charges.disabled?0:Number(f.charges.value),
      users:check("restrict")?selected("users"):[],boost:num("boost"),payForm:f.payment.value==="form",adjust:num("adjust"),recipients,
      pool:num("pool"),die:f.die.value,motion:num("motion"),techPawns:num("techPawns"),confirmed:f.confirmed.checked};
    for(const k of ["maintain","selfOnly","openRange","openDuration","extended","useText","specialty","rechargeable","range","duration","cover"]) o[k]=check(k);
    o.days=num("days");o.textIndex=Number(f.textIndex.value);
    o.helpers=f.helpers.disabled?[]:selected("helpers").map(k=>assistants[k]);
    o.rebrew=check("rebrew");experiment(o,(lab||probe)&&!o.rebrew);
    show(f.ward,probe&&o.experiment&&f.ward.length>1);
    if(!f.ward.disabled) o.ward=Number(f.ward.value);
    const cap=d?.kind==="invested"?(" · "+(d.powers.reduce((v,e)=>v+e.cost,0)+(d.project?.cost??0))+" / "+d.capacity+" pawns"):"";
    status.textContent=d?(d.broken?"Broken":d.kind+" · "+d.shape+cap+" · "+d.seasons+" seasons"):
      magus?"Maximum vis this season · "+seasonalVis(a):"Use an enchanted object";
    if(d?.experiments) status.textContent+=" · "+d.experiments.flatMap(r=>r.protected?["Item protected"]:r.effects).join(" · ");
    if(d?.project) status.textContent+=" · "+d.project.name+" "+d.project.progress+" / "+d.project.level;
    if(d) for(const power of d.powers) if(known(power))
      status.textContent+="\n"+power.name+" · "+power.spell.technique+" "+power.spell.form+" "+power.base+" · Modified "+power.level+" · "+power.trigger+" · "+deviceUses(power);
    f.confirmed.nextElementSibling.textContent=action==="break"?"Permanently destroy all powers":action==="reset"?"A new day has begun":
      use?"Trigger known and performed. Check range, targets and one effect per round.":"Commit one season and the displayed costs";
    err.textContent="";info.textContent="";submit.disabled=true;
    bar.hidden=!create&&!queue.length;
    stage.disabled=true;undo.hidden=!queue.length;
    bar.querySelector("small").textContent=queue.length?"Set aside · "+queue.map(r=>r.item.name+" / "+(r.o.spell?.name??"Charm")).join(", ")+" · Current design also included. Days, assistants and experiment apply to all.":"Optional · Combine designs of one type and Art pair.";
    if(!action){
      info.textContent=d?.broken?"Powers lost.":"Add a weapon, armor or equipment first. Only magi can enchant items.";
      return;
    }
    try{
      if(brew&&(!spell||f.effect.value==="charm")) throw new Error("Choose a non-ritual spell from the Grimoire.");
      if(use&&!known(p)&&!f.confirmed.checked) throw new Error("Investigate this power or confirm you already know its trigger.");
      if(queue.length&&(!create||o.rebrew||queue.some(r=>r.o.rebrew)))throw new Error("Combine only new investments, lesser devices or potion batches of one kind.");
      const plan=queue.length?combinedPlan(a,orders(o),season(o)):devicePlan(a,item,o);
      stage.disabled=!create||o.rebrew;
      if(queue.length)f.confirmed.nextElementSibling.textContent="Commit all "+(queue.length+1)+" designs in one season";
      const lines=[...plan.notes];
      if(probe){
        const l=deviceWorkLab(a,{technique:"Intellego",form:"Vim"},o);
        lines.push("Intellego Vim · "+l.parts.map(x=>x.label+" "+x.value).join(" · "),"Stress roll per discovery until failure. Check for Watching Ward separately.");
      }
      if(use&&roll){
        lines.push(d.kind==="brew"?"Apply via Resist Magic, even for willing recipients.":"Select a recipient or leave empty for scenery. Apply results via Resist Magic.");
        if(d.kind==="brew"&&recipients.length!==1) lines.push("Choose exactly one recipient.");
        if(o.range||o.duration) lines.push("Remaining extension cost comes from "+p.spell.form+".");
      }
      info.textContent=lines.join(" · ");submit.disabled=false;return o;
    }catch(error){err.textContent=error.message;}
  }
  let busy=false;
  form.oninput=ev=>{
    if(busy) return;
    if(ev.target===f.object) choose();
    if(ev.target!==f.confirmed) f.confirmed.checked=false;
    refresh();
  };
  choose();refresh();
  stage.onclick=()=>{
    if(busy)return;
    const o=refresh();if(!o||stage.disabled)return;
    queue.push({item:get(),o});f.confirmed.checked=false;refresh();
  };
  undo.onclick=()=>{if(!busy){queue.pop();f.confirmed.checked=false;refresh();}};
  form.querySelector("footer button").onclick=()=>dialog.close();
  form.onsubmit=async ev=>{
    ev.preventDefault();if(busy) return;
    const o=refresh();if(!o||!form.checkValidity()) return;
    busy=true;submit.disabled=true;
    const verify=()=>{if(before!==snapshot()) throw new Error("Character or round changed. Reopen Enchanted Items.");};
    try{
      const batch=queue.length?orders(o):null;
      verify();let patch,newTheory;
      await publish(async d10=>{
        const out=batch?await resolveCombined(a,batch,season(o),d10):await resolveDevice(a,get(),o,d10);
        patch=out.patch;newTheory=out.newTheory;
        const card=document.createElement("div");card.className="arm4-result";card.textContent=get().name+" · "+f.task.selectedOptions[0].textContent;
        if(out.casting) card.casting=out.casting;
        for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
        for(const text of out.notes){const line=document.createElement("div");line.textContent=text;card.append(line);}
        return card;
      });
      verify();await saveProgress(a,newTheory?[newTheory]:[],()=>a.update(patch));dialog.close();
    }catch(error){err.textContent=error.message;busy=false;submit.disabled=false;}
  };
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
