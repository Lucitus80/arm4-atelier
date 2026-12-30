// ArM4 pp. 96–99. Keep range bands independent of scene units.
export const bondData=a=>a?.flags?.["arm4-atelier"]?.bond;
export const bondKey="flags.arm4-atelier.bond";
export const bondBands=["Touching","Within 5 paces","Within 100 paces","Within one mile","Farther away"];
export const bondHas=(s,q)=>s?.qualities?.some(e=>e.name===q);
export function bondPartner(a){
 const s=bondData(a);
 if(!s)return null;
 const id=a.type==="magus"?s.animal:s.magus;
 return a?.bondPartner??a?.bondLookup?.(id)??globalThis.game?.actors?.get?.(id);
}
export function liveBond(a){
 const s=bondData(a);
 if(s?.phase!=="bound"||s[a.type==="magus"?"magus":"animal"]!==a.id)return null;
 const b=bondPartner(a);
 if(b&&bondData(b)?.id!==s.id)return null;
 if(!b&&globalThis.game?.actors&&globalThis.game?.user?.isGM)return null;
 return s;
}
export function bondRange(s,kind="cord"){
 if(!s||s.phase!=="bound")return false;
 if(bondHas(s,"Unlimited Bond"))return true;
 const limit=kind==="positive"&&bondHas(s,"Tight Bond")?0:kind==="positive"&&bondHas(s,"Limited Bond")?1:bondHas(s,"Extended Bond")?3:2;
 return s.band<=limit;
}
export function cordValue(a,key){
 const s=liveBond(a);
 return bondRange(s)?s.cords[key]:0;
}
export function cordBonus(a,key){
 const value=cordValue(a,key);
 return value?[{label:({gold:"Golden",silver:"Silver",bronze:"Bronze"})[key]+" Cord",value}]:[];
}
export function goldPool(a,n){
 const value=cordValue(a,"gold");
 return value?Math.max(1,n-value):n;
}
export function bondSummary(a){
 const s=bondData(a);
 if(!s)return "No familiar bond";
 const who=s.names[a.type==="magus"?1:0];
 if(s.phase!=="bound")return who+" · "+s.phase+" · "+s.seasons+" / 4 seasons";
 return who+" · Bond "+s.score+" · "+bondBands[s.band]+" · "+(bondRange(s)?"Gold "+s.cords.gold+" / Silver "+s.cords.silver+" / Bronze "+s.cords.bronze:"Cords out of range")+(s.minds?.some(Boolean)?" · Mind controlled":"");
}
