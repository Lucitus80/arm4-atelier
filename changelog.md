# Changelog

This file tracks every released version of arm4-atelier, newest first. Add one entry for each release, including patch releases. The separate ars-magica-4e prototype has its own history.

## 0.4.10 — Laboratory Activities

- Added seasonal invention, variant calculations, readable copies and teacher-led training to Hermetic Arts. Finished spells enter the Grimoire without transferred mastery.
- Added private manuscript decoding, stress rolls for translation, author familiarity, retry progress, writing, copying and obscuring spells.
- Added laboratory assistance, interruptions, joint projects, applicable Virtues and Flaws, Magic aura extraction and a seasonal record.
- Corrected Rigid Magic to allow laboratory vis. Applied Inventive Genius, Creative Block and Haunted to relevant enchantment work.
- Added deterministic rule checks, browser coverage and Foundry model validation for learned spells.

## 0.4.9 — Enchanted Items

- Added preparation, seasonal investment, lesser devices, potion batches and personal lab texts to Equipment.
- Added material and size costs, form and effect bonuses, shared Arts, requisites, vis limits and talisman attunements.
- Added Intellego Vim investigation, trigger and user restrictions, daily uses, charges, recharging and permanent breakage.
- Connected item targeting and Penetration to Resist Magic and existing spell effects. Carried charms compete with personal resistance. Potions require normal resistance.
- Added offline preview coverage, deterministic rules tests and live-world checks.

## 0.4.8 — Certámen

- Added a persistent two-magus duel to Hermetic Arts with challenge history, agreed Arts, phantasms and Affinity selection.
- Added opposed stress rolls, matching vis expenditure, immediate weakening, saved margins and Fatigue updates on the affected sheet.
- Added external distractions, surrender, resumed duels, botch rulings and a one-use victory spell after collapse. Form resistance remains when Parma is bypassed.
- Added an offline practice opponent, browser checks and deterministic duel tests. The operator needs edit rights on both world actors.

## 0.4.7 — Wizard’s Twilight and magical botches

- Added the Twilight counter, episode history and pending decisions to Hermetic Arts without replacing existing notes.
- Added casting botch severity and consequences, automatic checks for multiple botches with existing points, manual exposures, delayed control, aura intensity and both effect tables.
- Added Art and Ability advancement, writing limits, lasting marks, deficiencies, Clumsy Magic, afflictions, Vim thresholds, longevity milestones and Final Twilight.
- Added an English guide and tests for the printed example, ties, repeat rolls, XP, permanent consequences and the offline preview.

## 0.4.6 — Extended spell effects

- Configured [Lucitus80/arm4-atelier](https://github.com/Lucitus80/arm4-atelier) as the default GitHub release destination.
- Added a GitHub release workflow, a standalone Foundry installer, stable manifest links and a private HTTPS build. See the [release guide](RELEASE.md).

- Expanded dedicated handling from 47 to 184 core spells. This includes the 25 former standalone resistance presets. The [spell index](Spell-effects.md) lists all 356 entries and identifies the 172 requiring manual adjudication.
- Added conditional and repeated checks for entanglement, drowning, shock, transformations, disease, confusion, fear, memory, poisons, fire and other hazards. Added separate direct-hit and secondary outcomes.
- Linked effects to derived Characteristics, movement, swimming, botch dice, silent casting, recovery and temporary suppression. Added active spell selection for dispels and level comparisons for wards and Vim magic.
- Added circumstance, Personality Trait and spell-specific inputs. The acting sheet records follow-up checks. Cross-character updates, combat and narrative decisions still require table coordination.
- Extended the offline preview and verified all listed profile variants with deterministic dice. Added browser coverage for casting and repeating a Finesse check.

## 0.4.5 — Spell targets and effects

- Added Foundry target selection, range and area checks, aiming modifiers per recipient, Ring checks and separate hits for multiple casting. Learned General spell levels stay fixed.
- Added effect resolution to Resist Magic with separate defenses per character, duplicate hit protection and manual overrides.
- Added 47 spell profiles and 25 additional natural resistance presets. The other 284 spells use their descriptions and manual adjudication.
- Added Spell Effects for recurring checks, timed modifiers, temporary healing and manual expiry events.
- Updated the offline preview and added automated checks for targeting, resolution and expiry.

## 0.4.4 — Core spell compendiums

- Added 356 editable English spells in ten Form packs with five Technique folders each. Checked all titles against both spell index pages.
- Preserved full descriptions, printed spell parameters and source pages. Added structured values for casting, extensions, requisites, rituals, targeting, foci and resistance reminders.
- Added Extended Target for alternate target categories and expanded the spell description editor.
- Included the complete grouped spell picker in the standalone preview.

## 0.4.3 — Raw vis and spellcasting options

- Added per-Art vis accounts, unit conversion, matching and combined limits, physical contact confirmation and spending on failed attempts.
- Added boosts, extended ranges and durations, ritual costs, revised stress and botch pools, Extra Care and mastery from spell XP.
- Added multiple casting, separate targeting and resistance results, fast defenses, recognition, concentration, casting from a text and related Virtues and Flaws.
- Added a two-column casting dialog on larger screens and updated the standalone preview.

## 0.4.2 — Auras and supernatural influences

- Added local aura and regio settings to all characters. Applied the sixteen realm interactions to casting, resistance, selected Exceptional Talents and stress botch pools.
- Added susceptibility checks on entry, regio perception and accidental crossing, plus extra risk for vis in non-Magic regiones.
- Added a power level preview and separate enchantment bonuses on weapons and armor. Worn magical Protection affects Soak.
- Added True Faith and relic checks, encounter immunity and miracle handling under Resist Magic.

## 0.4.1 — Magic Resistance, Parma Magica and Penetration

- Added Penetration to successful casts and recent spell selection to Resist Magic on all three sheets.
- Added a persistent Parma ritual with designated guests, suppression, resumption and manual expiry. Each guest confirms range independently.
- Added stress checks for magical and natural resistance, primary Form, base Might, protective and adverse traits, voluntary suppression and detection-only Intellego results.
- Reported opposed ties for storyguide adjudication. Individual spell effects remain manual.

## 0.4.0 — Hermetic casting

- Added base casting totals and spontaneous magic to Hermetic Arts. Enabled formulaic and ritual casting from a Magus's Grimoire.
- Applied Art limits, remaining condition penalties, Encumbrance, voice, gestures, spell focus and ritual Concentration. Added manual aura and additional modifiers.
- Added chat breakdowns, automatic Fatigue and Confidence updates, ritual time and vis estimates. Resistance and individual effects remain with the storyguide.
- Deferred travel and the remaining 0.3.x work while developing magic.

## 0.3.9 — Other Perils

- Added environmental damage, fire exposure and falls with surface, Athletics and armor adjustments. Apply Body loss and report fatal injuries for review.
- Added poison outcomes by margin and botch, Stamina checks for deprivation and illness, and disease recovery. Ordinary rest preserves illness-related Fatigue.
- Show continuing fire and illness on the sheet. Post rolls and resulting Body and Fatigue changes to chat. Timing and additional narrative effects remain with the storyguide.

## 0.3.8 — Armor, Protection and Soak

- Added Protection and Soak totals to all three roles with a breakdown on Equipment. Worn suits protect, carried suits add Load and multiple equipped suits trigger a warning.
- Added reinforcement, cuirass and helmet settings. Applied head protection modifiers to Perception checks and adjusted Load for armor changes.
- Added Tough, custom Soak modifiers and situational effects. Compare damage against full, half or no armor and share the result without changing Body levels.

## 0.3.7 — Aging and Decrepitude

- Added winter and exceptional aging checks, effective age, social class, longevity potion modifiers and expiry, and a second check for Age Quickly.
- Added persistent afflictions and pending decisions. Select applicable penalties during checks. Crippling afflictions prevent affected actions. Ten Decrepitude marks death from old age without deleting the character.
- Queued aging rolls from wound complications and coma recovery. Added manual affliction entry and corrections.

## 0.3.6 — Rest and healing

- Added Rest & Healing to Condition on all three sheets. Record rest in minutes or after a meal and sleep. Apply partial days of wound care across the stages of a single recovery roll.
- Added Chirurgy, Medicine, self-treatment, stabilization, sunrise and sunset checks, and the Catastrophe table. Chat reports consequences that require storyguide action.
- Saved recovery progress in actor flags. Manual changes reset the affected track. Character and item export fields remain unchanged.

## 0.3.5 — Confidence

- New actors start with three permanent and three available Confidence points. Existing values remain intact.
- Commit available points to Stress checks. Resolve temporary losses, permanent botch losses and the extra simple die for exact successes. Show the balance in chat and save changes to the actor.
- Open checks flag manual resolution when the outcome depends on a later comparison. Restore temporarily lost points manually under Personal Scores.

## 0.3.4 — Wound and Fatigue penalties

- Added cumulative Body and Fatigue level penalties to active checks, including Fatigue tests. The sheet summarizes both tracks and chat shows their contributions.
- Applied Enduring Constitution to each penalty and added an effort toggle for checks exempt from wound penalties.
- Blocked active checks while Incapacitated or Unconscious. Plain dice and Reputation recognition remain available. Condition levels are still set manually.

## 0.3.3 — Load and Encumbrance

- Calculate carried Load and ENC on Character and Equipment, including quantities, fractional loads, Strength adjustments and the mounted exception.
- Added Carried as an alternative to equipping weapons and armor. Check the carry state of existing items after updating.
- Apply ENC once to Quickness and common movement checks. Added a movement override and a noncombat Fatigue test. Results show the penalty in chat.

## 0.3.2 — Virtue and Flaw roll modifiers

- Apply signed identifiers in Benefit and Consequence to Characteristic checks and named Ability, Personality Trait and Reputation rolls. Show each source in the dialog and result.
- Added per-roll situational checkboxes and Chosen Option support for Characteristic adjustments.
- Updated 22 Virtue and Flaw entries across eligible roles. Existing actor items and base scores remain unchanged.

## 0.3.1 — Direct Characteristic rolls

- Added a d10 before each of the eight Characteristics on all three sheets. The dialog shows the selected Characteristic and its score. The general d10 still defaults to an unmodified roll.

## 0.3.0 — Basic dice and checks

- Added general d10 rolls and Characteristic checks to every role. Simple, Quality and Stress dice support chained doublings, configurable botch pools and multiple botches.
- Enabled Ability, Personality Trait and Reputation rolls. Added optional Ease Factors, modifiers, Ability specialties and untrained Talent and Skill checks.
- Added chat results with individual dice and modifiers, and a standalone preview using the same rules. Weapon and spell rolls remain disabled.

## 0.2.8 — Character sheet cleanup

- Removed the duplicate Personality Traits text area for all three roles. The item list remains editable. Existing free text stays in the actor data.

## 0.2.7 — Weapons and Armor

- Added 41 weapon entries in ten categories from the core tables on pp. 172–173, including shields, paired weapons and table footnotes.
- Added 20 armor variants grouped by Hauberk, Half and Full, with the printed Protection, Load, expense and applicable Perception modifiers from p. 171.
- Added both packs to the offline Equipment preview. Weapon editors distinguish inapplicable Defense and Minimum Strength from zero.
- Checked the extracted statistics against a separate transcription of the printed tables and validated the new Foundry documents and folders.

## 0.2.6 — Virtues and Flaws

- Added two English compendia with 161 Virtue and 140 Flaw entries from the core rulebook, including printed cost variants, tables, page references and related house text.
- Organized both packs by Magus, Companion and Grog. Added Hermetic, Social Class and Status folders where applicable. Shared entries are available separately in each relevant role.
- Preserved zero-point options and left variable values open for editing. No automatic application of costs or effects.
- Added role-specific preview lists, enlarged description fields and checked the index, documents, folder structure and database contents.

## 0.2.5 — Full ability descriptions

- Replaced the 87 compendium summaries with the corresponding English text from the supplied Fourth Edition PDF. Preserved specialties, examples, tables and references where present.
- Increased the size of Description & Notes on Ability sheets. The preview uses the same descriptions as the pack.
- Kept all pack IDs and other item fields unchanged. Existing world and character copies are left intact.

## 0.2.4 — Core ability compendium

- Added the Abilities — Core Rulebook Item pack with 87 templates, stable IDs, English summaries, categories and printed page references. The four folders separate Talents, Skills, Knowledges and Exceptional Abilities.
- Moved the disabled D10 to the beginning of each rollable row, before the item image.
- Added a standalone preview picker, source-list comparison, LevelDB readback checks and Foundry document validation.

## 0.2.3 — Roll icons

- Added a disabled grey D10 button using `icons/svg/d10-grey.svg` to Ability, Spell, Weapon, Personality Trait and Reputation rows. Existing item artwork and editing controls are unchanged.
- Updated the preview and tested icon placement and disabled state across all nine item types. No rolls or chat messages are generated.

## 0.2.2 — Ability rows and planned modifiers

- Added dedicated Score and Experience fields to each character ability row. Score is read-only on the row. Experience updates the existing embedded ability and accepts a non-negative integer or a blank value.
- Added optional modifier examples under Benefit and Consequence. Documented identifiers for all eight Characteristics in the README. No modifiers or advancement rules are applied yet.
- Updated the offline preview and added tests for editing Experience, permissions, invalid values and preserving modifier text.

## 0.2.1 — Item icons and editing

- Assigned Foundry defaults for Spell (daze), Weapon (sword), Armor (shield), Ability (book), Virtue (upgrade) and Flaw (downgrade). Equipment, Reputation and Personality Trait retain the bag.
- Display the new defaults for legacy bag icons without a database migration. Custom artwork takes precedence.
- Added an icon and a pencil button to character item rows. The pencil is available to editors. Clicking the name still opens the sheet.
- Hovering over an item name, icon or summary shows its plain-text Description & Notes when present.

## 0.2.0 — Editable items

- Added nine Foundry Item types with dedicated fields and an English editor for each type. All support name, icon, source book, page and notes.
- Added Ability, Virtue and Flaw to Abilities. Added Weapon, Armor and Equipment to Equipment. Added Reputation and Personality Trait to Character. Spells appear in the Magus Grimoire and under Abilities for other roles.
- Added character actions for creating items, opening an existing sheet and confirming removal. Item summaries reflect the entered values.
- Kept 0.1.1 character fields and notes intact. No automatic conversion of free text.
- Added temporary item editing to the offline preview and validation tests for the manifest, data models and forms.
- Deferred compendia until the item workflows have been tested in a live world. No new rolls or rules automation.

## 0.1.1 — English parchment sheets

- Switched interface labels and sample data to English and aligned terms with the Fourth Edition character sheets.
- Reworked the layout using the Rabenstein sheet as a visual reference. Added parchment, an irregular border, a name ribbon, decorative headings and ruled notes.
- Added the supplied golden emblem while retaining a separate editable actor portrait.
- Fixed clipping in narrow windows and added full-page width checks. Kept the actor schema and system ID unchanged.

## 0.1.0 — Initial character sheets

- Introduced the standalone arm4-atelier game system for Foundry VTT 14 with German character sheets for Magus, Companion and Grog.
- Added identity, eight Characteristics with specialties, Body and Fatigue levels, Confidence, Size, Decrepitude and notes.
- Added five Techniques and ten Forms with scores and experience for Magi, plus a Grimoire notes page.
- Added responsive navigation and a standalone preview with three sample characters. Items and rolls were outside this release.
