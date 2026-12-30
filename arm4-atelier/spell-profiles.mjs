// ArM4 pp. 107–160. Each profile is keyed by the English heading, never by document order.
// The first choice is the default. Numeric arguments belong to the scenario, not the die.
import {advancedChoices,advancedInputs,extendedEffect} from "./extended-effects.mjs";
import {situationalProfiles,situationalInputs,situationalEffect} from "./spell-limits.mjs";
export const spellProfiles={
...advancedChoices,...situationalProfiles,
"Restoration of the Corrupted Plant":["Herbam"],
"Twist of the Tongue":["Speech lost"],"Viper’s Gaze":["Eye contact"],
"The Falcon’s Hood":["Blind"],"Incantation of the Milky Eyes":["Blind"],
"Eyes of the Cat":["Near darkness","Total darkness"],
"Invisibility of the Standing Wizard":["Stationary"],"Veil of Invisibility":["Invisible"],
"Circle of Beast Warding":["Normal beast","Supernatural beast"],
"Ward Against Faeries of the Air":["Air faerie"],"Ward Against Faeries of the Wood":["Wood faerie"],
"Ward Against Faeries of the Mountain":["Mountain faerie"],
"The Leap of Homecoming":["Arcane connection","No connection"],
"Mirror of Opposition (Form)":["Oppose spell"],"Shroud Magic":["Alter sigil"],
"Wizard’s Boost (Form)":["Increase power"],"Masking the Odor of Magic":["Check detection"],
"Wizard’s Communion":["Combine casting"],
"The Sorcerer’s Fork":["Divide effect"],
"Suppressing the Wizard’s Handiwork":["Suppress your spell"],
"Palm of Flame":["Hold flame","Touched by another"],
"The Gift of Vigor":["Transfer to recipient"],
"Silence of the Smothered Sound":["Silenced"],
"Coerce the Spirits of the Night":["Threaten ghost"],
"Ward Against the Beasts of Legend":["Magical beast"],
"Ward Against Faeries of the Waters":["Water faerie"],
"Circle of the Faerie Stone":["Stone wall"],
"Maintaining the Demanding Spell":["Maintain concentration"],
"Opening the Intangible Tunnel":["Channel"],
"Watching Ward":["Store spell"],
"Aegis of the Hearth":["Uninvited magus inside","Check incoming spell","Check creature Might"],
"Incantation of Putrid Wine":["Drink poisoned liquid"],
"Growth of the Creeping Things":["Semi-poisonous creature","Ordinary creature"],
"Alleviate the Serpent’s Bite":["Neutralize one dose"],
"Gentle Touch of the Purified Body":["Typical disease","Severe disease"],

"Well Without Light":["Create light"],
"Repel the Wooden Shafts":["Melee attack","Wooden missile"],
"Curse of Circe":["Transform"],
"Weaver’s Trap of Webs":["Escape web"],"Opening the Tome of the Animal’s Mind":["Specific fact","Obscure fact"],"Beast of Outlandish Size":["Grow +1","Shrink −1","Shrink −2"],
"The Immaculate Beast":["Strongest feature"],"Steed of Vengeance":["Warhorse"],"Transformation of the Ravenous Beast to the Torpid Toad":["Animal","Bird"],"Agony of the Beast":["Attempt action"],
"Cripple the Howling Wolf":["Break leg"],"The Hunter’s Lethal Arrow":["Arrow hit"],"Panic of the Elephant’s Mouse":["Panic"],"The Gentle Beast":["Calm beast"],"Mastering the Unruly Beast":["Stubborn beast","Ordinary beast"],
"Footsteps of Slippery Oil":["Maneuver"],"Lungs of Water and Death":["Drowning"],"Deluge of Rushing and Dashing":["Enter flood"],"Call of the Rushing Waters":["Flowing","Quiet"],
"Ice of Drowning":["Swimmer"],"Bridge of Frost":["Bridge capacity"],"Gift of the Floating Wood":["Float"],"Chaos of the Angry Waves":["Rough water"],"Pull of the Watery Grave":["Undertow"],
"Jupiter’s Resounding Blow":["Thunderclap"],"Charge of the Angry Winds":["Stay upright","March against wind"],"Infernal Smoke of Death":["Poison smoke"],"Broom of the Winds":["Unsupported","Braced"],
"Circling Winds of Protection":["Protected caster","Nearby attacker"],"Wings of the Soaring Wind":["Hover","Lost concentration"],"Pull of the Skybound Winds":["Choose landing site"],
"The Severed Limb Made Whole":["Fresh limb","After seven days"],"The Shadow of Life Renewed":["Return to life"],"Sight of the True Form":["Disguise","Spell"],"Physician’s Eye":["Unusual disease"],
"Preternatural Growth and Shrinking":["Grow +1","Shrink −1","Shrink −2"],"Stance of the Patient Tree":["Tree form"],"The Silent Vigil":["Stone form"],"Mists of Change":["In mist","Already enveloped"],
"Touch of the Goose Feather":["Ordinary sneeze","Concentrating"],"Bane of the Decrepit Body":["Age five years"],"Curse of the Leprous Flesh":["Begin three months"],"Spasms of the Uncontrolled Hand":["Hold object"],
"Gift of the Frog’s Legs":["Land"],"Despair of the Quivering Manacles":["Shaking"],"Lifting the Dangling Puppet":["Lift"],"Strings of the Unwilling Marionette":["Resist control"],"Seven-League Stride":["Arrival"],
"Trap of the Entwining Vines":["Avoid vines"],"Wall of Thorns":["Force passage","Climb"],"Shriek of the Impending Shafts":["Wooden attacks"],"Transformation of the Thorny Staff":["First staff hit"],
"Dance of the Staves":["Staff hit"],"Tangle of Wood and Thorns":["Plain wood","Thorns"],"Coils of the Entangling Plants":["Trapped"],"The Treacherous Spear":["Hold weapon"],
"Heat of the Searing Forge":["Bare metal","Lined armor"],"Blade of the Virulent Flame":["No focus","With focus"],"Circle of Encompassing Flames":["Encircled","Cross flames"],
"Hornet Fire":["Burning insects"],"Prison of Flames":["Inside prison","Escape through fire"],"Tremulous Vault of the Torch’s Flame":["Scorched"],"Burst of the Sweeping Flames":["Fire size"],
"Discern the Images of Truth and Falsehood":["Detect illusions"],"Visions of the Infernal Terrors":["Fear"],"Confusion of the Insane Vibrations":["Disoriented"],"Image from the Wizard Torn":["Pass barrier or mile"],
"Rising Ire":["Anger"],"Memory of the Distant Dream":["Examine memory"],"Weight of a Thousand Hells":["Despair"],"Frosty Breath of the Spoken Lie":["Test statement"],"Peering into the Mortal Mind":["Read mind"],"Emotion of Reversed Intentions":["Reverse emotion"],
"Lay to Rest the Haunting Spirit":["Destroy spirit"],"Tip of the Tongue":["Recall word"],"Loss of But a Moment’s Memory":["Notice gap"],"Trust of Childlike Faith":["Believe lie"],"Passion’s Lost Feeling":["Resist apathy"],
"Black Whisper":["Sentence completed"],"Poisoning the Will":["Poisoned will"],"Ring of Warding Against Spirits":["Spirit ward"],"Snap of Awakening":["Awaken"],"Confusion of the Numbed Will":["Attempt action"],
"Aura of Rightful Authority":["Exceptional resistance","Ordinary subject"],"Enslave the Mortal Mind":["Resist domination"],"The Shrouded Glen":["Search","Accurate map"],
"Exchange of the Two Minds":["Survive transfer"],"Greeting the Maker":["Investigation"],"Edge of the Razor":["Sharpen"],"The Unseen Porter":["Delicate task"],"Hands of the Grasping Earth":["Avoid hands"],
"Earth Shock":["Moving slowly","Standing still","Running","Narrow bridge"],"The Earth Split Asunder":["Avoid pit"],"Creeping Chasm":["Avoid chasm"],
"Demon’s Eternal Oblivion":["Demon","True name"],"Disenchant":["Disenchant"],"Wind of Mundane Silence":["Spell","Parma Magica"],
"Full Health of Beast and Bird":["Animal"],"Free the Accursed Body":["Corpus"],"Return of Mental Lucidity":["Mentem"],"Restoration of the Lost Image":["Perdo Imaginem"],"Restore the Image Transformed":["Muto Imaginem"],"Dispel the Phantom Image":["Creo Imaginem"],"Restore the Moved Image":["Rego Imaginem"]
};
export const profileInputs={
...advancedInputs,...situationalInputs,
"Ward Against Faeries of the Air":["Faerie Might",null],"Ward Against Faeries of the Wood":["Faerie Might",null],
"Ward Against Faeries of the Mountain":["Faerie Might",null],
"The Leap of Homecoming":["Distance in miles",null],
"Mirror of Opposition (Form)":["Target spell level",null],"Shroud Magic":["Target spell level",null],
"Wizard’s Boost (Form)":["Target spell level",null],"Masking the Odor of Magic":["Intellego Vim Penetration",null],
"Wizard’s Communion":["Specified spell level",null,1],"The Sorcerer’s Fork":["Original spell level",null,1],

"Coerce the Spirits of the Night":["Current Spirit Might",null],
"Ward Against the Beasts of Legend":["Magic Might",null],
"Ward Against Faeries of the Waters":["Faerie Might",null],
"Maintaining the Demanding Spell":["Level of maintained spell",null],
"Opening the Intangible Tunnel":["Channeled spell level",null],
"Watching Ward":["Held spell level",null],
"Aegis of the Hearth":["Incoming Penetration or Might",0],
"Shell of Opaque Mysteries":["Investigation total",null],
"Well Without Light":["Light spell level",null],

"The Hunter’s Lethal Arrow":["Normal arrow damage bonus",0],"Footsteps of Slippery Oil":["Maneuver difficulty",6,6,15],"Physician’s Eye":["Diagnosis difficulty",null],
"Blade of the Virulent Flame":["Base weapon damage",null],"Burst of the Sweeping Flames":["Fire damage",null,5,20],"Image from the Wizard Torn":["Concentration difficulty",null],
"Lay to Rest the Haunting Spirit":["Spirit Might",null],"Demon’s Eternal Oblivion":["Current Infernal Might",null],"Disenchant":["Highest enchantment level",null],
"Wind of Mundane Silence":["Original Technique + Form or Parma score",null],"Sight of the True Form":["Spell level",0]
};
export const suppression="Suppressing the Wizard’s Handiwork";
export const traitChecks=["Mastering the Unruly Beast","Visions of the Infernal Terrors","Rising Ire"];
export const undoSpells=[suppression,"Restoration of the Corrupted Plant","Full Health of Beast and Bird","Free the Accursed Body","Return of Mental Lucidity","Restoration of the Lost Image","Restore the Image Transformed","Dispel the Phantom Image","Restore the Moved Image"];
export function undoTargets(actor,c){
  const n=c.spellName,limit=spellProfiles[n]?.[0].split(" ");
  if(n===suppression) return spellState(actor).active.filter(e=>c.casterKey&&e.casterKey===c.casterKey&&e.level<c.level&&
    e.duration!=="Instant"&&!e.restore&&!e.suppresses&&!spellState(actor).active.some(x=>x.suppresses===e.id));
  return spellState(actor).active.filter(e=>e.form===limit?.at(-1)&&(!limit[1]||e.technique===limit[0])&&Number.isInteger(e.level));
}
import {spellState} from "./spell-state.mjs";
export async function playProfile({actor,c,o,entry,old,stat,roll,notes,state,damage,extraPatch,undo}){
  const n=c.spellName,choice=old?.choice??(o.variant||0),value=old?.parameter??o.parameter;
  const input=profileInputs[n];
  if(!spellProfiles[n][choice]) throw new Error("Select a valid circumstance.");
  if(input&&(!Number.isSafeInteger(value)||value<(input[2]??0)||value>(input[3]??9999))) throw new Error("Check "+input[0]+".");
  const size=(actor.system.size??0)+spellBonuses(actor,"sizeChange").reduce((v,b)=>v+b.value,0);
  let keep=false,wounds=0,fatigue=0,dead=false;
  const mark=(label,repeat="",fields={})=>{
    keep=true;
    Object.assign(entry,{choice,repeat:!!repeat,next:repeat,name:c.name+" · "+label,...fields});
    notes.push(label);
    if(repeat) notes.push("Next check · "+repeat);
  };
  const b=(label,value)=>({label,value});
  const ability=name=>{
    const item=Array.from(actor.items??[]).find(i=>i.type==="ability"&&i.name.trim().toLowerCase()===name.toLowerCase());
    return [b(name,Number(item?.system.score)||0),...(item?rollEffects(actor,item,"").automatic:[])];
  };
  const trait=old?.trait??o.personality??0;
  let prior=o.priorSave;
  const check=async(title,keys,ease,kind="save",add=0,mode="Stress")=>{
    if(kind==="save"&&!old&&prior){const result=prior;prior=null;return result;}
    const parts=keys.split(" ").filter(Boolean).flatMap(k=>k==="size"?b("Size",size):k==="enc"?b("Encumbrance",burden(actor).enc):
      k==="trait"?[b("Personality",trait),...spellBonuses(actor,"personality")]:k==="level"?b("Spell level",c.level):
      Object.hasOwn(actor.system.traits,k)?stat(k):ability(k));
    if(kind==="save") parts.push(...(o.naturalBonuses??[]));
    if(kind==="save"||kind==="health") parts.push(...spellBonuses(actor,"allRolls"));
    if(kind==="action") parts.push(...conditionEffects(actor));
    if(kind==="action"&&keys.includes("enc")) parts.push(...spellBonuses(actor,"motion"));
    if(keys.includes("Swim")) parts.push(...spellBonuses(actor,"motion"),b("Encumbrance",burden(actor).enc));
    if(add) parts.push(b("Circumstances",add));
    if(o.adjust) parts.push(b("Adjustment",o.adjust));
    const dice=kind==="save"?auraPool(actor,o.pool??1,o.power??"Magic"):o.pool??1;
    return roll(title,parts,ease,mode,dice+(keys.includes("Swim")?spellBonuses(actor,"swimDice").reduce((v,b)=>v+b.value,0):0));
  };
  const simple=async label=>(await roll(label,[],null,"Simple")).total;
  const hit=async (amount,options)=>{wounds+=await damage(amount,options);};
  const action=(title,keys,ease)=>check(title,keys,ease,"action");
  const level=(ease,add=0,mode="Stress")=>check("Spell level check","level",ease,"spell",add,mode);
  if(Object.hasOwn(advancedChoices,n)){
    if(input)entry.parameter=value;
    fatigue=await extendedEffect({actor,c,o,entry,old,choice,value,notes,mark,state,hit,action,roll,extraPatch});
    return {keep,wounds,fatigue,dead};
  }
  if(Object.hasOwn(situationalProfiles,n)){
    situationalEffect(c,choice,value,mark,notes);
    return {keep,wounds,fatigue,dead};
  }
  let r;
  switch(n){
    case "Twist of the Tongue":mark("Cannot speak","",{silent:1});break;
    case "Viper’s Gaze":mark("Rigid","",{block:"Held by eye contact"});break;
    case "The Falcon’s Hood":case "Incantation of the Milky Eyes":mark("Blind","",{blind:true});break;
    case "Eyes of the Cat":mark(choice?"Cannot see in total darkness":"Can see in near darkness");break;
    case "Invisibility of the Standing Wizard":mark("Invisible until movement","",{stationary:true,ends:["Move"]});break;
    case "Veil of Invisibility":mark("Invisible · visible in mirrors");break;
    case "Circle of Beast Warding":mark(choice?"No protection against supernatural beasts":"Normal beasts cannot cross");break;
    case "The Leap of Homecoming":notes.push(!choice&&value<=150?"Homecoming within range.":"Connection missing or destination too far.");break;
    case "Mirror of Opposition (Form)":notes.push(2*value<=c.level?"Reverse effect.":"Target too powerful.");break;
    case "Shroud Magic":notes.push(value<=2*c.level?"Sigil may be altered.":"Target too powerful.");break;
    case "Wizard’s Boost (Form)":notes.push(value<c.level?"Effective power "+Math.min(value+5,c.level):"Cannot boost.");break;
    case "Masking the Odor of Magic":mark(value>2*c.level+5?"Magic detected":"Magic hidden");break;
    case "Wizard’s Communion":{
      const count=o.count??2;
      if(count>1+Math.floor(value/5)||o.combined<2*value) notes.push("Too many magi or insufficient Communion levels.");
      else notes.push("Each magus needs "+Math.ceil(value/count)+" · all must succeed. Check individual Fatigue.");
      break;
    }
    case "The Sorcerer’s Fork":{
      const count=o.count??2;
      if(value>=c.level) notes.push("Use a higher level Fork. Review the equal-level exception with the storyguide.");
      else notes.push(count+" copies · power "+value/count+" · Penetration "+(o.combined??0)/count+" each. Apply multiple targeting.");
      break;
    }
    case suppression:{
      const target=undoTargets(actor,c).find(x=>x.id===o.undoId);
      if(!target) throw new Error("Select your active lower-level spell.");
      mark("Suppressing "+target.name,"",{suppresses:target.id});break;
    }
    case "Ward Against Faeries of the Air":case "Ward Against Faeries of the Wood":case "Ward Against Faeries of the Mountain":
      mark("Ward through Might "+c.level+" · "+(value<=c.level?"Blocked":"Unaffected"));break;
    case "Palm of Flame":if(choice) await hit(10,{fire:true});else mark("Flame in palm");break;
    case "The Gift of Vigor":{
      const from=c.sourceFatigue,to=actor.system.fatigue;
      if(!Number.isInteger(from)||!Number.isInteger(c.castingLoss)||from>=to||c.casterKey===(actor.uuid??actor.id)){notes.push("No eligible transfer.");break;}
      fatigue=from-to;
      notes.push("Set "+c.caster+" to Fatigue "+Math.min(5,to+c.castingLoss)+" on the caster sheet, including the casting cost.");
      break;
    }
    case "Silence of the Smothered Sound":mark("Silent casting","",{silent:1});break;
    case "Coerce the Spirits of the Night":
      r=await check("Coercion","level",value+1,"spell",c.leadership??0);
      if(r.success) mark("Obeys while threatened");break;
    case "Ward Against the Beasts of Legend":case "Ward Against Faeries of the Waters":
      mark("Ward through Might "+c.level+" · "+(value<=c.level?"Blocked":"Unaffected"));break;
    case "Circle of the Faerie Stone":mark("Wall · Magic Resistance +20");break;
    case "Maintaining the Demanding Spell":
      if(value>c.level) notes.push("Spell too powerful.");
      else if((await action("Maintain spell","int Concentration",6)).success) mark("Maintains level "+value);
      break;
    case "Opening the Intangible Tunnel":
      mark("Maximum non-Personal level "+(c.level-20)+" · "+(value<=c.level-20?"Allowed":"Too powerful"));break;
    case "Watching Ward":
      if(value>c.level||state.active.some(e=>e.spellName===n)) notes.push("Ward limit exceeded.");
      else mark("Level "+value+" awaits trigger");break;
    case "Aegis of the Hearth":
      if(!choice) mark("Foreign magus inside Aegis","",{aegis:-Math.floor(c.level/2)});
      else if(choice===1) notes.push(value>(await level(null,5)).total?"Spell enters.":"Spell blocked.");
      else notes.push(value>c.level?"May enter.":"Blocked unless Divine or invited.");
      break;
    case "Incantation of Putrid Wine":await hit(5);break;
    case "Growth of the Creeping Things":mark(choice?"Fourfold growth":"Fourfold growth · poison +8");break;
    case "Alleviate the Serpent’s Bite":notes.push("One animal toxin neutralized. Earlier damage remains.");break;
    case "Gentle Touch of the Purified Body":
      if(choice) notes.push("Disease too severe.");
      else {extraPatch["flags.arm4-atelier.sick"]=0;notes.push("Disease progression stopped. Existing losses remain.");}
      break;

    case "Well Without Light":mark(value>25?"Light permitted":"Light suppressed");break;
    case "Repel the Wooden Shafts":notes.push(choice?"Automatic miss · check botch.":"Automatic miss · add two melee botch dice.");break;
    case "Weaver’s Trap of Webs": case "Trap of the Entwining Vines": case "Hands of the Grasping Earth": case "Tangle of Wood and Thorns": case "Coils of the Entangling Plants":{
      const hands=n==="Hands of the Grasping Earth",plants=n==="Coils of the Entangling Plants",wood=n==="Tangle of Wood and Thorns";
      if(!old&&(hands||n==="Trap of the Entwining Vines")){
        r=await check("Avoid",hands?"qik":"qik enc",hands?12:9);
        if(r.success) break;
        entry.one=hands&&!r.botches&&r.total>=9;
      }
      if(wood&&choice) await hit(6);
      if(old){
        r=await action("Break free","str",hands?(entry.one?12:15):plants||wood?9:12);
        if(hands&&!(await action("Fatigue","sta enc",6)).success) fatigue++;
        if(r.success){notes.push("Free.");break;}
        if(plants&&r.botches){mark("Requires outside help");break;}
      }
      mark(hands?(entry.one?"One ankle caught":"Both ankles caught"):"Entangled",plants?"Escape after one minute":"Attempt escape");
      break;
    }
    case "Opening the Tome of the Animal’s Mind": case "Call of the Rushing Waters": case "Physician’s Eye": case "Wings of the Soaring Wind": case "Pull of the Skybound Winds": case "Seven-League Stride": case "Image from the Wizard Torn": case "The Unseen Porter": case "Frosty Breath of the Spoken Lie": case "The Shrouded Glen": case "Memory of the Distant Dream": case "Loss of But a Moment’s Memory":{
      if(n==="Wings of the Soaring Wind"&&choice){await hit(15);break;}
      const [keys,ef,die]=({
        "Opening the Tome of the Animal’s Mind":["per",choice?12:6],"Call of the Rushing Waters":["per",choice?9:6,"Simple"],"Physician’s Eye":["per Medicine",value],"Wings of the Soaring Wind":["Finesse",9],
        "Pull of the Skybound Winds":["Finesse",12],"Seven-League Stride":["int Finesse",9],"Image from the Wizard Torn":["int Concentration",value],"The Unseen Porter":["Finesse",12],
        "Frosty Breath of the Spoken Lie":["com Guile",15],"The Shrouded Glen":["per",12],"Memory of the Distant Dream":["int",9],"Loss of But a Moment’s Memory":["int",9]
      })[n];
      r=await check(spellProfiles[n][choice],keys,ef,"action",n==="The Shrouded Glen"&&choice?6:0,die);
      notes.push(r.success?"Successful.":n==="Seven-League Stride"?(r.botches?"Wrong destination.":"Arrival goes awry."):"Failed.");
      if(!["Instant","Momentary"].includes(entry.duration)&&!input) mark(spellProfiles[n][choice],"Repeat when applicable");
      break;
    }
    case "Beast of Outlandish Size": case "Preternatural Growth and Shrinking":{
      const diff=choice?-choice:1;
      mark("Size "+(size+diff)+" · Body capacity "+diff+" · Defense "+(-diff)+(n==="Beast of Outlandish Size"?" · Damage "+2*diff:""),"",{soak:diff,str:n==="Preternatural Growth and Shrinking"?diff:0,sizeChange:diff});
      break;
    }
    case "The Immaculate Beast":mark("Strongest feature +3","",{strongest:3});break;
    case "Steed of Vengeance":mark("Attack and Damage +5","",{shock:true});break;
    case "Transformation of the Ravenous Beast to the Torpid Toad":if(!(await check("Resist transformation","size",9,"save",choice?3:0)).success) mark("Toad");break;
    case "Agony of the Beast":case "Strings of the Unwilling Marionette":case "Mastering the Unruly Beast":{
      if(n==="Mastering the Unruly Beast"&&choice){mark("Controlled");break;}
      entry.trait=trait;
      r=await check("Resist this round",n==="Agony of the Beast"?"sta size":n==="Mastering the Unruly Beast"?"trait":"str",n==="Agony of the Beast"?9:12);
      mark(r.success?"Can act freely":"Controlled this round","Next round",!r.success&&n==="Agony of the Beast"?{block:"Agony"}:{block:""});
      break;
    }
    case "Cripple the Howling Wolf":case "The Hunter’s Lethal Arrow":
      if((await check("Resist injury","sta size",12)).success){if(n==="The Hunter’s Lethal Arrow") await hit(value+10);}
      else if(n==="The Hunter’s Lethal Arrow") dead=true;
      else {dead=!(await check("Shock","sta size",3,"shock")).success;wounds++;mark("Broken leg","",{duration:"Lasting injury"});}
      break;
    case "Panic of the Elephant’s Mouse":case "Curse of Circe":case "Peering into the Mortal Mind":case "Emotion of Reversed Intentions":case "Trust of Childlike Faith":case "Passion’s Lost Feeling":case "Black Whisper":case "Aura of Rightful Authority":case "Enslave the Mortal Mind":{
      const [keys,ef,label]=({
        "Panic of the Elephant’s Mouse":["size",9,"Panicked"],"Curse of Circe":["sta",9,"Pig form"],"Peering into the Mortal Mind":["int",9,"Thoughts revealed"],"Emotion of Reversed Intentions":["int",9,"Emotion reversed"],
        "Trust of Childlike Faith":["int",6,"Trusting"],"Passion’s Lost Feeling":["int sta",12,"Listless"],"Black Whisper":["sta",15,"Insane"],"Aura of Rightful Authority":["int",15,"Obedient"],"Enslave the Mortal Mind":["sta int",12,"Enslaved"]
      })[n];
      if(!(n==="Aura of Rightful Authority"&&choice)&&(await check("Resist",keys,ef)).success) break;
      if(n==="Peering into the Mortal Mind") notes.push(label);else mark(label,[ "Passion’s Lost Feeling","Enslave the Mortal Mind"].includes(n)?"Resist if permitted":"");
      break;
    }
    case "The Gentle Beast":case "Gift of the Floating Wood":case "Lifting the Dangling Puppet":if(size>(n==="Lifting the Dangling Puppet"?1:3)) notes.push("Too large.");else mark(spellProfiles[n][choice]);break;
    case "Footsteps of Slippery Oil":case "Gift of the Frog’s Legs":case "Earth Shock":case "Creeping Chasm":{
      const leap=n==="Gift of the Frog’s Legs",quake=n==="Earth Shock";
      if(leap) notes.push("Maximum feet · Vertical "+Math.max(0,15+2*burden(actor).enc)+" · Horizontal "+Math.max(0,25+2*burden(actor).enc));
      r=await check("Footing",n==="Footsteps of Slippery Oil"?"dex":leap?"dex enc":quake?"qik enc":"qik",n==="Footsteps of Slippery Oil"?value:leap?6:quake?10:9,quake||n==="Creeping Chasm"?"save":"action",quake?[0,2,-2,-6][choice]:0);
      if(!r.success) mark(n==="Creeping Chasm"?"Caught in chasm":leap?"Bad landing · assess injury":"Prone","",{duration:"Until assisted or upright"});
      break;
    }
    case "Lungs of Water and Death":
      r=await check("Drowning","sta",6);
      mark(r.success?"Clearing lungs":"Drowning","",{block:"Incapacitated",duration:r.success?"At least three minutes":"Until rescued"});break;
    case "Deluge of Rushing and Dashing":case "Pull of the Watery Grave":
      if(!old&&n==="Deluge of Rushing and Dashing"){await hit(10);mark("In flood","Next round");break;}
      r=await check("Swim","str Swim",9,n==="Deluge of Rushing and Dashing"?"action":"save");
      if(n==="Pull of the Watery Grave") mark(r.success?"Holding position":"Dragged down","Next round");
      else if(!r.success){fatigue++;await hit(5);mark("In flood","Next round");}
      else notes.push("Escaped flood.");
      break;
    case "Ice of Drowning":await hit(15);mark("Swim −6 and two extra botch dice","",{swim:-6,swimDice:2});break;
    case "Bridge of Frost":mark("Collapses after "+(5+await simple("Bridge capacity"))+" crossings");break;
    case "Chaos of the Angry Waves":mark("Swim −6","",{swim:-6});break;
    case "Jupiter’s Resounding Blow":
      r=await check("Hearing","sta",9,old?"recovery":"save",0,old?"Simple":"Stress");
      if(!r.success) mark("Deaf",r.botches?"":"After one minute",{duration:r.botches?"One month":"Until hearing returns"});
      break;
    case "Charge of the Angry Winds":
      r=await check("Stay upright","dex size",9);
      if(choice&&r.success&&!(await action("Advance","str size",15)).success) r=await action("Keep balance","dex size",12);
      mark(r.success?"Standing":"Blown along","Next round");break;
    case "Infernal Smoke of Death":await hit(20,{half:true});break;
    case "Broom of the Winds":case "Circling Winds of Protection":
      if(n==="Circling Winds of Protection"&&!choice){mark("Incoming melee −3 · missiles −9");break;}
      r=await check("Stand ground","size",9);
      if(n==="Broom of the Winds"&&!r.success&&choice) r=await action("Brace","str",9);
      if(n==="Circling Winds of Protection") mark(r.success?"Standing":"Blown back","Next round");
      else if(!r.success) notes.push("Knocked away · determine direction and collisions.");
      break;
    case "The Severed Limb Made Whole":if(choice&&!(await check("Infection","sta",6,"health")).success) wounds++;mark("Reattached limb");break;
    case "The Shadow of Life Renewed":
      r=await simple("Resurrection");
      notes.push(["","Body dissolves","Possessed","Mindless","Automaton · scores capped at 3","Automaton · scores capped at 3","Automaton","Automaton","Demented","Will without personality","Will without personality"][r]+" · Review aging and identity manually.");break;
    case "Sight of the True Form":notes.push(c.level>=(choice?value:10)?"Disguise penetrated.":"Disguise holds.");break;
    case "Stance of the Patient Tree":mark("Recovery suspended","",{noRecovery:1});break;
    case "The Silent Vigil":mark("Recovery at half speed","",{slowRecovery:1});break;
    case "Mists of Change":
      if(!choice&&await simple("Mist exposure")!==10){notes.push("Mist passes.");break;}
      mark(["","Wolf","Horse","Brown bear","Large toad","Ferret","Viper","Boar or sow","Dog","Cat","Storyguide chooses"][await simple("New form")]);break;
    case "Touch of the Goose Feather":
      if(!(await check("Sneeze","sta",9)).success){
        if(choice) notes.push((await action("Maintain concentration","int Concentration",12)).success?"Concentration maintained.":"Concentration lost.");
        else mark("Sneezing","",{penalty:-1,duration:"One round"});
      }break;
    case "Bane of the Decrepit Body":{
      const age=Number(actor.system.age);
      if(!String(actor.system.age??"").trim()||!Number.isInteger(age)) throw new Error("Enter the character’s age first.");
      if(age>=16){extraPatch["system.age"]=String(age+5);notes.push("Age "+(age+5)+" · Check aging afflictions separately.");}
      else notes.push("Under sixteen · unaffected.");break;
    }
    case "Curse of the Leprous Flesh":
      if(old&&!(await check("Weekly disease","sta",6)).success){
        wounds++;state.active.push({name:"Leprosy · permanent Body loss",id:c.castId+"-loss-"+entry.week,permanentLoss:1,duration:"Lasting injury"});
        notes.push("Permanent loss · natural recovery cannot restore it.");
      }
      mark("Leprosy · week "+(entry.week=(entry.week??-1)+1),"After one week",{duration:"Three months"});break;
    case "Spasms of the Uncontrolled Hand":notes.push((await check("Grip","sta",6)).success?"Grip held.":"Drop held object.");break;
    case "Despair of the Quivering Manacles":mark("Shaking","",{penalty:-1,motion:-2});break;
    case "Wall of Thorns":
      r=await action("Cross wall",choice?"Climb":"str",9);await hit(choice?10:r.botches?20:15);
      notes.push(r.success?"Crossed.":"Stopped.");break;
    case "Shriek of the Impending Shafts":mark("Defense +9 vs wood · check missile distance");break;
    case "Transformation of the Thorny Staff":mark("First hit Damage +4");break;
    case "Dance of the Staves":await hit(4);break;
    case "The Treacherous Spear":
      r=await check("Hold weapon",old?"str":"qik enc",old?6:9,old?"action":"save");
      if(r.success) mark("Still holding","Next round");else mark(r.botches?"Weapon hits automatically":"Weapon attacks wielder");break;
    case "Heat of the Searing Forge":
      entry.heatStep=(entry.heatStep??7)-2;
      await hit(entry.heatStep,{fire:true,bonus:choice?3:0});
      if(entry.heatStep>1) mark("Hot metal","Next round of contact");break;
    case "Blade of the Virulent Flame":mark("Weapon Damage "+(value+Math.max(value,6)+(choice?3:0)));break;
    case "Circle of Encompassing Flames":case "Prison of Flames":if(choice) await hit(n==="Circle of Encompassing Flames"?20:25,{fire:true});else mark(spellProfiles[n][0]);break;
    case "Hornet Fire":mark("Burning insects","",{penalty:-3,allRolls:-3,extraDice:2});break;
    case "Tremulous Vault of the Torch’s Flame":case "Burst of the Sweeping Flames":await hit(n==="Tremulous Vault of the Torch’s Flame"?5:value,{fire:true});break;
    case "Discern the Images of Truth and Falsehood":r=await level(null,5);mark(r.botches?"Reality and illusion reversed":"Discern illusions through level "+r.total);break;
    case "Visions of the Infernal Terrors":
      r=await check("Terror","sta trait",null);
      if(r.total<=0) dead=true;
      else if(r.total<=9){
        if(r.total<=5) state.active.push({name:"Terror · Stamina −1",id:c.castId+"-scar",sta:-1,duration:"Lasting injury"});
        mark("Incapacitated with fear","",{block:"Terror"});
      }else if(r.total<=15) mark("Flee · fight at −6 if cornered");else mark("Fear","",{penalty:-3,allRolls:-3});
      break;
    case "Confusion of the Insane Vibrations":mark("Attack and Defense −3 · two extra combat botch dice");break;
    case "Rising Ire":mark((await check("Anger","trait",9)).success?"Anger contained":"Enraged");break;
    case "Weight of a Thousand Hells":mark("Despair","",{thought:-2,despair:-5});break;
    case "Lay to Rest the Haunting Spirit":notes.push((await level(value*2)).success?"Ghost destroyed.":"Ghost survives.");break;
    case "Tip of the Tongue":
      entry.ease=9+(entry.attempts??0);entry.attempts=(entry.attempts??0)+1;
      if(!(await check("Recall","int Concentration",entry.ease)).success) mark("Forgotten word","Try again at "+(entry.ease+1));break;
    case "Poisoning the Will":mark("Personality −3","",{personality:-3});break;
    case "Ring of Warding Against Spirits":mark("Blocks Spirit Might up to "+(await level(null,0,"Simple")).total);break;
    case "Snap of Awakening":
      if(actor.system.fatigue===5||actor.system.body===5) notes.push("Cannot awaken.");
      else {const before=state.active.length;state.active=state.active.filter(e=>e.block!=="Asleep");notes.push(before===state.active.length?"Check ordinary sleep.":"Awakened.");}break;
    case "Confusion of the Numbed Will":
      r=await check("Direct action","int",12);
      if(!r.success) mark((r.total>=9&&!r.botches?"Action permitted":"Action diverted")+" · act last, Attack and Defense −1","Next action");break;
    case "Exchange of the Two Minds":dead=!(await check("Survive exchange","sta",3,"health")).success;if(!dead) notes.push("Survived · check other participant before transferring minds.");break;
    case "Greeting the Maker":mark("Investigation +5","",{investigate:5});break;
    case "Edge of the Razor":mark("Weapon Damage +2");break;
    case "The Earth Split Asunder":
      if(old&&entry.trapped){await hit(25);break;}
      if(!(await check(old?"Escape":"Avoid pit","qik",9)).success){
        if(!old) await hit(10);
        entry.trapped=!!old;mark("In pit",old?"Crush if concentration maintained":"Escape attempt");
      }break;
    case "Demon’s Eternal Oblivion":{
      const total=(await level(null,-5,"Quality")).total*(choice?2:1);
      const left=Math.max(0,value-Math.max(0,total-value));
      notes.push("Infernal Might "+value+" → "+left+(left?"":" · Banished"));break;
    }
    case "Disenchant":notes.push((await level(value+1,5,"Quality")).success?"Enchantment destroyed.":"Enchantment intact.");break;
    case "Wind of Mundane Silence":notes.push((await level(choice?10*value+1:2*value,-5,"Quality")).success?"Defense dispelled · end affected effects.":"Defense holds.");break;
    default:{
      if(!undoSpells.includes(n)) throw new Error("Unknown profile.");
      const e=undoTargets(actor,c).find(x=>x.id===o.undoId);
      if(!e) throw new Error("Choose an eligible active spell.");
      const ok=["Restoration of the Corrupted Plant","Full Health of Beast and Bird","Free the Accursed Body"].includes(n)?c.level>=e.level:(await level(e.level)).success;
      if(ok){undo(e);notes.push("Removed "+e.name);}else notes.push("Original effect remains.");
    }
  }
  return {keep,wounds,fatigue,dead};
}
import {burden,conditionEffects,rollEffects} from "./rolls.mjs";
import {spellBonuses} from "./spell-state.mjs";
import {auraPool} from "./aura.mjs";
