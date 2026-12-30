import {goldPool} from "./bond-state.mjs";
import {twDefect} from "./twilight.mjs";
import {spellSum} from "./spell-state.mjs";
import {techniques,forms} from "./layout.mjs";
import {realmItem,localAura,auraEffect} from "./aura.mjs";

// ArM4 pp. 67, 70, 75–78. Store whole pawns, irrespective of display units.
const visArts=[...techniques,...forms];
export function visStock(actor){
  const stock=actor.flags?.["arm4-atelier"]?.vis??{};
  return Object.fromEntries(visArts.map(k=>[k,Number.isSafeInteger(stock[k]) && stock[k]>0?stock[k]:0]));
}
export function visSummary(stock){
  const n=Object.values(stock).reduce((a,b)=>a+b,0);
  return n+" pawns · "+Math.floor(n/100)+" Q / "+Math.floor(n%100/10)+" R / "+n%10+" P";
}
export function visDialog(actor){
  if(actor.type!=="magus") return;
  const stock=visStock(actor);
  const dialog=document.createElement("dialog");
  dialog.className="arm4-check arm4-casting arm4-vis";
  dialog.innerHTML=`<form><h2>Raw Vis</h2><small>Enter pawns in your possession. One rook holds 10 pawns and one queen holds 100.</small>
    <div class="casting-pair"><section><h3>Techniques</h3></section><section><h3>Forms</h3></section></div>
    <div class="arm4-effects" aria-live="polite"></div>
    <footer><button type="button">Cancel</button><button type="submit">Save stock</button></footer></form>`;
  const form=dialog.querySelector("form"),info=form.querySelector(".arm4-effects");
  for(const [index,list] of [techniques,forms].entries()) for(const name of list){
    const row=document.createElement("label"),input=document.createElement("input");
    input.type="number";input.min=0;input.max=999999;input.required=true;
    input.name=name;input.value=stock[name];
    row.append(name,input);
    form.querySelectorAll("section")[index].append(row);
  }
  const read=()=>Object.fromEntries(visArts.map(k=>[k,form.elements[k].valueAsNumber]));
  form.oninput=()=>{info.textContent=form.checkValidity()?visSummary(read()):"Use non-negative whole pawns.";};
  form.oninput();
  form.querySelector("button").onclick=()=>dialog.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    if(JSON.stringify(visStock(actor))!==JSON.stringify(stock)){
      info.textContent="Stock changed. Reopen this ledger.";return;
    }
    await actor.update({"flags.arm4-atelier.vis":read()});
    dialog.close();
  };
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();
}
export function visPlan(actor,o){
  const {technique:t,form:f,kind}=o;
  const ritual=kind==="Ritual",spont=kind==="Spontaneous",copies=o.copies??1;
  if(spont&&realmItem(actor,"flaw","Non-Spontaneity"))throw new Error("Non-Spontaneity prevents spontaneous magic.");
  if(spont&&!o.level&&(realmItem(actor,"flaw","Chaotic Magic")||o.spend&&realmItem(actor,"virtue","Life-Linked Spontaneous Magic")))throw new Error("Declare the desired level before casting.");
  if(o.mastered&&(realmItem(actor,"flaw","Chaotic Magic")||realmItem(actor,"flaw","Unpredictable Magic")))throw new Error("Mastery unavailable.");
  const urge=actor.flags?.["arm4-atelier"]?.addiction;
  if(urge&&realmItem(actor,"flaw","Magic Addiction")&&!(spont&&o.spend||kind==="Formulaic"&&o.level>=urge.level))
    throw new Error("Magic Addiction · Cast a fatiguing spontaneous spell or a formulaic spell of level "+urge.level+" or higher.");
  const boost=o.boost??0,extensions=Number(!!o.range)+Number(!!o.duration);
  const magnitude=Math.ceil((o.level||0)/5);
  const cost=(Number(ritual)+extensions)*magnitude;
  const per=cost+boost,total=per*copies;
  const stock=visStock(actor),arts=actor.system.arts;
  if(!techniques.includes(t)||!forms.includes(f)) throw new Error("Choose both Arts.");
  const capacity=k=>twDefect(actor,k)===1?Math.floor(arts[k].score/2):arts[k].score;
  const ts=capacity(t),fs=capacity(f),limit=Math.max(ts,fs);
  const technique=o.techPawns??Math.min(total,stock[t],Math.max(Math.min(total,ts),total-Math.min(stock[f],fs)));
  const form=total-technique;
  if(![boost,total,technique,form,copies].every(n=>Number.isSafeInteger(n)&&n>=0)||copies<1||copies>100)
    throw new Error("Check pawns and number of copies.");
  if(spont && (extensions||o.text||copies>1)) throw new Error("Spontaneous magic cannot use this option.");
  if(o.care && (ritual||o.fast||!o.level)) throw new Error("Extra Care needs a level and an unhurried non-ritual spell.");
  if(o.fast && !spont) throw new Error("Only spontaneous magic can be fast-cast.");
  if(copies>1 && (!o.mastered||o.text||o.stake)) throw new Error("Multiple casting requires mastery, no text and zero automatic Confidence.");
  if(ritual && realmItem(actor,"flaw","Lack of Concentration")) throw new Error("Lack of Concentration prevents rituals.");
  if(total && realmItem(actor,"flaw","Rigid Magic")) throw new Error("Rigid Magic prevents using vis.");
  if(stock[t]<technique||stock[f]<form) throw new Error("Need "+total+" pawns · Available "+t+" "+stock[t]+" / "+f+" "+stock[f]+".");
  const effective=Math.min(limit,Math.min(ts,technique)+Math.min(fs,form));
  const waste=total-effective;
  const next={...stock,[t]:stock[t]-technique,[f]:stock[f]-form};
  const minutes=(ritual?magnitude*((o.text?30:15)+extensions*15):o.care?magnitude:0)+Number(!!o.analogue);
  const rounds=ritual?0:Math.max(o.text?magnitude:0,!o.fast && realmItem(actor,"flaw","Slow Caster")?2:0);
  const timing=[minutes && minutes+" min",rounds && rounds+" round(s)"].filter(Boolean).join(" + ");
  const summary=[total && ("Spend "+total+" · "+t+" "+technique+" / "+f+" "+form+" · Effective "+effective+" / limit "+limit),
    waste && (waste+" wasted"+(effective<cost*copies?" · Required cost not met":"")),timing,
    o.range && "Range "+o.range,o.duration && "Duration "+o.duration].filter(Boolean).join(" · ");
  return {cost,per,total,effective,waste,technique,form,next,summary,minutes,boost,limit};
}
export function castDice(actor,o,plan,interrupted=false){
  const strengthened=!!(o.boost||o.range||o.duration);
  const forced=!!(o.fast||o.spend||o.text||strengthened||interrupted||realmItem(actor,"flaw","Unpredictable Magic"));
  const mode=forced?"Stress":o.mastered?"Simple":o.mode??"Simple";
  const a=localAura(actor);
  let pool=(o.pool??1)+auraEffect(actor).extra+plan.per+(o.fast?3:0)+Number(interrupted);
  pool+=spellSum(actor,"extraDice");
  if(o.voice!=="None"&&!spellSum(actor,"silent")) pool+=spellSum(actor,"voiceDice");
  if(pool){
    if(o.mastered && strengthened) pool--;
    if(o.care || realmItem(actor,"virtue","Cautious Sorcerer"))
      pool=Math.max(1,pool-Number(!!o.care)-Number(!!realmItem(actor,"virtue","Cautious Sorcerer")));
  }
  if((o.kind==="Formulaic"||plan.total)&&realmItem(actor,"flaw","Chaotic Magic"))pool*=2;
  if(o.text) pool*=2;
  if(plan.total && a.regio && a.realm!=="Magic") pool*=2;
  if(mode==="Stress") pool=goldPool(actor,pool);
  if(pool>240) throw new Error("Botch pool exceeds the supported 240 dice.");
  return {mode,pool,forced};
}
