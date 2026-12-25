import {realms,enchantedScores} from "./aura.mjs";
import {armorText} from "./armor.mjs";
import {checkTypes} from "./rolls.mjs";
import {traits,techniques,forms} from "./layout.mjs";

const icons = {
  spell:"daze", weapon:"sword", armor:"shield",
  ability:"book", virtue:"upgrade", flaw:"downgrade"
};
export function defaultIcon(type) {
  return "icons/svg/"+(Object.hasOwn(icons,type) ? icons[type] : "item-bag")+".svg";
}

const text = label => ({label});
const number = (label,min,max,step=1) => ({label,step,min,max});
const choice = (label,choices) => ({label,choices});
const yesNo = label => choice(label,["No","Yes"]);
const long = label => ({label,multiline:true});
const modifierText = (label,example) => ({
  ...long(label),hint:"One modifier per line, e.g. "+example+", [ability.Athletics +1] or [situational.Sight +3]. For trait.chosen, enter the Characteristic in Chosen Option (base +3 or −3)."
});
const load = number("Load",undefined,undefined,0.1);
const cost = text("Cost");
const score = number("Score");
const xp = number("Experience",0);
const specialty = text("Specialty");
const equipped = choice("Equipped",["No","Yes","Carried"]);
const category = text("Category");
const source = {source:text("Source Book"),page:text("Page"),description:long("Description & Notes")};
const range = ["Personal","Touch","Eye","Reach","Near","Far","Sight","Arcane Connection","Special"];
const duration = ["Momentary","Concentration","Diameter","Sun","Moon","Ring","Season","Year","Permanent","Instant","Special"];
const target = ["Small","Individual","Group","Room","Circle","Structure","Boundary","Sight","Special"];
const rollTypes = new Set(["ability","spell","weapon","personality","reputation"]);

// Row summaries reference the same keys as the model and editor.
export const definitions = {
  ability:{
    label:"Ability",plural:"Abilities",tab:"talents",summary:["specialty"],
    sections:{"Training":{kind:choice("Type",["Talent","Skill","Knowledge"]),category,
      characteristic:choice("Characteristic",Object.values(traits)),specialty,score:number("Score",0),xp}}
  },
  virtue:{
    label:"Virtue",plural:"Virtues",tab:"talents",summary:["value","category"],
    sections:{"Virtue":{category,value:number("Value",0),variable:yesNo("Variable Cost"),selection:text("Chosen Option"),
      requirements:text("Requirements"),benefit:modifierText("Benefit","[trait.str +1]")}}
  },
  flaw:{
    label:"Flaw",plural:"Flaws",tab:"talents",summary:["value","category"],
    sections:{"Flaw":{category,value:number("Value",undefined,0),variable:yesNo("Variable Cost"),selection:text("Chosen Option"),
      trigger:text("Trigger"),consequence:modifierText("Consequence","[trait.str -1]")}}
  },
  weapon:{
    label:"Weapon",plural:"Weapons",tab:"gear",summary:["ability","load","equipped"],
    sections:{"Equipment":{category,ability:text("Combat Ability"),equipped,load,cost},
      "Game Scores":{initiative:number("Initiative"),attack:number("Attack"),defense:number("Defense"),
        damage:number("Damage"),strength:number("Minimum Strength"),space:number("Space"),effectiveRange:text("Effective Range")},
      "Enchantment · additional bonuses":{enchantment:choice("Power",realms),initiativeBonus:number("First Strike",0),attackBonus:number("Attack",0),defenseBonus:number("Parry",0),damageBonus:number("Damage",0)}}
  },
  armor:{
    label:"Armor",plural:"Armor",tab:"gear",summary:["protection","load","equipped"],
    sections:{"Outfitting":{material:text("Material"),coverage:choice("Coverage",["Hauberk","Half","Full","Other"]),
      equipped,protection:number("Base Protection",0),load,cost,perception:number("Perception Modifier"),
      reinforcement:number("Reinforcement",0),cuirass:yesNo("Reduce to cuirass"),helmet:yesNo("Helmet worn"),
      combatEncumbrance:number("Combat Encumbrance"),improvements:long("Improvements")},
      "Enchantment · additional bonus":{enchantment:choice("Power",realms),protectionBonus:number("Protection bonus",0)}}
  },
  equipment:{
    label:"Equipment",plural:"Equipment",tab:"gear",summary:["quantity","load","location"],
    sections:{"Inventory":{category,quantity:{...number("Quantity",0),initial:1},load,cost,location:text("Stored At"),carried:yesNo("Carried")}}
  },
  spell:{
    label:"Spell",plural:"Spells",tab:"spells",summary:["technique","form","level"],
    sections:{"Hermetic Arts":{technique:choice("Technique",techniques),form:choice("Form",forms),level:number("Level",1),
      general:yesNo("General Level"),requisites:text("Requisites"),castingRequisites:text("Casting Requisites")},
      "Parameters":{range:choice("Range",range),duration:choice("Duration",duration),target:choice("Target",target),
        extendedRange:text("Extended Range"),extendedDuration:text("Extended Duration"),extendedTarget:text("Extended Target"),special:long("Special Parameters")},
      "Casting":{ritual:yesNo("Ritual"),aimed:yesNo("Aimed"),aimBonus:number("Aiming Bonus"),focus:text("Spell Focus"),
        focusBonus:number("Focus Bonus"),resistance:text("Natural Resistance"),mastered:yesNo("Mastered"),xp,effect:long("Effect")}}
  },
  reputation:{
    label:"Reputation",plural:"Reputations",tab:"profile",summary:["score","audience"],
    sections:{"Renown":{score,audience:text("Group or Location"),origin:text("Origin")}}
  },
  personality:{
    label:"Personality Trait",plural:"Personality Traits",tab:"profile",summary:["score","specialty"],
    sections:{"Disposition":{score,specialty,context:text("Typical Situation")}}
  }
};

export function sectionsFor(type) {
  return {...definitions[type].sections,"Reference":source};
}

export function itemData({name,img,type,system}) {
  const sections=Object.entries(sectionsFor(type)).map(([title,fields])=>({
    title, fields:Object.entries(fields).map(([key,field])=>{
      const value=system[key] ?? "";
      const options=field.choices?.map(label=>({label,selected:label===value}));
      const notApplicable=type==="weapon" && ["defense","strength"].includes(key);
      return {...field,key,value,options,notApplicable};
    })
  }));
  return {name,img,type,label:definitions[type].label,sections,armorInfo:type==="armor"?armorText(system):null};
}

export function itemGroups(items,tab,role,actor={}) {
  return Object.entries(definitions).filter(([type,def])=>
    def.tab===tab || (type==="spell" && role!=="magus" && tab==="talents")
  ).map(([type,def])=>{
    const fields=Object.assign({},...Object.values(def.sections));
    const rows=Array.from(items).filter(item=>item.type===type).map(({id,name,img,system})=>({
      id,name,img,description:system.description?.trim(),rollType:rollTypes.has(type) ? type : null,
      canRoll:checkTypes.has(type) || (type==="spell" && role==="magus"),spell:type==="spell",
      ability:type==="ability",score:system.score ?? "",xp:system.xp ?? "",
      detail:type==="armor"?armorText(system,actor):def.summary.filter(k=>system[k]!=null && system[k]!=="")
        .map(k=>fields[k].label+" "+system[k]).concat(type==="weapon"?[enchantedScores(actor,system)]:[]).filter(Boolean).join(" · ")
    }));
    return {type,title:def.plural,label:def.label,rows};
  });
}
