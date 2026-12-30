import {sustainedSpells} from "./spell-state.mjs";
import {visStock,visPlan,castDice} from "./vis.mjs";
import {realmItem} from "./aura.mjs";

export function castingControls(form,actor,s,kind){
  const spontaneous=kind==="Spontaneous",ritual=kind==="Ritual";
  const panel=form.querySelector("[data-options]");
  panel.innerHTML=`
    <details class="vis-options"><summary>Raw vis &amp; extensions</summary>
      <small></small>
      <label>Boost pawns per spell<input name="boost" type="number" min="0" required value="0"></label>
      <label><input name="extendRange" type="checkbox"><span></span></label>
      <label><input name="extendDuration" type="checkbox"><span></span></label>
      <label>Technique pawns · total<input name="techPawns" type="number" min="0" placeholder="Auto"></label>
      <label><input name="touch" type="checkbox"><span>In physical contact with the vis</span></label>
      <label><input name="acceptWaste" type="checkbox"><span>Spend excess without benefit</span></label>
    </details>
    <details><summary>Spellcasting options</summary>
      <label title="Spend one full minute comparing a known formulaic spell. Only one category may differ.">Similar formulaic spell · 1 min<select name="analogue"><option value="">None</option></select></label>
      <label>Only difference<select name="difference"><option value="">Choose one</option><option>Range, duration or target</option><option>Effect detail</option><option>Requisites</option><option>Restrictions</option><option>Strength</option><option>Target type</option></select></label>
      <label><input name="disturbed" type="checkbox">Contemplation disturbed · EF 6</label>
      <label><input name="care" type="checkbox">Extra Care</label>
      <label><input name="textCast" type="checkbox">Cast from readable text</label>
      <label>Copies<input name="copies" type="number" required min="1" max="100" value="1"></label>
      <label><input name="fast" type="checkbox">Fast-cast defense</label>
      <label>Opposing speed / EF<input name="speed" type="number" required value="6"></label>
      <label>Incoming Penetration<input name="incoming" type="number" placeholder="Mundane"></label>
      <label>Recognition<select name="recognize"><option value="">Obvious / known</option><option>Hermetic</option><option>Other</option></select></label>
      <label><input name="continueLate" type="checkbox">Continue if too late</label>
      <label><input name="maintain" type="checkbox">Maintaining another spell</label>
      <label>Spell being maintained<select name="sustaining"><option value="">Other / external spell</option></select></label>
      <label><input name="same" type="checkbox">Same spell or target</label>
      <label>Distraction<select name="distraction">
        <option value="0">None</option><option value="6">Walking · 6</option><option value="9">Jostled / flash · 9</option>
        <option value="12">Running / knocked down · 12</option><option value="15">Dodging / hurt · 15</option>
      </select></label>
      <label><input name="mandatory" type="checkbox">Focus required by spell</label>
    </details>
    <details class="aim-options"><summary>Targeting</summary>
      <label><input name="aim" type="checkbox">Aimed spell</label>
      <label>Aiming bonus<input type="number" name="aimBonus" required value="0"></label>
      <label>Targeting die<select name="aimMode"><option>Stress</option><option>Simple</option></select></label>
      <label>Separate targets<input type="number" name="targets" required min="1" value="1"></label>
      <label>Motion<select name="motion"><option value="0">Careful / still</option><option value="3">Hustling</option><option value="6">Sprinting</option></select></label>
      <label>Range<select name="distance"><option value="0">Near</option><option value="3">Far</option><option value="6">Sight</option></select></label>
      <label>Target Size<input type="number" name="targetSize" required value="0"></label>
      <label><input name="cover" type="checkbox">Obscured</label>
    </details>`;
  const f=form.elements,stock=visStock(actor);
  panel.querySelector(".vis-options").open=ritual;
  f.extendRange.nextElementSibling.textContent="Extend range · "+(s.extendedRange||"");
  f.extendDuration.nextElementSibling.textContent="Extend duration · "+(s.extendedDuration||"");
  f.aim.checked=panel.querySelector(".aim-options").open=s.aimed==="Yes";
  f.aimBonus.value=Number(s.aimBonus)||0;
  const show=(field,on)=>{field.disabled=field.parentElement.hidden=!on;};
  for(const item of Array.from(actor.items??[])){
    if(item.type==="spell"&&item.system.ritual!=="Yes"&&item.system.level>0)
      f.analogue.add(new Option(item.name+" · +"+Math.ceil(item.system.level/5),item.id));
  }
  for(const e of sustainedSpells(actor)) f.sustaining.add(new Option(e.name,e.id));
  f.maintain.checked=sustainedSpells(actor).length>0;
  let last="";
  return function read(){
    const t=f.technique.value,a=f.artForm.value,level=f.level.valueAsNumber;
    const magnitude=Math.ceil(level/5);
    const unpredictable=!!realmItem(actor,"flaw","Unpredictable Magic");
    const mastered=!realmItem(actor,"flaw","Chaotic Magic")&&!spontaneous&&!f.textCast.checked&&!unpredictable&&(s.mastered==="Yes" || (magnitude>0 && Number(s.xp)>=magnitude));
    panel.querySelector("small").textContent=[t,a].filter(Boolean).map(k=>k+" "+stock[k]+" pawns · Score "+actor.system.arts[k].score).join(" / ");
    show(f.extendRange,!!s.extendedRange);
    show(f.extendDuration,!!s.extendedDuration);
    show(f.fast,spontaneous);
    show(f.textCast,!spontaneous);
    show(f.care,!ritual && !f.fast.checked);
    f.level.required=!spontaneous||(!f.care.disabled&&f.care.checked);
    show(f.copies,mastered);
    show(f.same,f.maintain.checked);
    show(f.sustaining,f.maintain.checked&&f.sustaining.options.length>1);
    if(f.sustaining.options.length>1&&!f.sustaining.dataset.ready){
      f.sustaining.selectedIndex=1;f.sustaining.dataset.ready="1";
    }
    show(f.analogue,spontaneous&&!f.fast.checked);
    const analogue=f.analogue.disabled?"":f.analogue.value;
    show(f.difference,!!analogue);show(f.disturbed,!!analogue);
    f.difference.required=!!analogue;
    for(const field of [f.speed,f.incoming,f.continueLate]) show(field,f.fast.checked);
    show(f.recognize,f.fast.checked && f.incoming.value!=="");
    show(f.mandatory,!spontaneous);
    show(f.focus,!spontaneous && (s.focus||Number(s.focusBonus)||f.mandatory.checked));
    const copies=mastered?f.copies.valueAsNumber:1;
    show(f.targets,copies>1 && f.aim.checked);
    f.targets.max=String(copies);
    for(const field of [f.aimBonus,f.aimMode,f.motion,f.distance,f.targetSize,f.cover]) show(field,f.aim.checked);
    if(!f.distance.dataset.manual) f.distance.value=({Far:"3",Sight:"6"})[f.extendRange.checked?s.extendedRange:s.range]??"0";
    f.distance.oninput=()=>{f.distance.dataset.manual="1";};
    const o={kind,analogue,difference:f.difference.value,disturbed:!!analogue&&f.disturbed.checked,
      sustaining:f.sustaining.disabled?"":f.sustaining.value,voice:f.voice.value,technique:t,form:a,level:f.level.value===""?null:level,boost:f.boost.valueAsNumber,
      range:f.extendRange.checked?s.extendedRange:null,duration:f.extendDuration.checked?s.extendedDuration:null,
      copies,mastered,care:!f.care.disabled&&f.care.checked,text:f.textCast.checked,fast:f.fast.checked,
      speed:f.speed.valueAsNumber,incoming:f.incoming.value===""?null:f.incoming.valueAsNumber,
      recognize:f.recognize.disabled?"":f.recognize.value,continueLate:f.continueLate.checked,
      maintain:f.maintain.checked,same:f.same.checked,distraction:Number(f.distraction.value),
      missingFocus:f.mandatory.checked&&!f.focus.checked,aim:f.aim.checked,aimBonus:f.aimBonus.valueAsNumber,
      aimMode:f.aimMode.value,targets:f.targets.valueAsNumber,motion:Number(f.motion.value),distance:Number(f.distance.value),
      size:f.targetSize.valueAsNumber,cover:f.cover.checked,spend:f.spend.checked,pool:f.pool.valueAsNumber,mode:f.mode.value};
    const using=!!(ritual||o.boost||o.range||o.duration);
    show(f.techPawns,using);show(f.touch,using);
    if(using && f.techPawns.value!=="") o.techPawns=f.techPawns.valueAsNumber;
    const key=[t,a,level,o.boost,o.range,o.duration,copies,o.techPawns].join("|");
    if(key!==last){f.acceptWaste.checked=false;f.touch.checked=false;last=key;}
    let error="",plan,dice;
    try{
      plan=visPlan(actor,o);
      dice=castDice(actor,o,plan);
      f.mode.disabled=dice.forced||mastered;
      o.mode=f.mode.value=dice.mode;
      o.usableBoost=Math.max(0,Math.min(plan.per,plan.effective)-plan.cost);
      o.acceptWaste=f.acceptWaste.checked;
      if(plan.total&&!f.touch.checked) error="Confirm physical contact with the vis.";
      else if(plan.waste&&!o.acceptWaste) error="Confirm wasted vis.";
      if(o.missingFocus) error="Use the required focus.";
    }catch(e){error=e.message;}
    show(f.acceptWaste,!!plan?.waste);
    return {o,plan,dice,error};
  };
}
