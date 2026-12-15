import Phaser from 'phaser';
import { GAME_HEIGHT } from '../config/constants';
import { PALETTE } from '../config/palette';
import { EventBus } from '../systems/EventBus';
import { Banner } from '../ui/Banner';
import { BossBar } from '../ui/BossBar';
import { ComboDisplay } from '../ui/ComboDisplay';
import { HealthDisplay } from '../ui/HealthDisplay';
import { Letterbox } from '../ui/Letterbox';
import { OmnitrixDial } from '../ui/OmnitrixDial';
import { PromptBar } from '../ui/PromptBar';
import { StatsCorner } from '../ui/StatsCorner';
import { pixelText } from '../ui/text';
import { getAlien, getForm, hasAlien } from '../aliens/registry';
import { PLAYER } from '../config/player';
import { TEX } from './preload/assetKeys';
import { SCENES } from './SceneKeys';
import { shakeCamera } from '../systems/Accessibility';
import { SplitDisplay } from '../ui/SplitDisplay';
import { playSfx } from '../systems/audio/Sfx';
import { DialogBox } from '../ui/DialogBox';
import { CameraFeed } from '../ui/CameraFeed';
import { ComicPanel } from '../ui/ComicPanel';
import { UnlockCard } from '../ui/UnlockCard';
import { MISFIRE, SWAP } from '../config/omnitrix';
import { frameView } from '../ui/view';
import { AchievementToast } from '../ui/AchievementToast';
import { achievementById } from '../systems/Achievements';
import { GwenHud } from '../ui/GwenHud';
import { Whisper } from '../ui/Whisper';
import { CountdownHud } from '../ui/CountdownHud';
import { DIAL_UI } from '../config/ui';
import { whisper as whisperSound } from '../aliens/ghostfreak/audio';
import { CardReveal } from '../ui/CardReveal';

/** HUD overlay. Knows nothing about the Level; everything arrives through the EventBus. */
export class UIScene extends Phaser.Scene {
  private dial!: OmnitrixDial;
  private countdown!: CountdownHud;
  private health!: HealthDisplay;
  private bossBar!: BossBar;
  private banner!: Banner;
  private prompts!: PromptBar;
  private combo!: ComboDisplay;
  private stats!: StatsCorner;
  private letterbox!: Letterbox;
  private splits!: SplitDisplay;
  private dialog!: DialogBox;
  private feed!: CameraFeed;
  private comic!: ComicPanel;
  private unlockCard!: UnlockCard;
  private whisper!: Whisper;
  private gwen!: GwenHud;
  private reveal!: CardReveal;
  private vignette!: Phaser.GameObjects.Image;
  private readonly pops: (Phaser.GameObjects.BitmapText | null)[] = [];
  private hp: number = PLAYER.maxHealth;
  private alien = false;
  private dead = false;

  constructor() {
    super(SCENES.ui);
  }

  create(): void {
    this.pops.length = 0;
    this.dead = false;
    this.alien = false;
    const frame = frameView(this);
    this.vignette = this.add.image(0, 0, TEX.vignette).setOrigin(0, 0).setScale(2).setTint(PALETTE.enemy).setAlpha(0);
    this.dial = new OmnitrixDial(this, 30, 32);
    this.health = new HealthDisplay(this, 58, 12, PLAYER.maxHealth);
    this.stats = new StatsCorner(this, 3);
    this.combo = new ComboDisplay(this);
    this.bossBar = new BossBar(this, GAME_HEIGHT - 20);
    this.prompts = new PromptBar(this);
    this.banner = new Banner(this);
    this.letterbox = new Letterbox(this);
    this.splits = new SplitDisplay(this, 54);
    this.dialog = new DialogBox(this);
    this.feed = new CameraFeed(this);
    this.comic = new ComicPanel(this, frame);
    this.unlockCard = new UnlockCard(this);
    this.whisper = new Whisper(this);
    this.countdown = new CountdownHud(this);
    this.gwen = new GwenHud(this);
    this.reveal = new CardReveal(this);
    const toast = new AchievementToast(this, 104);
    // The HUD is laid out on the 640 frame; on wide screens its corners follow the real screen edges.
    frame.onResize((w) => {
      this.vignette.setX(frame.left).setScale(w / 320, 2);
      this.dial.setX(frame.left + 30);
      this.health.setX(frame.left + 58);
      this.stats.setRight(frame.right);
      this.combo.setRight(frame.right);
      this.splits.setRight(frame.right);
      this.dialog.setRight(frame.right);
      this.whisper.setLeft(frame.left);
      this.countdown.setLeft(frame.left);
      this.gwen.setLeft(frame.left);
      toast.setLeft(frame.left);
    });

    const on = EventBus.on.bind(EventBus);
    on('achievement:unlocked', (p) => {
      const def = achievementById(p.id);
      if (def) toast.show(def);
    }, this);
    on('hud:visible', (p) => {
      this.health.setVisible(p.visible);
      this.stats.setVisible(p.visible);
      this.splits.setVisible(p.visible);
      this.gwen.setVisible(p.visible);
      this.countdown.setVisible(p.visible);
      if (p.omnitrix !== undefined) this.dial.setVisible(p.omnitrix && p.visible, false);
    }, this);
    on('omnitrix:acquired', () => this.dial.setVisible(true, true), this);
    on('omnitrix:tick', (t) => this.dial.setTick(t), this);
    on('omnitrix:denied', (p) => {
      this.dial.deny();
      const text = p.reason === 'jammed' ? 'JAMMED!' : p.reason === 'lowTime' ? 'NOT ENOUGH TIME TO SWAP!' : p.reason === 'stolen' ? 'DNA STOLEN!' : p.reason === 'lost' ? 'DNA LOST!' : p.reason === 'cramped' ? 'NO ROOM TO CHANGE HERE!' : 'RECHARGING!';
      this.popText(text, p.reason === 'jammed' ? PALETTE.jammer : p.reason === 'stolen' ? PALETTE.kevin : p.reason === 'lost' ? PALETTE.uiDim : p.reason === 'cramped' ? PALETTE.greymatter : PALETTE.enemy);
    }, this);
    on('omnitrix:warning', (p) => this.popText(String(p.secondsLeft), PALETTE.enemy, 2), this);
    on('omnitrix:ready', () => {
      this.dial.pop();
      this.popText('READY!', PALETTE.omnitrix);
    }, this);
    on('omnitrix:dial', (p) => this.dial.turned(p.selectedId, p.direction), this);
    on('alien:transformed', (p) => {
      this.alien = true;
      this.dial.pop();
      if (!hasAlien(p.alienId)) return;
      const theme = getAlien(p.alienId).theme;
      if (p.fix) this.popText(`FIXED IT! -${((SWAP.costMs * MISFIRE.fixCostScale) / 1000).toFixed(1)}S`, theme.color);
      // A misfire gets its own card a beat later, on the record scratch.
      if (!p.wrong) this.banner.alienName(p.name, theme.color, { first: p.first, swap: p.swap, style: theme.slam });
    }, this);
    on('alien:misfire', (p) => {
      if (!hasAlien(p.wantedId) || !hasAlien(p.gotId)) return;
      const card = (id: string) => {
        const a = getAlien(id);
        return { name: a.name, icon: a.hudIcon, color: a.theme.color };
      };
      this.banner.misfire(card(p.wantedId), card(p.gotId), p.swap);
      this.dial.glitch();
    }, this);
    on('omnitrix:improvised', (p) => {
      this.dial.pop();
      this.popText(`IMPROVISED! +${Math.round(p.bonusMs / 1000)}S`, PALETTE.gold, 1);
    }, this);
    on('alien:swapStrike', (p) => {
      if (hasAlien(p.alienId)) this.popText(p.hits > 1 ? `SWAP STRIKE X${p.hits}!` : 'SWAP STRIKE!', getAlien(p.alienId).theme.color);
    }, this);
    on('alien:reverted', (p) => {
      this.alien = false;
      this.dial.pop();
      const text = p.reason === 'timeout' ? 'TIME OUT!' : p.reason === 'damage' ? 'SHIELD BROKEN!' : p.reason === 'jammed' ? 'SIGNAL JAMMED!' : 'REVERTED';
      this.popText(text, p.reason === 'jammed' ? PALETTE.jammer : PALETTE.enemy);
    }, this);
    on('omnitrix:perfect', (p) => {
      this.banner.perfect(p.bonusMs);
      this.dial.pop();
      this.popText(`+${Math.round(p.bonusMs / 1000)}S`, PALETTE.gold, 2);
    }, this);
    on('hud:omnitrixSymbol', (p) => this.banner.omnitrixSymbol(p.color, p.big), this);
    on('hud:strike', (p) => this.banner.strike(p.hits), this);
    on('hud:unlock', (p) => this.unlockCard.show(p.alienId, p.stage), this);
    on('hud:comicPanel', (p) => this.comic.show(p.count, p.x, p.y, p.dir, p.color, p.ms), this);
    on('player:health', (p) => {
      this.hp = p.hp;
      this.health.setHealth(p.hp, p.delta);
      if (p.delta < 0) shakeCamera(this.cameras.main, 120, 0.004);
    }, this);
    on('player:formHealth', (p) => this.health.setForm(p.hp, p.max, p.visible, p.delta, getForm(p.formId).theme), this);
    on('player:died', () => {
      this.dead = true;
      // A hint left up would sit under Game Over's own tip (its timer stops with the level). A retry restarts the
      // level, and Training's respawn shows its prompt again.
      this.prompts.clearAll();
    }, this);
    on('hud:reset', () => {
      this.countdown.set(null, 0, false);
      this.dead = false;
      this.alien = false;
      this.prompts.clearAll();
      this.prompts.setMuted(false);
      this.reveal.close(false);
      this.dialog.clear();
      this.combo.hide();
      this.comic.hide();
      this.whisper.clear();
      this.stats.setTag(null);
    }, this);
    on('combo:update', (p) => this.combo.set(p.count, this.time.now, p.forms.map((id) => ({ icon: getForm(id).hudIcon, color: getForm(id).theme.color }))), this);
    on('combo:tag', (p) => {
      this.combo.tag();
      if (p.refundMs > 0) {
        this.dial.pop();
        this.popText(`TAG TEAM! +${(p.refundMs / 1000).toFixed(1)}S`, getForm(p.forms[p.forms.length - 1]).theme.color);
      }
    }, this);
    on('combo:drop', (p) => this.combo.drop(p.count), this);
    on('stats:update', (p) => this.stats.set(p.timeMs, p.enemiesDefeated, p.cards, p.totalCards, p.reachableCards), this);
    on('card:collected', (p) => this.stats.cardPop(p.found - 1), this);
    on('hud:runTag', (p) => this.stats.setTag(p.text, p.color, p.lost), this);
    const revealed = () => EventBus.emit('reveal:done');
    on('card:reveal', (p) => this.reveal.showCard(p.id, { found: p.album, total: p.albumTotal }, { found: p.found, total: p.total }, revealed), this);
    on('drink:reveal', (p) => this.reveal.showDrink(p.look, p.heal, revealed), this);
    on('hud:split', (s) => {
      this.splits.show(s, this.time.now);
      this.stats.setPace(s.deltaMs === null ? null : s.ahead);
      if (s.ahead) playSfx('combo', 1, 1.6);
    }, this);
    on(
      'hud:prompt',
      (p) => {
        // None while Ben's down: something still running in the level would put a hint under Game Over's own tip.
        // A retry or Training's respawn resets the HUD first.
        if (!this.dead) this.prompts.add(p.id, p.text, p.priority);
      },
      this,
    );
    on('hud:promptClear', (p) => this.prompts.clear(p.id), this);
    on('hud:promptMute', (p) => this.prompts.setMuted(p.muted), this);
    on('hud:banner', (p) => this.banner.show(p, this.dialog.open ? DialogBox.bottom : 0), this);
    on('hud:letterbox', (p) => {
      this.letterbox.set(p.visible);
      this.dialog.setLetterbox(p.visible);
    }, this);
    on('hud:dialog', (p) => this.dialog.show(p.speaker, p.text, p.color, p.voicePitch, p.skip, p.portrait, p.mood), this);
    on('hud:dialogClear', () => this.dialog.clear(), this);
    on('hud:still', (p) => (p.key ? this.feed.show(p.key) : this.feed.hide()), this);
    on('hud:dialogFill', () => this.dialog.fill(), this);
    on(
      'hud:countdown',
      (p) => {
        this.countdown.set(p.text, p.warn, p.pulse);
        // The row of aliens flashes at the countdown line's height: it drops under the line while the line is up.
        this.dial.setCarouselDrop(p.text !== null ? DIAL_UI.carouselUnderCountdown : 0);
      },
      this,
    );
    on('hud:whisper', (p) => {
      this.whisper.show(p.text, p.color);
      playSfx(whisperSound, 0.7);
    }, this);
    on('omnitrix:hesitating', () => this.dial.glitch(), this);
    on('boss:show', (p) => this.bossBar.show(p.name), this);
    on('boss:health', (p) => this.bossBar.setHealth(p.ratio, p.phase), this);
    on('boss:hide', () => this.bossBar.hide(), this);
    on('boss:copies', (p) => this.bossBar.setCopies(p.list, p.current), this);
    on('input:mode', () => {
      this.prompts.rerender();
      this.dialog.refreshSkip();
    }, this);
    on('gwen:state', (p) => this.gwen.setState(p.present, p.known, p.charge), this);
    on('gwen:cast', (p) => this.gwen.cast(p.spell), this);
    on('gwen:learned', (p) => this.gwen.learned(p.spell), this);
    on('settings:changed', () => this.gwen.refresh(), this);
    on('input:mode', () => this.gwen.refresh(), this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => EventBus.offContext(this));
    EventBus.emit('hud:ready');
  }

  /** Status pops under the health bar. Pops that overlap in time stack downwards instead of garbling. */
  private popText(text: string, color: number, scale = 1): void {
    const slot = this.pops.findIndex((p) => !p);
    const i = slot >= 0 ? slot : this.pops.length;
    const y = 44 + i * 11;
    const t = pixelText(this, frameView(this).left + 58, y, text, { color, scale });
    this.pops[i] = t;
    t.setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, y: y - 4, duration: 120 });
    this.tweens.add({
      targets: t,
      alpha: 0,
      y: y - 12,
      delay: 700,
      duration: 300,
      onComplete: () => {
        if (this.pops[i] === t) this.pops[i] = null;
        t.destroy();
      },
    });
  }

  override update(_time: number, delta: number): void {
    const now = this.time.now;
    this.dial.update(delta, now);
    this.health.update(delta, now);
    this.bossBar.update(delta, now);
    this.prompts.update(now);
    this.combo.update(delta, now);
    this.splits.update(now);
    this.dialog.update(delta, now);
    this.comic.update(delta);
    this.unlockCard.update(delta);
    this.whisper.update(delta, now);
    this.countdown.update(delta);
    this.gwen.update(delta);

    const low = !this.alien && this.hp <= 1.5 && this.hp > 0;
    const target = this.dead ? 0.8 : low ? 0.35 + Math.sin(now * 0.008) * 0.15 : 0;
    this.vignette.setAlpha(this.vignette.alpha + (target - this.vignette.alpha) * Math.min(1, delta / 200));
  }
}
