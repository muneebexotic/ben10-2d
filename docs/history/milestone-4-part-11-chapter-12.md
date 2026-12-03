# Milestone 4 part 11: Chapter 12, Nightfall (the finale)

Status: built on the branch `ccr-af330e44-fx3hxm`, not on main. It merges once the owner's franchise approval has been shown (see "Shipping" below).

## What it is

The fleet has come for the Lantern. The star at its heart is being drained, and the HUD counts the last hour down (`HOLD THEM hh:mm:ss`, faster in some stretches). The watch's **rally** pulses on a beat and stuns every fleet machine near Ben (the chapter's mechanic: fight on the beat). IRONCROWN, who swore the Vigil to Ben's side in Chapter 10, joins in the hangar and fights beside him to the end.

Sections, in order (checkpoints in brackets): the siege on the outer shell [cp-siege], the gates [cp-gates], the hangar [cp-hangar], THE RUN to the flagship [cp-run], the flagship's insides [cp-nightfall], its spine [cp-spine], then NIGHTFALL's three stages, each a hidden checkpoint [cp-siphon, cp-fall, cp-zenith].

## What was built

- **The fleet** (`entities/enemies/fleet/`): troopers (they line up a shot, then fire), seekers (fighters that strafe), breachers and the siphon lenses. Brains share `fleetEnv` (rally, IRONCROWN's shield, aim, brace, the boss's stage and pull) rather than holding references to each other.
- **The 3D world** (`scenes/level/nightfall/world/`): three.js draws the dimming star, the fleet overhead, the flagship and the colossus around the lane. A flat fallback (`FlatNightfallWorld`) covers a device without WebGL 2. The geometry helper `mergeAll` fixes a page error from merging indexed and non-indexed parts.
- **IRONCROWN at Ben's side** (`scenes/level/nightfall/ally/`): he follows Ben, swings at what's close (harder when Ben is an alien), raises a **shield wall** when a trooper lines up a shot, braces on a "BEHIND ME!" beat, gives a **shield vault** (land on his shield to be launched up a ledge), and forces the ship's doors while a wave comes from behind. When Ben's hit and his land on the same target within half a second it's a **TEAM-UP!** (a heavy shared blow). Three shots in his back knock him down for a moment.
- **NIGHTFALL** (`entities/bosses/nightfall/`, numbers in `config/nightfallBoss.ts`), one bar, three stages, none skipped (a stage can only be knocked to where the next starts):
  1. THE SIPHON: the armoured core over the hall, opened a shutter at a time by breaking the three siphon lenses; clamp arms that plant (their joints are weak points), an ankle-height sweep that IRONCROWN's shield blocks.
  2. THE FALL: on the colossus's back, three engine hearts that vent and stay open after, a swat across the back.
  3. ZENITH: face to face. CANNON (a lane at chest height: jump it), STOMP (a zone, then a shockwave each way), SIPHON (a tether drags Ben in: hit it to tear free, and the chest opens).
- **ZENITH** (`aliens/zenith/`, `config/aliens/zenith.ts`): an original giant the last stage lends Ben: night-blue skin mapped in gold star lines, brass plates, a glass chest over a burning core, a ring of light turning round its head. J is SUNFIST (jab, cross, a lunging haymaker), K tapped throws ORBIT (a ring that turns back and hits on both legs), K held charges NOVA (a beam from the core, harder the longer it charged). Its name slams in as a constellation. It's a story-only form (`storyForms()`): never on the dial between levels, never saved. The watch lends it with the timer frozen, puts Ben back in it if he reverts during the stage, and takes it back at the ending.
- **The ending**: the level's outro plays the Thousand's and IRONCROWN's lines. Cue `stop` freezes the hour at 00:00:01 (STOPPED) as the star brightens back; cue `green` hands ZENITH back. Then the results.
- **Seven cards** (82-88, original wrestler cards), one hidden on THE RUN.

## Playtest notes (headless, by the stage's rules)

The last stage was played by a driver that walks in, holds J on the tether and charges NOVA at the open chest (`?level=ch12&start=cp-zenith&god=1`). Headless Chromium runs the game at about a quarter speed, so timings below are game time.

- First pass: three grabs, the chest never opened. The tether's grab point sat halfway between ZENITH and the chest, beyond a punch. Moved it just in front of ZENITH toward the chest.
- Second pass: torn free once, then never again. Once ZENITH stood on the chest, the grab point's side flipped behind him. It now sits in front of him when he's that close (the boss's view of the player gained `facing`).
- Third pass: the grab ran out at 9 of 10 hits. Tearing free is now 8 hits over 3.6 s (holding J lands about 14).
- Final pass: three grabs, three open chests, about 20 hp off each (a full NOVA and a combo), 60 hp to down, then the ending through to the results with no page errors. The HUD reads STOPPED 00:00:01, ZENITH leaves the dial (13 to 12), the level completes.
- ZENITH first read no bigger than IRONCROWN. Forms can now be drawn bigger than their sheet (`FormDefinition.scale`); ZENITH is 1.5 with a 36x84 body, and the chest moved down to a giant's reach.

## How to test it

- `npm run dev`, then `/?level=ch12` (the dev server opens it whatever the save says). Start anywhere with `&start=<checkpoint>`; `&god=1` for no damage.
- The last stage: `/?level=ch12&start=cp-zenith`. Wait for the SIPHON (its tip: HIT THE TETHER TO TEAR FREE), hold J, then hold K and let go at the open chest.
- Tests: `tests/zenith.test.ts` (the form, its moves, it stays off the dial), `tests/nightfallRules.test.ts` (stages, floors, armour, telegraphs, the last stage's fit to ZENITH), the lent form in `tests/omnitrix.test.ts`.
- Bench: `ch12-siege`, `ch12-ship`, `ch12-zenith` in `scripts/bench/scenarios.mjs` and the autobench plan.

## Owner slots (left empty on purpose)

The game makes no new pictures or lines for the show's characters, so these wait for the owner: `CH12_OPEN_SLOT`, `CH12_GATE_SLOT`, `CH12_HANGAR_SLOT`, `CH12_RUN_SLOT`, `NF_INTRO_SLOT`, `NF_FALL_SLOT`, `NF_ZENITH_SLOT`, `CH12_OUTRO_BEFORE_SLOT`, `CH12_OUTRO_AFTER_SLOT` (lines), `CH12_CUTOUTS` (story cutouts), the boss's `hologram`, and the HD rigs for Ben, the family and the show's aliens in this chapter (`CH12_CAST`; they play their base sprites).

## Shipping

The chapter's own cast is original: NIGHTFALL, ZENITH, IRONCROWN, the fleet, the 3D world. But it is the finale of a game built on the show: Ben's base sprite plays it, ZENITH is a transformation of his watch, and the show's aliens are on the dial. The owner reports an approval from the franchise and will show it before the merge to main. Until then the chapter stays on its branch.

## Still open

- THE RUN is a fade, not a ride (IDEAS.md has the dropship ride).
- The chapter's achievements (team-ups, every lens, KAIJU for ZENITH's stage without a hit) aren't in yet.
- The full checks for the release (bench, `qa -- --fuzz`) are recorded in PROGRESS.md when they pass.
