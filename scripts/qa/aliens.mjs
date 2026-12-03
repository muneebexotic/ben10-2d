// The alien pass (npm run qa -- --parts=aliens): every form through every move, in Training and at
// checkpoints of every chapter, failing on page errors, a move that has no effect, a stuck state, leaked
// listeners, held sounds or projectiles, a long hit-stop, and Ben and the watch disagreeing about his form.
//
//   demos     every ALIEN FILES demo (one per line of each alien's moves) played by its bot in Training:
//             the move must report itself (the level's ability notes), and Ben must be free afterwards
//   changes   each form mid-move (holding J, holding K, in the air, Up+K, Down) swapped, timed out, broken
//             and killed: the next form starts clean (visible, solid, gravity on, nothing held)
//   races     the wind-up races fixed in the alien pass (a cutscene, a story revert, a roll during it)
//   chapters  a few checkpoints of every chapter: each alien on the dial does each move there
//   touch     (touch sizes only) real multi-touch: each form's J and K held, the stick-up and stick-down
//             variants, a jump in the air, and Gwen's button never taking a press meant for ATTACK or SPECIAL
//
// Each section reports like a fuzz run: { name, failures, note }.

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** What each demo (ALIEN FILES, one per line of the alien's `moves`) must report, one of these at least. Empty: a passive (checked by `checks`). */
const EXPECT = {
  heatblast: [['fireball'], ['burst'], ['rocket']],
  fourarms: [['punch', 'haymaker', 'clap'], ['slam', 'meteor'], ['grab', 'throw']],
  xlr8: [['strike', 'kick'], ['dash'], []],
  wildmutt: [['claw', 'rake'], ['pounce'], [], ['climb', 'vault', 'wallJump'], []],
  stinkfly: [['fly'], ['fly'], ['slime'], ['stink']],
  upgrade: [['laser', 'laserTriple'], ['merge'], ['merge'], ['merge'], ['merge']],
  diamondhead: [['shard', 'shardFan'], ['shield'], ['shield'], ['platform'], []],
  ghostfreak: [['lash', 'lashLong'], ['phase'], ['phase'], [], ['swap', 'swapStrike']],
  greymatter: [['bite', 'chomp'], ['analyze', 'analyzeMiss'], ['analyze', 'analyzeMiss'], [], ['swap', 'swapStrike']],
  ripjaws: [['bite', 'chomp'], ['whip'], ['ripDash'], [], [], ['swap', 'swapStrike']],
  ricochet: [['bash', 'shellSlam'], ['curl'], ['curl'], ['curl'], ['spinBoost', 'shellDrop'], ['swap', 'swapStrike']],
  bramble: [['lash', 'snag'], ['snag'], ['seed'], ['swing'], ['root'], ['swap', 'swapStrike']],
};

/** Passive moves: what the demo must show instead of a note (checked on samples taken through the loop). */
const PASSIVE = {
  'xlr8-2': (s) => s.some((x) => x.onWater) || 'never ran on the water',
  // His cap (115 px/s) plus one 60 Hz frame of his gravity is what he really sinks at (ReferenceIntegration.fallCap).
  'ghostfreak-3': (s) => s.every((x) => x.grounded || x.vy <= 140) || `fell faster than his slow sink (${Math.max(...s.map((x) => x.vy))} px/s)`,
  'greymatter-3': (s) => s.some((x) => x.bodyH <= 12) || 'never had his one-tile body',
  'ripjaws-3': (s) => s.some((x) => x.swimming) || 'never swam',
};

/** The level's notes and hits, from the moment this is installed (wraps the scene's own handlers). */
async function hookLevel(page) {
  await page.evaluate(() => {
    const lvl = window.__level;
    const q = (window.__qaAliens = { notes: [], timed: [], hits: 0, blocked: 0 });
    if (lvl.__qaHooked) return;
    lvl.__qaHooked = true;
    const onAbility = lvl.onAbility.bind(lvl);
    lvl.onAbility = (a) => {
      window.__qaAliens.notes.push(a);
      window.__qaAliens.timed?.push(`${Math.round(window.__level?.demo?.t ?? -1)}:${a}`);
      onAbility(a);
    };
    const onTargetHit = lvl.onTargetHit.bind(lvl);
    lvl.onTargetHit = (t, r, h) => {
      if (r === 'hit' || r === 'killed') window.__qaAliens.hits++;
      if (r === 'blocked') window.__qaAliens.blocked++;
      onTargetHit(t, r, h);
    };
    void q;
  });
}

/** Everything about Ben that a form change must leave clean, plus the leak counters. */
const SNAPSHOT = () => {
  const lvl = window.__level;
  const p = lvl.player;
  const a = p.abilities;
  const o = lvl.omni.omnitrix;
  let shots = 0;
  lvl.projectiles.forEachActive('player', () => shots++);
  return {
    form: p.form.id,
    watch: o.state === 'active' ? o.activeAlienId : 'ben',
    state: o.state,
    dead: p.dead,
    x: p.x,
    y: p.y,
    vy: p.vy,
    grounded: p.grounded,
    swimming: p.swimming,
    onWater: p.onWater,
    bodyW: p.body.width,
    bodyH: p.body.height,
    wantW: p.form.body?.width ?? 10,
    wantH: p.form.body?.height ?? 22,
    gravityOn: p.body.allowGravity,
    visible: p.visual.sprite.visible,
    alpha: p.visual.sprite.alpha,
    // The hurt blink (invulnerable, not a won fight's quiet kind) flickers the alpha on purpose.
    blinking: p.now < p.invulnUntil && p.now >= p.quietUntil,
    animRate: p.visual.sprite.anims.timeScale,
    locked: a.locksMovement?.() ?? false,
    phased: a.phased?.() ?? false,
    rolling: a.rolling?.() ?? false,
    swinging: a.swinging?.() ?? false,
    // Bramble rooted into a shrub (he stays until he moves).
    rooted: a.hidden?.() ?? false,
    transformHeld: p.transformHeld === true,
    controls: p.controlsEnabled,
    zoom: lvl.cameras.main.zoom,
    shots,
    bus: window.__bus.listenerTotal(),
    held: window.__qaAudio?.held() ?? 0,
    frozenMs: window.__freezeWatch?.max ?? 0,
    inSolid: !p.dead && lvl.world.isSolid(p.x, p.y - 4) && lvl.world.isSolid(p.x, p.y - 14),
  };
};

async function snap(page) {
  return page.evaluate(SNAPSHOT);
}

/** States a form holds on its own until asked (curled up: K uncurls; on a vine: Jump lets go; rooted: a step), then the snapshot again. */
async function letGo(s, st) {
  if (!st.rolling && !st.swinging && !st.rooted) return st;
  await s.page.keyboard.press(st.rolling ? 'k' : st.swinging ? 'Space' : 'ArrowRight');
  await waitGame(s.page, 900);
  return snap(s.page);
}

/** Problems with Ben's state once a form has settled (nothing pressed for a while). */
function settledProblems(st, where) {
  const out = [];
  if (st.dead) return out;
  if (st.form !== st.watch && !(st.form === 'ben' && st.state !== 'active')) out.push(`${where}: Ben is ${st.form} but the watch says ${st.watch} (${st.state})`);
  if (!st.visible) out.push(`${where}: Ben is hidden`);
  if (st.form !== 'ghostfreak' && !st.blinking && st.alpha < 0.99) out.push(`${where}: Ben is faded (${st.alpha.toFixed(2)})`);
  if (!st.rolling && Math.abs(st.animRate - 1) > 0.01) out.push(`${where}: animation still at x${st.animRate.toFixed(2)}`);
  if (st.bodyW !== st.wantW || st.bodyH !== st.wantH) out.push(`${where}: body ${st.bodyW}x${st.bodyH}, ${st.form} needs ${st.wantW}x${st.wantH}`);
  if (!st.gravityOn && !st.swimming) out.push(`${where}: gravity off out of the water`);
  if (st.locked && !st.rolling && !st.swinging && !st.rooted) out.push(`${where}: movement still locked`);
  if (st.phased) out.push(`${where}: still phased`);
  if (st.transformHeld) out.push(`${where}: still held by the wind-up`);
  if (!st.controls) out.push(`${where}: controls off`);
  if (st.inSolid) out.push(`${where}: inside solid ground`);
  if (st.frozenMs > 1500) out.push(`${where}: world frozen for ${(st.frozenMs / 1000).toFixed(1)} s`);
  return out;
}

/** Counts Web Audio sources nobody scheduled a stop() for (held loops: XLR8's wind, Heatblast's hum). */
const AUDIO_TRACKER = `(() => {
  const live = new Set();
  window.__qaAudio = { held: () => [...live].filter((n) => !n.__qaStopped).length };
  for (const proto of [window.AudioScheduledSourceNode?.prototype, window.AudioBufferSourceNode?.prototype]) {
    if (!proto || !Object.prototype.hasOwnProperty.call(proto, 'start')) continue;
    const start = proto.start;
    proto.start = function (...a) { if (!live.has(this)) { live.add(this); this.addEventListener('ended', () => live.delete(this)); } return start.apply(this, a); };
    const stop = proto.stop;
    if (stop) proto.stop = function (...a) { this.__qaStopped = true; return stop.apply(this, a); };
  }
})();`;

/** Waits `ms` of gameplay time (headless Chromium runs the game slower than real time). */
async function waitGame(page, ms, cap = 60000) {
  const start = await page.evaluate(() => window.__level.gameNow);
  const end = Date.now() + cap;
  while (Date.now() < end) {
    await sleep(120);
    const now = await page.evaluate(() => window.__level?.gameNow ?? 0).catch(() => 0);
    if (now - start >= ms || now < start) return;
  }
}

/** The rest at the end of every demo loop (DEMO.restMs in config/alienFiles.ts). */
const DEMO_REST_MS = 700;

/** Waits until `fn` (run in the page) is true, or `cap` ms. */
async function waitUntil(page, fn, cap = 8000) {
  const end = Date.now() + cap;
  while (Date.now() < end) {
    if (await page.evaluate(fn).catch(() => false)) return true;
    await sleep(20);
  }
  return false;
}

/** Waits until the demo bot's loop clock reaches `t` (or the loop starts over). */
async function waitDemo(page, t, cap = 60000) {
  const end = Date.now() + cap;
  let last = -Infinity;
  while (Date.now() < end) {
    await sleep(60);
    const now = await page.evaluate(() => window.__level?.demo?.t ?? null).catch(() => null);
    if (now === null || now >= t || now < last) return;
    last = now;
  }
}

async function startLevel(s, data) {
  await s.page.evaluate(async (d) => {
    if (window.__prepare) await window.__prepare(d.levelId);
    const m = window.__game.scene;
    for (const k of ['GameOver', 'Pause', 'ChapterComplete']) if (m.isActive(k)) m.stop(k);
    const lvl = m.getScene('Level');
    window.__level = null;
    if (lvl.sys.isActive() || lvl.sys.isPaused()) lvl.scene.start('Level', d);
    else m.start('Level', d);
  }, data);
  await s.page.waitForFunction(() => window.__level?.sys?.isActive() && window.__level.player, undefined, { timeout: 60000 });
  await hookLevel(s.page);
}

// ------------------------------------------------------------------ demos

async function demos(s, only, args) {
  const results = [];
  const list = await s.page.evaluate(() => window.__qaDemoList);
  for (const [alienId, count] of list) {
    if (only && !only.includes(alienId)) continue;
    for (let move = 0; move < count; move++) {
      const name = `aliens-demo-${alienId}-${move}`;
      const failures = [];
      s.where = name;
      // The demo's camera window, in game pixels: the whole screen.
      const { w, h } = await s.page.evaluate(() => ({ w: window.__game.scale.width, h: window.__game.scale.height }));
      await startLevel(s, { levelId: 'training', demo: { alienId, move, viewport: { x: 0, y: 0, w, h } } });
      const loopMs = await s.page.evaluate(([a, m]) => window.__qaDemoLoop(a, m), [alienId, move]);
      await s.page.evaluate(() => {
        window.__qaAliens.notes.length = 0;
        window.__qaAliens.timed.length = 0;
        window.__qaSamples = [];
        window.__qaSampler = setInterval(() => {
          const p = window.__level?.player;
          const l = window.__level;
          if (p) window.__qaSamples.push({ onWater: p.onWater, swimming: p.swimming, grounded: p.grounded, vy: Math.round(p.vy), bodyH: p.body.height, trace: `t${Math.round(l.demo?.t ?? -1)} ${p.form.id} ${(p.x / 16).toFixed(1)},${(p.y / 16).toFixed(2)}${p.grounded ? 'g' : ''}` });
        }, 40);
      });
      const errorsBefore = s.errors.length;
      // One loop on the bot's own clock (real time: slow motion and hit-stops don't slow it), stopped in its rest.
      await waitDemo(s.page, loopMs - DEMO_REST_MS + 250);
      const got = await s.page.evaluate(() => {
        clearInterval(window.__qaSampler);
        return { notes: window.__qaAliens.notes.slice(), hits: window.__qaAliens.hits, samples: window.__qaSamples };
      });
      const want = EXPECT[alienId]?.[move];
      if (want === undefined) failures.push(`no expectation for this demo (add it to EXPECT in scripts/qa/aliens.mjs)`);
      else if (want.length > 0 && !want.some((n) => got.notes.includes(n))) failures.push(`the move never fired (expected ${want.join(' or ')}, got ${[...new Set(got.notes)].join(',') || 'nothing'})`);
      const passive = PASSIVE[`${alienId}-${move}`];
      if (passive) {
        const ok = passive(got.samples);
        if (ok !== true) failures.push(ok);
      }
      // Take the bot off and let everything settle: Ben must be free.
      await s.page.evaluate(() => {
        const lvl = window.__level;
        lvl.demo = null;
        lvl.inputMap.reset();
      });
      await waitGame(s.page, 1600);
      let st = await snap(s.page);
      st = await letGo(s, st);
      failures.push(...settledProblems(st, 'after the demo'));
      if (s.errors.length > errorsBefore) failures.push(`page errors: ${s.errors.slice(errorsBefore).map((e) => e.error).join(' | ')}`);
      if (failures.length && args.debug) {
        console.log(`    ${name}: ${await s.page.evaluate(() => window.__qaAliens.timed.join(' '))}`);
        console.log(`    trace: ${got.samples.filter((_, i) => i % 3 === 0).map((x) => x.trace).join(' | ')}`);
      }
      results.push({ name, failures, note: `notes ${[...new Set(got.notes)].join(',') || '-'}` });
    }
  }
  return results;
}

// ------------------------------------------------------------------ form changes mid-move

/** Keys held for each mid-move (keyboard), and whether it starts with a jump. */
const MID_MOVES = [
  { name: 'holdJ', keys: ['j'] },
  { name: 'holdK', keys: ['k'] },
  { name: 'upK', keys: ['ArrowUp', 'k'] },
  { name: 'air', keys: ['Space'], air: true },
  { name: 'airK', keys: ['k'], air: true },
  { name: 'down', keys: ['ArrowDown'] },
];
const CHANGES = ['swap', 'timeout', 'damage', 'death'];

async function changeForm(s, how, alienId, other) {
  await s.page.evaluate(
    ([how, other]) => {
      const lvl = window.__level;
      const p = lvl.player;
      if (how === 'swap') lvl.omni.forceInto(other);
      else if (how === 'timeout') lvl.omni.drain(1e9);
      else if (how === 'damage') {
        p.invulnUntil = 0;
        lvl.onPlayerHurt(p.takeDamage(p.formHp + 1, p.x + 10));
      } else if (how === 'death') {
        p.invulnUntil = 0;
        if (p.isAlien) lvl.onPlayerHurt(p.takeDamage(p.formHp + 1, p.x + 10));
        p.invulnUntil = 0;
        lvl.onPlayerHurt(p.takeDamage(99, p.x + 10));
      }
    },
    [how, other],
  );
  void alienId;
}

async function changes(s, only, aliens, args) {
  const results = [];
  await startLevel(s, { levelId: 'training' });
  await sleep(1500);
  await s.skip(2);
  const base = await snap(s.page);
  const baseBus = base.bus;
  for (const alienId of aliens) {
    if (only && !only.includes(alienId)) continue;
    const failures = [];
    const name = `aliens-changes-${alienId}`;
    s.where = name;
    const errorsBefore = s.errors.length;
    let combos = 0;
    // Each mid-move meets one change in turn (every form gets all four); --alien-full tries every pair.
    const ai = aliens.indexOf(alienId);
    for (let mi = 0; mi < MID_MOVES.length; mi++) {
      for (const how of args['alien-full'] ? CHANGES : [CHANGES[(mi + ai) % CHANGES.length]]) {
        const mid = MID_MOVES[mi];
        const other = aliens.find((a) => a !== alienId && a !== 'ghostfreak') ?? 'heatblast';
        // A clean start: human, the watch ready, on the arena floor at the start.
        await s.page.evaluate((id) => {
          const lvl = window.__level;
          const p = lvl.player;
          if (p.dead) return;
          lvl.inputMap.reset();
          if (lvl.omni.omnitrix.state === 'active') lvl.omni.forceRevert('forced');
          lvl.omni.recharge();
          p.heal(99);
          lvl.benchTeleport(36 * 16 + 8, 24 * 16);
          lvl.omni.forceInto(id);
        }, alienId);
        await waitGame(s.page, 700);
        if (mid.air) {
          await s.page.keyboard.down('Space');
          await waitGame(s.page, 120);
          await s.page.keyboard.up('Space');
          await waitGame(s.page, 120);
        }
        for (const k of mid.keys) await s.page.keyboard.down(k);
        await waitGame(s.page, 350);
        await changeForm(s, how, alienId, other);
        await waitGame(s.page, 250);
        for (const k of mid.keys) await s.page.keyboard.up(k);
        // Long enough for a revert, a hesitation (Ghostfreak's) or a respawn to finish.
        await waitGame(s.page, how === 'death' ? 2600 : how === 'timeout' ? 2400 : 1400);
        let st = await snap(s.page);
        st = await letGo(s, st);
        const where = `${mid.name} then ${how}`;
        failures.push(...settledProblems(st, where));
        if (Math.abs(st.zoom - 1) > 0.02 && !(await s.page.evaluate(() => window.__level.cinematic))) failures.push(`${where}: camera zoom stuck at ${st.zoom.toFixed(2)}`);
        combos++;
      }
    }
    // Leaks over the whole run: nothing held, every shot gone, no listeners piling up.
    await s.page.evaluate(() => {
      const lvl = window.__level;
      if (lvl.omni.omnitrix.state === 'active') lvl.omni.forceRevert('forced');
    });
    await waitGame(s.page, 3500);
    const end = await snap(s.page);
    if (end.held > base.held) failures.push(`${end.held - base.held} held sound(s) left playing as human Ben`);
    if (end.shots > 0) failures.push(`${end.shots} of his shots still in flight after 3.5 s`);
    if (end.bus > baseBus) failures.push(`event listeners grew from ${baseBus} to ${end.bus}`);
    if (s.errors.length > errorsBefore) failures.push(`page errors: ${[...new Set(s.errors.slice(errorsBefore).map((e) => e.error))].join(' | ')}`);
    results.push({ name, failures: [...new Set(failures)], note: `${combos} changes` });
  }
  return results;
}

// ------------------------------------------------------------------ wind-up races

async function races(s) {
  const failures = [];
  const name = 'aliens-races';
  s.where = name;
  await startLevel(s, { levelId: 'training' });
  await sleep(1500);
  await s.skip(2);
  const reset = () =>
    s.page.evaluate(() => {
      const lvl = window.__level;
      lvl.player.controlsEnabled = true;
      if (lvl.omni.omnitrix.state === 'active') lvl.omni.forceRevert('forced');
      lvl.omni.recharge();
      lvl.omni.omnitrix.select('heatblast');
    });
  const pressT = async () => {
    await s.page.keyboard.press('t');
    await sleep(40);
  };
  // A cutscene starts during the wind-up: it keeps Ben.
  await reset();
  await waitGame(s.page, 1500);
  await pressT();
  await s.page.evaluate(() => (window.__level.player.controlsEnabled = false));
  await waitGame(s.page, 1200);
  let st = await snap(s.page);
  if (st.controls) failures.push('a cutscene that started during the wind-up lost its hold on Ben');
  if (st.form !== st.watch) failures.push(`cutscene during the wind-up: Ben ${st.form}, watch ${st.watch}`);
  // The story reverts him during the wind-up: he stays Ben, the watch recharges.
  await reset();
  await waitGame(s.page, 1500);
  await pressT();
  await s.page.evaluate(() => window.__level.omni.forceRevert('forced'));
  await waitGame(s.page, 1200);
  st = await snap(s.page);
  if (st.form !== 'ben') failures.push(`a revert during the wind-up left Ben as ${st.form} with the watch ${st.state}`);
  // A roll during the wind-up: he becomes what the watch says.
  await reset();
  await waitGame(s.page, 1500);
  await pressT();
  await s.page.evaluate(() => window.__level.omni.forceInto('fourarms'));
  await waitGame(s.page, 1200);
  st = await snap(s.page);
  if (st.form !== st.watch) failures.push(`a roll during the wind-up: Ben ${st.form}, watch ${st.watch}`);
  await reset();
  return [{ name, failures, note: 'cutscene, revert and roll during the wind-up' }];
}

// ------------------------------------------------------------------ chapters

/** A few checkpoints per chapter: the start, one along the way and the boss. */
async function checkpointsFor(s, level) {
  await startLevel(s, { levelId: level });
  const ids = await s.page.evaluate(() => window.__level.level.entities.filter((e) => e.type === 'checkpoint').map((e) => e.id));
  const picks = [null, ids[Math.floor(ids.length / 2)], ids[ids.length - 1]];
  return [...new Set(picks)];
}

/** Each form on the dial at this spot: J held, K tapped, K held, Up+J, Up+K, a double jump, Down. */
const MOVE_SCRIPT = [
  { keys: ['j'], ms: 450 },
  { keys: [], ms: 150 },
  { keys: ['k'], ms: 90 },
  { keys: [], ms: 450 },
  { keys: ['k'], ms: 650 },
  { keys: [], ms: 250 },
  { keys: ['ArrowUp', 'j'], ms: 300 },
  { keys: ['ArrowUp', 'k'], ms: 300 },
  { keys: [], ms: 250 },
  { keys: ['Space'], ms: 120 },
  { keys: [], ms: 120 },
  { keys: ['Space'], ms: 400 },
  { keys: [], ms: 500 },
  { keys: ['ArrowDown'], ms: 500 },
  { keys: [], ms: 400 },
];

async function chapters(s, onlyLevels, onlyAliens, full, debug) {
  const results = [];
  for (const level of ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10', 'ch11', 'ch12']) {
    if (onlyLevels && !onlyLevels.includes(level)) continue;
    const cps = await checkpointsFor(s, level).catch((e) => e);
    if (cps instanceof Error) {
      results.push({ name: `aliens-${level}`, failures: [`the chapter never started: ${cps.message.split('\n')[0]}`], note: 'not started' });
      await s.goto('training=1&mute=1', 'aliens-recover');
      await s.waitScene('Level');
      await hookLevel(s.page);
      continue;
    }
    for (const [ci, cp] of cps.entries()) {
      const name = `aliens-${level}-${cp ?? 'start'}`;
      s.where = name;
      const failures = [];
      const errorsBefore = s.errors.length;
      if (debug) console.log(`    ${name}: starting`);
      const started = await startLevel(s, { levelId: level, checkpoint: cp ?? undefined }).then(
        () => null,
        (e) => e,
      );
      if (started) {
        // The level never came up: say what the game was doing, then start the page over and carry on.
        const state = await s.page
          .evaluate(() => {
            const m = window.__game.scene;
            const keys = (f) => m.scenes.filter(f).map((x) => x.sys.settings.key).join(',');
            const l = m.getScene('Level');
            return `active ${keys((x) => x.sys.isActive())}; paused ${keys((x) => x.sys.isPaused())}; level ${l?.level?.id ?? '-'} state ${l?.state ?? '-'}`;
          })
          .catch((e) => `page gone: ${e.message}`);
        failures.push(`the level never started (${started.message.split('\n')[0]}): ${state}`);
        if (s.errors.length > errorsBefore) failures.push(`page errors: ${[...new Set(s.errors.slice(errorsBefore).map((e) => e.error))].join(' | ')}`);
        results.push({ name, failures, note: 'not started' });
        await s.goto('training=1&mute=1', 'aliens-recover');
        await s.waitScene('Level');
        await hookLevel(s.page);
        continue;
      }
      await sleep(1200);
      await s.skip(5);
      await waitGame(s.page, 800);
      const dial = await s.page.evaluate(() => {
        const lvl = window.__level;
        lvl.player.setInvulnerable(1e9, false);
        return lvl.omni.omnitrix.unlockedAliens.filter((id) => !lvl.omni.omnitrix.isBlocked(id));
      });
      // What's held before any form (Chapter 7's recorded music loops on its own): a form may only add nothing.
      const base = await snap(s.page);
      const baseBus = base.bus;
      let played = 0;
      // The dial is shared out across the chapter's checkpoints (each form once a chapter); --alien-full plays every form at each.
      for (const [ai, alienId] of dial.entries()) {
        if (onlyAliens && !onlyAliens.includes(alienId)) continue;
        if (!full && !onlyAliens && ai % cps.length !== ci) continue;
        // In a cutscene or a set piece that holds Ben, the watch waits: skip on.
        const free = await s.page.evaluate((id) => {
          const lvl = window.__level;
          if (lvl.state !== 'play' || lvl.player.dead || !lvl.player.controlsEnabled || lvl.cinematic) return false;
          if (lvl.omni.omnitrix.state === 'active' && lvl.player.isAlien && !lvl.player.fitsFullSize) return false;
          if (lvl.omni.omnitrix.state === 'cooldown') lvl.omni.recharge();
          lvl.omni.forceInto(id);
          return true;
        }, alienId);
        if (!free) {
          await s.skip(2);
          continue;
        }
        await waitGame(s.page, 600);
        if (debug) console.log(`    ${name}: ${alienId} ${await s.page.evaluate(() => { const l = window.__level; return `state ${l.state} form ${l.player.form.id} ctl ${l.player.controlsEnabled} now ${Math.round(l.gameNow)} loop ${window.__game.loop.frame}`; })}`);
        for (const step of MOVE_SCRIPT) {
          for (const k of step.keys) await s.page.keyboard.down(k);
          await waitGame(s.page, step.ms, 8000);
          for (const k of step.keys) await s.page.keyboard.up(k);
        }
        await waitGame(s.page, 700);
        let st = await snap(s.page);
        st = await letGo(s, st);
        const held = await s.page.evaluate(() => window.__level.cinematic || !window.__level.player.controlsEnabled || window.__level.state !== 'play');
        // A story moment the moves walked into (a trigger, a cutscene) may hold Ben: judge only free play.
        if (!held) failures.push(...settledProblems(st, alienId).filter((f) => !/controls off/.test(f)));
        if (st.frozenMs > 1500) failures.push(`${alienId}: world frozen for ${(st.frozenMs / 1000).toFixed(1)} s`);
        played++;
      }
      await s.page.evaluate(() => {
        const lvl = window.__level;
        if (lvl.omni.omnitrix.state === 'active' && lvl.player.fitsFullSize) lvl.omni.forceRevert('forced');
      });
      await waitGame(s.page, 2500);
      const end = await snap(s.page);
      if (end.held > base.held && end.form === 'ben') failures.push(`${end.held - base.held} held sound(s) left playing as human Ben`);
      if (end.bus > baseBus + 2) failures.push(`event listeners grew from ${baseBus} to ${end.bus}`);
      if (s.errors.length > errorsBefore) failures.push(`page errors: ${[...new Set(s.errors.slice(errorsBefore).map((e) => e.error))].join(' | ')}`);
      results.push({ name, failures: [...new Set(failures)], note: `${played} forms` });
    }
  }
  return results;
}

// ------------------------------------------------------------------ touch

/** What each form's SPECIAL (held 0.9 s, then let go) must report on touch. */
const TOUCH_K = {
  heatblast: ['burst'], fourarms: ['slam', 'meteor'], xlr8: ['dash'], wildmutt: ['pounce'], stinkfly: ['stink'], upgrade: ['merge'],
  diamondhead: ['shield'], ghostfreak: ['phase'], greymatter: ['analyze', 'analyzeMiss'], ripjaws: ['whip'], ricochet: ['curl'], bramble: ['seed'],
};
/** The touch variants that need the stick: [stick, button, what it must report]. */
const TOUCH_VARIANTS = {
  fourarms: [['up', 'attack', ['clap']]],
  // On the ground it's a bridge ahead at foot level: by the trench's edge, facing it.
  diamondhead: [['up', 'special', ['platform'], 60.5]],
  xlr8: [['up', 'special', ['dash']]],
  wildmutt: [['up', 'special', ['pounce']]],
  bramble: [['down', null, ['root']]],
};
/** Jump, then Jump again in the air: what it must report. */
const TOUCH_AIR = { heatblast: ['rocket'], stinkfly: ['fly'] };

/** Real multi-touch through the DevTools protocol (Playwright's touchscreen only taps). */
class Thumbs {
  constructor(s, cdp) {
    this.s = s;
    this.cdp = cdp;
    this.points = new Map();
  }

  /** Game pixels (the Touch scene's) to page pixels. */
  async at(gx, gy) {
    return this.s.page.evaluate(([x, y]) => {
      const r = window.__game.canvas.getBoundingClientRect();
      return { x: r.left + (x * r.width) / window.__game.scale.width, y: r.top + (y * r.height) / window.__game.scale.height };
    }, [gx, gy]);
  }

  async send(type) {
    await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...this.points.entries()].map(([id, p]) => ({ x: p.x, y: p.y, id })) });
  }

  async down(id, gx, gy) {
    this.points.set(id, await this.at(gx, gy));
    await this.send('touchStart');
  }

  async move(id, gx, gy) {
    this.points.set(id, await this.at(gx, gy));
    await this.send('touchMove');
  }

  async up(id) {
    this.points.delete(id);
    await this.send('touchEnd');
  }
}

/** Where the touch controls are right now (game pixels): each button's centre, the stick's home, Gwen's button. */
async function touchLayout(page) {
  return page.evaluate(() => {
    const t = window.__game.scene.getScene('Touch');
    const pos = (b) => ({ x: b.root.x, y: b.root.y, r: b.r, shown: b.root.visible });
    return { jump: pos(t.buttons.jump), attack: pos(t.buttons.attack), special: pos(t.buttons.special), gwen: pos(t.gwen), stick: { x: 82, y: window.__game.scale.height - 76 } };
  });
}

async function touchSection(s, aliens) {
  const results = [];
  const cdp = await s.page.context().newCDPSession(s.page);
  const thumbs = new Thumbs(s, cdp);
  await startLevel(s, { levelId: 'training' });
  await sleep(1500);
  const notesSince = async (fn, ms) => {
    await s.page.evaluate(() => (window.__qaAliens.notes.length = 0));
    await fn();
    await waitGame(s.page, ms);
    return s.page.evaluate(() => window.__qaAliens.notes.slice());
  };
  const reset = (id) =>
    s.page.evaluate((id) => {
      const l = window.__level;
      l.inputMap.reset();
      if (l.omni.omnitrix.state === 'active') l.omni.forceRevert('forced');
      l.omni.recharge();
      l.player.setInvulnerable(1e9, false);
      l.benchTeleport(36 * 16 + 8, 24 * 16);
      if (id !== 'ben') l.omni.forceInto(id);
    }, id);
  for (const id of aliens) {
    const failures = [];
    s.where = `aliens-touch-${id}`;
    const errorsBefore = s.errors.length;
    const L = await touchLayout(s.page);
    const press = async (button, ms) => {
      await thumbs.down(2, L[button].x, L[button].y);
      await waitGame(s.page, ms);
      await thumbs.up(2);
    };
    const check = (got, want, what) => {
      if (!want.some((n) => got.includes(n))) failures.push(`${what}: expected ${want.join(' or ')}, got ${[...new Set(got)].join(',') || 'nothing'}`);
    };
    await reset(id);
    await waitGame(s.page, 800);
    check(await notesSince(() => press('attack', 450), 300), id === 'stinkfly' ? ['slime'] : EXPECT[id][0], 'ATTACK held');
    await reset(id);
    await waitGame(s.page, 800);
    check(await notesSince(() => press('special', 900), 500), TOUCH_K[id], 'SPECIAL held, let go');
    for (const [dir, button, want, atX] of TOUCH_VARIANTS[id] ?? []) {
      await reset(id);
      await waitGame(s.page, 800);
      if (atX) await s.page.evaluate((x) => window.__level.benchTeleport(x * 16, 24 * 16), atX);
      const got = await notesSince(async () => {
        await thumbs.down(1, L.stick.x, L.stick.y);
        await thumbs.move(1, L.stick.x, L.stick.y + (dir === 'up' ? -34 : 34));
        await waitGame(s.page, 120);
        if (button) await press(button, 120);
        else await waitGame(s.page, 600);
        await thumbs.up(1);
      }, 400);
      check(got, want, `stick ${dir}${button ? ` + ${button.toUpperCase()}` : ' held'}`);
    }
    if (TOUCH_AIR[id]) {
      await reset(id);
      await waitGame(s.page, 800);
      const got = await notesSince(async () => {
        // Jump, and press again once he's off the ground and near the top (touch events take a while headless).
        await thumbs.down(2, L.jump.x, L.jump.y);
        await waitUntil(s.page, () => !window.__level.player.grounded && window.__level.player.vy > -120);
        await thumbs.up(2);
        await press('jump', 500);
      }, 300);
      check(got, TOUCH_AIR[id], 'JUMP, then JUMP in the air');
    }
    await s.page.evaluate(() => window.__game.scene.getScene('Touch').tracks?.clear?.());
    if (s.errors.length > errorsBefore) failures.push(`page errors: ${[...new Set(s.errors.slice(errorsBefore).map((e) => e.error))].join(' | ')}`);
    results.push({ name: `aliens-touch-${id}`, failures, note: 'holds and stick variants on touch' });
  }
  // The Gwen button sits by SPECIAL: a press on each button must still be that button while she's there.
  const failures = [];
  s.where = 'aliens-touch-gwen';
  // A replay of Chapter 2: she joins once Ben's on the ground.
  await startLevel(s, { levelId: 'ch2', checkpoint: 'cp-canyon' });
  await sleep(1500);
  await s.skip(4);
  await waitUntil(s.page, () => window.__game.scene.getScene('Touch').gwen.root.visible, 20000);
  const L = await touchLayout(s.page);
  if (!L.gwen.shown) failures.push('Gwen\'s button never showed (nothing to check)');
  else {
    await s.page.evaluate(() => {
      const l = window.__level;
      l.player.setInvulnerable(1e9, false);
      if (l.omni.omnitrix.state === 'active') l.omni.forceRevert('forced');
    });
    await waitGame(s.page, 600);
    // Ben: ATTACK punches, SPECIAL rolls; neither casts a spell. Pressed on the side of each button nearest Gwen's.
    for (const [button, want] of [['attack', ['punch']], ['special', ['roll']]]) {
      const b = L[button];
      const towardGwen = Math.atan2(L.gwen.y - b.y, L.gwen.x - b.x);
      const x = b.x + Math.cos(towardGwen) * b.r * 0.8;
      const y = b.y + Math.sin(towardGwen) * b.r * 0.8;
      await s.page.evaluate(() => {
        window.__qaAliens.notes.length = 0;
        window.__qaCasts = 0;
        window.__qaCast = () => window.__qaCasts++;
        window.__bus.on('gwen:cast', window.__qaCast);
      });
      await thumbs.down(2, x, y);
      await waitGame(s.page, 120);
      await thumbs.up(2);
      await waitGame(s.page, 700);
      const got = await s.page.evaluate(() => window.__qaAliens.notes.slice());
      if (!want.some((n) => got.includes(n))) failures.push(`${button.toUpperCase()} pressed by Gwen's button didn't ${want[0]} (got ${got.join(',') || 'nothing'})`);
      const casts = await s.page.evaluate(() => {
        window.__bus.off('gwen:cast', window.__qaCast);
        return window.__qaCasts;
      });
      if (casts > 0) failures.push(`${button.toUpperCase()} cast a spell`);
    }
  }
  results.push({ name: 'aliens-touch-gwen', failures, note: `Gwen's button ${L.gwen.shown ? 'shown' : 'not shown'}` });
  await cdp.detach();
  return results;
}

// ------------------------------------------------------------------ main

/** A file with every alien and Chapters 1-10 cleared: Training's dial is the file's, and every chapter is open. */
function fullSave(touch) {
  const now = Date.now();
  const chapter = { completed: true, clears: 1, cards: [], bests: {} };
  const chapters = Object.fromEntries(['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10'].map((id) => [id, chapter]));
  const aliens = ['heatblast', 'fourarms', 'xlr8', 'wildmutt', 'stinkfly', 'upgrade', 'diamondhead', 'ghostfreak', 'greymatter', 'ripjaws', 'ricochet', 'bramble'];
  // On touch, Gwen knows her spells and comes along on replays (her button sits by SPECIAL: the touch section checks it).
  const slot = { createdAt: now, lastPlayedAt: now, playTimeMs: 1, difficulty: 'normal', chapters, unlockedAliens: aliens, resume: null, achievements: {}, lifetime: {}, jokes: [], seen: touch ? ['spell:shield', 'spell:stun', 'spell:reveal'] : [] };
  return { version: 4, muted: true, settings: { reduceFlashing: false, shake: 1, touchControls: touch ? 'on' : 'off', ghost: false, finds: false, gwenInReplays: touch }, lastSlot: 0, slots: [slot, null, null] };
}

export async function alienPass(s, args, installFreezeWatch) {
  const only = args.aliens ? String(args.aliens).split(',') : null;
  const onlyLevels = args.levels ? String(args.levels).split(',') : null;
  // On a touch size only the touch section runs (the rest is the same on every size).
  const sections = new Set(String(args['alien-parts'] ?? (s.touch ? 'touch' : 'demos,changes,races,chapters')).split(','));
  await s.context.addInitScript(`try { localStorage.setItem('ben10-omnitrix-summer', ${JSON.stringify(JSON.stringify(fullSave(s.touch)))}); } catch {}`);
  await s.context.addInitScript(AUDIO_TRACKER);
  await s.goto('training=1&mute=1', 'aliens-boot');
  await s.waitScene('Level');
  // ALIEN FILES' demo list, read from the game itself (one per line of each alien's moves).
  await s.page.evaluate(() => {
    const demos = window.__alienDemos;
    window.__qaDemoList = Object.entries(demos.list).map(([id, list]) => [id, list.length]);
    window.__qaDemoLoop = (id, m) => demos.loopMs(demos.list[id][m]);
  });
  await installFreezeWatch(s.page);
  const aliens = await s.page.evaluate(() => window.__qaDemoList.map(([id]) => id));
  const results = [];
  const log = (r) => {
    console.log(`  ${r.name} (${r.note}): ${r.failures.length ? r.failures.join(' | ') : 'ok'}`);
    results.push(r);
  };
  if (sections.has('demos')) for (const r of await demos(s, only, args)) log(r);
  if (sections.has('races')) for (const r of await races(s)) log(r);
  if (sections.has('changes')) for (const r of await changes(s, only, aliens, args)) log(r);
  if (sections.has('touch') && s.touch) for (const r of await touchSection(s, only ?? aliens)) log(r);
  if (sections.has('chapters')) for (const r of await chapters(s, onlyLevels, only, !!args['alien-full'], !!args.debug)) log(r);
  return results;
}
