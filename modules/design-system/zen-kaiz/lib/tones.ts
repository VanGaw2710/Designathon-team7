/**
 * Bảng màu "Theme" dùng chung cho Badge · Avatar · Dock Icon (ZEN: Theme= + Background=Solid|Subtle).
 * Map tĩnh nguyên tên class (Tailwind không sinh class ghép động).
 * Nguồn token: Color/Background/Support/{Hue}/{Solid,Subtle} · Color/Content/Support/{Hue}/Strongest · Color/Content/On-Colors
 * Lưu ý Figma: hue "Green" = ramp Grass, "Red" = ramp Tomato.
 */
export const HUES = ['red', 'orange', 'yellow', 'brown', 'green', 'teal', 'cyan', 'blue', 'indigo', 'violet', 'purple', 'plum', 'pink', 'crimson', 'golden'] as const;
export type Hue = (typeof HUES)[number];
export type Tone = Hue | 'accent' | 'neutral' | 'inverse' | 'on-color' | 'pale';
export type ToneVariant = 'solid' | 'subtle';

export const TONE_SOLID: Record<Tone, string> = {
  red: 'zen-bg-support-red zen-object-oncolor',
  orange: 'zen-bg-support-orange zen-object-oncolor',
  yellow: 'zen-bg-support-yellow zen-object-onbright',
  brown: 'zen-bg-support-brown zen-object-oncolor',
  green: 'zen-bg-support-green zen-object-oncolor',
  teal: 'zen-bg-support-teal zen-object-oncolor',
  cyan: 'zen-bg-support-cyan zen-object-oncolor',
  blue: 'zen-bg-support-blue zen-object-oncolor',
  indigo: 'zen-bg-support-indigo zen-object-oncolor',
  violet: 'zen-bg-support-violet zen-object-oncolor',
  purple: 'zen-bg-support-purple zen-object-oncolor',
  plum: 'zen-bg-support-plum zen-object-oncolor',
  pink: 'zen-bg-support-pink zen-object-oncolor',
  crimson: 'zen-bg-support-crimson zen-object-oncolor',
  golden: 'zen-bg-support-golden zen-object-oncolor',
  accent: 'zen-bg-brand-primary zen-object-onbrand',
  neutral: 'zen-bg-neutral zen-object-inverse_strong',
  inverse: 'zen-bg-inverse zen-object-primary',
  'on-color': 'zen-bg-white zen-object-onoverlay-white_strong',
  pale: 'zen-bg-neutral_pale zen-object-primary',
};

export const TONE_SUBTLE: Record<Tone, string> = {
  red: 'zen-bg-support-red_subtle zen-object-support-red_strong',
  orange: 'zen-bg-support-orange_subtle zen-object-support-orange_strong',
  yellow: 'zen-bg-support-yellow_subtle zen-object-support-yellow_strong',
  brown: 'zen-bg-support-brown_subtle zen-object-support-brown_strong',
  green: 'zen-bg-support-green_subtle zen-object-support-green_strong',
  teal: 'zen-bg-support-teal_subtle zen-object-support-teal_strong',
  cyan: 'zen-bg-support-cyan_subtle zen-object-support-cyan_strong',
  blue: 'zen-bg-support-blue_subtle zen-object-support-blue_strong',
  indigo: 'zen-bg-support-indigo_subtle zen-object-support-indigo_strong',
  violet: 'zen-bg-support-violet_subtle zen-object-support-violet_strong',
  purple: 'zen-bg-support-purple_subtle zen-object-support-purple_strong',
  plum: 'zen-bg-support-plum_subtle zen-object-support-plum_strong',
  pink: 'zen-bg-support-pink_subtle zen-object-support-pink_strong',
  crimson: 'zen-bg-support-crimson_subtle zen-object-support-crimson_strong',
  golden: 'zen-bg-support-golden_subtle zen-object-support-golden_strong',
  accent: 'zen-bg-brand-primary_subtle zen-object-brand-primary_strong',
  neutral: 'zen-bg-neutral_subtle zen-object-primary',
  inverse: 'zen-bg-inverse_subtle zen-object-inverse_strong',
  'on-color': 'zen-bg-overlay-white zen-object-onoverlay-dark_strong',
  pale: 'zen-bg-neutral_pale zen-object-primary',
};

export const toneClass = (tone: Tone, variant: ToneVariant) => (variant === 'solid' ? TONE_SOLID : TONE_SUBTLE)[tone];
