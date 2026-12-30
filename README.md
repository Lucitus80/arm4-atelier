# Ars Magica IV · Atelier 0.4.19

Unofficial Fourth Edition game system for Foundry VTT 14. See the [complete changelog](changelog.md) for all releases. The interface uses English. Headings use Old English Text MT when available and local fallback fonts otherwise.

## Install and preview

After publication, install from `https://github.com/Lucitus80/arm4-atelier/releases/latest/download/system.json`.

For GitHub installation, updates and private hosting, see the [release guide](RELEASE.md). In Foundry Setup choose **Game Systems → Install System** and use the manifest URL from the published release. The installation ZIP contains system.json at its root. The separate offline bundle described below includes a parent directory and a browser preview.

This local build and preview include English text from the supplied Fourth Edition book. Keep this edition for your own table. When updating, close Foundry, back up the installed system outside Data/systems and replace the package as a whole. Avoid merging files from different LevelDB versions. Earlier copies on characters and in the world retain their descriptions, scores, experience and notes.

With Foundry stopped, extract the arm4-atelier folder into Data/systems so that Data/systems/arm4-atelier/system.json exists. Start Foundry and create a test world using Ars Magica IV · Atelier. The separate ars-magica-4e prototype has a different system ID. There is no importer for its worlds.

Open Vorschau.html in a browser to explore all four roles without Foundry. Changes are temporary. The heraldic shield stands in for the actor portrait. The preview includes its own styles and images.

## Spells — Core Rulebook

Open **Compendium Packs → Spells · [Form] — Core Rulebook**, choose a Technique folder and drag the spell onto a Magus. Open the copy in the Grimoire to edit it or click the die to cast. In Vorschau.html choose a spell in the Grimoire, click **Use spell** and save the copy in the preview.

| Form | Spells | Form | Spells |
|---|---:|---|---:|
| Animal | 30 | Ignem | 31 |
| Aquam | 31 | Imaginem | 34 |
| Auram | 34 | Mentem | 40 |
| Corpus | 56 | Terram | 42 |
| Herbam | 34 | Vim | 24 |

Each of the ten packs contains Creo, Intellego, Muto, Perdo and Rego folders. The default item order puts General spells first, then fixed levels in ascending order and names alphabetically within a level. The 356 entries cover the named spells on pp. 107–160 and match the index on pp. 268–269. Names follow the spell headings. Clouds of Thunderous Might starts on p. 119 although the index gives p. 120.

- **Description & Notes** contains the original English parameter lines and complete description, including conditions, examples, tables and continuations. Column breaks and line-end hyphenation are reflowed. **Effect** contains the body text. The two editable fields are independent after import.
- Structured fields expand abbreviated ranges, durations and targets. Two entries have an Extended Target. The printed alternatives appear in Special Parameters. Select the applicable alternative under **Targets & duration**.
- The 36 General spells start with a blank level. Set the learned level on the character copy and use that level when casting (p. 103). Every copy starts with zero mastery XP.
- The 41 rituals, 21 aimed spells, 305 listed foci and 52 fixed requisite lines populate the casting fields. Check situational requisites, resistance reminders and targeting against the spell description. Mighty Torrent of Water starts at −3 and Teeth of the Earth Mother defaults to −3 for skewering. Adjust Aiming bonus for subsequent rounds or capture. See **Resolving spell effects** below.

## Abilities — Core Rulebook

Open the Compendium Packs sidebar and drag an ability from **Abilities — Core Rulebook** onto the character sheet. Open the copy under Abilities to set Score and Specialty. Experience can also be edited in the row. Rename variable entries such as Craft (Type) on each copy. In the standalone preview, select an ability on the Abilities tab, choose **Use ability**, then **Save in preview**. This picker simulates importing without a Foundry world.

The pack contains 87 editable templates in four folders. Page 53 lists 63 standard abilities, and page 59 lists 21 exceptional abilities. The pack also includes Affinity with (Subject) from page 34 and the academic language alternatives Speak Greek and Speak Hebrew from pages 58–59. Shield and Weapon and Sense Holiness and Unholiness use the full entry names. Their shorter index names appear in the descriptions.

| Folder | Count |
|---|---:|
| Talents | 10 |
| Skills | 39 |
| Knowledges | 17 |
| Exceptional Abilities | 21 |

Description & Notes contains the English entry from the supplied rulebook, including printed specialties and tables where present. Column breaks and split words are normalized. Exceptional abilities use their corresponding character creation entries. Affinity with (Subject) uses Magical Affinity. Speak Greek and Speak Hebrew share the Speak Latin passage that explains both alternatives. The suggested Characteristic remains editable. Unspecified Characteristics are blank. Specialty, Score and Experience are character choices. Importing an ability does not grant a prerequisite Virtue or enforce eligibility.

## Virtues and Flaws — Core Rulebook

Open the Virtues or Flaws compendium and expand the character's role. Drag an entry onto a character to edit an independent copy. In the offline preview, choose the role and open Abilities to try the corresponding lists.

| Role | Virtues | Flaws | Special folders |
|---|---:|---:|---|
| Magus | 138 | 118 | Hermetic and the optional Magister in Artibus |
| Companion | 125 | 82 | Social Class with 15 Virtues and 4 Flaws |
| Grog | 105 | 73 | Status with 4 Virtues and 2 Flaws |

The two packs contain 161 distinct Virtue entries and 140 distinct Flaw entries, counting printed cost variants separately. General options appear once per eligible role. The role and source identifier are recorded in the item flags. Description & Notes contains the full English entry. House descriptions and referenced variants are included where the short entry points elsewhere. Benefit and Consequence remain available for individual notes and roll modifiers.

Choose one Social Class for a Companion or one Status for a Grog across both packs. Zero-point options are in Virtues. Magister in Artibus is also listed for a Magus with storyguide approval (p. 38). Priest uses the +3 heading on p. 38. The example on p. 37 instead uses +4. The Grog lists omit fixed costs exceeding three points. Variable entries leave Value blank and set Variable Cost to Yes. Set the value on the character copy. Eligibility, prerequisites, point budgets, granted abilities and effects beyond the supported roll modifiers are not automated.

## Weapons and Armor — Core Rulebook

Open either pack in the Compendium Packs sidebar and drag the desired item onto a character. The Equipment tab shows the imported copies. In the offline preview, use the two selectors on Equipment. Copies start unequipped.

The Weapons pack follows the ten categories on pp. 172–173. Each of the 41 rows is one item, including combined entries, unarmed attacks and shields. Combat Ability uses the corresponding name in the Abilities pack. The Shield and Weapon values are modifiers. Two Weapons rows are complete pairs. See Description & Notes for the source footnotes, including the Heavy Crossbow options. Defense and Minimum Strength display n/a when inapplicable. Zero remains a numeric value. The printed cost abbreviation inexpen is expanded to inexpensive.

The Armor pack groups the 20 available material and coverage combinations from p. 171 by Hauberk (7), Half (7) and Full (6). Lorica Segmentata has no Full version. Perception modifiers are 0, −1 and −3 respectively, assuming the listed head protection is worn. Load is signed and retains fractional values. Combat Encumbrance and Improvements remain blank because they depend on the character and customization. The actor calculates Encumbrance from Load. Equipment combinations and combat rolls remain manual.

## Armor, Protection and Soak (Core Rulebook, pp. 161, 165, 168, 171, 177–180)

Set Equipped to Yes for worn armor. Carried contributes only to Load. Blank or No means stored. Read the resulting scores on Character or see the full breakdown on Equipment. Each armor entry represents one complete outfit. As a system convention, multiple equipped suits trigger a warning and only the strongest Protection counts, using the lower Perception modifier to break ties. All carried suits still add Load. Shields have weapon statistics and do not add armor Protection.

- Enter the original Protection and signed Load. Reinforcement adds one Protection and one point of burden per step, capped at twice the original Protection. Reduce to cuirass applies only to a Hauberk and removes two Protection and one point of burden. Neither protection nor carried weight drops below zero. The effective totals appear on the item and character. Avoid entering the same improvement twice.
- Half armor defaults to −1 and Full to −3 on checks using Perception. Helmet worn defaults to the listed head protection. Choose No to suppress its modifier. An explicit Perception Modifier takes precedence over the coverage default, including zero.
- Soak is effective Stamina + Size + worn Protection + applicable bonuses. It uses no die. Wounds, Fatigue and ENC do not reduce it. Tough adds 3. Add a line such as [soak +2] in Benefit or [soak -1] in Consequence for an unconditional modifier. Explicit Soak lines replace built-in effects on that item.
- Under **Damage** or **Compare damage**, enter the final Damage Total. The preview shows one Body level per complete five points over Soak. The optional longbow/crossbow rule uses two. Choose half Protection for falls or ignore armor when required. Select applicable situational effects for Berserk, animal forms and magical damage. Use Soak modifier for other circumstances, including partial Immunity. Resolve full immunity separately.
- Post result shares the calculation in chat. This comparison leaves the sheet unchanged. Use Other Perils to roll environmental damage and apply injuries. Combat attacks remain separate work.

The new armor fields are reinforcement (nullable nonnegative integer), cuirass and helmet (blank, Yes or No). Older items default to no reinforcement, no reduction and the listed helmet penalty. The separate 0.3.4 character exporter does not write these new options.

## Other Perils (Core Rulebook, pp. 177–180)

Open **Character → Condition → Other Perils** on the affected actor. **Roll & apply** posts the result with the current chat visibility and updates the actor. Cancel before submitting to leave the character unchanged. Each submission represents one event or interval. The storyguide controls timing. Check die, modifiers and botch dice can be adjusted when the rules leave them open. The initial Stress choice, target 6 and example poison margin of 5 are editable suggestions.

- **Environmental damage** resolves a printed +X damage effect with a Simple die plus X. Each complete five points over Soak costs a Body level. Use Soak modifier for situational protection. Resolve full immunity before rolling.
- **Fire** starts with full Soak. Set heat (for example 6 for a torch or 15 for a house fire) and check the metal armor setting. The default comes from the equipped material and can be overridden. Reopen for each subsequent round without armor Protection. Choose Leave / extinguish to end exposure. The last recorded metal armor state triggers one final roll at the previous heat without armor. Exposure persists between sessions.
- **Falling** uses a Quality die plus one per full two feet and half armor Protection. Multiply the damage total by 2 on hard surfaces, 1 on normal ground, 0.5 on soft surfaces or 0.25 in water before subtracting Soak. Keep fractions until calculating whole Body levels. If there is a handhold, attempt Athletics against 6. Choose the Characteristic (Dexterity suggested). A success removes five feet. This implementation deals no damage when no distance remains. Untrained attempts use Stress and three extra botch dice. Movement penalties apply to the grab only.
- **Poison** is resolved at onset. Enter the strength, optional onset note and each outcome's direct Body and Fatigue losses. A botch overrides the total. Otherwise the margin below strength selects failure or severe failure, and success has its own row for lesser effects. All rows start at zero. Other effects are recorded in chat for the storyguide to apply. These are event settings, not a stored poison library or timer.
- **Deprivation** uses Stamina for air, water, warmth, food or another need. Set the target and roll at each interval chosen by the storyguide. Failure costs one Fatigue level. If already Unconscious it costs one Body level instead. Resistance remains available when voluntary actions are impossible.
- **Illness** applies the configured Fatigue loss on a failed Stamina check. Ordinary rest only restores unrelated Fatigue. Choose Disease recovery to roll Stamina or confirm recovery after treatment. This restores the tracked illness loss. Temporary characteristic changes, afflictions, burns and equipment damage require storyguide adjudication.

A fatal injury beyond Incapacitated is flagged for review and does not delete the actor. New wounds restart the healing interval and invalidate stabilization. The session tracks fire and disease in actor flags. Correcting Fatigue manually can reduce the illness reserve. The standalone creation exporter does not save these flags.

## Load and Encumbrance (Core Rulebook, pp. 31, 63, 162, 167, 177)

On Equipment, mark weapons and armor as Equipped = Yes or Carried. Either counts once. For other gear set Carried = Yes and enter Load per unit. Blank or No excludes an item. Check older character inventories after upgrading. The location text and armor's Combat Encumbrance field have no effect on Load.

Add all carried Load as negative values, multiplying ordinary gear by Quantity. Positive inputs count as weight too. Drop fractions only after addition, towards zero. Two items of −0.5 give Total Load −1. With zero Total Load or Mounted = Yes, ENC is zero. Otherwise ENC is the lower of zero and Strength + Total Load, including automatic Strength adjustments. See Character for the totals and Equipment for the breakdown.

The rule covers free, fast movement. The book leaves the application to individual actions open. Quickness and the named Abilities Athletics, Climb, Swim, Stealth and Contortions default to movement. A single ENC penalty applies even when both match. When ENC is negative, use **Free, fast movement** to adjust the current roll for exceptions, custom abilities or untrained attempts. Changing the Characteristic resets the default. Plain d10, Personality Trait and Reputation checks stay unmodified by default.

**Fatigue test** rolls Stress + Stamina + ENC against 6 outside combat. Fatigue-specific situational modifiers start checked. Record Fatigue loss manually (one level on failure, two on a botch). Spellcasting calculates its own Fatigue cost.

## Wounds and Fatigue (Core Rulebook, pp. 41, 177–179, 191)

Set Body Level and Fatigue Level under Condition. The summary shows the two current penalties and their combined value before Encumbrance. Each track contributes only its current level. The two penalties stack with each other and with applicable ENC. The dialog and chat list each nonzero contribution separately.

| Body Level | Fatigue Level | Penalty per track |
|---|---|---|
| Unhurt or Hurt | Fresh or Winded | 0 |
| Light Wounds | Weary | −1 |
| Medium Wounds | Tired | −3 |
| Heavy Wounds | Dazed | −5 |
| Incapacitated | Unconscious | No actions |

- Characteristic, Ability, untrained and Personality Trait checks default to physical or mental effort. Clear **Physical or mental effort** for an exception. This removes only the wound penalty. Fatigue tests always include both penalties. Soak is exempt from both penalties.
- Enduring Constitution reduces each applicable penalty by one, up to zero. The system recognizes the original compendium entry or a Virtue named Enduring Constitution. Its separate pain resistance option remains situational.
- Reputation recognition concerns other people recognizing the character. It and a plain general die remain available without the character's penalties. Selecting a Characteristic, training, movement or situational effect on a general roll makes it an action.
- Incapacitated or Unconscious prevents active checks. Use Rest & Healing for involuntary recovery. Record new injury and Fatigue loss manually.

## Confidence (Core Rulebook, pp. 42, 47, 62 and 192)

New actors start with 3 permanent Confidence and 3 available points. Existing scores, including zero, are preserved. Set both fields for character creation exceptions such as Self-Confident and Low Self-Esteem. Confidence is the permanent rating. Current Score is the amount available to commit.

Choose Stress and enter whole points before rolling. Each point adds +1 after die multiplication. The limit is Current Score, which must be between zero and Confidence. Simple, Quality and Reputation recognition rolls do not offer Confidence. Cancelling leaves the sheet unchanged.

- Success retains all points. Exactly meeting the Ease Factor triggers a separate simple die. A result strictly above permanent Confidence increases both fields by one.
- Failure temporarily removes the committed amount from Current Score. Restore it up to the permanent rating after a week or two, or after a vital success without Confidence, at the storyguide's discretion.
- A botch loses one permanent point at most, even with multiple botch zeros. The implementation counts that point within the committed loss. Permanent Confidence cannot drop below one this way. The last point may become temporarily unavailable.
- With no Ease Factor, the bonus is included and a botch is processed automatically. After an opposed or hidden comparison, apply a temporary loss or roll the exact-success simple die manually as appropriate.

The chat card reports the outcome and available balance. Score changes are saved after the message is posted. Check the sheet if a concurrent edit or permission error prevents the update. True Faith is outside this release.

## Rest & Healing (Core Rulebook, pp. 177–180)

Open **Character → Condition → Rest & Healing** on the patient. The dialog offers actions for the current levels, even while unconscious. Apply elapsed game time once for each relevant track. The storyguide controls the passage of time. The system posts results in chat and records levels and progress on the actor. Progress uses the recovery flag under arm4-atelier. Changing a level manually discards the old progress on that track.

### Fatigue

Enter elapsed minutes. Quiet rest takes 2 minutes from Winded, 10 from Weary, 30 from Tired, 60 from Dazed and 120 from Unconscious to the next level. Time carries across levels. Remaining active doubles the times. With storyguide approval, a simple Stamina test of 9+ doubles the rest credited in that period. Extreme exertion disables this option. For long-term exertion, select the meal and sleep option only after both are complete. This restores all Fatigue. Choose the most strenuous cause when several apply.

### Body

- **Tend wounds** takes the attending healer’s Intelligence and Chirurgy or Medicine score. Self-treatment preloads owned scores and applies −3. Enter other adjustments for an external healer in Modifier. Simple is the default. Use Stress in emergencies. A result of 3+ stores the skill for recovery, 9+ also heals one level immediately. A botch costs one level per botch zero.
- **Advance healing** restores Hurt after one day. For more serious wounds, first use **Wound recovery** with proper care and rest. Enter no days while temporarily healed by magic. The chart uses one Stress total for the whole course. The example on p. 179 goes from Heavy to Unhurt in 35 + 18 + 6 days at total 10. The final Light interval includes the return to full health. Apply days in one batch or smaller increments.
- **Sunrise / sunset** is required twice daily while Incapacitated. Trigger each check separately. A total of 9+ improves to Heavy. Totals of 1–8 add a cumulative −1 until improvement. A botch or total of zero or less is treated as fatal. A fatal result blocks actions and recovery for storyguide review. No actor is deleted.
- **Catastrophe** follows an X or recovery botch. Resolve it before rolling again. After a botch the next successful chart roll uses the slowest applicable column. The system tracks coma, festering, slow healing and Decrepitude. It queues aging checks under Aging & Decrepitude and reports other consequences for the storyguide. Use Record affliction for a three-point injury.

Recovery uses the patient's Stamina, applicable Fatigue penalties and designated wound recovery modifiers. The patient's wound penalty applies to treatment. Physiological recovery checks use the specific chart formulas without a general exertion penalty. Use Modifier for additional circumstances. These dedicated rolls do not spend Confidence. Magical healing, automatic calendar events and custom tracks remain separate work.

## Aging & Decrepitude (Core Rulebook, pp. 40, 49–50, 90, 177–182)

Open **Character → Personal Scores → Aging & Decrepitude**. Enter a numeric Age on the sheet first. Set the current Decrepitude score, including any starting point from Decrepit. This score is not recalculated from items.

- **Current winter** checks the age shown. **Next winter** first advances Age by one and increments Year if numeric. Year Born stays unchanged. A winter check is due only after 35 + effective Stamina. Each age can be processed once in sequence. **Extra check** bypasses the threshold without advancing time. **Recovery check** consumes one pending roll from a catastrophe or waking from a coma.
- The total uses a Quality die, one point per full decade of effective age, current Decrepitude, social class and any Modifier. Confirm social class each time. The initial setting assumes moderately wealthy for magi and townsfolk for others. Faerie Blood adds the printed +1. A custom [situational.Aging -1] line in Benefit or Consequence applies specifically to aging.
- Age Quickly defaults to twice chronological age. Correct Effective age for a later onset. Once above the threshold, reopen the dialog for the second check. Each check has a separate potion slot.
- **Potion Lab Total** of zero means no potion. A positive total switches to a Simple die and subtracts one per full five Lab points for magi or ten for mundane recipients. Older entries allow manual input. Potions brewed on the sheet supply their total and divisor automatically. Aging that adds or increases an affliction or grants Decrepitude expires the corresponding potion.
- Totals through 6 have no effect. 7–9 give an annoying physical affliction (0), 10–14 a minor physical one (1), 15 a minor mental one (1), 16–17 a major physical one (2), and 18 a major mental one (2). At 19+ gain one Decrepitude.
- **Reopen the dialog** after an affliction result. The decision stays on the actor until resolved. Name a new affliction, worsen an existing one where allowed, or take one Decrepitude instead. Worsening requires a Simple die plus current score below 9. With five afflictions an annoying result adds one directly to an existing score if chosen. Scores cap at 6. Five crippling afflictions force Decrepitude. The storyguide can also record, correct or remove entries outside an aging roll.
- Tick applicable afflictions in the ordinary check dialog. Score 0 is narrative only, 1–5 subtract the score and 6 prevents that action. Apply relevant adjustments to separate treatment or recovery checks with Modifier. At 10 Decrepitude the character dies of old age. Active checks and recovery stop. The actor is retained.
- The actor stores afflictions, unresolved outcomes, potion data, winter progress and queued recovery checks in system flags. Keep a full Foundry backup to preserve these. The standalone character creation exporter does not include these flags.

## Hermetic Magic review · 0.4.19

The review covers Chapter III and its connections to the laboratory and the [spell index](Spell-effects.md). Resolve scene facts, permissions and narrative outcomes with the storyguide. The system cannot determine the nature of an invented effect from its name.

| Core pages | What to check in play |
| --- | --- |
| 64–68 | Select the Arts. Check the Hermetic limits before declaring a spell. The troupe decides questions of divinity, essential nature, souls, creation and time. Flag an unseen target and confirm a physical connection. An arcane connection alone does not extend range. |
| 68–70 | For a spontaneous cast open **Spellcasting options**. Choose a similar known formulaic spell and one category of difference. Spend one minute. Disturbance requires a stress roll of Intelligence + Concentration against 6. Failure removes the magnitude bonus. A botch also costs one Fatigue. Fast casting cannot use this preparation. |
| 71–73 | Apply the lowest requisite scores, then resolve targeting and resistance separately. Form resistance uses the primary Form. Confirm sight, range and any special requirements. Check distance separately for each guest under shared Parma. |
| 73–75 | For ongoing Concentration, open **Spell Effects** on the caster. Choose **Check concentration** and the hardest distraction. Failure ends the local effect. A botch costs one Fatigue. Mastery adds one. Report the result to other recipients and end their copies on their sheets. |
| 75–78 | A new cast defaults to maintaining the recorded spell. Select it or end it first. Intelligence + Concentration needs 15 with +3 for the same spell or target. A botch ends both. Declare vis, pace, speech, gestures, targeting and focus before rolling. Use the actual prepared counterspell or fast defense, subject to the storyguide's ruling on suitability. |
| 78–79 | Resolve Certámen as a duel. Only defeat through unconsciousness grants the victory spell that bypasses Parma. |

### Hermetic character options · pp. 34–37 and 71

Use the English item names. An Ability named **Affinity with Animal**, for example, contributes its score once to casting and applicable Lab Totals, even when Animal is a requisite. **Affinity with Elements** covers air, earth, fire and water. An Elementalist without this Ability uses the initial score of one. Use the adjustment field for narrower subjects and cycles that depend on the scene. The storyguide still decides whether an elemental ritual qualifies.

- **Non-Spontaneity**, **Poor Formulaic Magic**, **Silent Magic**, **Personal Magic** and **Unstructured Caster** affect the relevant casting methods. Set the actual range for Personal Magic. Apply personal laboratory restrictions separately when the beneficiary is known.
- **Chaotic Magic** requires a declared spontaneous level. A deviation greater than five goes to the storyguide. The system doubles applicable botch pools and blocks mastery. **Life-Linked Spontaneous Magic** charges one Body level per five missing levels or fraction on exertion, subject to consciousness and botches.
- **Magic Addiction** checks Intelligence + Concentration after a stress cast, including failures. A failed check constrains the next spell. A botched check keeps the compulsion until collapse. Choose each follow-up cast yourself. **Painful Magic** applies a separate wound penalty without reducing Body. Recover pain alongside Fatigue through **Rest & Healing**.
- Time, scene changes, secret duration modifiers and story-specific side effects remain with the storyguide. Existing Concentration spells from earlier worlds can be ended manually. New casts record the caster's concentration when posted.

### Live-world checks for 0.4.19

1. Compare a disturbed and undisturbed spontaneous spell. Check the magnitude bonus before division and the one minute of preparation.
2. Maintain a mastered spell, reload the sheet and try a distraction. Verify its removal on failure and the extra Fatigue on a botch. Check both character sheets for an external target.
3. Test a declared chaotic effect, a life-linked shortfall and a pain-only rest on disposable magi.

## Hermetic casting (Core Rulebook, pp. 68–71, 74–77, 265)

Use a Magus. In **Hermetic Arts**, select a Technique and Form. The three previews show base scores before the die and spell-specific adjustments. They include the local aura, current wound and Fatigue penalties, automatic Characteristic adjustments and Encumbrance. Rituals add the owned Ability named Concentration. Scores are calculated on demand. No character or spell data conversion is necessary.

- **Cast spontaneous spell** uses Intelligence. Leave Desired level blank to see the attainable level or enter the level the storyguide requires. Divide the total by five, dropping fractions. Spending one Fatigue forces Stress and divides by two. With no expenditure choose Stress if failure could immediately cause harm. Zero or less has no effect. If the level is insufficient, the storyguide decides whether a lesser effect occurs.
- **Grimoire** offers a die beside each learned spell. Supply its Technique, Form and Level. A blank Art can be selected in the dialog. A General spell uses the learned level once set on the item. Formulaic spells use Stamina. A total above the level costs no Fatigue. From ten below through exactly the level, the spell works and costs one Fatigue. A lower total fails and costs one Fatigue.
- **Ritual = Yes** adds Concentration and costs one additional Fatigue in each band. Going below Unconscious adds an hour of recovery. The dialog estimates 15 minutes and one matching pawn of vis per five levels or part thereof for the base ritual. Confirm contact with the vis. The system deducts it and reports the time. Advance the clock manually.
- Choose Simple in calm conditions or Stress under pressure. Mastered spells use Simple for ordinary casting. Set the Stress botch pool for the circumstances. Confidence uses the minimum successful total as its target, or level 1 for an unspecified spontaneous effect. Magical botches use the failed-cast cost and flag the unintended effect for the storyguide.
- **Requisites & casting conditions** recognizes full Art names in Requisites and applies the lowest score within each group. Casting Requisites mark optional choices with an asterisk. Check the selection against the spell text, especially alternatives or abbreviations. Voice and gesture adjustments stack on non-ritual casts. No gestures removes ENC. A listed focus bonus can be selected. Use Other modifier for remaining adjustments. The local aura is already included.

The chat card reports the die, bonuses, threshold and outcome. Vis, Fatigue and Confidence changes are saved together after posting. Use **Hermetic Arts → Wizard’s Twilight** to resolve pending botches and episodes.

## Raw vis and casting options — pp. 34–37, 67, 70–78, 244–245

**Hermetic Arts → Raw Vis** stores whole pawns by Art on each Magus under `flags.arm4-atelier.vis`. The initial balance is zero. Enter current holdings before the first ritual. A rook is ten pawns and a queen one hundred. The combined display is an accounting convenience. Only the matching Technique and Form can fund a spell.

Open **Raw vis & extensions** before rolling. Confirm physical contact with the substance. Leave Technique pawns blank for automatic allocation or enter the total to draw from the Technique. The Form supplies the balance. A failed, interrupted or botched attempt consumes the dedicated stock. Cancelling the dialog spends nothing.

- Each boost pawn adds five before spontaneous division. Each listed range or duration extension costs a separate pawn per five spell levels, rounded up. Rituals also pay the base cost. At level 15 a ritual with both extensions costs nine pawns and takes 135 minutes.
- The total usable in the action is capped by the higher Art score. Each individual Art also caps its own contribution. An explicit confirmation is required to spend excess. Wasted pawns increase risk without granting benefits. Required costs take priority over boosts within each copy. Unfunded required costs fail the spell. Copies draw on the same limit in order.
- Boosts and extensions force Stress. A ritual paid at base cost alone uses its ordinary die. On Stress, each invested pawn adds a botch die. Mastered strengthening removes one. Extra Care and Cautious Sorcerer reduce the pool with a floor of one. Text casting and vis in a non-Magic regio each double the resulting pool. Enter only the remaining base risk.
- Mastery follows the Mastered field or spell XP reaching the magnitude. Use Advancement for story XP and seasonal spell practice. **Copies** appears on mastered spells. The opening Finesse check must exceed nine after subtracting the copy count. Each spell rolls separately at the same penalty. Check the distinct target count for aiming. Each successful hit appears separately in Resist Magic. Copies share the initial condition modifiers and accumulate Fatigue together.
- **Extra Care** adds Concentration and takes a minute per magnitude. For spontaneous magic, specify the maximum intended level. Rituals and fast defenses cannot use this option. **Maintaining another spell** checks Intelligence and Concentration against 15. A matching spell or target grants +3 once. For distraction, select the highest applicable difficulty. Failed concentration still checks for a magical botch. The storyguide tracks ongoing effects.
- **Fast-cast defense** is spontaneous. Enter the opposing speed, initiative or Ease Factor. Supply incoming Penetration for a spell or leave it blank for a mundane attack. Recognition uses Perception and Awareness against 9 with Magic Theory for Hermetic spells when needed. A failed recognition requires a storyguide ruling on the guessed defense. Continuing after losing speed checks concentration using the selected distraction or 6 if unspecified. The original attack acts first. The spell takes −5 before division and three extra botch dice.
- **Cast from readable text** uses an existing spell entry as the text. A formulaic text takes one round per magnitude. A ritual text takes 30 minutes per magnitude plus extension time and consumes vis. Text Fatigue replaces the ordinary bands. Each five points short or fraction costs one level. Becoming unconscious fails the spell and forces a botch check. Automatic Confidence is unavailable for text and multiple casting.
- **Targeting** uses the spell's Aimed and Aiming Bonus fields. Set motion, distance, Size, cover and die. Copies share these conditions. Misses still produce off-target effects for the storyguide. Confirm required foci manually. Magical foci must be permanent to grant their bonus.
- The English names Rigid Magic, Unstructured Caster, Lack of Concentration, Slow Caster, Unpredictable Magic, Cautious Sorcerer, Subtle Magic and Quiet Magic affect casting. The ledger does not track physical containers or covenant stores. Laboratory work and vis study use the character's stock.

## Auras and supernatural influences — pp. 37, 238–245

Open **Character → Auras & Regiones** on any character or use the same control in **Hermetic Arts**. Select the dominant local realm and a rating from 1 to 10. Choose Mundane to leave it. The storyguide determines which aura prevails where realms overlap. Apply marks entry and replaces previous entry conditions. The system stores each character's location in the actor flag `arm4-atelier.aura`. The caster and defender may occupy different areas.

| Local aura | Magic power | Divine power | Faerie power | Infernal power |
|---|---:|---:|---:|---:|
| Magic | +1 | −1 | +½ | −1 |
| Divine | −1 | +1 | −2 | −3 |
| Faerie | +½ | −2 | +1 | −1 |
| Infernal | −1 | −2 | −2 | +1 |

Multiply by the local rating. This implementation rounds half modifiers down. Foreign powers add the original rating to the botch pool on stress checks, even with a positive modifier. Enter base botch dice before aura adjustments. Hermetic spells use Magic. The modifier applies before spontaneous division and flows into Penetration once. Choose Defense power for magical and natural resistance. This defaults to Magic. Magic source describes the incoming power for susceptibility.

- Exceptional Talents offer a power selector. Supernatural examples such as Entrancement default to Magic and Sense Holiness and Unholiness defaults to Divine. Choose None for a mundane use. Knowledges are unaffected.
- Susceptibility to Divine Power doubles penalties and extra botch dice for Magic in the Dominion. Faerie and Infernal susceptibility prompt a Stamina check on entry. Choose Simple or Stress according to circumstances. Failure marks disorientation for storyguide adjudication or applies −1 for illness to action and resistance rolls. Setting a new location clears the previous status.
- Check **Inside a regio** to use the local rating as the current level. **Regio boundary** checks Perception plus an eligible owned talent, or Perception alone for accidental passage when lost. The Ease Factor is 5 plus twice the absolute level difference, adjusted for conditions and associated objects. Level 0 is outside. Set the destination manually after crossing. In a non-Magic regio, vis use doubles the whole botch pool. Vis-related dice are included automatically.
- **Power level** previews an automatic or at-will power at the current location. A level of zero stops it. In weapon and armor editors, enter mundane scores and additional enchantment bonuses separately. Blank Power defaults to Magic. Only positive enchantments receive adjustments. This implementation floors each adjusted bonus at zero. Equipment rows show effective scores, and worn Protection feeds Soak. Combat rolls, laboratory work and study from vis remain future work.
- For **Resist Magic → True Faith / relic**, enter personal and relic points. The True Faith Virtue defaults to one. A simple die at or below their sum records immunity to beneficial and hostile magic for the encounter. Choose **End encounter immunity** when it ends. Miracles bypass Magic Resistance. The storyguide manages Faith progression and divine intervention.

## Extended spell effects — pp. 107–160

Open **Resist Magic** on the affected character. Select the incoming spell, enable application if no recipient was selected, then choose **Printed**. The [spell index](Spell-effects.md) lists all 356 spells. A limit or circumstance check can rule out an effect even after successful casting. Enter scene facts such as elapsed years, distances and available materials. For a storyguide prompt, enter the agreed outcome. Leave secrets out of public chat and shared sheets.

- Use **Spell Effects** to advance repeat checks or report events. For Creeping Oil, choose whether the clothing has ignited. Resolve the burning rounds at +12, +6 and +0, each against protection. Other actions include opening the bag holding a captive voice, reporting movement and ending blind navigation. Events can end several eligible effects at once. The system does not observe token movement or advance time independently.
- Blessing of Childlike Bliss blocks casting. Lungs of the Fish protects against underwater air deprivation. Temporary relief from disease restores the recorded disease Fatigue until expiry. The storyguide handles unrecorded conditions, poison and aging consequences.
- For Decay Fur and Hide select leather armor on the affected sheet. **Protection damage** preserves the original rating and reinforcement. At zero Protection the damaged item stays in inventory, unequipped with its load cleared. For Gather the Essence of the Beast, confirm the Art and quantity only when collecting existing vis. Remove that supply from the source separately.
- Apply either investigation shell to a device on its owner's sheet or just compare a roll. False Determinations requires more than half the ritual level. Opaque Mysteries requires more than the full level and remembers each successful investigator for that shell. End a shell on the same sheet before moving the item. Investigation is resolved on the copy being examined.
- The GM resolves Circular Ward Against Demons. The strength goes privately to the rolling GM. Consult that message when checking Infernal Might. Recasting on the same sheet by the same caster replaces the recorded ring. The storyguide applies boundary and scene consequences.

## Live-world checks for 0.4.18

1. Cast Eyes of the Past with sufficient vis. Compare five and six years on separate casts. Check a storyguide answer for Vision of Heat’s Light and end Eyes of the Bat with **End blind navigation**.
2. Ignite Creeping Oil and advance two rounds. Repeat with Ward Against Heat and Flames. Check Body and chat after each step.
3. Reopen a protected device and investigate as two different magi. Verify that only the successful investigator bypasses the opaque shell on later attempts.
4. From a GM client resolve a demon ward. Check the player chat for secrecy and end the effect with **Break ring**.

## Advanced laboratory work — pp. 82, 87–95

Open **Hermetic Arts → Laboratory Texts** to review enchantments and potion recipes. Stored records keep the writing-time Magic Theory, specialty bonus, vis, project details and seasonal totals. Earlier records retain their matching keys. The archive derives their effect level from the recorded modifiers. Personal longevity formulas stay in Longevity Potions.

- **Prepare legible copies** for up to Scribe Latin projects in one season. Another editable world magus can acquire a legible copy without spending a translation season. Confirm access at the table.
- **Acquire or translate** one private project from another editable magus. The simple decoding roll uses Intelligence and Scribe Latin against 6, adjusted for concealment or code. A familiar author gives +3. A stress die plus Lab Total must beat the modified effect level. A successful decode survives a translation failure. The storyguide resolves damage or accidental activation on a botch.
- In **Enchanted Items**, enable Use matching lab text. Choose a specific source or the best matching personal record. Foreign work requires Magic Theory strictly above the author's original score. Use one bonus per project. Match the effect, modifications, kind, device shape and material, and any potion boost including its Art. Successful reproductions create personal notes. Foreign notes allow seasonal Magic Theory XP.

**Combined seasons** start in Enchanted Items. Configure an investment, lesser device or potion and choose Set aside and add another. Configure the last project and confirm once. Use separate vessels or lesser devices. A prepared item can receive several effects within its capacity. The current assistants, days away and experiment settings apply to the entire group. The system checks combined vis and records one season, one experiment and at most one seasonal Magic Theory XP.

All projects must have the same activity, Technique and Form. For differing bonuses the implementation uses the lowest applicable total against the combined modified levels. Combined investments must finish in that season. The book leaves division of extra potion doses open. Each successful recipe receives at least one dose. The remaining yield is divided in selection order, subject to available duration vis.

**Assistance and interruptions** also apply to enchantments and investigations. Each active gifted assistant contributes positive Intelligence and Magic Theory and applicable Inventive Genius bonuses. Leadership limits the number of helpers, with a minimum capacity of one. After ten days away each additional day costs one point of Lab Total on individual work. Multiple activities are lost together with committed vis. Record any assistant's service separately.

The full-season rule on pp. 185–186 remains the default. For book study the troupe may select interrupted reading under p. 95. This reduces effective Quality by one per full pair of days beyond ten. Non-Hermetic identification, hidden Watching Wards and narrative botch consequences remain storyguide decisions.

## Live-world checks for 0.4.17

1. Brew a potion and verify the text after reload. Decode it on a second magus, fail translation and try again. Confirm only translation is rolled on the retry. Check use at equal and higher Magic Theory.
2. Prepare a legible copy and acquire it without a season. Reproduce the original and check that personal and foreign bonuses never stack.
3. Combine two investments. Verify capacity, shared experiment, vis, one season and one Magic Theory award. Repeat with eleven days away and verify loss of committed vis without new powers.
4. Compare a solo investigation against one with an assistant. Test interrupted reading at eleven and twelve days away.

## Advancement — pp. 45–46, 75, 185–191

Open **Abilities → Advancement** on the character who earns XP. The history lists awards, spending and seasonal results. Ability XP pays for the next score at current score + 1. Surplus carries over. Spell mastery requires the spell's magnitude in XP. The saga year and seasons remain under troupe control.

- **Story awards** use a distinct title for each story. Enter magnitude and roleplaying XP with the storyguide. Select all Abilities used, even without a roll or on failure, and only spells cast successfully. Use Ctrl or Command to select several. Add any missing Ability to the sheet first. The system cannot infer off-sheet actions. Unspent XP stays with that story.
- **Spend awarded XP** applies one point at a time. Each Ability and spell normally receives at most one point per story. For an award covering a season or longer, the storyguide can allow multiple points per spell. The record identifies subjects by name and, for spells, Arts and level. Keep these stable until spending is complete.
- **Fast Learner** adds one point per story. Claim the additional summer point once per saga year using the Summer activity. Set the character's year first.
- **Practice** requires a Skill or Talent at score 1 or higher. Describe the activity and set botch dice. A stress die reaching one, two or three times the score yields 1, 2 or 3 XP respectively. A botch wastes the season. Spell practice grants positive Intelligence toward mastery.
- **Exposure** requires daily contact confirmed by the storyguide. Add the Casual Knowledge first. Positive Intelligence earns two XP, otherwise one. Exposure stops at score 4 and may occur during obligatory service.
- **Training, Lectio and Disputatio** use another editable character as tutor. Schedule the teacher separately and respect class capacity. Use Apprentices for a master's direct instruction and Laboratory Activities for ordinary spell teaching. Independent seasonal activities count toward apprentice service. Record each activity only once.
- **Full seasons** allow up to ten days away. Mark obligatory service and any storyguide exception on seasonal study, practice and lesson forms. The system does not infer a duty schedule from an actor's background.

**Magic Theory** gains one XP per full season of spell invention, item effect investment, lesser enchantment, potion brewing or original longevity research. This includes unsuccessful seasons. Discoveries add their XP separately. The first point creates Magic Theory if absent. Preparation, investigation, learning existing spells and instant replacements earn no point. Invention remembers whether the project uses the author's own lab text. Device work detects use of the creator's text automatically. Work from an own text grants no seasonal XP.

## Live-world checks for 0.4.16

1. Award two story points to a character who used a Skill and cast a spell successfully. Spend one on the Skill and reopen the actor. Only the spell should remain eligible. Check mastery at the magnitude threshold.
2. Practice a Skill at score 3 with one XP. A 9 grants three XP, raising it to 4 with none left. Confirm a botch spends a season without XP. Check the exposure cap and the service exception.
3. Continue an invention across two seasons and verify one Magic Theory XP per season. Repeat using an own text and check that no seasonal XP is granted. Verify a discovery and seasonal XP both persist after a reload.

## Books & Arcane Studies — pp. 34, 36, 40, 46, 54, 80, 95, 183, 186, 188–191

Open **Abilities → Books & Arcane Studies**. The library belongs to the actor. Catalogue an existing book without spending a season, or select a library on another editable world actor and confirm access. Use consistent titles and author names. These identify the work across copies. Use Scribe Latin, Scribe (Latin) or Scribe (Language) with Latin as the specialty for Latin texts. Other languages work the same way.

**Reading** uses Intelligence + Concentration + Quality. Book Learner adds two and Poor Reader subtracts two. The standard XP rules apply. Arts receive the Study Total and Knowledges receive one fifth rounded up. Missing Knowledges are added to the sheet. No die is rolled for ordinary reading, writing or copying.

- A summa can be read repeatedly until its level. Each season grants at most three levels. A liber quaestionum gives one benefit, with a penalty of five per level above or below the target and the same three-level cap.
- A tractatus gives one benefit. An Art tractatus requires the reader to know the related spell. The text does not teach that spell. The standard tractatus rule on p. 190 has no three-level cap.
- **Writing** locks a summa's level at the start. Continue it under Continue a summa. Strong Writer, Weak Writer and Twilight insights affect writing. A specific Increased Understanding limit takes precedence over the ordinary or Weak Writer limit. For Art tractatus select the stronger Art of a mastered spell, choosing either on a tie. Limits apply per spell or Knowledge.
- **Copying** records complete copies. If a single summa exceeds seasonal capacity, select one copy each season to continue it. Lectio in Apprentices can use a matching Knowledge text from the teacher's library.

**Vis study** is available to Magi. Set Raw Vis and the current aura first. Select one to three pawns of the studied Art. For Magic Theory select any single pawn, a Technique and a Form for two, then a different third Art for three. Eligible helpers, Free Study, Fast Learner (magi) and Unimaginative Learner modify the stress roll before multiplication. The Magic aura is added afterwards. An initial zero always spends the vis with no XP. A botch goes to Wizard’s Twilight for a storyguide ruling or Twilight check. Control uses the original aura and pawn count.

Each completed study, writing or copying action logs one season. Active apprentices automatically record independent service. Do not enter the same season again under Apprentices. Independent study leaves direct teaching due. The saga date and age remain manual.

## Live-world checks for 0.4.15

1. Give a reader Scribe Latin and a combined Intelligence and Concentration of 6. Catalogue an Ignem summa of level 12 and Quality 8. Starting at zero, check scores 3, 5, 7, 9, 10, 11 and 12 over seven seasons.
2. Reload a partial manuscript, finish it and copy it on another character. Verify that a second copy of a liber cannot grant XP again. Check Lectio on a matching Knowledge text.
3. Spend three pawns, check stock and XP after reloading and resolve any botch in Wizard’s Twilight. Verify that one season was recorded for an apprentice.

## Apprentices — pp. 94–95, 100–101, 186–187

On the master's sheet, open **Hermetic Arts → Apprentices**. Both participants need separate editable world Magus actors. A pupil uses the same sheet throughout training and keeps all items, Arts and experience on graduation. The preview includes Agnes under Apprentice. Set the master's fifteen Arts to 5 or more to try admission.

- **Search** spends one season in the master's laboratory log. Roll Stress + Perception against 6, optionally rolling a simple die + 7 on success. A botch may mean deception. The storyguide decides the truth, the Gift and any age exception. Create or choose the candidate yourself, set the age and childhood abilities, then accept the pupil. A story candidate can skip the search.
- **Teach** once or more in every four seasons of service. Training gives 1–3 XP in a Skill or Knowledge. Disputatio teaches Arts or Knowledges up to the teacher's score and at most three levels. Lectio uses the book's Quality and checks the title against earlier sessions with this teacher. Use consistent titles. Select one or more known spells for a single season of spell training. The lowest applicable total limits the combined levels. Only submit a legal selection.
- **Record one activity per pupil per season**. Lessons apply immediately and count in the master's seasonal log. Use other study or service for activities handled manually. Advancement already records outside lessons and practice. Apply their rewards separately. For assistance, select the pupil in Laboratory Activities for the actual bonus and record assistance here for service only. Positive Intelligence and Magic Theory are required. No assistant XP is awarded. Service is independent of the saga clock and aging.
- **Review Service record** for the selected pupil. A missed year allows transfer with credit for past service. The master may also release the pupil. After 60 seasons service ends automatically. For early completion, a positive score in every Art counts as learning all fifteen, or the master may give permission. Resolve any traditional gauntlet in play.

## Live-world checks for 0.4.14

1. Test a search with one Art below 5, then at 5. Confirm the search appears in Laboratory Activities. Accept a Gifted pupil and reopen both actors.
2. Teach an Art, a new Skill twice and a known spell. Verify XP, a single Skill item and an unmastered spell on the pupil. Check persisted service after reloading the world.
3. Record four seasons without instruction in a fresh service year. Transfer to a second qualified master, then test early completion and retention of the grimoire.

## Familiars — pp. 94–100

Create a **Familiar** world actor and enter its species, Size, Magic Resistance, Magic Might, Characteristics and natural magical powers (one unique name per line). Set Magic Resistance explicitly, even if it equals Might. Mundane abilities remain ordinary items. Use **Character → Familiar Bond** on either sheet with ownership of both world actors. For split ownership have a GM resolve joint actions. The original Familiar notes on the Hermetic Arts page are preserved.

### Four seasons

1. **Open enchantment** after confirming inherent magic and freely given trust. Animal 10 and 12 + Size pawns of Vim are required. The animal learns rudimentary speech with its magus. Mark human intelligence only if the animal already has it. Keep changes and quirks in the bond record.
2. **Determine strength** from Animal + Mentem + Intellego + applicable Affinities minus Resistance and Size. Enter the applicable Affinity total. To experiment, start this step from the magus. One chart result applies across the bond (p. 94). Review altered powers with the storyguide. **Forge cords** allocates this score without consuming another season. Ratings 0, 1, 2 and 3 cost 0, 5, 15 and 30 points respectively.
3. **Temper bond** uses the full score again. Select a quality and click **Add quality** for each purchase. Click a selected row to remove it before committing. Attune each innate magical power for five points before other purchases. Negative qualities free points. The dialog checks costs, repeatability, conflicting ranges and exchange prerequisites. The storyguide approves overlaps, exchanged abilities, limitations and custom qualities.
4. **Close enchantment** costs three more Vim. Unattuned powers are lost. Animal Intelligence becomes the magus's Intelligence minus one. Closing applies agreed characteristic, Art, ability, personality, virtue and flaw grants. Check newly exchanged items for selections and narrative details. **Interrupt** before closing cancels the project without restoring vis.

**Re-temper** consumes one season and three Vim, allowing only new positive qualities up to the increase in bond strength. Established cords and qualities cannot be edited. **Storyguide quality award** is separate from re-tempering. Use **Death** to end a bond and adjudicate shock and grief at the table. Permanent changes are retained. Advancing winter on the magus also increments a linked, editable familiar's numeric age. Do not advance it separately.

### Using the bond

- **Set distance** on either sheet when the partners move. Cord bonuses apply to both within 100 paces. Extended Bond allows a mile and Unlimited Bond removes the limit. Limited Bond and Tight Bond restrict positive ranged qualities to five paces or touch, respectively. Neither shortens the cords or negative qualities. Distance is a table setting, independent of token movement.
- Gold reduces magical botch pools to a minimum of one for stress casting. Silver adds to Personality Traits and natural resistance to Mentem. Select the situational bonus when resisting mundane mental influence. The familiar can try to free the magus once a day with a stress die + Silver against 9. A botch marks both minds as overcome. **Begin new day** refreshes this attempt and limited daily powers.
- Bronze applies to Soak, wound recovery and deprivation, excluding Fatigue tests. The familiar uses the better of its resistance and the magus's Form. Shared Protection also considers active Parma. Use voluntary suppression when bypassing each other's resistance. For Linked Targets, resolve the first named recipient, then open **Resist Magic** on the partner for the linked effect. Review special or indirect targets with the storyguide.
- **Shared Senses**, shapechanging, hourly checks, Shared Magic and primary or secondary powers handle relevant rolls, Might, daily limits and Fatigue. Choose the actor performing the action. Record power descriptions and resolve their specific manifestations in play. End a sensory link when concentration breaks. Update remaining Might on the familiar sheet after recovery.
- After an actual loss, choose the partner who took it for **Transfer Fatigue** or **Transfer Wounds**. Enter Body levels already suffered after Soak. Transfers are locked by direction. Confirm recovery after the recipient heals permanently. For a sympathetic reaction, select the partner making the resistance check. Trigger sympathetic pain for one round, then end it. These actions are explicit to avoid recursive transfers or repeated reactions to manual corrections.
- Awareness, communication, speech, emotions, individual behavior, transformations of appearance and other narrative effects are recorded for roleplay. The standalone character JSON includes the familiar's own fields. Bind after importing both actors so their world IDs exist.

## Longevity Potions — pp. 77, 89–91, 94, 181–182

Open **Hermetic Arts → Longevity Potions** on the brewer's sheet. Set a numeric age on the recipient and record raw vis before brewing. Choose yourself or another owned world actor. Confirm the ingredients and any circumstances requiring a storyguide ruling. **Brew and apply** uses the brewer's vis and activates the effect on the recipient immediately. The calendar remains under table control.

- **Research new formula** takes one season for the brewer and any separate recipient. Intellego Corpus with aura must exceed 20 for yourself or reach 30 for another person. The dialog includes assistance, distractions, modifiers and optional experimentation. Extra vis cannot satisfy the threshold. In this implementation failed experimental research costs the season before ingredients are paid. Where the experiment chart needs a level, it uses the required total of 21 or 30.
- Spend one pawn per five years of current age, rounding up. **Age Quickly** defaults to twice chronological age. Correct effective age for a later onset and brew each check separately. Auto allocation reserves extra pawns first, then uses Creo, Corpus and Vim in order. Other Arts require storyguide approval. The seasonal limit is Magic Theory + Vim. Each extra pawn adds one to potency.
- **Replace from lab text** uses the same brewer, recipient, extra vis amount and Art. The age cost is recalculated. No research season is spent. Potency uses the original result plus the recorded Magic Theory score and applicable specialty once. Successive replacements do not compound the bonus. To benefit from improved Arts, research a new formula. **Reinvent flawed formula** uses ordinary research with the original Magic Theory bonus after an experimental anomaly.
- **Aging & Decrepitude** automatically applies a simple die and subtracts one per five full points for a magus or per ten for a mundane recipient. A new or worsened affliction or aging Decrepitude expires only the affected slot. An unchanged affliction leaves it active. If an amulet or other medium is lost, select **End** for the relevant check. Decide additional consequences with the storyguide.
- Magi retain permanent sterility. First reliance grants one Twilight point. Winter checks track another per 20 chronological years under protection. Replacing a batch, brewing for a second slot and making an extra check do not duplicate points. Time without either potion is excluded. For a character with older manually recorded points, tracking starts from the last recorded milestone. Resolve missed partial periods with the storyguide.

## Arcane Experimentation — pp. 34–35, 92–94, 182–183

Enable **Arcane experimentation** for one season in **Hermetic Arts → Laboratory Activities → Invent spells** or **Equipment → Enchanted Items** when investing or continuing a power, making a lesser device, brewing a potion or investigating an enchantment. The choice is optional each season. The displayed base total excludes the simple die and risk. Only confirm when ready to accept the risks, including lost vis, permanent destruction, injury and Twilight.

- Choose exceptional risk from 0 to 3. Add a single simple die plus risk to the season's Lab Total. A shared invention or a series of investigation rolls uses the same bonus. Inventive Genius contributes +6 instead of +3 to experimental creation. Creative Block doubles the number of initial chart rolls.
- The stress roll on the extraordinary results chart adds risk. A zero tests one botch die plus risk and the local Magic aura rating. The chart is rolled even on insufficient totals. No benefit removes both the die and risk. A result of 12 or more adds two rolls. Discovery rerolls repeated double awards. The general risk rule on p. 92 is used for subtable scores, with side effects above 10 resolved on the final row. Damage, survival and possession checks use their own dice.
- Set **Discovery Art** to the primary Technique or Form and optionally select a related Arcane Ability or Mental Skill before rolling. The storyguide checks relevance. Awarded XP update the chosen score and remainder. If no eligible Ability is selected or Magic Theory is absent, apply the recorded award manually. The **Experiment record** in either dialog retains the rolls and outcomes.
- Enter valuables in the laboratory one per line. Explosions check each name for destruction and apply damage through Soak and wound tracking. Review ruined equipment and remove destroyed possessions at the table. Item destruction disables all powers on the affected device. When investigating, a charm or selected applicable protection must exceed the enhanced Lab Total to resist damage. The weakest unidentified power supplies the investigation level for disaster calculations.
- A Twilight disaster goes straight to the gain roll and queues control under **Wizard's Twilight**. The control contest includes the local aura and project magnitude. Resolve covenant threats, special events and the precise effect of a flaw or modification with the storyguide. The record describes the outcome without guessing numerical changes to the effect.
- Experimental results follow ongoing projects. Completed spells with side effects or modifications offer **Reinvent** in the project list. For a flawed potion use **Reinvent flawed potion** on a fresh vessel with the matching design. Confirm eligibility with the storyguide. Both use the recorded Magic Theory score as an extra bonus under ordinary rules. A corrected spell keeps its existing Grimoire entry and mastery. Flawed invested powers still occupy capacity.
- A failed experimental investment loses committed vis. Experimental potions require a positive margin. Extended batches are capped by the available vis and seasonal limit. Longevity research has its own eligibility rules below. An experimental familiar bond uses the shared result option in its second season.

## Laboratory Activities — pp. 34–36, 69–71, 80–82, 94–95, 103–105, 187 and 239

On a magus, open **Hermetic Arts → Laboratory Activities**. Choose an activity and review its totals before committing a season. Confirm access to the source with the storyguide. The compendiums supply spell designs and do not establish ownership of a readable copy. The normal Grimoire editor remains available for character creation and corrections.

### Inventing and learning spells

- **Invent spells** takes a core design, a variant of a core or known spell, or a custom design. Specify a level for General spells. For a custom effect supply the final level, Arts, parameters and effect. For a variant change range, duration or target. Each step adds or subtracts five levels, with single-level reductions below five and a minimum of one. Equivalent categories share a step. Review ritual requirements, requisites, the limits of magic and optional extensions with the storyguide. Variants clear the original extended parameters. Edit the finished entry to add any approved extensions.
- The basic Lab Total uses Technique + Form + Intelligence + Magic Theory. Fixed requisites limit the Arts. Casting-only requisites do not affect spell research. Invention adds the aura interaction and earns the positive difference between Lab Total and level each season. For example, a level 15 spell at Lab Total 20 takes three seasons. Select the saved **Project** to resume it. The design is fixed, while scores, help and aura are recalculated. Completion adds the wizard's sigil from the sheet.
- **Learn from readable copies** requires a Lab Total at least equal to the level in one season. Normal learning and invention require no die. Select one similar known spell if it differs in only one category on p. 69. Each full five levels of that spell adds one. Use the same option for a known General variant. The dialog checks duplicates by name, Arts and level, so give distinct variants distinct names.
- **Training with a magus** uses the teacher's known spells and adds the teacher's Communication and Magic Theory. Several combinations of Arts can be taught together. The lowest applicable total limits the combined levels. The teacher and assistants must be other owned magi in the world. Reserve the teacher's season for one student. Other actors and the world calendar are never advanced automatically.
- Completed spells are ordinary editable Grimoire items with zero mastery XP. Unfinished inventions remain in the laboratory. Open **Manuscripts and seasonal record** to review previous outcomes.

### Manuscripts and other seasonal work

- **Translate private notes** uses a simple Intelligence + Scribe Latin roll against 6, plus the author's Intelligence for deliberate obscurity and any extra code difficulty. A familiar author gives +3. Use a consistent author name. Decoding persists for retries. A stress die + Lab Total must strictly exceed the spell level. A botch ends the attempt and calls for storyguide adjudication. This process produces a readable manuscript. Learn it in another season via **Readable manuscripts**. The actor owner can see the source spell. Use a storyguide-controlled sheet if the true level must remain secret.
- **Write out own spells** and **Obscure own spells** allow Scribe Latin × 20 levels. **Copy readable spells** allows × 60. Strong Writer and Weak Writer modify writing and copying. Use Scribe Latin or the Scribe (Language) Ability with Latin as its specialty. Manuscripts are records on the actor. Access by other characters is agreed at the table.
- **Extract Vim vis** requires a Magic aura. Each full ten points of Creo + Vim + Magic Theory + three times aura yields one pawn added directly to stock. Rigid Magic permits laboratory vis.
- Select multiple spells with Ctrl-click. Joint learning and invention require the same Arts. The lowest applicable total is compared with the sum of levels. Multiple activities fail after more than ten days away. A single Lab Total loses one per missed day beyond ten. An assistant needs positive Intelligence and Magic Theory and contributes both. Leadership sets the limit, with at least one slot. Use **Lab adjustment** for applicable situational modifiers such as Affinities.
- The record counts submitted seasons, including confirmed failures. Keep a shared calendar for other laboratory projects, teachers and assistants. Non-Hermetic texts, study from books or raw vis, and exceptional botch effects are outside this workflow.

## Enchanted Items — pp. 80–91, 239

Open **Equipment → Enchanted Items**. Pick a weapon, armor or equipment entry. Use a separate entry for each device or potion batch. Powers travel with the item's flags. A magus can use a non-ritual Grimoire entry as a design or select Charm Against Magic. Set a positive level for General spells. Review the projected totals and confirm each season individually.

- **Prepare for enchantment** spends material × size in Vim vis. Each invested power consumes one pawn per ten modified levels or fraction, paid up front. Choose Technique or Form. Magic Theory + Vim limits seasonal spending. Each season contributes Lab Total minus modified level. Select **Continue investment** until progress reaches the modified level. Completed powers remain usable.
- **Lesser device** skips preparation and needs twice the modified level in one season. **Brew potion** grants one dose at equality without vis, otherwise one per five points of excess rounded up. With vis the total must exceed the level. Review the failure message before committing a failed season and losing its vis.
- Set the physical trigger, frequency, charges, user restrictions and applicable modifiers. Choose one appropriate form or material bonus from the printed table. A matching personal lab text uses the recorded Magic Theory and specialty. Keep the same shape label when reproducing a device. Casting requisites are included in the lab calculation. Use Lab adjustment for situational differences.
- A prepared device may become the magus's personal **talisman**. Add attunements by season. When casting in contact with it, select one applicable bonus under **Talisman in hand**. Use **Break permanently** on the owner's sheet before deleting a destroyed talisman to release the bond.
- **Investigate** checks unknown powers in ascending order with Intellego Vim stress rolls. A miss or botch ends the season. The storyguide handles wards, false discoveries and accidental activations. Item flags are visible to owners and are unsuitable for secrets.
- **Activate / apply** spends the use, charge or dose, even on a missed shot. Check the trigger, recipients and range. Resolve the resulting message on each target through **Resist Magic**. Potions require one recipient and normal resistance even when willing. A carried charm competes with the bearer's protection and cannot stack with Parma or Form. No casting Fatigue is charged.
- **Begin new day** restores daily uses. Recharging spends a season and the original investment cost. The combat tracker limits the wielder to one activation per round. Outside combat track rounds at the table. The storyguide verifies constant effects, concentration renewals, object and scenery changes, calendar time and special botch consequences. Breaking a device removes its powers. Review any ongoing effects separately.

The charge table on p. 87 labels its column as an effect level modifier while the prose mentions Lab Total. This implementation applies the printed signed values to effect level and rounds odd halved levels up. Translation of other magi's notes and general laboratory scheduling remain separate work.

## Certámen — pp. 51, 55, 73–74, 78–79, 265

Open **Hermetic Arts → Certámen** on the challenger. One operator runs both sides. Use a GM or a user with ownership of both world Magi. Open the world sheets directly or use linked tokens. Take turns at the table and let one person submit each step. The offline preview supplies Octavia of Tremere as a practice opponent. Reloading the preview resets the challenge history.

1. Choose an eligible opponent. A challenge counts even when declined. Only the other magus may issue the next challenge between this pair. Confirm that both are Hermetic magi and accept the Arts. By convention the challenger proposes the Technique and the defender the Form. The magus choosing the Form determines the phantasms. Select relevant owned Affinity Abilities. Adjust individual rolls for other circumstances.
2. Both sheets store the duel in the actor flag `arm4-atelier.certamen`. Reopen Certámen from either sheet to continue. During the trance, participants have no physical defense and cannot perform other actions. The sheet blocks ordinary action rolls, spellcasting and rest. The storyguide handles physical attacks, other activities and the magic phase of a melee.
3. **Roll contest** uses a stress die, Intelligence, Certámen, Technique and Form. A matching Art specialty adds one. The untrained Skill penalty is −3 and three additional botch dice. Each matching pawn adds five to this contest only. The total spent cannot exceed Certámen and each color is limited by the corresponding Art and stock. Spending is recorded even on a tie or botch. Check the base botch pool before rolling. Foreign realms and raw vis can add dice. Certámen has no separate aura score term in its printed formula.
4. **Weaken now** compares stress + Intelligence + Certámen + margin against stress + Stamina + Certámen. Every full five points of excess costs one Fatigue level. The next roll uses the resulting condition. **Carry advantage** adds the whole margin to the next contest once. A tie consumes any saved advantage and advances the round. After a botch, enter the storyguide’s ruling on advantage or Fatigue and resolve any other consequences separately. No automatic Twilight or victory is assigned for a contest botch.
5. **Check concentration** responds to an external distraction. Select the affected magus or both and enter the highest applicable Ease Factor. Fatigue loss alone never prompts this check. On failure accept the outcome or resume by agreement if both can continue. If both fail, the default is no victor. A concentration botch costs one Fatigue. Neither losing concentration nor surrender grants a Parma bypass. **End by agreement** closes a duel without a winner.
6. Reducing the opponent to Unconscious through weakening grants one optional victory spell. Cast normally, check **Use Certámen victory spell**, choose the matching Arts and select only the defeated magus under Targets & duration. The attempt spends the privilege, including on failure. Normal costs, range and targeting apply. On the defeated sheet use **Resist Magic** with the corresponding chat hit. The spell bypasses Parma including shared protection, retaining Form resistance. The regular Parma remains in place. Waive the unused privilege in Certámen before entering another duel.

## Wizard’s Twilight and magical botches — pp. 35–36, 58, 74, 182–185, 188

Open **Hermetic Arts → Wizard’s Twilight** on a Magus. The heading shows points and pending events. The original Twilight notes remain available. Existing characters start with zero tracked points. Use **Award Twilight points** once for prior episodes, including any apprenticeship points agreed for the Twilight Points Flaw. Do not generate good effects for that Flaw. Review awards carefully. The rules provide no way to remove points.

1. **Spell botch** records the spell and severity. A casting roll with two or more botches automatically checks for Twilight when the magus already has points. This implements the guideline on p. 183. The storyguide can call for a check on a single botch, a magical trap, laboratory mishap or other exposure. Targeting and Concentration rolls are separate from the spell roll. Choose the consequence on p. 74 and any discretionary points. Caster overwhelmed tests Stamina against 6 and can block actions until awakened. Caster addled records Simple-Minded. Resolve changes to targets, scenery and spell behavior at the table. Avoiding Twilight does not cancel the original botch.
2. **Check for Twilight** rolls a stress die with current points and Enigmatic Wisdom against 24. Entry adds a simple die less Wisdom, at least one point. At 24 accumulated points the magus enters Final Twilight and ordinary actions and casting are blocked. The sheet and history remain available.
3. **Control** can wait until the scene is ready. Intelligence, Enigmatic Wisdom and Strong-Willed (+3) modify a stress die. Intensity uses a simple die plus the dominant aura rating captured at exposure, regardless of realm. Enter any assistance and storyguide intensity adjustments. Higher control gives a good result. Lower control gives a bad result. The book leaves ties open, so the storyguide chooses the table. This implementation treats a control botch as a bad result. A table zero gives an effect from that table and a further control check. A zero on the replacement die repeats that die.
4. **Apply** resolves pending choices. Select a highest Art for increased understanding. Art improvement uses three times a simple die, at least one and at most three levels. XP is progress toward the next score. Ability awards advance an eligible owned Ability. Import missing Abilities before applying the award. A new Affinity records half the rolled XP rounded down for allocation. Select the affected Art for a deficiency or describe a defect. The affliction option starts at score 1 and can be edited in Aging. **Record ruling** handles special effects and storyguide substitutions.
5. **History** retains results and notes in the actor flag `arm4-atelier.twilight`. Use **Record an episode note** for time, bodily control and the touch of magic. The storyguide sets duration. Temporary Twilight leaves physical control to the table. Lasting marks such as loss of Gentle Gift are recorded separately from owned items. Reconcile narrative Flaws and Virtues on the sheet manually. Clumsy Magic applies the Finesse penalty and automatic targeting botch on a zero. Minor deficiency halves the working Art for casting, vis limits and Form resistance. Major deficiency halves applicable casting and resistance totals, rounded down.
6. Raising Vim through a new multiple of five adds a point per threshold. Lowering a score does not restore eligibility for earlier thresholds. Check existing Vim progress when importing a character. For legacy entries, use **Longevity potion** in the first year of reliance and every twenty years afterward. New batches track those milestones through winter checks.

## Resolving spell effects — pp. 70–74, 103–105, 107–160, 177–180

1. Target tokens before casting or choose characters in **Targets & duration**. Check the recipients, distance in paces and printed parameters. Confirm contact, visibility and area where required. The storyguide determines who is in an area and whether special conditions hold. Leave recipients empty for scenery or a cast to assign later. For aimed spells check movement, cover and size. For a Ring enter extra drawing rounds for the Concentration checks.
2. On each affected sheet open **Character → Resist Magic**. Select the hit and check **Resolve on this character**. Review the defense, spell description and effect before choosing **Resolve effect**. Only an editor of that character can apply changes. Each character keeps the last 256 resolved hit IDs to prevent accidental reuse. Coordinate between owners.
3. **Printed** uses the English spell name. Of 356 spells, 318 have dedicated checks, calculations, status messages or changes to the sheet. The other 38 prompt the storyguide for a specific outcome. See the [spell index](Spell-effects.md) for each entry. Use **Damage** for a damage roll against Soak, **Body loss** or **Fatigue loss** for direct losses, **Heal** for restored levels or **Track** for an ongoing effect and optional modifier. Check conditional bonuses, special exceptions and narrative effects even when a preset exists.
4. Use **Character → Spell Effects** to inspect ongoing effects. Choose **Next round** for a repeating effect or advance the relevant time event manually. Moon needs both a new and a full moon. Use **End selected** when concentration ends or an effect is dispelled. Expiring temporary healing restores the suspended wounds. Instant effects leave their results in place. The system does not advance events from the world clock.

### Choosing effects and follow-up checks in 0.4.6

- Choose **Circumstance** before resolving a hit. For example, Ball of Abysmal Flame can hit a victim directly, hit someone also looking at the burst, or only test a bystander for blindness. For conditional hazards select the exposed character when the event actually happens. Do not apply a second hit to simulate an already resolved check.
- Select an appropriate signed Personality Trait or enter the value. Positive values help resistance and negative values work against it. Check the printed conditions, including when resistance is allowed. Enter a situational adjustment where necessary. Ability checks use the acting sheet and default missing scores to zero. Use the caster sheet for caster-only checks. Use **Printed** through normal magical defense to run built-in saves, including partial successes. The standalone Natural Resistance option is intended for manual rulings.
- **Spell Effects** gives the next applicable action for repeated checks. For example, Hands of the Grasping Earth remembers how many ankles were caught and tests Fatigue on each escape attempt. Tip of the Tongue increases the difficulty on retries. Advance rounds, minutes and weeks at the table. End Curse of the Leprous Flesh after three months. Its permanent losses are separate entries that limit healing. Remove a permanent entry only to correct the record.
- Silence changes voice penalties, growth affects derived scores, and Hornet Fire modifies common rolls. The Silent Vigil halves time credited for timed rest and care. Stance of the Patient Tree stops normal recovery. For effects such as Steed of Vengeance, apply listed combat modifiers manually until the combat rules are available. Review transformed anatomy, extra Body capacity, weapon choices, movement and scene changes at the table.
- For counterspells, pick the eligible active effect on the affected sheet. Check that the selected spell meets any additional requirements such as being malign. Casts processed before 0.4.6 may lack level, Form or caster data. End those entries manually. For Suppressing the Wizard’s Handiwork, apply or end suppression at the appropriate round. The underlying effect keeps its own duration.
- **The Gift of Vigor** updates the recipient and reports the caster’s new Fatigue including casting cost. Update the caster sheet manually. Resolve individual participants of exchanges and group rituals separately. Review aging afflictions, death, resurrection and permanent changes with the storyguide. Spirit and demon Might results, enchantments and external items are reported for manual entry. Do secret storyguide rolls privately. The index distinguishes spell-specific support from effects requiring a ruling.

## Resisting hostile magic — pp. 51, 53, 55, 68–73, 247

1. Import **Penetration** and **Parma Magica** from Abilities and set their scores. A successful spell uses the casting roll plus Penetration, including the full roll before division for spontaneous magic. The separate Penetration modifier never changes the casting result. Personal range bypasses magical protection.
2. In **Hermetic Arts → Parma Magica**, perform the one-minute ritual. Select everyone present who will share protection. The sheet saves the ritual and guest IDs in the actor flag `arm4-atelier.parma`. Use Suppress and Resume for temporary suspension. Manually End or renew at the next sunrise or sunset. A different guest list requires a new ritual.
3. Each defender opens **Character → Resist Magic** or **Hermetic Arts → Resist Magic** and selects a recent visible cast. The last twelve eligible messages are listed newest first. For blind rolls, hidden protectors, unlinked tokens or external effects, enter values manually. For a manually supplied shield on a mundane character, select Other magical protection and enter its full bonus in Modifier.
4. The magical defense is a stress die plus applicable protection and the primary Form. Requisites do not replace the defender's Form. Enter base Might before expenditures. A magus can roll with zero protection. Ordinary people need a source of magical protection. Choose Indirect effect for incidental effects or Voluntary suppression for one willing reception. For non-probing Intellego visions, a successful defense alerts the subject while the vision continues.
5. For a standalone check after magical defense, select **Natural Resistance**. Skip this step if **Resolve effect** already includes that check. The spell's text is displayed for reference. Set its Characteristic, Ease Factor and any other modifiers. A stress total meeting the Ease Factor succeeds. The storyguide applies spell-specific exceptions and effects. Each target rolls independently.

An active Parma gives five times the Ability score. With guests, subtract three from the score before multiplying for everyone. Sharing needs score 4+ and allows up to the original score in guests. Choose the visible protector and confirm the 15-pace limit for each defense. Guests receive the protector's full applicable Form as well. Going out of range leaves the designation intact. Use one Parma source per roll.

The higher opposed total wins. Pages 51 and 72–73 give no explicit tie procedure, so ties go to the storyguide. Half scores round down. The system reports resistance, penetration or detection in chat. Enable **Resolve on this character** to apply a hit as part of the defense.

The English item names drive automatic adjustments for Limited Magic Resistance, Magic Resistance, Magic Sensitivity, Magic Susceptibility, Withstand Magic and susceptibility to Faerie or Infernal Power. For Weak Magic enter the Art in Chosen Option. For Faerie Blood specify Goblin or Sidhe Blood when resisting unwanted spells. Use Modifier for specialty and other situational adjustments. See pp. 36–37, 40, 42–47.

## Using items

### Basic rolls (Core Rulebook, pp. 14–15, 51–52)

Use the d10 beside Characteristics for a general roll. Choose a Characteristic if needed. The d10 at the start of an Ability row adds its Score and preselects the listed Characteristic, which you can change for each check. Tick the Ability specialty when it applies for +1. Characteristic specialties have no bonus. Personality Trait and Reputation buttons offer basic checks with the listed score.

- **Simple** counts 0 as 10.
- **Quality** counts 0 as 10 and automatically rerolls each 1, doubling the multiplier each time.
- **Stress** follows Quality after a 1. An initial 0 gives a die result of zero and triggers the selected botch pool (normally one die). Each further zero in that pool counts as one botch. Any botch overrides the total and fails the check.

Enter an optional Ease Factor to test whether the total meets or exceeds it. Leave it blank for an open or opposed roll. Compare opposed results manually. Foundry posts the breakdown using the current chat mode. The preview displays a temporary result instead.

For a missing Ability, select an untrained attempt in General roll. Ordinary Talents and Skills use Stress with three extra botch dice. Skills also take −3. This option excludes Exceptional Talents and Knowledges. The storyguide can allow a general recognition check for common facts. Owned items use their displayed score, with blank scores treated as zero.

Use Modifier for adjustments outside the listed effects. Weapon buttons remain disabled. Magi can cast spells from the Grimoire.

On the character sheet, click the pencil to edit an item. Hover over the item name, image or summary to read **Description & Notes**. Blank descriptions have no tooltip. Existing bag icons use the new type defaults for display. Other custom images are preserved.

In Foundry, create a reusable item in the Items directory or use **+ Add** in a character section to create a character-owned item. Click a listed name to open its editor. Click its icon to choose artwork. Editable fields submit on change. Removing a character item requires confirmation. All items include a source book, page and plain-text description. An empty numeric field represents an unspecified value. Zero is a separate value.

| Type | Character tab | Specific fields |
|---|---|---|
| Ability | Abilities | Talent, Skill or Knowledge, category, characteristic, specialty, score and XP |
| Virtue | Abilities | Category, nonnegative value, variable cost, chosen option, requirements and benefit |
| Flaw | Abilities | Category, nonpositive value, variable cost, chosen option, trigger and consequence |
| Weapon | Equipment | Category, ability, equipped state, load, cost and game scores |
| Armor | Equipment | Material, coverage, protection, load, cost, equipped state, modifiers and improvements |
| Equipment | Equipment | Category, quantity, load, cost, storage and carried state |
| Spell | Grimoire | Arts, level, requisites, range, duration, target, extended parameters, ritual, aiming, focus, resistance, mastery, XP and effect |
| Reputation | Character | Score, audience and origin |
| Personality Trait | Character | Score, specialty and typical situation |

Companions and Grogs show spells under Abilities so a dropped spell remains accessible. This does not grant spellcasting. Manage Personality Traits in the item list. Earlier free text remains stored in `system.notes.personality` without automatic conversion.

In the preview, use **Save in preview** to keep an item until the page reloads. Cancel discards form edits. The preview has no connection to a world.

## Ability advancement

The Abilities tab shows Score and Experience beside each ability. Change Experience and leave the field to update that character's ability. Use a non-negative whole number or clear the field for an unspecified value. Score remains editable in the item editor. Experience does not recalculate it yet. Both views use the same item data.

## Virtue and Flaw modifiers

Enter one bracketed identifier per line in **Benefit** on an owned Virtue or **Consequence** on an owned Flaw. Include a sign and an integer. Ordinary notes, malformed lines, point costs and descriptions have no effect. Every matching line stacks, including repeated lines and duplicate items. Changes take effect when the next dialog opens. The sheet keeps the original scores.

| Example | Applies to |
|---|---|
| `[trait.str +1]` | All checks using Strength, including Ability and untrained checks |
| `[trait.dex -2]` | All checks using Dexterity |
| `[ability.Legend Lore +2]` | Legend Lore with any Characteristic |
| `[personality.Brave +1]` | The Brave Personality Trait |
| `[reputation.Hero -1]` | The Hero Reputation |
| `[situational.Sight +3]` | Checks where the player ticks Sight |
| `[trait.chosen -1]` | The Characteristic named in Chosen Option, starting at −3 |

Names match the full item name regardless of case. Update named identifiers after renaming an item. The dialog lists automatic effects and updates them when changing the Characteristic. Situational effects with the same condition share a checkbox and reset after each roll. Each source and signed value appears in the result. A plain d10 with no selection stays unmodified.

**Compendium update.** 22 entries include identifiers across eligible roles. For Great, Incredible, Mythic, Poor, Feeble and Pathetic (Characteristic), enter the full English Characteristic name or its three-letter key in Chosen Option. Keep the base score at +3 for Virtues or −3 for Flaws. The chosen adjustment skips other scores to prevent double counting. Explicit trait identifiers apply at any score.

Existing character copies keep their notes and previously entered identifiers. To add new defaults to an older item, copy the identifier lines from the updated pack into its Benefit or Consequence. Avoid adding another copy. Special actions, botch pool adjustments and effects described only in prose still require manual handling.

| Identifier | Characteristic | Identifier | Characteristic |
|---|---|---|---|
| `trait.int` | Intelligence | `trait.per` | Perception |
| `trait.str` | Strength | `trait.sta` | Stamina |
| `trait.pre` | Presence | `trait.com` | Communication |
| `trait.dex` | Dexterity | `trait.qik` | Quickness |

## Live-world checks for 0.4.13

1. Create a Familiar actor in a test world. Complete the four seasons, reconnect and verify both records, spent vis, active powers and characteristic changes.
2. Move between distance bands and check both sheets for Soak, Mentem resistance and reduced botch pools. Test Shared Protection with Parma active and suppressed.
3. Try transfer in both directions. Check recovery locks, sympathetic rolls and Shared Senses. Re-temper after an Art increase and verify unchanged cords.
4. Check a GM-controlled pair and two actors owned by the same player. Confirm that existing magi retain their original Familiar notes.

## Live-world checks for 0.4.12

1. Brew for yourself and another owned actor and reload. Check the brewer's stock, both season records and the recipient's aging modifier.
2. Expire one of two potions with Age Quickly. Replace from its text after an age increase and verify the other slot and previous injuries remain unchanged.
3. Compare Twilight before and after the twentieth protected year. Verify that a second check or replacement does not repeat the point.

## Live-world checks for 0.4.11

1. In a disposable world, start an experimental joint invention and resume in another season. Confirm one shared die, the Magic aura botch pool and persistent results after reconnecting.
2. Check that a flawed spell can be reinvented without duplicating its entry or losing mastery. Inspect the experiment record in both dialogs.
3. Investigate an unknown device with protection. Compare the Lab Total with the protective level. Review vis, charge capacity and any recorded damage before and after reload.
4. For a Twilight disaster verify the queued control contest and magnitude. For an explosion compare Body levels, Soak and the recovery record.

## Live-world checks for 0.4.10

1. Start a multi-season invention. Reload between seasons, change the aura and verify the new gain, prior progress and single editable spell on completion.
2. Translate a private spell, retry after a failed second roll and learn the readable copy next season. Check that the source's mastery is never copied.
3. Test two owned magi as teacher and pupil. Compare mixed Arts with a single pair, then verify the teacher's Grimoire is unchanged.
4. Extract Vim in a Magic aura and compare the stock before and after reconnecting.

## Live-world checks for 0.4.9

1. Prepare a large silver shield with 24 Vim vis. Reload the world between seasons. Check capacity, one-time payment, progress and completed powers.
2. Transfer a charged item to another character. Investigate it, activate it, check the target's resistance and confirm the round limit. Check daily reset separately from recharge.
3. Compare a carried charm with Parma, then put it down. Try a potion on a willing target and verify its remaining doses after reconnecting.

## Live-world checks for 0.4.8

As GM, start a duel between two world Magi. Spend vis, reopen the defender after reload and carry a margin. Check both players’ Fatigue after weakening. Test surrender, reverse challenges and resuming after distraction. On a separate collapse, verify the one-use matching spell omits Parma but includes Form resistance. Check that the next regular spell uses Parma again.

## Live-world checks for 0.4.7

On a disposable Magus, raise Vim from 4 to 5 and check that one point persists after reload. Assign prior points and check a multiple spell botch. Verify separate botch and control events, chat visibility, a pending award after reload, Ability XP, and the casting block at 24 points. Check the original notes and unrelated owned items after each update.

## Live-world checks for 0.4.6

Cast Wings of the Soaring Wind, resolve Hover, reload and repeat the check in Spell Effects. Try the partial escape and Fatigue sequence for Hands of the Grasping Earth. Verify silent casting with Twist of the Tongue and confirm its removal restores normal casting. As a second player, verify that a targeted spell can be resolved once on the selected sheet. Reopen an older actor and check existing effects before testing dispels.

## Live-world checks for 0.4.5

Cast Gift of the Bear’s Fortitude on yourself and resolve it. Verify +10 Soak after reload and its removal at sunrise or sunset. With two connected players, target one other actor with The Crystal Dart. Check the aiming modifiers, confirm that only the recipient can select the hit, resolve damage and verify the same hit cannot be applied twice. Test an area spell with separate defenses.

## Live-world checks for 0.4.4

Check the ten spell packs and five folders per pack. Import Aegis of the Hearth from Vim → Rego and read the continuation from p. 160. Set the learned level on the copy. Import The Crystal Dart from Terram → Muto and verify Rego, the +3 focus and +4 targeting bonus. Edit a copy and verify the source stays unchanged.

To rebuild the source, run `python data/extract-spells.py "<rulebook PDF>"` with pdfplumber and pypdf. It checks every chapter page against an independent text extraction and compares names and pages to the index. Build each pack with `node data/build.mjs "<Foundry installation>/resources/app" "<fresh output folder>" spells-animal`, substituting the corresponding manifest name for each Form.

Give a Magus Perdo 10 and Mentem 6. Enter six pawns of each. Fund a level 15 ritual with both extensions and verify three pawns remain after reloading. Cancel a second cast and verify no change. Compare a mastered spell, its boosted version and a casting from text. Verify multiple hits appear separately to another player and that private results stay private.

Set Divine 3 on the caster and Faerie 4 on the defender. Check −3 and +2 independently, with three and four extra stress botch dice. Reload and verify persistence. Try a level 4 to 1 regio boundary at Ease Factor 11. Test a relic, end encounter immunity, change to Mundane and verify all local changes clear.

Use two owned world actors. Verify Parma 5 gives +25 alone and +10 when shared. Reload, verify the guest list and test inside and outside 15 paces. Check temporary suppression and expiry. Compare a spell's chat Penetration to the incoming spell list for a second player. Check private and blind visibility. Try direct, indirect, Personal and vision-only magic, then natural resistance.

Test the p. 69 example with Rego 10, Terram 6, Intelligence +3 and no penalties. A 7 gives level 5 without Fatigue or 13 with it. Check a level 20 formulaic spell at totals 9, 10, 20 and 21. Repeat as a ritual with Concentration. Reopen the sheet to verify Fatigue, check chat visibility with a second user and confirm that Companions and Grogs cannot cast.

Use a disposable actor. Check a fire round in metal armor, reload, continue and end exposure. Check a fall into water with Athletics. Try poison outcomes, illness and rest, then fail a deprivation check while Unconscious. Verify changes in chat, on the sheet and after reloading as both owner and storyguide.

Wear Full Chain Mail with Stamina +2, Size 0 and no bonuses. Verify Protection 12, Soak 14 and Perception −3. Compare Damage 18 and 19 for zero and one Body level. Verify the preview leaves the actor unchanged. Remove the helmet and check Perception. Switch the suit to Carried and confirm Soak 2 with unchanged Load. Reload after editing Reinforcement.

On a disposable actor, test an age at the threshold and advance to the next winter. Confirm the age, year and chat total. Reload between an affliction roll and its resolution, then check the selected penalty and the score 6 block. Check an expired potion and a queued recovery check. Test player ownership and private chat modes.

Start Unconscious and Heavy. Apply 119 minutes of quiet rest, reopen the sheet, verify one minute remains and apply another 103 minutes to reach Fresh. Stabilize wounds, roll recovery and advance only part of the interval. Reload and verify the remaining time. Check chat visibility and manual track changes on a test actor.

Check a new actor and a previously saved actor. Commit two points to a Stress roll, confirm the chat breakdown and reload the sheet. Test cancellation, temporary loss, an exact success and a botch with one point remaining. Check chat visibility and actor updates with a second connected user.

Set Medium Wounds and Weary. Verify −4 on an Intelligence check and −2 with Enduring Constitution. Check the Fatigue test with ENC, then set Unconscious and verify that actions are blocked while a plain die remains available.

Equip Full Chain Mail (−6) at Strength +2. Verify ENC −4 on Quickness, Athletics and Fatigue tests, and zero penalty on a plain d10. Switch Mounted to Yes and verify ENC 0 with Load unchanged. Reload and verify the selection persists.

Combine a Strength bonus and penalty. Switch an Ability from Strength to Dexterity and check the source list. Toggle Sight for Keen Vision and confirm it resets on the next roll. Remove an item and repeat the check.

Use the d10 before each Characteristic to roll with its score. Verify that the d10 beside the section heading still defaults to a plain d10.

Roll from Characteristics and from an Ability with a specialty. Check the breakdown against the sheet. Test public, GM, blind and self rolls with a second connected user. Confirm that cancelling sends no message and that rolling leaves scores and XP unchanged.

Import a Tower Shield, Heavy Crossbow, Throwing Axe, Full Chain Mail and Half Lorica Segmentata. Check negative and fractional values after reloading. Compare the Heavy Crossbow's inapplicable Defense with the Throwing Axe's Defense of zero. Edit a copy and verify the source is unchanged.

Check player visibility in all five packs. Import Large for a Magus (+3) and a Grog (+1), Freeman/Freewoman for a Companion (0) and Green for a Grog (−1). Set a variable cost on a copy and verify it after reloading. Check the original pack entry remains unchanged.

Open Divination in the pack and check the final paragraph after the difficulty table. Compare a newly imported copy with an existing character item.

Check the four folder counts and player access. Drag one entry from each folder to a character, edit the copies, reload and verify that the source entries remain unchanged. The D10 should appear before the item image on every rollable row.

1. Open a test copy of a 0.1.1 world. Check all three roles and compare existing notes, Characteristics and Arts.
2. Create each type in the Items directory. Edit the image, name, specific fields and reference. Close, reopen and reload the world. Check blank and zero values, negative scores and fractional load.
3. Drop a directory item onto an actor. Edit the copy and confirm the original stays unchanged. Add another item from the actor and verify tab selection after editing.
4. Cancel removal once, then confirm. Check that other items and existing notes remain intact. Verify observer access cannot change data.
5. Compare a new item, a legacy bag and a custom icon. Use the pencil, change the description, then hover over the item name. Check that clearing the description removes the tooltip.
6. Add two abilities with the same name. Change Experience on one row, reopen both editors and reload the world. Check the correct copy changed, Score stayed fixed and an observer cannot edit Experience.

## Development

Run `python data/extract-gear.py "<rulebook PDF>"` to regenerate the equipment tables. Use `node data/build.mjs "<Foundry installation>/resources/app" "<fresh output folder>" weapons` and repeat with a separate folder and `armor`. The model test checks every table row against an independent transcription.

For Virtues and Flaws, run `python data/extract-vf.py "<rulebook PDF>"` and `python tests/vf-index.py "<rulebook PDF>"`. The latter checks names and starting pages against the printed index on page 267. The role rules in data/traits.mjs expand the extracted records. Build each pack with `node data/build.mjs "<Foundry installation>/resources/app" "<fresh output folder>" virtues` or change the final argument to `flaws`.

Run `python data/extract.py "<rulebook PDF>"` with pypdf to regenerate data/descriptions.json from the supplied English edition before building the pack. The extraction uses the printed page layout and headings of this particular PDF.

The authoring source is data/abilities.txt. In the workspace, run `node data/build.mjs "<Foundry installation>/resources/app" "<fresh output folder>"` to generate and reopen a LevelDB pack using Foundry’s classic-level dependency. Use a fresh folder to avoid mixing database files. Document IDs derive from the canonical names. Preserve existing IDs when renaming entries. Run `python tests/lists.py "<rulebook PDF>"` with pypdf to cross-check both printed lists.

The arm4-atelier directory contains the runtime package. items.mjs defines field metadata, summaries and placement. system.mjs registers models and sheets. record.hbs and item.hbs share sheet.css.

- With Node 24 and handlebars available, run `node tests/preview.mjs "<Foundry installation>/resources/app"` to check form bindings and generate Vorschau.html using the local Foundry icons. HANDLEBARS may point to a local Node package.
- With Playwright, Edge and a tmp directory, run `node tests/browser.mjs` for 22 character views and 18 item workflows.
- Run `node tests/models.mjs "<Foundry installation>/resources/app"` for manifest validation and item serialization using Foundry common classes. The test supplies the missing application context. Tested against 14.371 without launching a world.

[Foundry system development](https://foundryvtt.com/article/system-development/) · [ActorSheetV2](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.ActorSheetV2.html) · [ItemSheetV2](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.ItemSheetV2.html)

## Roadmap

Page numbers refer to Ars Magica – The Art of Magic, Fourth Edition. A visible field does not imply rule automation.

| Version | Scope | Acceptance criteria |
|---|---|---|
| 0.1.x | Character sheets, pp. 263–266 | Edit, save and check permissions for all three roles |
| 0.2.0 | Editable items, pp. 32–63, 102–106, 171–173, 263–266 | Check all nine types in a live world before starting compendia |
| 0.2.4 | Ability compendium | Check the 87 templates and live imports |
| 0.2.5 | Full ability descriptions | Preserve original IDs and check long entries, tables and page breaks |
| 0.2.6 | Virtues and Flaws | Verify role folders, social classes, statuses and variable costs |
| 0.2.7 | Weapons and Armor | Check all 61 entries against pp. 171–173 and verify imports |
| Later 0.2.x | Remaining compendia | Check coverage, stable IDs, sources and imports |
| 0.3.0 | Basic rolls, pp. 14–15, 51–52 | Verify dice, botches and Ability checks |
| 0.3.5 | Confidence, pp. 62 and 192 | Verify commitment, failure, botch and exact success |
| 0.3.6 | Rest and healing, pp. 177–180 | Check timed recovery, treatment and complications |
| 0.3.7 | Aging and Decrepitude, pp. 90, 180–182 | Verify winter checks, potion expiry, afflictions and death |
| 0.3.8 | Armor, Protection and Soak | Check equipment, adjustments and damage thresholds |
| 0.3.9 | Other Perils, p. 180 | Check environmental damage, fire, falls, poison, deprivation and illness |
| 0.3.x | Further core mechanics | Travel and other derived scores |
| 0.4.0 | Hermetic casting, pp. 68–77, 265 | Verify three casting methods, scores and Fatigue costs |
| 0.4.1 | Resistance, pp. 51, 53, 55, 71–73, 247 | Penetration, Parma Magica, magical and natural resistance |
| 0.4.2 | Auras and supernatural influences, pp. 37, 238–245 | Realm interactions, susceptibility, regiones, enchantments and True Faith |
| 0.4.3 | Raw vis and casting options, pp. 67, 70–78 | Stock, spending, mastery, multiple casting, speed, concentration, texts and targeting |
| 0.4.4 | Spell compendiums, pp. 107–160, 268–269 | 356 editable spells, ten Forms and 50 Technique folders |
| 0.4.5 | Targets and spell effects, pp. 70–74, 103–160, 177–180 | Recipient selection, checks, damage, healing, modifiers and duration |
| 0.4.6 | Spell profiles, pp. 107–160 | 184 spells with dedicated handling, repeated checks and an index for all 356 spells |
| 0.4.7 | Wizard’s Twilight and botches, pp. 74, 182–185 | Points, control, lasting effects, history and Final Twilight |
| 0.4.8 | Certámen, pp. 78–79 | Challenges, opposed rolls, saved advantage, Fatigue, concentration and victory spells |
| 0.4.9 | Enchanted items, pp. 80–91, 239 | Invested and lesser devices, talismans, potions, investigation and activation |
| 0.4.10 | Laboratory activities, pp. 80–82, 94–95, 103–105, 187 | Invention, learning, instruction, manuscripts, assistance and Vim extraction |
| 0.4.11 | Arcane experimentation, pp. 92–94 | Seasonal risks, extraordinary results, discoveries, disasters and reinvention |
| 0.4.12 | Longevity potions, pp. 89–91, 94, 181–182 | Personal formulas, vis, replacement, aging and Twilight |
| 0.4.13 | Familiars, pp. 94–100 | Familiar actors, seasonal bond, three cords, qualities, powers and re-tempering |
| 0.4.14 | Apprentices, pp. 94–95, 100–101, 186–187 | Search, admission, direct instruction, service, transfer and completion |
| 0.4.15 | Books & Arcane Studies, pp. 80, 188–191 | Libraries, reading, writing, copying, vis study, XP and Twilight |
| 0.4.16 | Advancement, pp. 45–46, 75, 185–191 | Story XP, practice, mastery, exposure, instruction and seasonal Magic Theory |
| 0.4.17 | Advanced laboratory work, pp. 82, 87–95 | Laboratory texts, combined enchantments, assistants and interruptions |
| 0.4.18 | Extended spell effects, pp. 107–160 | Conditional checks, recurring effects, item protection and storyguide prompts |
| 0.4.19 | Hermetic Magic review, pp. 64–79 | Similar spells, sustained casting, magical limits and Hermetic traits |
| 0.5.0 | Combat, pp. 161–192 | Play through a complete encounter including injuries and fatigue |
| 1.0.0 | Complete core rules | Audit every chapter, test migrations and publish player and storyguide documentation |

Later milestones also cover character creation and advancement, laboratory and familiars (80–101), healing and aging (174–192), saga (193–201), covenants (202–211), Mythic Europe (212–237), realms (238–245), bestiary (246–260) and applicable appendix material (261–262). Track each rule by source, inputs, outcome, exceptions, test and status.

