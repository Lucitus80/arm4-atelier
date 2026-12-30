import {liveBond,bondPartner} from "./bond-state.mjs";
import {twilightState,addTwilight} from "./twilight.mjs";
import {resolveCheck,rollEffects,resultCard} from "./rolls.mjs";

// ArM4 pp. 90, 181–182. Store unresolved storyguide decisions independently of the sheet.
export function agingTable(total){
  if(total<=6) return null;
  if(total>=19) return {decrepitude:true};
  return {kind:total===15 || total===18?"Mental":"Physical",score:total<10?0:total<16?1:2};
}
export function ageState(actor){
  const flags=actor.flags?.["arm4-atelier"]??{};
  return structuredClone({afflictions:[],pending:null,labs:[0,0],social:actor.type==="magus"?-1:0,
    divisor:actor.type==="magus"?5:10,winter:null,second:false,...flags.aging});
}
export function ageInfo(actor){
  const quick=Array.from(actor.items).some(i=>i.type==="flaw" && i.name.trim().toLowerCase()==="age quickly");
  const threshold=35+rollEffects(actor,null,"sta").automatic.reduce((n,e)=>n+e.value,actor.system.traits.sta.score);
  const age=String(actor.system.age??"").trim();
  return {quick,threshold,age:/^\d+$/.test(age)?Number(age):null};
}
export function ageSummary(actor){
  if(actor.type==="familiar"&&liveBond(actor))return "Ages with "+liveBond(actor).names[0]+" · Shared lifespan";
  const s=ageState(actor),{threshold,quick}=ageInfo(actor);
  const due=actor.flags?.["arm4-atelier"]?.agingDue??0;
  const lines=[actor.system.decrepitude>=10?"Died of old age":"Winter checks after "+threshold+(quick?" · Age Quickly":"")];
  if(s.pending) lines.push("Resolve "+s.pending.kind.toLowerCase()+" affliction");
  if(s.second) lines.push("Second winter check due");
  if(due) lines.push(due+" recovery check(s) due");
  if(s.labs.some(Boolean)) lines.push("Potion · Lab "+s.labs.filter(Boolean).join(" / "));
  if(s.sterile) lines.push("Permanently sterile");
  if(s.reliance) lines.push("Longevity · "+s.reliance.years+" years of reliance");
  for(const a of s.afflictions) lines.push(a.name+" ("+a.kind+", "+(a.score===6?"crippling":a.score)+")");
  return lines.join(" · ");
}
// ArM4 p. 182. Count actual years once, even with two potions or repeated checks.
export function longevityYears(actor,s,age,patch,notes){
  if(actor.type!=="magus"||!s.longevity?.some(Boolean)) return;
  const key="flags.arm4-atelier.twilight";
  const tw=patch[key]??twilightState(actor);
  const clock=s.reliance??={years:20*Math.max(0,(tw.potions??0)-1),lastAge:age};
  clock.years+=Math.max(0,age-clock.lastAge);
  clock.lastAge=Math.max(age,clock.lastAge);
  const due=1+Math.floor(clock.years/20)-(tw.potions??0);
  if(due>0&&tw.points<24){
    const gain=Math.min(24-tw.points,due);
    tw.potions=(tw.potions??0)+gain;
    addTwilight(tw,gain,"Longevity · age "+age);
    patch[key]=tw;
    notes.push("Longevity · +"+gain+" Twilight"+(tw.points>=24?" · Final Twilight":""));
  }
}
export function ageChoices(s){
  const p=s.pending;
  if(!p) return [];
  const choices=[];
  if(s.afflictions.length<5) choices.push(["new","New "+p.kind.toLowerCase()+" affliction"]);
  if(p.score || s.afflictions.length===5){
    const existing=s.afflictions.map((a,i)=>[String(i),a]).filter(([,a])=>a.score<6);
    const matching=existing.filter(([,a])=>a.kind===p.kind);
    for(const [index,a] of (matching.length && p.score?matching:existing))
      choices.push([index,"Worsen "+a.name+" ("+a.score+")"]);
  }
  choices.push(["point","Take 1 Decrepitude"]);
  return choices;
}
export async function ageAction(actor,o,d10){
  const s=ageState(actor),{age,quick,threshold}=ageInfo(actor);
  const {decrepitude,year}=actor.system;
  let points=decrepitude;
  const patch={},notes=[],logs=[];
  const flags=actor.flags?.["arm4-atelier"]??{};
  const due=flags.agingDue??0;
  if(points>=10 || flags.recovery?.dead && flags.recovery.body===actor.system.body) throw new Error("No further aging checks.");
  const failPotion=slot=>{
    if(s.labs[slot]){s.labs[slot]=0;if(s.longevity)s.longevity[slot]=null;notes.push("Longevity potion expired.");}
  };
  if(s.pending){
    const p=s.pending;
    if(!ageChoices(s).some(([v])=>v===o.choice)) throw new Error("Choose an available outcome.");
    let changed=true;
    if(o.choice==="point") points++;
    else if(o.choice==="new"){
      if(!o.name?.trim()) throw new Error("Name the affliction.");
      s.afflictions.push({name:o.name.trim(),kind:p.kind,score:p.score});
    }else{
      const a=s.afflictions[Number(o.choice)];
      if(p.score){
        const result=await resolveCheck({mode:"Simple",bonuses:[{label:a.name,value:a.score}]},d10);
        logs.push({label:"Worsening · below 9",result});
        changed=result.total<9;
      }
      if(changed) a.score=Math.min(6,a.score+(p.score||1));
      else notes.push("Affliction unchanged.");
    }
    if(changed) failPotion(p.slot);
    s.pending=null;
  }else if(o.action==="end-0"||o.action==="end-1"){
    const slot=Number(o.action.slice(-1));
    if(!s.longevity?.[slot]||s.second||!o.remove) throw new Error("Confirm ending the active potion first.");
    failPotion(slot);
    notes.push("Protection ended · Existing afflictions and permanent effects remain.");
  }else if(o.action==="record" || o.action.startsWith("edit-")){
    const index=o.action==="record"?s.afflictions.length:Number(o.action.slice(5));
    if(!Number.isInteger(index) || index<0 || index>=5 || index>s.afflictions.length)
      throw new Error("Invalid affliction slot.");
    if(o.remove && index<s.afflictions.length){
      s.afflictions.splice(index,1);
      notes.push("Affliction removed.");
    }else{
      if(!o.name.trim() || !["Physical","Mental"].includes(o.kind) || !Number.isInteger(o.score) || o.score<0 || o.score>6)
        throw new Error("Enter an affliction and a score from 0 to 6.");
      s.afflictions[index]={name:o.name.trim(),kind:o.kind,score:o.score};
      notes.push("Affliction recorded.");
    }
  }else{
    const winter=o.action==="winter", advance=o.action==="advance";
    const second=s.second;
    if(second && o.action!=="second") throw new Error("Complete the second check first.");
    if(!second && !["winter","advance","extra","recovery"].includes(o.action)) throw new Error("Unknown aging action.");
    const actual=advance?age+1:age;
    if(actual===null || !Number.isSafeInteger(actual) || !Number.isSafeInteger(o.effective) || o.effective<0)
      throw new Error("Enter a whole number in Age and Effective Age.");
    const effective=second?s.secondAge:o.effective;
    if(advance){
      patch["system.age"]=String(actual);
      if(/^\d+$/.test(year)) patch["system.year"]=String(Number(year)+1);
    }
    if(winter || advance){
      if(actual===s.winter) throw new Error("This winter has already been processed.");
      s.winter=actual;
      s.second=quick && effective>threshold;
      s.secondAge=effective;
    }
    if(second) s.second=false;
    if(o.action==="recovery"){
      if(!due) throw new Error("No recovery check due.");
      patch["flags.arm4-atelier.agingDue"]=due-1;
    }
    const slot=second?1:0;
    if(s.longevity?.[slot]) o={...o,lab:s.labs[slot],divisor:actor.type==="magus"?5:10};
    s.social=o.social;s.divisor=o.divisor;s.labs[slot]=o.lab;
    if(winter||advance) longevityYears(actor,s,actual,patch,notes);
    if((winter || advance) && effective<=threshold) notes.push("Age "+actual+" · No aging roll due.");
    else{
      const bonuses=[{label:"Decades",value:Math.floor(effective/10)},{label:"Decrepitude",value:points},
        {label:"Social class",value:o.social}];
      if(o.lab) bonuses.push({label:"Potion",value:-Math.floor(o.lab/o.divisor)});
      const agingEffects=rollEffects(actor,null,"").optional.get("aging")?.effects??[];
      bonuses.push(...agingEffects);
      if(!agingEffects.some(e=>e.label==="Faerie Blood") && Array.from(actor.items).some(i=>i.type==="virtue" && i.name==="Faerie Blood"))
        bonuses.push({label:"Faerie Blood",value:1});
      if(o.modifier) bonuses.push({label:"Modifier",value:o.modifier});
      const result=await resolveCheck({mode:o.lab?"Simple":"Quality",bonuses},d10);
      logs.push({label:"Aging · effective age "+effective,result});
      const p=agingTable(result.total);
      if(!p) notes.push("No effect.");
      else if(p.decrepitude || s.afflictions.filter(a=>a.score>=6).length>=5){
        points++;failPotion(slot);
      }else{
        s.pending={...p,slot};
        notes.push(p.kind+" affliction · "+["Annoying","Minor","Major"][p.score]+". Reopen Aging to resolve.");
      }
    }
  }
  if(points!==decrepitude){
    patch["system.decrepitude"]=points;
    notes.push("Decrepitude "+decrepitude+" → "+points);
  }
  patch["flags.arm4-atelier.aging"]=s;
  notes.push(ageSummary({system:{...actor.system,decrepitude:points},items:actor.items,
    flags:{"arm4-atelier":{...flags,aging:s,agingDue:patch["flags.arm4-atelier.agingDue"]??due}}}));
  return {patch,notes,logs};
}

export function agingDialog(actor,publish){
  if(actor.type==="familiar"&&liveBond(actor)){
    const msg="Advance winter on the bonded magus’s sheet.";
    if(globalThis.ui?.notifications)ui.notifications.info(msg);else alert(msg);
    return;
  }
  const s=ageState(actor),{age,quick}=ageInfo(actor);
  const due=actor.flags?.["arm4-atelier"]?.agingDue??0;
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-recovery";
  dialog.innerHTML=`<form>
    <h2>Aging &amp; Decrepitude</h2><div class="status"></div>
    <label>Action<select name="task"></select></label>
    <label>Effective age<input name="effective" type="number" min="0" required></label>
    <label>Social class<select name="social">
      <option value="2">Poor peasant +2</option><option value="1">Peasant +1</option>
      <option value="0">Townsfolk 0</option><option value="-1">Comfortable −1</option>
      <option value="-2">Wealthy −2</option></select></label>
    <label>Potion Lab Total<input type="number" name="lab" min="0" value="0" required></label>
    <label>Recipient<select name="divisor"><option value="5">Magus / 5</option><option value="10">Mundane / 10</option></select></label>
    <label>Modifier<input name="modifier" type="number" value="0" required></label>
    <label>Affliction name<input name="affliction" type="text" maxlength="80" required></label>
    <label>Kind<select name="kind"><option>Physical</option><option>Mental</option></select></label>
    <label>Score<input type="number" name="score" min="0" max="6" required></label>
    <label><input type="checkbox" name="remove"><span>Remove this affliction</span></label>
    <small></small>
    <footer><button type="button">Close</button><button type="submit">Apply</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements;
  form.querySelector(".status").textContent=ageSummary(actor);
  const options=[];
  if(s.pending) options.push(...ageChoices(s));
  else if(s.second) options.push(["second","Second winter check"]);
  else{
    if(due) options.push(["recovery","Recovery check"]);
    if(age!==s.winter) options.push(["winter","Current winter"]);
    options.push(["advance","Next winter (+1 year)"],["extra","Extra check"]);
    if(s.afflictions.length<5) options.push(["record","Record affliction"]);
    s.longevity?.forEach((p,k)=>{if(p) options.push(["end-"+k,"End "+p.medium+" · Check "+(k+1)]);});
    s.afflictions.forEach((a,i)=>options.push(["edit-"+i,"Edit "+a.name]));
  }
  for(const [key,label] of options) f.task.add(new Option(label,key));
  f.social.value=s.social;f.divisor.value=s.divisor;f.lab.value=s.labs[s.second?1:0];
  const removeLabel=f.remove.parentElement.textContent.trim();
  const brewed=s.longevity?.[s.second?1:0];
  f.lab.readOnly=!!brewed;
  if(brewed) f.divisor.value=actor.type==="magus"?5:10;
  const show=(el,visible)=>{el.disabled=el.parentElement.hidden=!visible;};
  function update(){
    const task=f.task.value;
    const ending=task.startsWith("end-");
    const editing=task.startsWith("edit-"),manual=editing || task==="record";
    const entry=editing?s.afflictions[Number(task.slice(5))]:null;
    for(const input of [f.effective,f.social,f.lab,f.divisor,f.modifier]) show(input,!s.pending && !manual && !ending);
    if(brewed) f.divisor.disabled=true;
    show(f.affliction,task==="new" || manual);
    show(f.kind,manual);show(f.score,manual);show(f.remove,editing||ending);
    f.remove.parentElement.replaceChildren(f.remove,document.createTextNode(ending?"Confirm loss of protection":removeLabel));
    f.remove.required=ending;
    f.remove.checked=false;
    f.affliction.value=entry?.name??"";
    f.kind.value=entry?.kind??"Physical";
    f.score.value=entry?.score??0;
    f.effective.value=s.second?s.secondAge:age===null?"":(age+(task==="advance"?1:0))*(quick?2:1);
    f.effective.readOnly=s.second;
    const hint=s.pending ? ["Annoying","Minor","Major"][s.pending.score]+" · score "+s.pending.score+
      ". A worsening test needs a total below 9. A full list forces +1 for an annoying result." :
      (age===null?"Set a numeric Age on the sheet first. ":task==="advance"?"Advances Age and numeric Year by one. ":"Age and Year stay unchanged. ")+
      (brewed?"Brewed by "+brewed.maker+" · "+brewed.medium:"Use 0 for no potion. Extra and recovery checks bypass the winter threshold.");
    form.querySelector("small").textContent=ending?"End this effect if the medium is lost. Consult the storyguide about consequences.":manual?"For corrections and injuries outside aging. Score 6 is crippling.":hint;
    form.querySelector("[type=submit]").disabled=actor.system.decrepitude>=10 || (!manual && !s.pending && age===null);
  }
  f.task.onchange=update;
  update();
  form.querySelector("button").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  const snapshot=()=>JSON.stringify([ageState(actor),actor.flags?.["arm4-atelier"]?.twilight,actor.system.age,actor.system.year,actor.system.decrepitude,actor.flags?.["arm4-atelier"]?.agingDue]);
  const before=snapshot();
  form.onsubmit=async event=>{
    event.preventDefault();
    const o={action:f.task.value,choice:f.task.value,name:f.affliction.value,effective:f.effective.valueAsNumber,
      kind:f.kind.value,score:f.score.valueAsNumber,remove:f.remove.checked,
      social:Number(f.social.value),lab:f.lab.valueAsNumber,divisor:Number(f.divisor.value),modifier:f.modifier.valueAsNumber};
    dialog.close();
    try{
      const verify=()=>{if(snapshot()!==before) throw new Error("Aging data changed. Reopen Aging.");};
      verify();
      let patch;
      await publish(async d10=>{
        const result=await ageAction(actor,o,d10);
        patch=result.patch;
        const card=document.createElement("div");
        card.className="arm4-result";
        for(const entry of result.logs) card.append(resultCard(entry.label,entry.result));
        for(const note of result.notes){
          const line=document.createElement("div");
          line.textContent=note;
          card.append(line);
        }
        return card;
      });
      verify();
      const partner=actor.type==="magus"&&liveBond(actor)&&bondPartner(actor);
      if(partner&&partner.isOwner!==false&&patch["system.age"]&&/^\d+$/.test(partner.system.age)){
        const other={"system.age":String(Number(partner.system.age)+1)};
        if(patch["system.year"])other["system.year"]=patch["system.year"];
        if(actor.bondLookup){await actor.update(patch);await partner.update(other);}
        else await actor.constructor.updateDocuments([{_id:actor.id,...patch},{_id:partner.id,...other}]);
      }else await actor.update(patch);
    }catch(error){
      console.error(error);
      if(globalThis.ui?.notifications) ui.notifications.error(error.message);
      else alert(error.message);
    }
  };
  document.body.append(dialog);
  dialog.showModal();
}
