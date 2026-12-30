import {bondSummary} from "./bond-state.mjs";
import {familiarDialog} from "./familiars.mjs";
import {advancementDialog} from "./advancement-dialog.mjs";
import {openStudies} from "./study-dialog.mjs";
import {apprenticeDialog} from "./apprentices.mjs";
import {archiveDialog} from "./archive-dialog.mjs";
import {longevityDialog} from "./longevity.mjs";
import {openLaboratory} from "./lab-dialog.mjs";
import {deviceDialog} from "./device-dialog.mjs";
import {certamenDialog} from "./certamen.mjs";
import {twilightDialog,vimProgress} from "./twilight.mjs";
import {spellDialog} from "./spell-effects.mjs";
import {spellSummary} from "./spell-state.mjs";
import {visDialog} from "./vis.mjs";
import {realmDialog} from "./realms.mjs";
import {auraLabel,localAura} from "./aura.mjs";
import {parmaDialog,resistanceDialog} from "./resistance.mjs";
import {castingPreview,castingDialog,refreshCasting} from "./magic.mjs";
import {perilDialog,perilSummary} from "./perils.mjs";
import {agingDialog,ageSummary} from "./aging.mjs";
import {recoveryDialog,recoverySummary,recoveryState} from "./recovery.mjs";
import {checkDialog,postCheck,burden,condition,defenses} from "./rolls.mjs";
import {soakDialog} from "./armor.mjs";
import {roles,traits,techniques,forms,body,fatigue,noteKeys,sheetData,selectPage} from "./layout.mjs";
import {definitions,sectionsFor,itemData,itemGroups,defaultIcon} from "./items.mjs";

class AtelierItem extends Item {
  static getDefaultArtwork(data) {
    return {img:defaultIcon(data?.type)};
  }

  prepareBaseData() {
    super.prepareBaseData();
    // Display legacy defaults without rewriting world or embedded item sources.
    if (!this.img || this.img==="icons/svg/item-bag.svg") this.img=defaultIcon(this.type);
  }
}

const {NumberField,StringField,SchemaField} = foundry.data.fields;
const integer = (options={}) => new NumberField({required:true,nullable:false,integer:true,initial:0,...options});
const plain = () => new StringField({required:true,nullable:false,initial:""});
const group = (keys,create) => new SchemaField(Object.fromEntries(keys.map(k=>[k,create()])));
function characterModel(type) {
  return class extends foundry.abstract.TypeDataModel {
    static defineSchema() {
      const fields = {
        covenant:plain(), saga:plain(), player:plain(), gender:plain(), age:plain(), born:plain(), year:plain(),
        confidence:integer({initial:3}), current:integer({initial:3}), size:integer(), decrepitude:integer({min:0}),
        body:integer({min:0,max:body.length-1}), fatigue:integer({min:0,max:fatigue.length-1}),
        mounted:new StringField({required:true,nullable:false,initial:"No",choices:["No","Yes"]}),
        traits:group(Object.keys(traits),()=>new SchemaField({score:integer(), specialty:plain()})),
        notes:group(noteKeys(type),plain)
      };
      if(type==="familiar") Object.assign(fields,{species:plain(),might:integer({min:0}),mightLeft:integer({min:0}),resistance:integer({min:0}),powers:plain()});
      if (type==="magus") {
        fields.house = plain();
        fields.arts = group([...techniques,...forms],()=>new SchemaField({score:integer({min:0}),xp:integer({min:0})}));
      }
      return fields;
    }
  };
}

const {api,sheets,apps} = foundry.applications;
class AtelierSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes:["arm4-sheet"], position:{width:830,height:760}, window:{resizable:true},
    form:{submitOnChange:true,closeOnSubmit:false},
    actions:{
      vis(){if(this.isEditable) visDialog(this.actor);},
      realms(){
        if(this.isEditable) realmDialog(this.actor,build=>postCheck(this.actor,build));
      },
      familiar(){if(this.isEditable) familiarDialog(this.actor,build=>postCheck(this.actor,build));},
      advancement(){if(this.isEditable)advancementDialog(this.actor,build=>postCheck(this.actor,build));},
      books(){if(this.isEditable)return openStudies(this.actor,build=>postCheck(this.actor,build));},
      apprentices(){if(this.isEditable && this.actor.type==="magus") apprenticeDialog(this.actor,build=>postCheck(this.actor,build));},
      archive(){if(this.isEditable && this.actor.type==="magus") archiveDialog(this.actor,build=>postCheck(this.actor,build));},
      longevity(){if(this.isEditable && this.actor.type==="magus") longevityDialog(this.actor,build=>postCheck(this.actor,build));},
      laboratory(){if(this.isEditable && this.actor.type==="magus") return openLaboratory(this.actor,build=>postCheck(this.actor,build));},
      devices(){if(this.isEditable) deviceDialog(this.actor,build=>postCheck(this.actor,build));},
      certamen(){if(this.isEditable && this.actor.type==="magus") certamenDialog(this.actor,build=>postCheck(this.actor,build));},
      twilight(){if(this.isEditable && this.actor.type==="magus") twilightDialog(this.actor,build=>postCheck(this.actor,build));},
      parma(){
        if(this.isEditable && this.actor.type==="magus") parmaDialog(this.actor);
      },
      spellEffects(){if(this.isEditable) spellDialog(this.actor,build=>postCheck(this.actor,build));},
      resist(){
        if(this.isEditable) resistanceDialog(this.actor,build=>postCheck(this.actor,build));
      },
      cast(event,target){
        if(!this.isEditable || this.actor.type!=="magus") return;
        const id=target.dataset.id;
        const spell=id?this.actor.items.get(id):null;
        if(id && !spell) return;
        castingDialog(this.actor,spell,build=>postCheck(this.actor,build),this.castSelection);
      },
      perils(){
        if(this.isEditable) perilDialog(this.actor,build=>postCheck(this.actor,build));
      },
      soak(){
        if(this.isEditable) soakDialog(defenses(this.actor),build=>postCheck(this.actor,build));
      },
      aging(){
        if(this.isEditable) agingDialog(this.actor,build=>postCheck(this.actor,build));
      },
      recovery(){
        if(this.isEditable) recoveryDialog(this.actor,build=>postCheck(this.actor,build));
      },
      rollCheck(event,target) {
        if (!this.isEditable) return;
        const id=target.dataset.id;
        const item=id && this.actor.items.get(id);
        if (id && !item) return;
        checkDialog(this.actor,item,build=>postCheck(this.actor,build),target.dataset.trait,target.hasAttribute("data-fatigue"));
      },
      folioPage(event,target) {
        this.page = target.dataset.page;
        selectPage(this.element,this.page);
      },
      async addEntry(event,target) {
        const type=target.dataset.type;
        if (!this.isEditable || !Object.hasOwn(definitions,type)) return;
        const [item]=await this.actor.createEmbeddedDocuments("Item",[{type,name:"New "+definitions[type].label}]);
        item?.sheet.render({force:true});
      },
      openEntry(event,target) {
        this.actor.items.get(target.dataset.id)?.sheet.render({force:true});
      },
      async removeEntry(event,target) {
        const item=this.actor.items.get(target.dataset.id);
        if (!this.isEditable || !item) return;
        const confirmed=await api.DialogV2.confirm({
          window:{title:"Remove item"},content:"<p>Remove this item from this character?</p>",rejectClose:false
        });
        if (confirmed) await item.delete();
      }
    }
  };
  static PARTS = {record:{template:"systems/arm4-atelier/record.hbs",scrollable:[".folio"]}};
  _onChangeForm(config,event) {
    const input=event.target;
    if(input.dataset?.castArt){
      this.castSelection=refreshCasting(this.element,this.actor);
      return;
    }
    if (!input.matches?.("input[data-ability-xp]")) return super._onChangeForm(config,event);
    // The unnamed control belongs to the embedded item, never to the actor form.
    const item=this.actor.items.get(input.dataset.abilityXp);
    if (!this.isEditable || item?.type!=="ability" || !item.isOwner) return;
    const xp=input.value==="" ? null : input.valueAsNumber;
    if (!input.validity.valid || (xp!==null && (!Number.isSafeInteger(xp) || xp<0))) {
      input.value=item.system.xp ?? "";
      ui.notifications.warn("Experience must be a non-negative whole number.");
      return;
    }
    if (xp===item.system.xp) return;
    return item.update({"system.xp":xp}).catch(error=>{
      input.value=item.system.xp ?? "";
      ui.notifications.error(error.message);
    });
  }
  async _prepareContext(options) {
    const data=sheetData(this.actor,this.page);
    if(data.magus) data.casting=castingPreview(this.actor,...(this.castSelection??[]));
    data.spellSummary=spellSummary(this.actor);
    data.aura=auraLabel(localAura(this.actor));
    data.burden=burden(this.actor);
    data.defense=defenses(this.actor);
    data.condition=condition(this.actor);
    data.progress=recoverySummary(recoveryState(this.actor));
    data.perils=perilSummary(this.actor);
    data.bondSummary=bondSummary(this.actor);
    data.ageSummary=ageSummary(this.actor);
    for (const tab of data.tabs) tab.entries=itemGroups(this.actor.items,tab.key,this.actor.type,this.actor);
    return {...await super._prepareContext(options),...data};
  }
}

Hooks.on?.("preUpdateActor",(actor,changes)=>{
  const vim=changes.system?.arts?.Vim?.score??changes["system.arts.Vim.score"];
  if(vim!=null&&!changes.flags?.["arm4-atelier"]?.twilight&&!changes["flags.arm4-atelier.twilight"]){
    const state=vimProgress(actor,vim);
    if(state) ((changes.flags??={})["arm4-atelier"]??={}).twilight=state;
  }
  const fatigueLevel=changes.system?.fatigue??changes["system.fatigue"];
  const sick=actor.flags?.["arm4-atelier"]?.sick;
  if(sick && fatigueLevel!=null && Number(fatigueLevel)<sick &&
    changes.flags?.["arm4-atelier"]?.sick==null && changes["flags.arm4-atelier.sick"]==null){
    ((changes.flags??={})["arm4-atelier"]??={}).sick=Number(fatigueLevel);
  }
  const saved=actor.flags?.["arm4-atelier"]?.recovery;
  if(!saved || changes.flags?.["arm4-atelier"]?.recovery || changes["flags.arm4-atelier.recovery"]) return;
  for(const key of ["body","fatigue"]){
    const level=changes.system?.[key]??changes["system."+key];
    if(level!=null && Number(level)!==actor.system[key]){
      ((changes.flags??={})["arm4-atelier"]??={}).recovery??={};
      changes.flags["arm4-atelier"].recovery[key]=-1;
    }
  }
});

Hooks.once("init",()=>{
  for (const type of Object.keys(roles)) CONFIG.Actor.dataModels[type] = characterModel(type);
  apps.DocumentSheetConfig.registerSheet(Actor,"arm4-atelier",AtelierSheet,{
    types:Object.keys(roles),makeDefault:true,label:"Ars Magica IV · Atelier"
  });
});

function itemModel(type) {
  return class extends foundry.abstract.TypeDataModel {
    static defineSchema() {
      const fields={};
      for (const section of Object.values(sectionsFor(type))) {
        for (const [key,field] of Object.entries(section)) {
          if (field.step) {
            const opts={required:true,nullable:true,initial:field.initial ?? null,integer:field.step===1};
            if (field.min!=null) opts.min=field.min;
            if (field.max!=null) opts.max=field.max;
            fields[key]=new NumberField(opts);
          } else {
            const opts={required:true,nullable:false,initial:"",blank:true};
            if (field.choices) opts.choices=["",...field.choices];
            fields[key]=new StringField(opts);
          }
        }
      }
      return fields;
    }
  };
}

class AtelierItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes:["arm4-sheet"], position:{width:640,height:710}, window:{resizable:true},
    form:{submitOnChange:true,closeOnSubmit:false}
  };
  static PARTS = {editor:{template:"systems/arm4-atelier/item.hbs",scrollable:[".folio"]}};
  async _prepareContext(options) {
    return {...await super._prepareContext(options),...itemData(this.item)};
  }
  _processFormData(event,form,formData) {
    const data=super._processFormData(event,form,formData);
    // Empty game scores mean not applicable, which differs from zero.
    for (const input of form.querySelectorAll('input[type="number"]')) {
      if (!input.disabled && input.value==="" && data.system) data.system[input.name.slice(7)]=null;
    }
    return data;
  }
}

Hooks.once("init",()=>{
  CONFIG.Item.documentClass=AtelierItem;
  for (const type of Object.keys(definitions)) CONFIG.Item.dataModels[type]=itemModel(type);
  apps.DocumentSheetConfig.registerSheet(Item,"arm4-atelier",AtelierItemSheet,{
    types:Object.keys(definitions),makeDefault:true,label:"Ars Magica IV · Item"
  });
});
