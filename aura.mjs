// ArM4 pp. 37, 238–245. Rows are locations, columns are powers.
export const realms=["Magic","Divine","Faerie","Infernal"];
const factors={Magic:[1,-1,.5,-1],Divine:[-1,1,-2,-3],Faerie:[.5,-2,1,-1],Infernal:[-1,-2,-2,1]};
export const realmItem=(actor,type,name)=>Array.from(actor.items??[]).find(i=>i.type===type && i.name.trim().toLowerCase()===name.toLowerCase());
export function localAura(actor){
  const a=actor.flags?.["arm4-atelier"]?.aura;
  return realms.includes(a?.realm) && Number.isInteger(a.rating) && a.rating>=1 && a.rating<=10?a:{realm:"Mundane",rating:0};
}
export function auraLabel(a){
  return a.rating?a.realm+" "+a.rating+(a.regio?" · Regio":"")+(a.ill?" · Ill −1":"")+(a.disoriented?" · Disoriented":""):"Mundane";
}
export function interaction(a,power="Magic",divineWeak=false){
  if(!a.rating || power==="None") return {modifier:0,extra:0};
  if(!realms.includes(a.realm)||!realms.includes(power)||!Number.isInteger(a.rating)||a.rating<1||a.rating>10)
    throw new Error("Invalid aura or power.");
  const multiplier=divineWeak && a.realm==="Divine" && power==="Magic"?2:1;
  return {modifier:Math.floor(a.rating*factors[a.realm][realms.indexOf(power)])*multiplier||0,
    extra:a.realm===power?0:a.rating*multiplier};
}
export function auraEffect(actor,power="Magic",a=localAura(actor)){
  const {modifier,extra}=interaction(a,power,!!realmItem(actor,"flaw","Susceptibility to Divine Power"));
  const label=a.realm+" "+a.rating+" → "+power;
  const parts=a.rating && power!=="None"?[{label,value:modifier}]:[];
  return {parts,extra,modifier,summary:parts.length?label+" "+(modifier>=0?"+":"")+modifier+" · Extra stress botch dice "+extra:""};
}
export function auraPool(actor,base=1,power="Magic",vis=false){
  const a=localAura(actor);
  return (base+auraEffect(actor,power).extra)*(vis && a.regio && a.realm!=="Magic"?2:1);
}
export function talentPower(item){
  if(item?.type!=="ability" || item.system.kind!=="Talent" || item.system.category!=="Exceptional") return null;
  switch(item.name.trim().toLowerCase()){
    case "sense holiness and unholiness": return "Divine";
    case "faerie sight": return "Faerie";
    case "animal ken":case "divination":case "dousing":case "enchanting music":case "entrancement":
    case "hex":case "magic sensitivity":case "premonitions":case "second sight":case "visions":return "Magic";
    default:return "None";
  }
}
export function entryFlaw(actor,a){
  return ["Faerie","Infernal"].includes(a.realm) && realmItem(actor,"flaw","Susceptibility to "+a.realm+" Power");
}
export function regioEase(from,to,conditions=0,object=0){
  if(![from,to,conditions,object].every(Number.isInteger)||from<0||from>10||to<0||to>10||from===to||Math.abs(conditions)>10||object<0||object>5)
    throw new Error("Choose different levels and valid modifiers.");
  return 5+2*Math.abs(from-to)+conditions-object;
}
export function enchantedBonus(actor,s,key){
  const value=Number(s[key])||0;
  if(!value) return 0;
  return Math.max(0,value+interaction(localAura(actor),s.enchantment||"Magic").modifier);
}
export function enchantedScores(actor,s){
  return [["initiative","First Strike"],["attack","Attack"],["defense","Parry"],["damage","Damage"]]
    .filter(([key])=>s[key+"Bonus"]>0).map(([key,label])=>label+" "+(Number(s[key]||0)+enchantedBonus(actor,s,key+"Bonus"))).join(" · ");
}
