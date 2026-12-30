export const roles = {magus:"Magus", companion:"Companion", grog:"Grog", familiar:"Familiar"};
export const traits = {
  int:"Intelligence", per:"Perception", str:"Strength", sta:"Stamina",
  pre:"Presence", com:"Communication", dex:"Dexterity", qik:"Quickness"
};
export const techniques = ["Creo","Intellego","Muto","Perdo","Rego"];
export const forms = ["Animal","Aquam","Auram","Corpus","Herbam","Ignem","Imaginem","Mentem","Terram","Vim"];
export const body = ["Unhurt","Hurt","Light Wounds","Medium Wounds","Heavy Wounds","Incapacitated"];
export const fatigue = ["Fresh","Winded","Weary","Tired","Dazed","Unconscious"];
const journals = {
  profile: {reputation:"Reputations", history:"Biography & Notes"},
  talents: {abilities:"Abilities", virtues:"Virtues", flaws:"Flaws"},
  gear: {equipment:"Equipment", armor:"Armor", weapons:"Weapons"},
  magic: {sigil:"Wizard's Sigil", twilight:"Wizard's Twilight", familiar:"Familiar"},
  spells: {grimoire:"Spell Notes"}
};
const titles = {profile:"Character", talents:"Abilities", gear:"Equipment", magic:"Hermetic Arts", spells:"Grimoire"};
export const pages = type => Object.keys(titles).slice(0,type === "magus" ? 5 : 3);
// Keep older actors' free text in the schema after retiring its editor.
export const noteKeys = type => ["personality", ...pages(type).flatMap(page => Object.keys(journals[page]))];

export function sheetData({name,img,type,system:s}, selected) {
  const magus = type === "magus";
  const active = pages(type).includes(selected) ? selected : "profile";
  const arts = names => names.map(key => ({key,...s.arts[key]}));
  const options = (list,index) => list.map((label,i)=>({label,i,chosen:i===index}));
  return {
    name,img,s,magus,animal:type==="familiar",bondedRole:magus||type==="familiar",role:roles[type],
    tabs: pages(type).map(key=>({key,label:titles[key],active:key===active,
      profile:key==="profile", talents:key==="talents", magic:key==="magic", gear:key==="gear",
      notes:Object.entries(journals[key]).map(([id,title])=>({id,title,text:s.notes[id]}))
    })),
    traits:Object.entries(traits).map(([key,label])=>({key,label,...s.traits[key]})),
    tracks:[{key:"body",label:"Body Level",options:options(body,s.body)},
            {key:"fatigue",label:"Fatigue Level",options:options(fatigue,s.fatigue)}],
    groups:magus ? [{title:"Techniques",rows:arts(techniques)},{title:"Forms",rows:arts(forms)}] : []
  };
}

export function selectPage(root,key) {
  for (const button of root.querySelectorAll("[data-page]"))
    button.setAttribute("aria-pressed",String(button.dataset.page===key));
  for (const panel of root.querySelectorAll("[data-panel]")) panel.hidden = panel.dataset.panel!==key;
  root.querySelector(".folio").scrollTop = 0;
}
