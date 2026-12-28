import {auraEffect} from "./aura.mjs";
import {deviceBonuses} from "./device-bonuses.mjs";
export const deviceState=i=>i?.flags?.["arm4-atelier"]?.device;
export const deviceActorKey=a=>a.uuid??a.id;
export const deviceItems=a=>Array.from(a.items??[]).filter(i=>["weapon","armor","equipment"].includes(i.type));
export function charmResistance(a){
  let best=0;
  for(const item of deviceItems(a)){
    const d=deviceState(item);
    if(!d||d.broken||!["Yes","Carried"].includes(item.type==="equipment"?item.system.carried:item.system.equipped)) continue;
    for(const power of d.powers) if(power.charm&&(!power.users.length||power.users.includes(deviceActorKey(a))))
      best=Math.max(best,power.base+auraEffect(a).modifier);
  }
  return best;
}
export function talismanOptions(a){
  const item=deviceItems(a).find(i=>deviceState(i)?.owner===deviceActorKey(a)&&!deviceState(i).broken);
  return (deviceState(item)?.attuned??[]).map(index=>({index,bonus:deviceBonuses[index][1],label:item.name+" · "+deviceBonuses[index].join(" ")}));
}
