import {goldPool} from "./bond-state.mjs";
import {techniques,forms,fatigue as fatigueLevels} from "./layout.mjs";
import {condition,conditionEffects,resolveCheck,resultCard,rollEffects} from "./rolls.mjs";
import {visStock,visPlan} from "./vis.mjs";
import {auraPool} from "./aura.mjs";
import {twDefect} from "./twilight.mjs";
import {spellSum} from "./spell-state.mjs";
import {recoveryState} from "./recovery.mjs";

// ArM4 pp. 55, 73–74, 78–79. Index zero is always the challenger.
const duelFlag="flags.arm4-atelier.certamen";
const duelState=a=>a.flags?.["arm4-atelier"]?.certamen??{last:[],duel:null,prize:null,result:""};
const cleanDuelName=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const duelSkill=(a,name)=>Array.from(a.items??[]).find(i=>i.type==="ability"&&cleanDuelName(i.name)===name);
const scoreOf=item=>Number(item?.system.score)||0;
const duelArt=(a,k)=>Math.floor(a.system.arts[k].score/(twDefect(a,k)===1?2:1));
const duelPart=(label,value)=>({label,value});
const duelKey=a=>a.uuid??a.id;
const duelSnapshot=a=>JSON.stringify([duelState(a),a.system.arts,a.system.traits,recoveryState(a),a.flags?.["arm4-atelier"],Array.from(a.items??[],i=>[i.id,i.name,i.system.score,i.system.specialty])]);
const duelistReady=a=>a?.type==="magus"&&!a.isToken&&!a.pack&&a.isOwner!==false;
export function certamenSummary(a){
  const {duel:d,prize,result}=duelState(a);
  if(d) return [d.technique+" "+d.form,"Round "+d.round,d.phase==="margin"?d.names[d.lead]+" +"+d.margin:d.phase].join(" · ");
  if(prize) return "Victory spell · "+prize.technique+" "+prize.form+" → "+prize.name;
  return result||"No active duel";
}
export function checkVictorySpell(a,o){
  if(!o.victory) return "";
  const p=duelState(a).prize;
  if(!p||p.technique!==o.technique||p.form!==o.form||o.personal||o.recipients?.length!==1||o.recipients[0].key!==p.key||(o.copies??1)!==1)
    return "Select the agreed Arts and the defeated magus as the sole recipient of one spell.";
  return "";
}
export function victoryPatch(a){
  return {[duelFlag]:{...duelState(a),prize:null,result:"Victory spell used"}};
}
function duelVis(a,d,opts){
  const t=opts.tech??0,f=opts.form??0,total=t+f;
  if(![t,f].every(v=>Number.isSafeInteger(v)&&v>=0)||total>scoreOf(duelSkill(a,"certamen"))) throw new Error(a.name+" · Vis exceeds Certámen.");
  const plan=visPlan(a,{kind:"Formulaic",level:1,technique:d.technique,form:d.form,boost:total,techPawns:t});
  if(t>duelArt(a,d.technique)||f>duelArt(a,d.form)) throw new Error(a.name+" · Vis exceeds the attuned Art.");
  return plan;
}
export async function resolveDuel(pair,o,d10){
  if(pair.length!==2||!pair.every(duelistReady)||pair[0].id===pair[1].id) throw new Error("Choose two distinct editable world Magi.");
  const states=pair.map(a=>structuredClone(duelState(a))),patches=[{},{}],notes=[],checks=[];
  const names=pair.map(a=>a.name);
  let d=states[0].duel;
  const opts=i=>o.sides?.[i]??{};
  function save(){
    states.forEach((state,i)=>{state.duel=d;patches[i][duelFlag]=state;});
    return {patches,checks,notes};
  }
  if(["start","decline"].includes(o.action)){
    if(states.some(s=>s.duel)) throw new Error("A combatant is already in a duel.");
    if(states[0].last.includes(pair[1].id)) throw new Error("Only the other magus may issue the next challenge.");
    if(o.action==="start"){
      if(pair.some(a=>condition(a).blocked)) throw new Error("Both magi must be able to act.");
      if(!o.agreed||!techniques.includes(o.technique)||!forms.includes(o.form)) throw new Error("Both magi must agree on the Arts.");
      if(states.some(s=>s.prize)) throw new Error("Use or waive the previous victory spell first.");
      d={ids:pair.map(a=>a.id),names,technique:o.technique,form:o.form,shapes:o.shapes?.trim()||"Phantasms",
        phase:"contest",round:1,lead:null,margin:0,carry:[0,0],failed:null,affinities:pair.map((a,i)=>opts(i).affinity??"")};
      notes.push(names.join(" vs ")+" · "+d.technique+" "+d.form+" · "+d.shapes,"Trance · No physical defense or other actions.");
    }else notes.push(names[1]+" declined the challenge. No duel.");
    states[0].last.push(pair[1].id);
    states[1].last=states[1].last.filter(id=>id!==pair[0].id);
    return save();
  }
  if(!d||pair.some((a,i)=>a.id!==d.ids[i])||JSON.stringify(d)!==JSON.stringify(states[1].duel)) throw new Error("Duel changed. Reopen both sheets.");
  const side=o.side??0;
  if(![0,1].includes(side)) throw new Error("Choose a duelist.");
  function end(winner,reason,prize=false){
    const text=winner===null?"No winner · "+reason:names[winner]+" wins · "+reason;
    states.forEach(s=>s.result=text);
    if(prize){
      const other=pair[1-winner];
      states[winner].prize={key:duelKey(other),name:other.name,technique:d.technique,form:d.form};
    }
    notes.push(text,prize?"One matching spell bypasses Parma. Form resistance still applies.":"No Parma bypass.");
    d=null;
  }
  const next=()=>{d.phase="contest";d.margin=0;d.lead=null;d.round++;};
  function lose(i,n){
    const a=pair[i],s=recoveryState(a);
    if(!n) return false;
    s.fatigue=Math.min(5,s.fatigue+n);s.rest=0;
    patches[i]["system.fatigue"]=s.fatigue;
    patches[i]["flags.arm4-atelier.recovery"]=s;
    notes.push(a.name+" · Fatigue −"+(s.fatigue-a.system.fatigue)+" → "+fatigueLevels[s.fatigue]);
    return s.fatigue===5;
  }
  async function roll(i,kind,plan){
    const a=pair[i],settings=opts(i),contest=kind==="Contest",focus=kind==="Concentration";
    const key=kind==="Defense"?"sta":"int",skill=focus?"concentration":"certamen";
    const item=duelSkill(a,skill);
    const bonuses=[duelPart(key==="sta"?"Stamina":"Intelligence",a.system.traits[key].score),
      ...rollEffects(a,null,key).automatic,duelPart(focus?"Concentration":"Certámen",scoreOf(item)),
      ...(item?rollEffects(a,item,"").automatic:[]),...conditionEffects(a)];
    if(!item&&!focus) bonuses.push(duelPart("Untrained Skill",-3));
    if(!focus){
      const aff=Array.from(a.items??[]).find(it=>it.id===d.affinities[i]&&it.type==="ability"&&/affinity/i.test(it.name));
      if(aff) bonuses.push(duelPart(aff.name,scoreOf(aff)));
      if([d.technique,d.form].some(k=>cleanDuelName(k)===cleanDuelName(item?.system.specialty))) bonuses.push(duelPart("Art specialty",1));
    }
    if(contest) bonuses.push(duelPart(d.technique,duelArt(a,d.technique)),duelPart(d.form,duelArt(a,d.form)),
      duelPart("Saved advantage",d.carry[i]),duelPart("Raw vis",plan.total*5));
    if(kind==="Weaken") bonuses.push(duelPart("Margin",d.margin));
    if(settings.modifier) bonuses.push(duelPart("Adjustment",settings.modifier));
    const pawns=plan?.total??0,base=(settings.pool??1)+spellSum(a,"extraDice")+(item?0:3);
    const result=await resolveCheck({mode:"Stress",bonuses,ease:focus?o.ease:null,
      botchDice:focus?base:goldPool(a,auraPool(a,base+pawns,"Magic",pawns>0))},d10);
    if(contest&&[d.technique,d.form].some(k=>twDefect(a,k)===2)){
      const half=Math.floor(result.total/2);
      result.bonuses.push(duelPart("Major Magical Deficiency",half-result.total));result.total=half;
    }
    checks.push({title:a.name+" · "+kind,result});
    return result;
  }
  notes.push(names.join(" vs ")+" · "+d.technique+" "+d.form+" · Round "+d.round);
  if(o.action==="cancel"&&o.agreed) end(null,"Duel ended by agreement");
  else if(d.phase==="interrupted"){
    if(o.action==="resume"&&o.agreed){d.phase=d.prior;d.failed=null;notes.push("Victory declined · Both agree to resume.");}
    else if(o.action==="accept") end(d.failed===-1?null:1-d.failed,"Loss of concentration");
    else throw new Error("Accept the result or confirm both agree to resume.");
  }else if(o.action==="surrender") end(1-side,"Surrender · full resistance");
  else if(o.action==="distraction"){
    if(!Number.isSafeInteger(o.ease)||o.ease<1) throw new Error("Enter a positive distraction difficulty.");
    const failures=[];let collapsed=false;
    for(const i of o.both?[0,1]:[side]){
      const r=await roll(i,"Concentration");
      if(!r.success) failures.push(i);
      if(r.botches&&lose(i,1)) collapsed=true;
    }
    if(collapsed) end(failures.length===2?null:1-failures[0],"Loss of concentration · collapse");
    else if(failures.length){
      d.prior=d.phase;d.phase="interrupted";d.failed=failures.length===2?-1:failures[0];
      notes.push(d.failed===-1?"Both lost concentration.":names[d.failed]+" lost concentration.","Accept the outcome or resume by agreement.");
    }else notes.push("Concentration maintained.");
  }else if(d.phase==="contest"&&o.action==="contest"){
    const plans=pair.map((a,i)=>duelVis(a,d,opts(i)));
    const left=await roll(0,"Contest",plans[0]),right=await roll(1,"Contest",plans[1]);
    plans.forEach((p,i)=>{
      if(p.total){
        patches[i]["flags.arm4-atelier.vis"]=p.next;
        notes.push(names[i]+" · Spent "+p.technique+" "+d.technique+" / "+p.form+" "+d.form);
      }
    });
    d.carry=[0,0];
    if(left.botches||right.botches){d.phase="ruling";notes.push("Contest botch · Storyguide determines advantage and consequences.");}
    else if(left.total===right.total){next();notes.push("Tie · No advantage.");}
    else{
      d.phase="margin";d.lead=Number(right.total>left.total);d.margin=Math.abs(left.total-right.total);
      notes.push(names[d.lead]+" · Advantage "+d.margin+" · Weaken or carry to next contest.");
    }
  }else if(d.phase==="margin"&&o.action==="save"){
    d.carry[d.lead]=d.margin;notes.push(names[d.lead]+" saves +"+d.margin+" for the next contest.");next();
  }else if(d.phase==="margin"&&o.action==="weaken"){
    const attack=await roll(d.lead,"Weaken"),defense=await roll(1-d.lead,"Defense");
    if(attack.botches||defense.botches){d.phase="loss";notes.push("Botch · Storyguide determines Fatigue loss.");}
    else{
      const loss=Math.max(0,Math.floor((attack.total-defense.total)/5));
      if(!loss) notes.push("No Fatigue lost.");
      if(lose(1-d.lead,loss)) end(d.lead,"Unconsciousness",true);else next();
    }
  }else if(o.action==="rule"&&["loss","ruling"].includes(d.phase)&&Number.isSafeInteger(o.amount)&&o.amount>=0){
    notes.push("Storyguide ruling · "+names[side]+" · "+o.amount);
    if(d.phase==="loss"){
      if(lose(side,o.amount)) end(1-side,"Unconsciousness",true);else next();
    }else if(o.amount){d.phase="margin";d.lead=side;d.margin=o.amount;}else next();
  }else throw new Error("Invalid duel action or missing agreement.");
  return save();
}

export function certamenDialog(actor,publish,previewRival){
  const state=duelState(actor),d=state.duel;
  const roster=previewRival?[actor,previewRival]:Array.from(game.actors).filter(duelistReady);
  const candidates=roster.filter(a=>a.id!==actor.id&&!duelState(a).duel&&!state.last.includes(a.id));
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-recovery arm4-duel";
  dialog.innerHTML=`<form>
    <h2>Certámen</h2><div class="status"></div>
    <label>Action<select name="move"></select></label>
    <label>Opponent<select name="opponent"></select></label>
    <label>Technique<select name="technique"></select></label>
    <label>Form<select name="art"></select></label>
    <label>Phantasms<input type="text" name="shapes" maxlength="80"></label>
    <label><span>Duelist</span><select name="side"></select></label>
    <label>Check both<input type="checkbox" name="both"></label>
    <label>Distraction EF<input name="ease" type="number" min="1" value="9" required></label>
    <label>Points or levels<input name="amount" type="number" min="0" value="0" required></label>
    <div class="duelists"></div>
    <label><input type="checkbox" name="agreed" required><span>Both magi agree</span></label>
    <p class="arm4-effects"></p><div class="arm4-blocked"></div>
    <footer><button type="button">Close</button><button type="submit">Confirm</button></footer>
  </form>`;
  const form=dialog.querySelector("form"),f=form.elements,submit=form.querySelector("[type=submit]");
  form.querySelector(".status").textContent=certamenSummary(actor)+(d?" · "+d.shapes:"");
  const pair=()=>d?d.ids.map(id=>roster.find(a=>a.id===id)):[actor,candidates.find(a=>a.id===f.opponent.value)];
  const add=(id,name)=>f.move.add(new Option(name,id));
  const orphan=d&&!previewRival&&game.user.isGM&&d.ids.some(id=>!game.actors.get(id));
  if(orphan) add("clear","Clear missing opponent");
  else if(!d){
    if(state.prize) add("waive","Waive victory spell");
    else{add("start","Agree on a duel");add("decline","Challenge declined");}
  }else{
    if(d.phase==="contest") add("contest","Roll contest");
    if(d.phase==="margin"){add("weaken","Weaken now");add("save","Carry advantage");}
    if(d.phase==="interrupted"){
      add("accept","Accept outcome");add("resume","Decline victory and resume");
    }else{
      if(["ruling","loss"].includes(d.phase)) add("rule",d.phase==="loss"?"Rule on Fatigue loss":"Rule on advantage");
      add("distraction","Check concentration");add("surrender","Surrender");
    }
    add("cancel","End by agreement");
    d.names.forEach((name,i)=>f.side.add(new Option(name,i)));
    if(d.phase==="loss") f.side.value=String(1-d.lead);
  }
  for(const a of candidates) f.opponent.add(new Option(a.name,a.id));
  for(const t of techniques) f.technique.add(new Option(t,t));
  for(const k of forms) f.art.add(new Option(k,k,false,k==="Ignem"));
  const grid=form.querySelector(".duelists");
  for(let i=0;i<2;i++){
    const box=document.createElement("section");
    box.innerHTML=`<strong></strong><div></div>
      <label>Affinity<select name="affinity${i}"></select></label>
      <label><span></span><input type="number" name="tech${i}" value="0" min="0" required></label>
      <label><span></span><input type="number" name="form${i}" value="0" min="0" required></label>
      <label>Modifier<input type="number" name="modifier${i}" value="0" required></label>
      <label>Botch dice<input type="number" name="pool${i}" value="1" min="0" max="90" required></label>`;
    grid.append(box);
  }
  const snapshots=new Map(roster.map(a=>[a.id,duelSnapshot(a)]));
  const show=(el,on)=>el.disabled=el.parentElement.hidden=!on;
  function refresh(){
    const move=f.move.value,duelists=pair(),start=move==="start",focus=move==="distraction",contest=move==="contest",waive=move==="waive";
    const ready=duelists.every(Boolean);
    show(f.opponent,!d&&!waive);show(f.art,start);show(f.technique,start);show(f.shapes,start);
    show(f.agreed,["start","resume","cancel","waive","clear"].includes(move));
    f.agreed.nextElementSibling.textContent=orphan?"Release this magus from the trance":waive?"Give up the unused spell":start?"Both Hermetic magi agree on the Arts":"Both magi agree";
    show(f.both,focus);show(f.ease,focus);show(f.amount,move==="rule");
    show(f.side,move==="surrender"||move==="rule"||focus&&!f.both.checked);
    f.side.previousElementSibling.textContent=move==="surrender"?"Conceding magus":move==="rule"?(d.phase==="loss"?"Loses Fatigue":"Gains advantage"):"Distracted magus";
    const options=duelists.map((a,i)=>{
      const box=grid.children[i];
      box.hidden=!ready||waive;
      const field=k=>f[k+i],aff=field("affinity");
      const rolling=ready&&(contest||move==="weaken"||focus&&(f.both.checked||Number(f.side.value)===i));
      show(aff,ready&&start);
      show(field("modifier"),rolling);show(field("pool"),rolling);
      if(!a) return {};
      if(aff.dataset.actor!==a.id){
        aff.dataset.actor=a.id;aff.replaceChildren(new Option("None",""));
        for(const item of a.items) if(item.type==="ability"&&/affinity/i.test(item.name))
          aff.add(new Option(item.name+" +"+scoreOf(item),item.id));
      }
      const t=d?.technique??f.technique.value,k=d?.form??f.art.value,stock=visStock(a),skill=scoreOf(duelSkill(a,"certamen"));
      for(const [fieldName,art] of [["tech",t],["form",k]]){
        const el=field(fieldName);
        show(el,contest&&ready);
        el.max=Math.min(stock[art],duelArt(a,art),skill);
        el.previousElementSibling.textContent=art+" vis / "+el.max;
      }
      box.querySelector("strong").textContent=a.name;
      box.querySelector("div").textContent=(duelSkill(a,"certamen")?"Certámen "+skill:"Untrained · −3 / +3 dice")+" · "+fatigueLevels[a.system.fatigue]+" · "+t+" "+duelArt(a,t)+" / "+k+" "+duelArt(a,k)+(d?.carry[i]?" · Saved +"+d.carry[i]:"");
      return {tech:field("tech").valueAsNumber,form:field("form").valueAsNumber,modifier:field("modifier").valueAsNumber,pool:field("pool").valueAsNumber,affinity:aff.value};
    });
    let text=({start:"Challenger proposes Technique. Defender proposes Form and shapes. Select only relevant Affinities.",
      decline:"Declining still counts as a challenge.",contest:"Each pawn adds +5 to this contest only. Total pawns cannot exceed Certámen.",
      save:"Use the full margin once on the next contest.",weaken:"One Fatigue level for every full five points above defense.",
      distraction:"Walking 6 · Jostled or sudden noise 9 · Running or knocked down 12 · Dodging or damaged 15.",
      surrender:"Full Parma and Form resistance remain.",resume:"Both magi must agree to resume.",
      accept:d?.failed===-1?"Both failed. No victor.":d?d.names[d.failed]+" lost concentration. No victory spell.":"",
      rule:"After a botch enter the storyguide’s ruling. Zero ends this round without advantage or loss.",
      cancel:"End the trance without declaring a winner.",waive:"To use it instead, open a matching spell and select the defeated magus."})[move];
    let invalid=false;
    if(orphan) text="The other world Actor is missing. End this orphaned duel without a winner.";
    else if(!waive&&!ready){
      invalid=true;
      text=d?"Both world Magi must be editable. Ask the storyguide.":"No eligible opponent. Use two editable world Magi. A previous challenger must wait for a counterchallenge.";
    }else if(contest) try{duelists.forEach((a,i)=>duelVis(a,d,options[i]));}catch(e){invalid=true;text=e.message;}
    form.querySelector(".arm4-effects").textContent=text;
    submit.disabled=invalid||!duelistReady(actor);
    return {action:move,technique:f.technique.value,form:f.art.value,shapes:f.shapes.value,agreed:f.agreed.checked,
      side:Number(f.side.value),both:f.both.checked,ease:f.ease.valueAsNumber,amount:f.amount.valueAsNumber,sides:options};
  }
  let busy=false;
  form.oninput=()=>{if(!busy) refresh();};refresh();
  form.querySelector("button").onclick=()=>dialog.close();
  form.onsubmit=async ev=>{
    ev.preventDefault();if(busy) return;
    const o=refresh();if(submit.disabled||!form.checkValidity()) return;
    busy=true;submit.disabled=true;
    const actors=orphan||o.action==="waive"?[actor]:pair();
    const verify=()=>{
      for(const a of actors) if(!duelistReady(a)||snapshots.get(a.id)!==duelSnapshot(a)) throw new Error("Duelist changed. Reopen Certámen.");
    };
    try{
      verify();
      let out;
      await publish(async d10=>{
        out=orphan?{patches:[{[duelFlag]:{...state,duel:null,result:"Opponent missing"}}],notes:["Opponent missing · trance ended"],checks:[]}:o.action==="waive"?{patches:[{[duelFlag]:{...state,prize:null,result:"Victory spell waived"}}],notes:["Victory spell waived"],checks:[]}:await resolveDuel(actors,o,d10);
        const card=document.createElement("div");card.className="arm4-result";card.textContent="Certámen";
        for(const c of out.checks){const line=resultCard(c.title,c.result);line.className="casting-check";card.append(line);}
        for(const text of out.notes){const line=document.createElement("div");line.textContent=text;card.append(line);}
        return card;
      });
      verify();
      if(previewRival) actors.forEach((a,i)=>a.update(out.patches[i]));
      else await actor.constructor.updateDocuments(actors.map((a,i)=>({_id:a.id,...out.patches[i]})));
      dialog.close();
    }catch(error){form.querySelector(".arm4-blocked").textContent=error.message;busy=false;submit.disabled=false;}
  };
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
