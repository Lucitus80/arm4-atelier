import {effectsOf} from "./spell-state.mjs";
import {armorStats} from "./armor.mjs";
import {visStock} from "./vis.mjs";
import {techniques,forms} from "./layout.mjs";

// ArM4 pp. 108–160. Each variant specifies the circumstances on the affected sheet.
const visColours={Creo:"white",Intellego:"gold",Muto:"fluctuating",Perdo:"black",Rego:"purple",Animal:"brown",Aquam:"blue",Auram:"violet",Corpus:"dark red",Herbam:"green",Imaginem:"pearly blue",Ignem:"bright red",Mentem:"orange",Terram:"dark brown",Vim:"silver"};
export const advancedChoices={
 "Blessing of Childlike Bliss":["Childlike mind"],
 "Sense the Nature of Vis":Object.keys(visColours),
 "Scales of the Magical Weight":["Known reference","No reference","Invested vis"],
 "Sight of the Active Magics":["Read active auras","Obscured auras"],
 "Sense of the Lingering Magic":["Read power"],
 "Pit of the Gaping Earth":["Open pit","Fall nine feet onto normal ground"],
 "Statue to Animal":["Enchant statue","Activate by touch and command"],
 "Commanding the Harnessed Beast":["Specific task","Vague instruction"],
 "Trapping the Fire":["Fire trapped"],
 "Flames of Sculpted Ice":["Fire up to small house","Too large"],
 "Image Phantom":["Matching shape and size","Incompatible shape or size"],
 "Moonbeam":["Arms encircling area"],
 "Curse of the Rotted Wood":["Small dead wood","Door-sized dead wood","Living wood or too large"],
 "Rusted Decay of Ten-Score Years":["Metal exposed"],
 "True Sight of the Air":["Airborne obscuration"],
 "Decay Fur and Hide":["Fur or hide object","Leather armor"],
 "Creeping Oil":["Saturated clothing","Already ignited"],
 "Lungs of the Fish":["Underwater breathing"],
 "Breath of the Open Sky":["Facing maintained","Turned away for several seconds","Turned away for a minute"],
 "Restoration of the Defiled Body":["Disease","Poison","Premature aging","Natural aging"],
 "Dust to Dust":["Dead or mindless human body","Possessed undead","Animal corpse"],
 "Wall of Living Wood":["Raise wall","Attempt climb"],
 "Hunt for the Wild Herb":["Sample and local specimen","Missing sample or no local specimen"],
 "Lord of the Trees":["Control branches","Large tree hit"],
 "Freeing the Striding Tree":["Walking tree","Maintain control","Large tree hit"],
 "Chamber of Invisibility":["Invisible group","Rego requisite · mutual sight"],
 "Illusion of the Shifted Image":["Free space","Inside solid matter"],
 "Wizard’s Sidestep":["Displaced image"],
 "The Captive Voice":["Bag closed","Bag open"],
 "Thoughts Within Babble":["Ordinary language","Difficult · Perception","Difficult · Communication","Coded"],
 "Opening the Earth’s Pore":["Within 30 paces or caught in flow","Outran the flow"],
 "Obliteration of the Metallic Barrier":["Far side within one pace","Outside fragment zone","Barrier withstands spell"],
 "Tracks of the Faerie Glow":["Magical affinity","Native","Neutral","Inimical","Night without light · affinity","Night without light · native","Night without light · neutral","Night without light · inimical","No connection or beyond 30 paces"],
 "Shell of Opaque Mysteries":["Investigation comparison","Protect an enchanted object"],
 "Shell of False Determinations":["Investigation comparison","Protect an enchanted object"],
 "Circular Ward Against Demons":["Storyguide · secret ward roll"],
 "Gather the Essence of the Beast":["Concentrate only","Collect confirmed vis"],
 "The Phantom Gift":["Ordinary target","Already Gifted"],
 "Trackless Step":["Walking"],
 "Cloak of the Duck’s Feathers":["Dry"],
 "Eyes of the Bat":["In darkness"],
 "Soothe the Ferocious Boar":["Soothing voice","No soothing speech or music"],
 "Disguise of the Putrid Aroma":["Unthreatened animal"],
 "Wind at the Back":["Traveling"]
};
export const advancedInputs={
 "Scales of the Magical Weight":["Pawns in sample · storyguide",0,0,999999],
 "Freeing the Striding Tree":["Concentration difficulty",6,1],
 "Thoughts Within Babble":["Difficulty set by storyguide",6,1],
 "Shell of False Determinations":["Investigation total for comparison",0,-9999],
 "Gather the Essence of the Beast":["Confirmed pawns in corpse",0,0,999999]
};
export const extendedDamage=["Pit of the Gaping Earth","Creeping Oil","Lord of the Trees","Freeing the Striding Tree","Opening the Earth’s Pore","Obliteration of the Metallic Barrier"];
export function spellGear(actor,name){
 return Array.from(actor.items??[]).filter(i=>name==="Decay Fur and Hide"?i.type==="armor"&&/leather|hide/i.test(i.system.material||i.name):
  ["armor","weapon","equipment"].includes(i.type)&&i.flags?.["arm4-atelier"]?.device);
}
export async function extendedEffect({actor,c,o,entry,old,choice,value,notes,mark,state,hit,action,roll,extraPatch}){
 const n=c.spellName;
 const note=s=>notes.push(s);
 const event=(label,...ends)=>mark(label,"",{ends});
 const target=()=>spellGear(actor,n).find(i=>i.id===o.gearId);
 switch(n){
  case "Blessing of Childlike Bliss":mark("Childlike mind · Cannot cast spells","",{noCasting:1});break;
  case "Sense the Nature of Vis":{
   const art=advancedChoices[n][choice];note(art+" · "+visColours[art]+" glow");break;
  }
  case "Scales of the Magical Weight":note(choice===2?"Invested vis cannot be weighed.":choice?"Only a general impression of value.":value+" pawns measured against the reference.");break;
  case "Sight of the Active Magics":case "Sense of the Lingering Magic":{
   const powers=effectsOf(actor).filter(e=>e.level>0);
   if(choice)note("Review disguised auras with the storyguide.");
   else if(n==="Sense of the Lingering Magic")note("Active levels · "+(powers.map(e=>e.level).join(", ")||"None recorded")+" · Ask about residues.");
   else{
    const shapes={Creo:"orderly",Rego:"orderly",Muto:"shifting",Intellego:"slowly shifting",Perdo:"fragmented"};
    note("Recorded auras · "+(powers.map(e=>(shapes[e.technique]??"unknown")+" / "+(visColours[e.form]??"unknown")).join(", ")||"None")+" · Check for concealed magic.");
   }
   mark("Magical perception");break;
  }
  case "Pit of the Gaping Earth":
   if(choice)await hit(4,{half:true,fall:true});else note("Pit · 6 paces across, 9 feet deep");break;
  case "Statue to Animal":{
   const animal=old?!old.animal:!!choice;
   mark(animal?"Life-size animal obeys speaker · End if killed":"Enchanted statue",animal?"Command reversion":"Touch and speak command",{animal});break;
  }
  case "Commanding the Harnessed Beast":
   if(choice)note("No task to complete · Command fails.");
   else if(old)mark("Task unfinished · Ferocious near expiry");
   else mark("Pursuing task","Near expiry with task unfinished");break;
  case "Rusted Decay of Ten-Score Years":
   if(old)note("Metal breaks under stress.");else mark("Blunt and rusted","Demanding use",{duration:"Until stressed"});break;
  case "Curse of the Rotted Wood":
   if(choice===2)note("Wood unaffected.");
   else if(choice&&!old)mark("Wood decaying","Second round");else note("Wood crumbles to dust.");break;
  case "Trapping the Fire":if(old)note("Flame returns if fuel remains.");else mark("Fire held in solid object","Object breaks");break;
  case "Flames of Sculpted Ice":
   if(choice)note("Fire too large.");else if(old)note("Flames return in wet surroundings.");else mark("Fire frozen","Ice half melted");break;
  case "Image Phantom":if(choice)note("Cannot sustain illusion.");else event("Disguised appearance","Contradiction");break;
  case "Moonbeam":event("Reading light between arms","Arms");break;
  case "True Sight of the Air":mark("See through smoke, dust and magical fog","",{clearAir:1});break;
  case "Decay Fur and Hide":{
   if(!choice){note("Destroy the fur or hide object in the scene.");break;}
   const item=target();
   if(!item){note("Apply −3 Protection to leather armor. Destroy at zero.");break;}
   const s=item.system,before=armorStats(s,actor).protection,after=Math.max(0,before-3);
   const system={protectionLoss:(s.protectionLoss??0)+before-after};
   if(!after)Object.assign(system,{equipped:"No",load:0,helmet:"No",improvements:[s.improvements,"Destroyed by Decay Fur and Hide"].filter(Boolean).join(" · ")});
   extraPatch.items=[{_id:item.id,system}];
   note(item.name+" · Protection "+before+" → "+after+(after?"":" · Destroyed and unequipped"));
   break;
  }
  case "Creeping Oil":{
   if(!old&&!choice){mark("Oil-soaked clothing","Ignite · first round",{burn:0});break;}
   const k=old?.burn??0;
   await hit([12,6,0][k],{fire:true});
   if(k<2)mark("Burning oil · round "+(k+1),"Next burning round",{burn:k+1});
   else note("Oil burned out.");
   break;
  }
  case "Opening the Earth’s Pore":
   if(choice)note("Outside the lava flow.");
   else{await hit(20,{fire:true});mark("In lava","Another round in lava");}break;
  case "Obliteration of the Metallic Barrier":
   if(!choice)await hit(10);else note(choice===1?"Barrier shattered · Clear of fragments":"Barrier intact");break;
  case "Lungs of the Fish":mark("Breathe water","",{waterBreathing:1});break;
  case "Breath of the Open Sky":
   if(choice===2)note("Facing lost for a minute · Wind ends.");
   else if(choice===1||old){
    if((await action("Maintain wind","int Concentration",12)).success)mark("Wind maintained","Turned away briefly");
    else note("Concentration lost · Wind ends.");
   }else mark("Gale after thirty minutes","Turned away briefly");break;
  case "Restoration of the Defiled Body":{
   if(choice===3){note("Natural aging is unaffected.");break;}
   if(choice===0){
    const sick=Math.min(actor.system.fatigue,actor.flags?.["arm4-atelier"]?.sick??0);
    extraPatch["flags.arm4-atelier.sick"]=0;
    note("Disease · "+sick+" Fatigue restored");
    if(c.lasting!=="Instant")mark("Disease relieved","",{restoreSick:sick});
    return -sick;
   }
   mark(choice===1?"Poison effects relieved · Review prior injuries":"Premature aging relieved · Review affected traits");
   break;
  }
  case "Dust to Dust":
   if(choice)note(choice===1?"Possessing spirit prevents disintegration.":"Requires Perdo Animal.");
   else if(old)note("Second round · Body turns to dust.");
   else mark("Disintegrating","Second round");break;
  case "Wall of Living Wood":
   if(!choice)mark("Living wall · 20 × 1 × 5 paces");
   else note((await action("Scale living wall","Climb",9)).success?"Wall scaled.":"Climb failed.");break;
  case "Hunt for the Wild Herb":
   if(choice)note("No guidance possible.");
   else if((await action("Follow plant signs","per",6)).success)mark("Guided to nearest specimen");
   else note("Lost the signs.");break;
  case "Lord of the Trees":case "Freeing the Striding Tree":{
   const walks=n==="Freeing the Striding Tree";
   if(choice===(walks?2:1)){await hit(10);break;}
   if(walks&&(choice||old)){
    const r=await action("Control walking tree","int Concentration",value);
    if(!r.success){note(r.botches?"Tree attacks caster · Initiative +5 · Attack +7 · Damage +10":"Control lost.");break;}
   }
   mark((walks?"Half walking speed · ":"")+"Branches · Initiative +5 · Attack +7 · Damage +10",walks?"Check control":"");break;
  }
  case "Thoughts Within Babble":
   if(choice===3)note("Code conceals the message.");
   else if(!choice||(await action("Difficult exchange",choice===1?"per":"com",value)).success)mark("Understand speech and writing");
   else note("Exchange not understood.");break;
  case "Tracks of the Faerie Glow":{
   if(choice===8){note("No trail revealed.");break;}
   const tracking=2*(1+choice%4)*(choice>=4?2:1);
   mark("Glowing tracks · Tracking +"+tracking,"",{tracking});break;
  }
  case "The Captive Voice":{
   const open=old?old.silent===1:choice===1;
   mark(open?"Voice comes from open bag":"Cannot speak · Voice trapped",open?"Close bag":"Open bag",{silent:open?0:1});break;
  }
  case "Chamber of Invisibility":event(choice?"Invisible · Group sees each other":"Invisible group","Move","Touch");break;
  case "Illusion of the Shifted Image":if(choice)note("Image cannot occupy solid matter.");else event("Image displaced one pace","Move","Touch");break;
  case "Wizard’s Sidestep":mark("Image displaced one pace · Position "+((old?.position??0)+1),"Image struck · relocate",{position:(old?.position??0)+1});break;
  case "Trackless Step":event("No footprints","Stop");break;
  case "Wind at the Back":event("Following breeze","Long halt");break;
  case "Eyes of the Bat":event("Sense boundaries in darkness","Sight");break;
  case "Soothe the Ferocious Boar":if(choice)note("Animal remains agitated.");else event("Calm animal","Threat");break;
  case "Disguise of the Putrid Aroma":event("Animal ignores caster","Threat");break;
  case "Cloak of the Duck’s Feathers":event("Water runs off clothing","Submerge");break;
  case "The Phantom Gift":if(choice||actor.type==="magus")note("Already Gifted · No change.");else mark("People and animals react as to a magus");break;
  case "Shell of Opaque Mysteries":case "Shell of False Determinations":{
   const item=target(),opaque=n==="Shell of Opaque Mysteries",key=opaque?"opaqueShell":"falseShell";
   const limit=opaque?c.level:Math.floor(c.level/2);
   if(choice&&item){
    state.active=state.active.filter(e=>e.shellId!==item.id||e.spellName!==n);
    extraPatch.items=[{_id:item.id,flags:{"arm4-atelier":{[key]:opaque?{level:c.level,id:c.castId}:c.level}}}];
    mark(item.name+(opaque?" · Investigation blocked through ":" · False investigation results through ")+limit,"",{shellId:item.id,shellKey:key});
   }else note(value>limit?"Investigation allowed.":opaque?"Investigation fails.":"Storyguide supplies false information.");
   break;
  }
  case "Circular Ward Against Demons":{
   if(globalThis.game?.user&&!game.user.isGM){note("Ask the storyguide to resolve the ring on a GM-owned record.");break;}
   const r=await roll("Secret ward strength",[{label:"Spell level − 5",value:c.level-5}],null,"Quality");
   state.active=state.active.filter(e=>e.spellName!==n||e.casterKey!==entry.casterKey);
   mark("Demon ward · Strength held by storyguide","",{duration:"Ring"});
   note("Block entry and harm through Infernal Might "+r.total+".");break;
  }
  case "Gather the Essence of the Beast":{
   if(!choice||!o.visArt){note("Vis concentrated in one organ · No new vis created.");break;}
   const stock=visStock(actor);
   if(![...techniques,...forms].includes(o.visArt)||value<1||stock[o.visArt]+value>999999)throw new Error("Check confirmed vis and Art.");
   stock[o.visArt]+=value;extraPatch["flags.arm4-atelier.vis"]=stock;
   note(o.visArt+" +"+value+" pawns · Remove this supply from the corpse.");break;
  }
 }
 return 0;
}
