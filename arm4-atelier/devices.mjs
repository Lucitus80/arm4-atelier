import {labExperience,seasonLedger} from "./progress.mjs";

import {goldPool} from "./bond-state.mjs";

import {rollExperiment,applyExperiment} from "./experiments.mjs";

import {deviceState,deviceActorKey,deviceItems} from "./device-state.mjs";

import {deviceBonuses} from "./device-bonuses.mjs";

import {auraEffect,auraPool,realmItem} from "./aura.mjs";

import {visStock} from "./vis.mjs";

import {twDefect} from "./twilight.mjs";

import {techniques,forms} from "./layout.mjs";

import {condition,conditionEffects,resolveCheck,rollEffects} from "./rolls.mjs";

import {affinityParts,parseArts,targetingEase} from "./magic.mjs";

import {aimAt,checkTargets} from "./targets.mjs";



// ArM4 pp. 80–91, 239, 265. The physical object carries the powers, the magus keeps lab texts.

export const deviceMaterials={"Cloth or glass":1,"Wood or leather":2,"Bone or soft stone":3,"Hard stone":4,"Base metal":5,Silver:6,Gold:10,"Semi-precious gem":12,"Precious gem":15,"Priceless gem":20};

export const deviceSizes={Tiny:1,Small:2,Medium:3,Large:4,Huge:5};

export const frequencies={1:0,2:1,3:2,6:3,12:4,24:5,50:6,Unlimited:10,Constant:5};

export const chargeMods={0:0,1:-5,2:-4,3:-3,6:-2,12:-1,24:0,50:1,100:5};

export const penModes={Device:0,Creator:4,Wielder:8};

const devicePart=(label,value)=>({label,value});

const deviceSkill=(a,name)=>Number(realmItem(a,"ability",name)?.system.score)||0;

const deviceArt=(a,k)=>Math.floor((a.system.arts?.[k]?.score??0)/(twDefect(a,k)===1?2:1));

export const deviceTexts=a=>a.flags?.["arm4-atelier"]?.labTexts??[];

const requireDevice=(ok,msg)=>{if(!ok) throw new Error(msg);};

const wholeDeviceNumber=n=>Number.isSafeInteger(n)&&n>=0;

export const seasonalVis=a=>deviceSkill(a,"Magic Theory")+deviceArt(a,"Vim");

const deviceId=()=>globalThis.foundry?.utils?.randomID?.()??crypto.randomUUID();



export function deviceDesign(spell,o){

  const s=spell.system,base=Number(s.level);

  requireDevice(techniques.includes(s.technique)&&forms.includes(s.form)&&Number.isSafeInteger(base)&&base>0,"Set both Arts and a positive spell level.");

  requireDevice(s.ritual!=="Yes","Ritual spells cannot be enchanted.");

  const potion=o.action==="brew",charm=!!o.charm;

  requireDevice(!(potion&&charm),"A charm must be a device.");

  const frequency=potion?"Unlimited":charm?"Constant":o.frequency??"1";

  const charges=potion?0:Number(o.charges??0),penetration=potion||charm?"Device":o.penetration??"Device";

  const users=potion?[]:o.users??[],trigger=frequency==="Constant"?"Constant":o.trigger?.trim();

  requireDevice(trigger,"Specify a physical trigger or method of application.");

  requireDevice(Object.hasOwn(frequencies,frequency)&&Object.hasOwn(chargeMods,charges)&&Object.hasOwn(penModes,penetration),"Invalid device settings.");

  requireDevice(!charges||frequency!=="Constant","Constant effects cannot use charges.");

  const openRange=!potion&&!charm&&!!o.openRange,openDuration=!potion&&!charm&&!!o.openDuration;

  const maintain=!potion&&!charm&&!!o.maintain,rechargeable=!!charges&&!!o.rechargeable,selfOnly=!potion&&!charm&&!!o.selfOnly;

  requireDevice(!openRange||s.extendedRange,"No extended range is defined.");

  requireDevice(!openDuration||s.extendedDuration,"No extended duration is defined.");

  requireDevice(!maintain||s.duration==="Concentration","The spell does not require concentration.");

  const subtotal=potion?base:base+frequencies[frequency]+chargeMods[charges]+penModes[penetration]+

    3*(Number(openRange)+Number(openDuration)+Number(!!users.length))+5*(Number(maintain)+Number(rechargeable));

  const level=Math.ceil(subtotal/(selfOnly?2:1));

  requireDevice(level>0,"Modified level must be positive.");

  return {name:spell.name,spell:JSON.parse(JSON.stringify(s)),base,level,frequency,charges,remaining:charges,

    penetration,users,trigger,openRange,openDuration,maintain,rechargeable,selfOnly,charm,used:0,cost:potion?0:Math.ceil(level/10)};

}

function deviceArts(a,s){

  const req=parseArts([s.requisites,s.castingRequisites].filter(Boolean).join(" "));

  const selected=[s.technique,s.form,...req];

  const parts=[techniques,forms].map(group=>{

    const values=selected.filter(k=>group.includes(k));

    const key=values.reduce((x,y)=>deviceArt(a,x)<=deviceArt(a,y)?x:y);

    return devicePart(key,deviceArt(a,key));

  });

  parts.push(...affinityParts(a,selected));
  return {parts,major:selected.some(k=>twDefect(a,k)===2),sum:parts[0].value+parts[1].value};

}

export function deviceLab(a,s,adjust=0,includeAura=true){

  const arts=deviceArts(a,s),mt=realmItem(a,"ability","Magic Theory");

  const parts=[...arts.parts,devicePart("Intelligence",a.system.traits.int.score),...rollEffects(a,null,"int").automatic,

    devicePart("Magic Theory",deviceSkill(a,"Magic Theory")),...(mt?rollEffects(a,mt,"").automatic:[]),...(includeAura?auraEffect(a).parts:[]),devicePart("Adjustment",adjust)];

  if(realmItem(a,"flaw","Haunted")) parts.push(devicePart("Haunted",-3));

  return {parts,major:arts.major};

}

// ArM4 pp. 94–95. A helper contributes to the researcher only.

export function deviceWorkLab(a,s,o){

 const lab=deviceLab(a,s,o.adjust??0);

 const seen=new Set([deviceActorKey(a)]),helpers=o.helpers??[];

 requireDevice(helpers.length<=Math.max(1,deviceSkill(a,"Leadership")),"Too many assistants for Leadership.");

 for(const h of helpers){

  const int=Number(h.system.traits.int.score),mt=deviceSkill(h,"Magic Theory"),key=deviceActorKey(h);

  requireDevice(h.type==="magus"&&!seen.has(key)&&int>0&&mt>0&&!condition(h).blocked,"Use distinct active magi with positive Intelligence and Magic Theory.");

  seen.add(key);

  const genius=o.action!=="investigate"&&realmItem(h,"virtue","Inventive Genius");

  lab.parts.push(devicePart(h.name,int+mt+(genius?(o.experiment?6:3):0)));

 }

 requireDevice(wholeDeviceNumber(o.days??0),"Enter whole days away.");

 if(o.days>10)lab.parts.push(devicePart("Days missed",10-o.days));

 return lab;

}

function labSum(lab){

  return Math.floor(lab.parts.reduce((n,b)=>n+b.value,0)/(lab.major?2:1));

}

function textKey(d,p){

  return JSON.stringify([d.kind,d.kind==="brew"?null:[d.material,d.shape,p.bonus],p.name,p.base,p.spell.technique,p.spell.form,p.spell.range,p.spell.duration,p.spell.target,

    p.spell.requisites,p.spell.castingRequisites,p.spell.effect,p.frequency,p.charges,p.penetration,p.openRange,p.openDuration,p.maintain,p.rechargeable,p.selfOnly,p.users,p.boost,p.boost?p.visArt:null,p.extended]);

}

export function devicePlan(a,item,o){

  const stored=deviceState(item),id=deviceActorKey(a),stock=visStock(a),notes=[],patch={};

  let d=structuredClone(stored??{kind:"",powers:[],attuned:[],owner:null,project:null,seasons:0,broken:false});

  requireDevice(deviceItems(a).some(i=>i.id===item.id),"Choose an owned object.");

  requireDevice(!d.broken,"This item is broken and has lost its powers.");

  const magus=a.type==="magus",action=o.action,x=o.outcome;

  if(o.experiment) requireDevice(["lesser","brew","invest","continue","investigate"].includes(action),"Experiment unavailable.");

  let design;

  requireDevice(!condition(a).blocked||["reset","break"].includes(action),"The wielder cannot act.");

  const spend=(amount,art,other,first=amount,field=false)=>{

    if(!amount) return;

    requireDevice(magus&&(!field||!realmItem(a,"flaw","Rigid Magic")),"Raw vis unavailable.");

    requireDevice(wholeDeviceNumber(amount)&&wholeDeviceNumber(first)&&first<=amount,"Invalid vis allocation.");

    if(!field) requireDevice(amount<=seasonalVis(a),"Exceeds Magic Theory + Vim per season.");

    for(const [k,n] of [[art,first],[other,amount-first]]){

      if(!n) continue;

      requireDevice(stock[k]>=n,"Insufficient "+k+" vis.");

      if(field) requireDevice(n<=deviceArt(a,k),"Exceeds "+k+" score.");

      stock[k]-=n;notes.push("Spend "+n+" "+k);

    }

    patch["flags.arm4-atelier.vis"]=stock;

  };

  const power=d.powers[o.index??0],work= !["use","reset","break"].includes(action);

  if(work){

    requireDevice(magus,"Only magi may perform laboratory work.");

    requireDevice(!d.owner||d.owner===id||action==="investigate","Only the creator may enhance this talisman.");

    d.seasons++;

  }

  if(["prepare","lesser","brew"].includes(action)){

    requireDevice(!stored,"Choose a fresh item.");

    d.kind=action==="prepare"?"invested":action;

    d.material=o.material;d.shape=o.shape?.trim()||item.name;d.size=o.size;

    d.capacity=action==="brew"?0:deviceMaterials[o.material]*deviceSizes[o.size];

    requireDevice(action==="brew"||d.capacity>0,"Choose material and size.");

  }

  if(action==="prepare"){

    spend(d.capacity,"Vim");notes.push("Prepared · Capacity "+d.capacity+" pawns");

  }else if(action==="attune"){

    requireDevice(d.kind==="invested"&&!d.owner&&!d.project,"Prepare the item before attuning it.");

    requireDevice(!deviceItems(a).some(i=>deviceState(i)?.owner===id&&!deviceState(i).broken)&&!a.flags?.["arm4-atelier"]?.talismanId,"Destroy your previous talisman first.");

    d.owner=id;patch["flags.arm4-atelier.talismanId"]=item.id;notes.push("Personal talisman · +2 to invest");

  }else if(action==="bonus"){

    requireDevice(d.owner===id&&deviceBonuses[o.bonus]&&!d.attuned.includes(o.bonus),"Choose a new talisman attunement.");

    d.attuned.push(o.bonus);notes.push("Attuned · "+deviceBonuses[o.bonus].join(" "));

  }else if(["lesser","brew","invest","continue"].includes(action)){

    const potion=action==="brew",start=action!=="continue";

    if(action==="invest") requireDevice(d.kind==="invested"&&!d.project,"Prepare the device or finish the pending effect.");

    if(!start) requireDevice(d.project?.creator===id,"Only the original enchanter can continue.");

    let p=d.project;

    if(start){

      const spell=o.charm?{name:"Charm Against Magic",system:{level:o.charmLevel,technique:"Rego",form:"Vim",duration:"Permanent",target:"Individual"}}:o.spell;

      requireDevice(spell?.system,"Add a spell to the Grimoire or select a charm.");

      p=deviceDesign(spell,o);

      Object.assign(p,{creator:id,known:[id],progress:0,bonus:potion?-1:o.bonus??-1,boost:potion?o.boost??0:0,

        visArt:o.payForm?spell.system.form:spell.system.technique,extended:potion&&!!o.extended,records:[]});

      requireDevice(wholeDeviceNumber(p.boost)&&(!p.extended||p.spell.extendedDuration),"Check boost and duration.");

      if(!potion){

        requireDevice(d.powers.reduce((v,e)=>v+e.cost,0)+p.cost<=d.capacity,"Insufficient enchantment capacity.");

        spend(p.cost,p.visArt);

      }

      p.key=textKey(d,p);

      const texts=deviceTexts(a);

      const selected=o.textIndex==null||o.textIndex<0?texts.filter(t=>!t.foreign&&t.key===p.key).sort((a,b)=>b.bonus-a.bonus)[0]:texts[o.textIndex];

      requireDevice(!o.useText||selected?.key===p.key,"No matching lab text.");

      requireDevice(!o.useText||!selected.foreign||deviceSkill(a,"Magic Theory")>selected.theory,"Your Magic Theory must exceed the original author’s score.");

      p.ownText=!!o.useText&&!selected.foreign;

      p.textBonus=o.useText?selected.bonus:0;

      if(o.useText)p.textAuthor=selected.author??a.name;

    }

    const s=p.spell,lab=deviceWorkLab(a,s,o);

    design={name:p.name,form:s.form,technique:s.technique,level:p.level,device:!potion};

    if(o.rebrew){

      const text=deviceTexts(a).findLast(t=>!t.foreign&&t.key===p.key&&t.flawed);

      requireDevice(potion&&!o.experiment&&!o.useText&&text,"Rebrew a matching experimental potion without a lab text or new experiment.");

      lab.parts.push(devicePart("Reinvention",text.originalTheory));

    }

    if(x) lab.parts.push(devicePart("Experiment",x.bonus));

    if(realmItem(a,"virtue","Inventive Genius")) lab.parts.push(devicePart("Inventive Genius",o.experiment?6:3));

    if(!p.textAuthor&&!p.textBonus&&realmItem(a,"flaw","Creative Block")) lab.parts.push(devicePart("Creative Block",-3));

    const common=d.powers.filter(e=>e.spell.technique===s.technique||e.spell.form===s.form).length;

    lab.parts.push(devicePart("Form and effect",deviceBonuses[p.bonus]?.[1]??0),devicePart("Shared Arts",common),

      devicePart("Talisman",d.owner===id?2:0),devicePart("Lab text",p.textBonus),devicePart("Vis",5*p.boost));

    const total=labSum(lab),gain=total-p.level;

    notes.push(lab.parts.filter(b=>b.value).map(b=>b.label+" "+b.value).join(" · ")+(lab.major?" · Halved":""),

      p.name+" · Lab "+total+" · Base "+p.base+" · Modified "+p.level);

    if(o.batchPreview)return {d,patch,notes,power,design,p,total};

    if(o.experiment&&!x){

      if(potion) spend(p.boost+(p.extended?Math.ceil(p.base/5):0),p.visArt);

      notes.push("Before die and risk · Committed vis can be lost"+(potion&&p.extended?" · Doses capped by available vis":""));

      return {d,patch,notes,power,design};

    }

    p.records.push({total,parts:lab.parts,major:lab.major});

    if(x) (p.experiments??=[]).push(x.record);

    let success;

    if(potion){

      success=!x?.failed&&(gain>0||gain===0&&!p.boost&&!p.extended);

      p.doses=success?Math.max(1,Math.ceil(gain/5)):0;

      if(x&&p.extended) p.doses=Math.min(p.doses,Math.floor((Math.min(stock[p.visArt],seasonalVis(a))-p.boost)/Math.ceil(p.base/5)));

      p.cost=p.boost+(p.extended?Math.max(1,p.doses)*Math.ceil(p.base/5):0);

      spend(p.cost,p.visArt);notes.push("Doses "+p.doses);

    }else{

      if(x&&(x.failed||gain<=0)){

        if(!start&&(x.abandon||gain<=0)) d.project=null;

        if(!start&&d.project){p.records.pop();p.experiments.pop();}

        notes.push("Failed · Season lost"+(d.project?" · Earlier progress retained":" · Committed vis lost"));

        return {d:d.kind==="invested"||x.destroy?d:null,patch,notes,power,design};

      }

      if(d.kind==="invested") requireDevice(gain>0,"Lab Total must exceed the modified level.");

      p.progress+=Math.max(0,gain);success=p.progress>=p.level;

      notes.push("Progress "+Math.min(p.progress,p.level)+" / "+p.level);

    }

    if(success){

      p.creatorArts=deviceArts(a,s).sum;

      d.powers.push(p);d.project=null;

      patch["flags.arm4-atelier.labTexts"]=[...deviceTexts(a),recordDeviceText(a,d,p,o,x)];

      notes.push("Completed · Lab text recorded");

    }else if(d.kind==="invested") d.project=p;

    else{notes.push("Failed · Season and committed vis lost");d=null;}

  }else if(action==="recharge"){

    requireDevice(power?.rechargeable&&power.remaining<power.charges,"No rechargeable power below capacity.");

    requireDevice(power.known.includes(id)||deviceTexts(a).some(t=>t.key===power.key),"Investigation or a matching lab text required.");

    spend(power.cost,power.visArt);power.remaining=power.charges;notes.push("Restored "+power.charges+" charges");

  }else if(action==="reset"){

    requireDevice(stored,"No device.");for(const p of d.powers) p.used=0;

    notes.push("New day · Daily uses restored");

  }else if(action==="break"){

    requireDevice(stored,"No device.");

    if(d.owner===id) patch["flags.arm4-atelier.talismanId"]=null;

    d.broken=true;d.powers=[];d.project=null;d.owner=null;d.attuned=[];notes.push("Broken · All powers lost");

  }else if(action==="investigate"){

    requireDevice(stored,"No device.");notes.push("Investigation · Intellego Vim");

    const level=Math.min(...d.powers.filter(e=>!e.known.includes(id)).map(e=>e.level),d.owner&&d.owner!==id&&!d.identified?.includes(id)?20:Infinity);

    if(o.experiment) requireDevice(Number.isFinite(level),"No unidentified powers.");

    design={name:item.name,level,form:"Vim",technique:"Intellego",device:true};

    if(x){

      const lab=deviceWorkLab(a,{technique:"Intellego",form:"Vim"},o);

      lab.parts.push(devicePart("Experiment",x.bonus));

      const protection=Math.max(0,...d.powers.map((p,i)=>p.charm||o.ward===i?p.base:0));

      if(protection>labSum(lab)&&(x.destroy||x.effects.length)){

        x.destroy=false;

        x.notes.push("Item protection "+protection+" exceeds Lab Total "+labSum(lab)+" · Item preserved against harmful changes");

        x.record.protected=true;

      }

      (d.experiments??=[]).push(x.record);

    }

  }else if(action==="use"){

    requireDevice(power&&!power.charm,"Choose a usable effect. Charms apply while carried or equipped.");

    requireDevice(!power.users.length||power.users.includes(id),"This effect is restricted.");

    requireDevice(!power.charges||power.remaining>0,"No charges left.");

    requireDevice(power.doses!==0,"No doses left.");

    requireDevice(!(power.used>=Number(power.frequency)),"Daily limit reached.");

    const aura=auraEffect(a);

    requireDevice(d.kind==="brew"||power.base+aura.modifier>0,"This aura suppresses the effect.");

    const s=power.spell;

    requireDevice((!o.range||power.openRange)&&(!o.duration||power.openDuration),"Extension unavailable.");

    const pawns=(Number(!!o.range)+Number(!!o.duration))*Math.ceil(power.base/5);

    spend(pawns,s.technique,s.form,o.techPawns??pawns,true);

    if(power.charges) power.remaining--;

    if(power.doses) power.doses--;

    power.used++;

    notes.push(power.name+" · "+power.trigger,deviceUses(power));

  }else throw new Error("Choose a device action.");

  return {d,patch,notes,power,design};

}

function recordDeviceText(a,d,p,o,x){

 const theory=deviceSkill(a,"Magic Theory");

 return {key:p.key,name:p.name,theory,author:a.name,kind:d.kind,level:p.level,spell:p.spell,

  visArt:p.visArt,boost:p.boost,shape:d.shape,material:d.material,trigger:p.trigger,

  flawed:!!x?.effects.length,originalTheory:x?.theory??theory,bonus:theory+Number(!!o.specialty),cost:p.cost,records:p.records};

}

export function deviceUses(p){

  return [p.doses!=null?p.doses+" doses":Number(p.frequency)?(Number(p.frequency)-p.used)+" / "+p.frequency+" today":p.frequency,

    ...(p.experiments??[]).flatMap(r=>r.effects),p.charges&&p.remaining+" / "+p.charges+" charges",p.maintain&&"Renew concentration at sunrise or sunset"].filter(Boolean).join(" · ");

}



export function deviceRound(){

  const combat=globalThis.game?.combat;

  return combat?.started?combat.id+"-"+combat.round:null;

}

function logDeviceWork(a,out,task){

 const state=seasonLedger(a);

 state.history.unshift({season:++state.seasons,task,notes:[...out.notes],rolls:out.checks.map(c=>c.title+" "+c.result.total)});

 out.patch["flags.arm4-atelier.laboratory"]=state;

 return out;

}

export async function resolveDevice(a,item,o,d10){

 const out=await runDeviceWork(a,item,o,d10);

 if(["use","break","reset"].includes(o.action))return out;

 return logDeviceWork(a,out,item.name+" · "+o.action);

}

async function runDeviceWork(a,item,o,d10){

  let plan=devicePlan(a,item,o),x;

  if(o.experiment){

    x=await rollExperiment(a,o,plan.design,d10);

    plan=devicePlan(a,item,{...o,outcome:x});

  }

  const {d,patch,notes,power:p}=plan;

  const checks=[],id=deviceActorKey(a);

  const out={checks,notes,patch};

  const roll=async(title,bonuses,ease=null,mode="Stress",pool=o.pool??1)=>{

    const result=await resolveCheck({mode,botchDice:pool,bonuses,ease},d10);

    checks.push({title,result});return result;

  };

  if(d) patch.items=[{_id:item.id,flags:{"arm4-atelier":{device:d}}}];

  if(x){

    if(x.destroy&&d){

      x.notes.push("Device destroyed · All powers lost");

      if(d.owner===id) patch["flags.arm4-atelier.talismanId"]=null;

      Object.assign(d,{broken:true,powers:[],project:null,owner:null,attuned:[]});

    }

    applyExperiment(a,out,x);

  }

  if(["invest","continue","lesser","brew"].includes(o.action)&&(o.days??0)<=10){

    const prior=deviceState(item)?.project;

    const own=o.useText&&!deviceTexts(a)[o.textIndex]?.foreign;

    labExperience(a,out,o.action==="continue"?(prior?.ownText??!!prior?.textBonus):own);

  }

  if(x?.failed)return out;

  if(o.action==="investigate"){

    const lab=deviceWorkLab(a,{technique:"Intellego",form:"Vim"},o);

    if(x) lab.parts.push(devicePart("Experiment",x.bonus));

    const tests=d.powers.filter(e=>!e.known.includes(id));

    if(d.owner&&d.owner!==id&&!d.identified?.includes(id)) tests.push({level:20,talisman:true});

    tests.sort((x,y)=>x.level-y.level);

    for(const test of tests){

      const r=await roll("Investigation",[devicePart("Intellego Vim lab",labSum(lab))],null,"Stress",goldPool(a,auraPool(a,o.pool??1)+(x?.record.risk??0)));

      const opaque=item.flags?.["arm4-atelier"]?.opaqueShell;

      if(!r.botches&&opaque&&!(d.shellDiscoveries??[]).some(e=>e.shell===opaque.id&&e.magus===id)){

        if(r.total<=opaque.level){notes.push("Shell of Opaque Mysteries · Investigation fails.");break;}

        (d.shellDiscoveries??=[]).push({shell:opaque.id,magus:id});

        notes.push("Opaque shell overcome by this investigator.");

      }

      const shell=item.flags?.["arm4-atelier"]?.falseShell??0;

      if(!r.botches&&shell>0&&2*r.total<=shell){

        notes.push("Shell of False Determinations · Storyguide supplies false information.");

        break;

      }

      if(r.botches||r.total<test.level){

        notes.push(r.botches?"Botch · Resolve misidentification or accidental activation.":"No further discovery this season.");

        break;

      }

      if(test.talisman){(d.identified??=[]).push(id);notes.push("Talisman identified");}

      else{test.known.push(id);notes.push(test.name+" · Level "+test.level+" · "+test.trigger);}

    }

    if(!tests.length) notes.push("No further discovery this season.");

  }

  if(o.action!=="use") return out;

  const potion=d.kind==="brew",s=p.spell,recipients=o.recipients??[],target=recipients[0];

  const round=o.round??deviceRound();

  if(round){

    requireDevice(a.flags?.["arm4-atelier"]?.deviceRound!==round,"Only one item effect each round.");

    patch["flags.arm4-atelier.deviceRound"]=round;

  }

  requireDevice(!p.selfOnly||!recipients.length,"This effect only changes the device.");

  requireDevice(!potion||recipients.length===1,"Select one potion recipient.");

  const reach=potion?"Touch":o.range?s.extendedRange:s.range;

  const lasting=o.duration||p.extended?s.extendedDuration:s.duration;

  const area=potion?"Individual":s.target;

  const issue=checkTargets({spellName:p.name,recipients,reach,lasting,area,confirmed:o.confirmed});

  requireDevice(!issue,issue);

  if(p.selfOnly){notes.push("Device only · "+(s.effect||p.name));return out;}

  if(s.aimed==="Yes"&&!potion){

    const skill=realmItem(a,"ability","Finesse");

    const bonuses=[devicePart("Perception",a.system.traits.per.score),...rollEffects(a,null,"per").automatic,

      devicePart("Finesse",deviceSkill(a,"Finesse")),...rollEffects(a,skill??{name:"Finesse",type:"ability"},"").automatic,

      devicePart("Aim",Number(s.aimBonus)||0),...conditionEffects(a),devicePart("Adjustment",o.adjust??0)];

    const aim=await roll("Targeting",bonuses,targetingEase(aimAt(o,target)),o.die??"Stress",(o.pool??1)+(skill?0:3));

    if(aim.dice[0]===0&&(realmItem(a,"flaw","Clumsy Magic")||a.flags?.["arm4-atelier"]?.twilight?.marks?.includes("Clumsy Magic"))){

      aim.botches=Math.max(1,aim.botches);aim.success=false;

    }

    if(!aim.success){notes.push("Miss · Resolve off-target consequences.");return out;}

  }

  const score=p.penetration==="Creator"?p.creatorArts:p.penetration==="Wielder"?deviceArts(a,s).sum:p.base;

  const aura=potion?0:auraEffect(a).modifier;

  const r=await roll("Device Penetration",[devicePart(p.penetration,score),devicePart("Aura",aura)],null,o.die??"Stress",auraPool(a,o.pool??1,"Magic",!!(o.duration||o.range)));

  if(r.botches){notes.push("Botch · Storyguide resolves consequences. Check Twilight for a powerful item.");return out;}

  out.casting={castId:deviceId(),caster:a.name,casterKey:id,name:item.name+" · "+p.name,spellName:p.name,technique:s.technique,form:s.form,

    total:r.total,roll:r.base,bonus:score+aura,level:p.base+aura,reach,lasting,area,recipients,natural:s.resistance||"",personal:false,potion,

    text:s.effect||s.description||"",page:s.page||"",device:true};

  notes.push("Penetration "+r.total+" · "+s.technique+" "+s.form+" · "+reach+" / "+lasting+" · No Fatigue",

    potion?"The recipient must check normal Magic Resistance.":"Open Resist Magic on the affected character.");

  return out;

}



// ArM4 pp. 87–89, 94–95. Resolve the season once, then apply its outcome to each design.

export function combinedPlan(a,orders,season,x){

 requireDevice(orders.length>=2,"Choose at least two designs.");

 const action=orders[0].o.action;

 requireDevice(["invest","lesser","brew"].includes(action)&&orders.every(r=>r.o.action===action),"Use the same activity throughout the season.");

 const stock=visStock(a),patch={},notes=[],objects=new Map(),texts=[...deviceTexts(a)];

 const plans=orders.map(({item,o})=>{

  const options={...o,...season,outcome:x,batchPreview:true};

  const row=devicePlan(a,item,options);

  const {p,d}=row;

  requireDevice(!objects.has(item.id)||action==="invest","Choose separate vessels or lesser devices.");

  if(!objects.has(item.id))objects.set(item.id,{item,d,cost:d.powers.reduce((n,r)=>n+r.cost,0)});

  const obj=objects.get(item.id);

  obj.cost+=p.cost;

  requireDevice(action==="brew"||obj.cost<=d.capacity,"Combined effects exceed the object's capacity.");

  return {...row,item,o:options};

 });

 const first=plans[0].design;

 requireDevice(plans.every(r=>r.design.technique===first.technique&&r.design.form===first.form),"Use the same Technique and Form.");

 const level=plans.reduce((n,r)=>n+r.p.level,0);

 const design={...first,level,name:plans.map(r=>r.p.name).join(" + ")};

 const total=Math.min(...plans.map(r=>r.total)),gain=total-level;

 const interrupted=season.days>10;

 const preview=season.experiment&&!x&&!interrupted;

 const potion=action==="brew";

 const needsVis=plans.some(r=>r.p.boost||r.p.extended);

 const success=!interrupted&&!x?.failed&&(potion?gain>0||gain===0&&!needsVis:gain>=level);

 notes.push(design.name+" · Combined level "+level+" · Lowest Lab Total "+total+" · Required "+(potion?level+Number(needsVis):2*level));

 // Divide the common surplus once. Each completed recipe yields at least one dose.

 const doses=Math.max(plans.length,Math.ceil(gain/5));

 const reserved=plans.reduce((n,r)=>n+r.p.boost+(r.p.extended?Math.ceil(r.p.base/5):0),0);

 const remaining={...stock};

 if(potion)for(const {p} of plans)remaining[p.visArt]-=p.boost+(p.extended?Math.ceil(p.base/5):0);

 let spent=0,extra=seasonalVis(a)-reserved,index=0;

 for(const {item,d,p,o,notes:details,total:individual} of plans){

  notes.push(item.name+" · "+details.at(-1));

  if(potion){

   p.doses=success?Math.floor(doses/plans.length)+Number(index++<doses%plans.length):0;

   if(p.extended&&p.doses>1){

    const unit=Math.ceil(p.base/5);

    const count=Math.max(0,Math.min(p.doses-1,Math.floor(Math.min(extra,remaining[p.visArt])/unit)));

    p.doses=1+count;extra-=count*unit;remaining[p.visArt]-=count*unit;

   }

   p.cost=p.boost+(p.extended?Math.max(1,p.doses)*Math.ceil(p.base/5):0);

  }

  spent+=p.cost;

  requireDevice(stock[p.visArt]>=p.cost,"Insufficient combined "+p.visArt+" vis.");

  stock[p.visArt]-=p.cost;

  if(p.cost)notes.push("Spend "+p.cost+" "+p.visArt);

  if(!success)continue;

  p.progress=p.level;

  p.creatorArts=deviceArts(a,p.spell).sum;

  p.records.push({total,parts:[devicePart("Individual Lab Total",individual),devicePart("Combined level",level)],combined:level});

  if(x)p.experiments=[x.record];

  objects.get(item.id).d.powers.push(p);

  texts.push(recordDeviceText(a,d,p,o,x));

  if(potion)notes.push(p.name+" · "+p.doses+" doses");

 }

 requireDevice(spent<=seasonalVis(a),"Combined cost exceeds the seasonal vis limit.");

 if(spent)patch["flags.arm4-atelier.vis"]=stock;

 if(success)patch["flags.arm4-atelier.labTexts"]=texts;

 for(const {item,d} of objects.values()){

  if(x?.destroy){

   if(d.owner===deviceActorKey(a))patch["flags.arm4-atelier.talismanId"]=null;

   Object.assign(d,{broken:true,powers:[],project:null,owner:null,attuned:[]});

  }

  if(success||x?.destroy||action==="invest")(patch.items??=[]).push({_id:item.id,flags:{"arm4-atelier":{device:d}}});

 }

 notes.push(interrupted?"More than ten days away · All projects lost with committed vis":preview?"One shared experiment · Check available vis for extended doses":success?"Combined projects completed · Laboratory texts recorded":"Season lost · No completed projects");

 return {design,patch,notes,checks:[],interrupted,own:plans.every(r=>r.p.ownText)};

}

export async function resolveCombined(a,orders,season,d10){

 let plan=combinedPlan(a,orders,season);

 if(season.experiment&&!plan.interrupted){

  const x=await rollExperiment(a,season,plan.design,d10);

  plan=combinedPlan(a,orders,season,x);

  applyExperiment(a,plan,x);

 }

 if(!plan.interrupted)labExperience(a,plan,plan.own);

 return logDeviceWork(a,plan,"Combined "+orders[0].o.action);

}

