// Shared RMDHN V2 Grainy & Halftone-Dithered Chromatic Palettes
// Anchored to RMDHN's preserved base primary colors (Bone #F4F1EA, Obsidian #08090B, Emerald #008A60/#34F5B5, Amber #C9561E/#F47C3C)

export type V2PaletteId =
  | 'emerald-obsidian'
  | 'amber-solar'
  | 'violet-obsidian'
  | 'cobalt-void'
  | 'halftone-rose';

export interface V2GrainPalette {
  id: V2PaletteId;
  code: string;
  label: string;
  heroBg: string;
  metricBg: string;
  cardStripBg: string;
  accentHex: string;
  ditherOpacity: number;
}

export const V2_GRAIN_PALETTES: V2GrainPalette[] = [
  {
    id: 'emerald-obsidian',
    code: '01',
    label: 'Emerald Obsidian',
    heroBg:
      'radial-gradient(circle at 18% 18%, #7BF7CE 0%, #34F5B5 22%, #008A60 48%, #071915 76%, #05070A 100%)',
    metricBg:
      'radial-gradient(circle at 78% 10%, rgba(52,245,181,0.88) 0%, rgba(0,138,96,0.52) 34%, rgba(6,10,12,0.97) 66%), radial-gradient(circle at 20% 96%, rgba(244,124,60,0.68) 0%, rgba(5,7,10,1) 58%)',
    cardStripBg:
      'radial-gradient(circle at 18% 22%, rgba(52,245,181,0.88) 0%, rgba(0,138,96,0.62) 42%, rgba(7,12,14,0.96) 86%)',
    accentHex: '#34F5B5',
    ditherOpacity: 0.24,
  },
  {
    id: 'amber-solar',
    code: '02',
    label: 'Amber Solar',
    heroBg:
      'radial-gradient(circle at 16% 22%, #FFE17D 0%, #F47C3C 36%, #C9561E 62%, #1C0D08 86%, #08090B 100%)',
    metricBg:
      'radial-gradient(circle at 68% 6%, rgba(255,212,118,0.9) 0%, rgba(244,124,60,0.56) 32%, rgba(10,8,9,0.97) 62%), radial-gradient(circle at 24% 96%, rgba(0,138,96,0.72) 0%, rgba(8,9,11,1) 60%)',
    cardStripBg:
      'radial-gradient(circle at 82% 20%, rgba(255,210,112,0.88) 0%, rgba(201,86,30,0.68) 46%, rgba(11,9,10,0.96) 88%)',
    accentHex: '#F47C3C',
    ditherOpacity: 0.28,
  },
  {
    id: 'violet-obsidian',
    code: '03',
    label: 'Violet Obsidian',
    heroBg:
      'radial-gradient(circle at 18% 20%, #E7C9FF 0%, #9E7BFF 28%, #2C3D8F 54%, #091218 82%, #05070A 100%)',
    metricBg:
      'radial-gradient(circle at 82% 14%, rgba(212,175,255,0.88) 0%, rgba(112,86,232,0.52) 32%, rgba(8,10,16,0.97) 64%), radial-gradient(circle at 18% 92%, rgba(74,132,245,0.7) 0%, rgba(5,7,11,1) 62%)',
    cardStripBg:
      'radial-gradient(circle at 20% 24%, rgba(220,185,255,0.88) 0%, rgba(105,82,224,0.62) 45%, rgba(7,9,15,0.96) 86%)',
    accentHex: '#B68CFF',
    ditherOpacity: 0.24,
  },
  {
    id: 'cobalt-void',
    code: '04',
    label: 'Cobalt Void',
    heroBg:
      'radial-gradient(circle at 75% 12%, #DCEEFF 0%, #4BA3E3 30%, #0A2540 58%, #04060A 88%), radial-gradient(circle at 25% 96%, #6BB8FF 0%, transparent 48%)',
    metricBg:
      'radial-gradient(circle at 65% 4%, rgba(143,211,255,0.92) 0%, rgba(20,76,142,0.58) 34%, rgba(4,6,10,0.98) 62%), radial-gradient(circle at 50% 104%, rgba(124,196,255,0.92) 0%, rgba(18,74,178,0.6) 36%, rgba(4,6,10,1) 64%)',
    cardStripBg:
      'radial-gradient(circle at 78% 18%, rgba(164,218,255,0.9) 0%, rgba(30,98,176,0.64) 44%, rgba(5,8,14,0.97) 86%)',
    accentHex: '#4BA3E3',
    ditherOpacity: 0.3,
  },
  {
    id: 'halftone-rose',
    code: '05',
    label: 'Halftone Rose-Amber',
    heroBg:
      'radial-gradient(circle at 12% 28%, #E79BFF 0%, #F46AA8 38%, #FF9B42 74%, #FFE17D 100%)',
    metricBg:
      'radial-gradient(circle at 50% 0%, rgba(244,106,168,0.82) 0%, rgba(20,11,22,0.97) 54%), radial-gradient(circle at 50% 100%, rgba(255,155,66,0.86) 0%, rgba(8,9,12,1) 58%)',
    cardStripBg:
      'radial-gradient(circle at 22% 24%, rgba(244,106,168,0.86) 0%, rgba(244,124,60,0.66) 48%, rgba(12,9,13,0.96) 88%)',
    accentHex: '#F46AA8',
    ditherOpacity: 0.32,
  },
];
