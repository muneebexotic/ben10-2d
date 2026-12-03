import { PALETTE } from './palette';

/**
 * How a villain's telegraphs look. Red always means danger, so every tell is
 * danger red at the core; a villain's tells carry that villain's colour as a
 * thin edge so who is attacking still reads at a glance (BUGS.md D1). Every
 * villain gets an entry here; telegraph calls pass the entry, never a raw
 * villain colour (tests/tells.test.ts).
 */
export interface Tell {
  /** Always danger red (`PALETTE.enemy`). */
  readonly core: number;
  /** The villain's colour, drawn beside the core, never over it. */
  readonly edge: number;
}

export const TELL = {
  kevin: { core: PALETTE.enemy, edge: PALETTE.kevin },
  animo: { core: PALETTE.enemy, edge: PALETTE.animo },
  /** Chapter 5's bounty hunters. */
  sixsix: { core: PALETTE.enemy, edge: PALETTE.sixsix },
  kraab: { core: PALETTE.enemy, edge: PALETTE.kraab },
  tetrax: { core: PALETTE.enemy, edge: PALETTE.tetrax },
  /** Chapter 6: Hex's violet and Charmcaster's magenta. */
  hex: { core: PALETTE.enemy, edge: PALETTE.hex },
  charmcaster: { core: PALETTE.enemy, edge: PALETTE.charmcaster },
  /** Chapter 7: the base's sentries in lockdown, and Deepmaw (his crew and the sea's things fight for him). */
  plumber: { core: PALETTE.enemy, edge: PALETTE.plumber },
  deepmaw: { core: PALETTE.enemy, edge: PALETTE.deepmaw },
  /** Chapter 8: Cacklejack's acid green (his acts and his circus fight for him). */
  cacklejack: { core: PALETTE.enemy, edge: PALETTE.cacklejack },
  /** Chapter 9: UMBRA's corona violet (his shades, crows and the things he possesses fight for him). */
  umbra: { core: PALETTE.enemy, edge: PALETTE.umbra },
  /** Chapter 10: the Iron Vigil's star-metal teal (the knights and IRONCROWN). */
  vigil: { core: PALETTE.enemy, edge: PALETTE.vigil },
  /** Chapter 11: the Lantern's brass (its machines and LONGWATCH). */
  lantern: { core: PALETTE.enemy, edge: PALETTE.lantern },
  /** Chapter 12: the fleet's indigo (its machines and NIGHTFALL). */
  fleet: { core: PALETTE.enemy, edge: PALETTE.fleet },
} as const satisfies Record<string, Tell>;

/** A villain's tell for an effect colour (Kevin's purple, Animo's violet...), or plain danger red. */
export function tellFor(color: number): Tell | number {
  for (const t of Object.values(TELL)) if (t.edge === color) return t;
  return PALETTE.enemy;
}
