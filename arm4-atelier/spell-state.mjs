// Actor-local consequences. Derived bonuses leave the original scores untouched.
export const spellState=actor=>actor.flags?.["arm4-atelier"]?.spellState??{active:[],resolved:[]};
export const sustainedSpells=actor=>actor.flags?.["arm4-atelier"]?.sustained??[];
export function effectsOf(actor){
  const list=spellState(actor).active;
  return list.filter(e=>!e.id||!list.some(s=>s.suppresses===e.id));
}
export const spellSum=(actor,key)=>effectsOf(actor).reduce((n,e)=>n+(Number(e[key])||0),0);
export const spellSummary=actor=>effectsOf(actor).map(e=>e.name+" · "+e.duration).join(" / ");
export function spellBonuses(actor,key){
  return effectsOf(actor).filter(e=>e[key] && typeof e[key]==="number").map(e=>({label:e.name,value:e[key]}));
}
export function heatWard(actor,heat){
  const ward=spellSum(actor,"heat");
  return {immune:ward>0 && heat<=15,bonus:ward};
}
export function expireEffects(actor,trigger,id){
  const state=spellState(actor),active=[],ended=[];
  let wounds=0;
  for(const entry of state.active){
    const e={...entry};
    const hasEvent=trigger==="End"?e.id===id:
      trigger==="Break ring"?(e.area==="Circle"||e.duration==="Ring"):
      trigger==="Sun"?e.duration==="Sun":
      trigger==="Season"?["Season","Year"].includes(e.duration):
      trigger==="New moon"||trigger==="Full moon"?e.duration==="Moon":
      e.ends?.includes(trigger)||trigger===e.duration;
    if(!hasEvent){active.push(e);continue;}
    if(trigger==="Season"&&e.duration==="Year"&&(e.seasons=(e.seasons??4)-1)>0){active.push(e);continue;}
    if(trigger==="New moon"||trigger==="Full moon"){
      e[trigger]=true;
      if(!e["New moon"]||!e["Full moon"]){active.push(e);continue;}
    }
    wounds+=e.restore??0;
    ended.push(e.name);
  }
  return {state:{...state,active:active.filter(e=>!e.suppresses||active.some(a=>a.id===e.suppresses))},wounds,ended};
}
