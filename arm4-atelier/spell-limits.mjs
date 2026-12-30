
// A limit tests a value supplied by the troupe. Never turn an uncertain story fact into a die roll.
export const spellLimits={
 "Fog of Confusion":["Sighted ritual participants",7,"Others face opaque fog and distracting sounds","Exempt people present at the rite","Absent participants"],
 "Lamp Without Flame":["Width in paces",5,"Lamp light maintained by concentration","Illuminated area"],
 "Words of the Unbroken Silence":["Word count",2,"Mental message · Voice recognizable","Send thought"],
 "Show of the Flames and Smoke":["Distance in paces",2,"Check for minor burns and ignition","Nearby observer"],
 "Illusion of the Misplaced Castle":["Displacement in feet",5280,"Building image shifted","Castle-sized or smaller","Too large"],
 "Wall of Protecting Stone":["Width in paces",10,"Granite wall · Height 4 paces, thickness 1 · Unsupported walls can topple","Granite wall"],
 "Rock of Viscid Clay":["Diameter in feet",3,"Stone becomes workable clay","Sphere of rock"],
 "Enchantment of the Scrying Pool":["Distance in miles",500,"Water-level view of a known waterside location","Magical viewer with qualifying view","No magical sight or no view from water"],
 "Breath of Winter":["Diameter in paces",5,"Water becomes snow","Water"],
 "Parching Wind":["Size",-1,"Moisture removed · May become brittle","Inanimate object or plant with Herbam","Living creature or missing requisite"],
 "Break the Oncoming Wave":["Distance in paces",10,"Wave or torrent breaks at ten paces","Incoming water"],
 "Rise of the Feathery Body":["Load in pounds",50,"Vertical movement only","Carried load"],
 "Bridge of Wood":["Span in feet",50,"Bridge supports up to Size +4","Creature of Size +4 or smaller","Larger creature"],
 "Treading the Ashen Path":["Miles traveled",7,"Clear ten paces ahead and five to each side","Through forest"],
 "Phantasm of the Talking Head":["Words spoken",20,"Face delivers message","On a flat surface"],
 "Phantasmal Animal":["Apparent Size",2,"Animal image under mental direction","Animal image"],
 "Eyes of the Past":["Years ago",5,"Continuous view at normal speed","Present location"],
 "Seal the Earth":["Diameter in paces",6,"Pit filled","At most three paces deep","Deeper than three paces"],
 "The Miner’s Keen Eye":["Intervening material in paces",3,"See the specified mineral","One mineral"],
 "Fist of Shattering":["Weight in pounds",5,"Object breaks","Stone or weaker with required Form","Too hard or missing requisite"],
 "Stone to Falling Dust":["Weight in pounds",500,"Solid object becomes dust","Nonliving nonmetal with required Form","Unsuitable material"],
 "Invisible Hand of the Thief":["Weight in pounds",3,"Transport to held pouch","Known unattended object unseen by others","Living, held, watched or location unknown"],
 "The Invisible Eye Revealed":["Scrying spell level",null,"Scrying magic becomes visible","Active magical surveillance"]
};
export const spellCalculations={
 "Converse with Plant and Tree":["Questions",1,v=>"Private exchange · Allow "+(10*v)+"–"+(30*v)+" minutes"],
 "Arm of the Infant":["Original arm length in inches",24,v=>"Affected arm length "+v/2+" inches"],
 "Curse of the Unportended Plague":["Population",1000,v=>"Peak in 6–12 months · Full outbreak estimate "+Math.floor(v/10)+" deaths before mitigation"],
 "Calling the Odious Drought":["Extra pawns already spent",0,v=>"Rainfall 10% · Additional extent "+v/2+" miles"],
 "Waves of Drowning and Smashing":["Distance traveled in paces",10,v=>v>=100?"Wave dissipates":v<10?"Growing wave":"Wave 5 feet high and 30 paces wide"],
 "Neptune’s Wrath":["Open water in miles",5,v=>v>=5?"Full wave · 20 feet high, up to one mile wide":"Insufficient water for full height"],
 "Blasting Wind, Blinding Mist":["Original intensity",1,v=>"Minor phenomenon · Intensity "+2*v],
 "Rain of Oil":["Spontaneous Creo Ignem level",0,v=>v>=25?"Burning oil falls":"Unlit flammable rain"],
 "The Inexorable Search":["Map area in square feet",1,v=>v+" hours to scan one map · Arcane connection required"],
 "The Eye of the Sage":["Range pawns already spent",0,v=>"Clear through "+(100+50*v)+" miles · One hour or loss of concentration"],
 "Transform to Water":["Weight in pounds",150,v=>v+" pints · No uphill movement · Reunite separated water before reverting"],
 "Eyes of the Eons":["True age in years",100,v=>"Age estimate "+Math.round(v*90)/100+"–"+Math.round(v*110)/100+" years"],
 "Object of Increased Size":["Original weight in pounds",1,v=>"Double each original dimension · "+8*v+" lb · No stacking, noble materials or resistance"],
 "Stone Tell of the Mind that Sits":["Questions",1,v=>"Allow about "+v+" hours for natural stone to answer"]
};
export const storyConditions={
 "Revealed Flaws of Mortal Flesh":["Visible subject and connection","Identify medical defects with the storyguide","Missing sight or connection"],
 "Confound the Connection":["Known connection to self or touched person","Destroy that link · Other links remain possible","Unsuitable or unknown link"],
 "Disguise of the New Visage":["Human features","Facial features transformed","Nonhuman configuration"],
 "Chamber of Spring Breezes":["Enclosed room","Air remains breathable even when sealed","Unbounded space"],
 "Push of the Gentle Wave":["Small boat","Propelled slowly with concentration","Unsuitable vessel"],
 "Parting the Waves":["Water over a bottom","Dry path five paces wide","No bottom to reveal"],
 "Gathering of the Stormy Might":["Clouds available","Storm builds within one hour","No clouds available"],
 "Light Shaft of the Night":["Moon visible","15 paces · Near sunlight","Overcast or daylight","Clear moonless night · Moonlight intensity"],
 "Discern Own Illusions":["Self or extended with vis","Own illusions translucent and recognizable","Other viewer without vis"],
 "Gift of Reason":["Receptive mind","Clear reasoning free from emotional distractions","Strong commitment or stubborn personality"],
 "Vision of the Haunting Spirit":["Manifestable spirits in the open","Visible now · May hide again","Hidden or unable to manifest"],
 "Haunt of the Living Ghost":["Arcane connection to location","Project image and voice with remote sight and hearing","No connection"],
 "Sense the Feet that Tread the Earth":["Touching the ground","Sense movement, direction, weight, count and distance","No contact with earth"],
 "Earth that Breaks No More":["Packed dirt within Room","Solid stone","Unsuitable material or too large"],
 "The Forgiving Earth":["Packed soil","Loosen 15 × 15 paces into plowed ground","Unsuitable surface"],
 "Unyielding Earth":["Mud","15 × 15 paces of soft earth","Unsuitable surface","Soft earth becomes packed dirt"],
 "Rope of Bronze":["Plant fiber","Rope becomes refined bronze","Other material"],
 "The Great Rot":["Dead wood up to small inn","Collapse after one minute","Living wood or too large"],
 "Wizard’s Autumn":["Deciduous trees","Leaves fall after one minute · No buds until spring","Evergreen vegetation"],
 "Soothe the Raging Flames":["Original fire","Fuel burns cold without spreading","Extinguished and relit fire"],
 "Phantasmal Fire":["Apparent campfire","Illusory warmth · No cold protection, spread or burns","Beyond campfire size"],
 "Illusion of Cool Flames":["Hot source","Heat concealed · Actual burning damage unchanged","No source of heat"],
 "Shadows of the Fires Past":["Unknown fire during last lunar month","Detect latest unknown fire and approximate time","No new traces"],
 "Supple Iron and Rigid Rope":["Rigid material and requisite","Object becomes flexible","Missing requisite","Flexible object becomes rigid"],
 "Image of the Beast":["Arcane connection","Hazy image","No connection","Sapphire · clearer image"],
 "Shiver of the Lycanthrope":["Lycanthrope touched","Shiver · May change subject during concentration","Ordinary subject"],
 "Vision of the Marauding Beast":["Beast seen by victim · requisites met","View through victim’s eyes","Unseen, wrong attacker or missing Mentem"],
 "Hunter’s Sense":["Above chosen size within 15 paces","Sense shape and motivation","Outside threshold","Sleeping · dream without automatic awakening"],
 "The Beast Remade":["Land beast","Human form · Animal intellect and one telltale feature","Other target"],
 "Voice of the Lake":["Body of water","Ask about direct contacts","No contact with the subject"],
 "Clouds of Rain and Thunder":["Concentrated for thirty minutes","Storm with wind and lightning","Concentration interrupted"],
 "Clouds of Summer Snow":["Concentrated for thirty minutes","Snow to the horizon","Concentration interrupted"],
 "Wrath of Whirling Winds and Water":["Sea or coast","Hurricane forms over three to four hours","Inland"],
 "Whispering Winds":["Unobstructed line of sight","Hear the chosen group","Solid barrier including glass"],
 "Clouds of Thunderous Might":["Rain clouds","Natural storm lasting several hours","Existing storm"],
 "Quiet the Raging Winds":["Ordinary or nonritual winds","Wind falls calm","Ritual winds"],
 "The Cloudless Sky Returned":["Existing nonritual weather","Clear visible sky after several minutes of concentration","Ritual weather"],
 "Whispers Through the Black Gate":["Eligible corpse","Audible conversation · Truth not compelled","Skeleton, Church burial or spirit in Heaven"],
 "Shape of the Woodland Prowler":["Wolf skin placed","Wolf form · End to revert","No wolf skin"],
 "Cloak of Black Feathers":["Raven cape · self or vis used","Raven form · End to revert","Missing cape or required vis"],
 "Cloak of Mist":["Self or vis used","Mist · Walking speed, cracks passable, wind carries you","Other target without vis"],
 "The Walking Corpse":["Fleshed corpse","Zombie · Simple spoken orders and normal decay","Ineligible target","Animated skeleton · Simple spoken orders"],
 "Awaken the Slumbering Corpse":["Fleshed corpse","Zombie · Simple verbal commands","Ineligible target","Skeleton · Simple verbal commands"],
 "Conjure the Sturdy Vine":["Wood or fertile soil","Ten paces of strong pliable vine","No suitable material"],
 "The Bountiful Feast":["Noon after winter solstice","Participants’ fields protected against mundane blight","Wrong time"],
 "Plant’s Withering Bane":["Tree up to twice human height","Tree withers","Oversized tree","Small plants within ten feet wither"],
 "Tales of the Ashes":["Small or smaller original","Learn original material, time and cause of burning","Larger original"],
 "Eyes of the Flame":["Connected fire up to large campfire","See fire and illuminated surroundings","No connection or too large"],
 "The Ear for Distant Voice":["Connection to location or person there","Hear distant location","No connection"],
 "Summoning the Distant Image":["Arcane connection","See and hear distant events","No connection"],
 "Incantation of Summoning the Dead":["Death site, corpse or named local haunting","Ghost summoned","No link, Church burial or spirit in Heaven"],
 "Unseen Arm":["Light unattended object","Slow movement at a distance","Living, held or intentionally resisted"],
 "Hermes’ Portal":["Simultaneous rites and reciprocal connections","Portal linked · Activate with chosen command","Missing ritual or connection"]
};
export const situationalProfiles={
 ...Object.fromEntries(Object.entries(spellLimits).map(([k,v])=>[k,v.slice(3)])),
 ...Object.fromEntries(Object.keys(spellCalculations).map(k=>[k,["Calculate"]])),
 ...Object.fromEntries(Object.entries(storyConditions).map(([k,v])=>[k,[v[0],...v.slice(2)]]))
};
export const situationalInputs={
 ...Object.fromEntries(Object.entries(spellLimits).map(([k,[label,max]])=>[k,[label,max??0,label.includes("Size")?-10:0]])),
 ...Object.fromEntries(Object.entries(spellCalculations).map(([k,[label,start]])=>[k,[label,start,0,999999]]))
};
export function situationalEffect(c,choice,value,mark,notes){
 const n=c.spellName,limit=spellLimits[n],condition=storyConditions[n];
 let text;
 if(limit){
  const max=limit[1]??2*c.level;
  if(choice||value>max){notes.push(choice?limit[4]+" · Outside scope":"Limit exceeded · Maximum "+max);return;}
  text=limit[2];
 }else if(condition){
  if(choice===1){notes.push(condition[2]+" · No intended result");return;}
  text=condition[choice===2?3:1];
 }else text=spellCalculations[n][2](value);
 if(["Momentary","Instant"].includes(c.lasting))notes.push(text);
 else mark(text);
}
// The text after the prompt describes the boundary of the effect.
// Record the troupe's decision, without assuming facts about a scene.
export const storyPrompts={
 "Curse of the Ravenous Swarm":["Infested fields","Insects vanish at expiry. Crop losses remain."],
 "Breaking the Perpetual Drought":["Affected region","Normal rainfall returns to the drought area."],
 "Subtle Taste of Poison and Purity":["Liquid and findings","Identify mundane properties by touching the liquid to the tongue."],
 "Touch of the Pearls":["Liquid and poison finding","Detect poison by contact. Determine its presence in the scene."],
 "Vile Water of Sterility":["Water and affected shores","Up to a small lake becomes uninhabitable and unsafe to drink."],
 "Air’s Ghostly Form":["Location and wind","Natural fog drifts and disperses with local conditions."],
 "Sailor’s Foretaste of the Morrow":["Weather forecast","Give tomorrow’s weather precisely and a general outlook for the week."],
 "Charm Against Putrefaction":["Preserved remains","Suspend decay of the corpse or severed part."],
 "Evil Eye":["Affected eye","One enlarged eye distorts the face."],
 "Probe Nature’s Hidden Lore":["Plant identification","Identify the touched plant and describe its natural habitat."],
 "Calling the Council of the Trees":["Trees attending","Eligible trees choose whether to attend. The caster understands the council."],
 "Thaumaturgical Transformation of Plants to Iron":["Connected plant material","Living or dead vegetation becomes as hard as iron."],
 "Twist the Living Tree":["New shape","Allow one to ten minutes according to complexity."],
 "Stir the Slumbering Tree":["Awakened tree","Record what its human-like senses perceive."],
 "Curse of the Haunted Forest":["Forest boundary","Describe the altered woodland and hostile wildlife."],
 "Vision of Heat’s Light":["Heat sources","Detect body temperature or warmer. Ordinary visual detail is absent."],
 "Words of the Flickering Flame":["Question and reply","The fire has limited attention and awareness."],
 "Wizard’s Eclipse":["Area in darkness","Night darkness inside the boundary. Daylight remains outside."],
 "Phantasm of the Human Form":["Appearance and orders","Direct the moving, speaking image mentally."],
 "The Shadow of Human Life":["Appearance and standing orders","The image can interpret general orders independently with limited intelligence."],
 "Taste of the Spices and Herbs":["New taste and scent","Change the apparent flavor and smell of one serving."],
 "Disguise of the Transformed Image":["Apparent identity","Alter sight, sound and smell while remaining recognizably human."],
 "Removal of the Conspicuous Sigil":["Markings hidden","Conceal surface markings while retaining the outline."],
 "Taste of the Dulled Tongue":["Substance","Hide flavor without neutralizing the substance."],
 "Panic of the Trembling Heart":["Feared person, thing or place","Record the specific focus of overwhelming fear."],
 "Pains of the Perpetual Worry":["Recurring worry","Record the persistent anxiety and its manifestations."],
 "Sight of the Transparent Motive":["Dominant motive","Reveal the strongest present motive in general terms."],
 "Perception of the Conflicting Motives":["Conflicting motives","Describe the competing reasons behind this action."],
 "Posing the Silent Question":["Question and answer","One answer limited by the subject’s knowledge. A resistance roll alerts the subject."],
 "Subtle Shift of Heart":["Old and related new emotion","Only a related emotion may replace the original."],
 "Enchantment of Detachment":["Dampened emotions","Reduce the intensity of the emotions currently felt."],
 "Recollection of Memories Never Quite Lived":["Altered detail","Replace one detail with a similar memory. Certainty is unchanged."],
 "Mind of the Beast":["Chosen animal","The subject thinks and acts like that animal as far as possible."],
 "Calm the Motion of the Heart":["Emotion removed","The emotion can return naturally."],
 "Conjuring the Mystic Tower":["Tower location and chambers","Stone tower 80 feet tall and 30 feet wide with a 20-foot foundation."],
 "Probe for Pure Silver":["Nearest silver","Give a directional hunch toward nearby silver."],
 "Eyes of the Treacherous Terrain":["Hazard spotted","Reveal dangers in visible natural terrain."],
 "Cascade of Rocks":["Cliff and affected area","Resolve the collapse according to cliff size and what lies beneath it."]
};
