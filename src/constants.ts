/**
 * Global constants. Edit values here rather than scattering magic numbers
 * across scenes.
 */

/** Hex colors used by the placeholder game. Replace freely. */
export const COLORS = {
  background: 0x0f172a,
  grid: 0x1e293b,
  player: 0x38bdf8,
  coin: 0xfacc15,
  coinStroke: 0x92400e,
  text: 0xf8fafc,
  textMuted: 0x94a3b8,
  textDim: 0x64748b,
  accent: 0x38bdf8,
  accentHover: 0x7dd3fc,
} as const;

/** Cache keys for assets that PreloadScene loads. */
export const ASSETS = {
  audio: {
    pickup: 'sfx_pickup',
  },
} as const;

/** Number of coins spawned in the placeholder game. */
export const COIN_COUNT = 5;

/** Player movement speed in pixels per second. */
export const PLAYER_SPEED = 320;

/** Player collider half-extents (matches the visual size). */
export const PLAYER_HALF_SIZE = 14;

/** Coin collider radius. */
export const COIN_RADIUS = 9;
