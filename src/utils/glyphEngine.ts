// Procedural Nothing-inspired Glyph Interface pattern library, dot-matrix clock font, and Web Audio synthesizer

export type LedLevel = 0 | 1 | 2 | 3; // 0 = off, 1 = dim, 2 = mid, 3 = peak white
export type GlyphFinish = 'white-4a' | 'black-3';
export type GlyphMode = 'alerts' | 'timer' | 'composer' | 'clock';
export type AlertPresetId = 'call' | 'essential' | 'beat' | 'charge';

export interface GlyphCatalogItem {
  id: string;
  code: string;
  name: { en: string; id: string; jp: string };
  category: { en: string; id: string; jp: string };
  cadenceMs: number;
  redLatch?: boolean;
  soundVoice: 'click' | 'chime' | 'thump' | 'sonar';
  /** Computes 5x5 LED luminance grid (0..3) at a given integer frame tick */
  getFrame5x5: (tick: number) => LedLevel[][];
  /** Computes 7-segment Glyph Bar luminance levels (top -> bottom, length 7) */
  getBar7: (tick: number) => LedLevel[];
}

function makeGrid(size: number, fill: LedLevel = 0): LedLevel[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => fill));
}

// 9 signature 5x5 mini-LED animated patterns inspired by Nothing Phone mini-LED square matrices
export const GLYPH_CATALOG: GlyphCatalogItem[] = [
  {
    id: 'pulse-cross',
    code: '001',
    name: { en: 'Pulse Cross', id: 'Pulse Cross', jp: 'パルスクロス' },
    category: { en: 'Call · Core', id: 'Panggilan · Inti', jp: '着信・コア' },
    cadenceMs: 260,
    soundVoice: 'thump',
    getFrame5x5: (tick) => {
      const phase = tick % 6;
      const g = makeGrid(5, 0);
      const centerLvl: LedLevel = phase === 0 || phase === 5 ? 2 : 3;
      const midLvl: LedLevel = phase === 1 || phase === 2 || phase === 3 ? 3 : phase === 4 ? 2 : 1;
      const tipLvl: LedLevel = phase === 2 ? 3 : phase === 1 || phase === 3 ? 2 : 0;

      g[2][2] = centerLvl;
      g[1][2] = midLvl;
      g[3][2] = midLvl;
      g[2][1] = midLvl;
      g[2][3] = midLvl;

      g[0][2] = tipLvl;
      g[4][2] = tipLvl;
      g[2][0] = tipLvl;
      g[2][4] = tipLvl;

      if (phase === 3) {
        g[1][1] = 1;
        g[1][3] = 1;
        g[3][1] = 1;
        g[3][3] = 1;
      }
      return g;
    },
    getBar7: (tick) => {
      const phase = tick % 6;
      const active = phase <= 2 ? phase + 1 : 6 - phase;
      return Array.from({ length: 7 }, (_, i) => {
        const dist = Math.abs(i - 3);
        if (dist <= active - 1) return 3;
        if (dist === active) return 1;
        return 0;
      });
    },
  },
  {
    id: 'orbital-ring',
    code: '002',
    name: { en: 'Orbital Ring', id: 'Cincin Orbit', jp: 'オービタルリング' },
    category: { en: 'Sync · Idle', id: 'Sinkron · Siaga', jp: '同期・待機' },
    cadenceMs: 145,
    soundVoice: 'click',
    getFrame5x5: (tick) => {
      const ring: Array<[number, number]> = [
        [0, 1], [0, 2], [0, 3],
        [1, 4], [2, 4], [3, 4],
        [4, 3], [4, 2], [4, 1],
        [3, 0], [2, 0], [1, 0],
      ];
      const g = makeGrid(5, 0);
      const head = tick % ring.length;
      for (let i = 0; i < ring.length; i++) {
        const dist = (head - i + ring.length) % ring.length;
        const [r, c] = ring[i];
        if (dist === 0) g[r][c] = 3;
        else if (dist === 1 || dist === 2) g[r][c] = 2;
        else if (dist === 3 || dist === 4) g[r][c] = 1;
      }
      g[2][2] = tick % 4 === 0 ? 2 : 1;
      return g;
    },
    getBar7: (tick) => {
      const idx = tick % 7;
      return Array.from({ length: 7 }, (_, i) => (i === idx ? 3 : i === (idx + 6) % 7 ? 1 : 0));
    },
  },
  {
    id: 'signal-wave',
    code: '003',
    name: { en: 'Signal Wave', id: 'Gelombang Sinyal', jp: 'シグナルウェーブ' },
    category: { en: 'Alert · Sweep', id: 'Notifikasi · Sapuan', jp: '通知・スウィープ' },
    cadenceMs: 185,
    soundVoice: 'chime',
    getFrame5x5: (tick) => {
      const g = makeGrid(5, 0);
      const wave = tick % 9;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const diag = r + c;
          const d = Math.abs(diag - wave);
          if (d === 0) g[r][c] = 3;
          else if (d === 1) g[r][c] = 2;
          else if (d === 2) g[r][c] = 1;
        }
      }
      return g;
    },
    getBar7: (tick) => {
      const head = tick % 9;
      return Array.from({ length: 7 }, (_, i) => {
        const d = Math.abs(i - head);
        if (d === 0) return 3;
        if (d === 1) return 2;
        if (d === 2) return 1;
        return 0;
      });
    },
  },
  {
    id: 'compass-star',
    code: '004',
    name: { en: 'Compass Star', id: 'Bintang Kompas', jp: 'コンパススター' },
    category: { en: 'Direction · Cue', id: 'Arah · Navigasi', jp: '方位・ナビ' },
    cadenceMs: 240,
    soundVoice: 'sonar',
    getFrame5x5: (tick) => {
      const g = makeGrid(5, 0);
      const step = tick % 4;
      g[2][2] = 3;
      const cardinal: LedLevel = step % 2 === 0 ? 3 : 2;
      const diag: LedLevel = step % 2 === 1 ? 3 : 1;
      g[0][2] = cardinal;
      g[4][2] = cardinal;
      g[2][0] = cardinal;
      g[2][4] = cardinal;
      g[1][2] = 2;
      g[3][2] = 2;
      g[2][1] = 2;
      g[2][3] = 2;
      g[1][1] = diag;
      g[1][3] = diag;
      g[3][1] = diag;
      g[3][3] = diag;
      // North beacon highlight
      g[0][2] = 3;
      return g;
    },
    getBar7: (tick) => {
      const pulse: LedLevel = tick % 2 === 0 ? 3 : 2;
      return [pulse, 2, 1, 0, 1, 2, pulse];
    },
  },
  {
    id: 'cascade-bars',
    code: '005',
    name: { en: 'Cascade Bars', id: 'Bar Kaskade', jp: 'カスケードバー' },
    category: { en: 'Audio · Rhythm', id: 'Audio · Ritme', jp: 'オーディオ・リズム' },
    cadenceMs: 150,
    soundVoice: 'click',
    getFrame5x5: (tick) => {
      const g = makeGrid(5, 0);
      const heights = [
        [2, 4, 5, 3, 2],
        [4, 5, 3, 2, 4],
        [3, 2, 4, 5, 3],
        [5, 3, 2, 4, 5],
        [2, 3, 5, 4, 1],
        [3, 5, 4, 2, 3],
      ][tick % 6];

      for (let c = 0; c < 5; c++) {
        const h = heights[c];
        for (let r = 0; r < 5; r++) {
          const fromBottom = 5 - r;
          if (fromBottom <= h) {
            g[r][c] = fromBottom === h ? 3 : fromBottom === h - 1 ? 2 : 1;
          }
        }
      }
      return g;
    },
    getBar7: (tick) => {
      const lvl = [3, 6, 4, 7, 2, 5][tick % 6];
      return Array.from({ length: 7 }, (_, i) => {
        const fromBottom = 7 - i;
        if (fromBottom <= lvl) return fromBottom === lvl ? 3 : 2;
        return 0;
      });
    },
  },
  {
    id: 'matrix-drift',
    code: '006',
    name: { en: 'Matrix Drift', id: 'Aliran Matriks', jp: 'マトリクスドリフト' },
    category: { en: 'Ambient · Flow', id: 'Ambien · Aliran', jp: 'アンビエント' },
    cadenceMs: 170,
    soundVoice: 'click',
    getFrame5x5: (tick) => {
      const g = makeGrid(5, 0);
      const offsets = [0, 3, 1, 4, 2];
      for (let c = 0; c < 5; c++) {
        const head = (tick + offsets[c]) % 7;
        for (let r = 0; r < 5; r++) {
          const d = head - r;
          if (d === 0) g[r][c] = 3;
          else if (d === 1) g[r][c] = 2;
          else if (d === 2) g[r][c] = 1;
        }
      }
      return g;
    },
    getBar7: (tick) => {
      const pos = tick % 7;
      return Array.from({ length: 7 }, (_, i) => {
        const d = (pos - i + 7) % 7;
        if (d === 0) return 3;
        if (d === 1) return 2;
        if (d === 2) return 1;
        return 0;
      });
    },
  },
  {
    id: 'essential-ping',
    code: '007',
    name: { en: 'Essential Ping', id: 'Ping Esensial', jp: 'エッセンシャル通知' },
    category: { en: 'Priority · Red LED', id: 'Prioritas · LED Merah', jp: '優先・レッドLED' },
    cadenceMs: 280,
    redLatch: true,
    soundVoice: 'sonar',
    getFrame5x5: (tick) => {
      const phase = tick % 6;
      const g = makeGrid(5, 0);
      if (phase === 0 || phase === 2) {
        // Sharp inner square flash
        for (let r = 1; r <= 3; r++) {
          for (let c = 1; c <= 3; c++) {
            g[r][c] = r === 2 && c === 2 ? 3 : 2;
          }
        }
      } else if (phase === 1 || phase === 3) {
        // Outer bold square border ring
        for (let i = 0; i < 5; i++) {
          g[0][i] = 3;
          g[4][i] = 3;
          g[i][0] = 3;
          g[i][4] = 3;
        }
        g[2][2] = 2;
      } else {
        g[2][2] = 1;
      }
      return g;
    },
    getBar7: (tick) => {
      const phase = tick % 6;
      if (phase === 0 || phase === 2) return [0, 0, 0, 0, 2, 3, 3];
      if (phase === 1 || phase === 3) return [0, 0, 0, 1, 2, 2, 3];
      return [0, 0, 0, 0, 0, 0, 1];
    },
  },
  {
    id: 'heartbeat-sync',
    code: '008',
    name: { en: 'Heartbeat Sync', id: 'Detak Sinkron', jp: 'ハートビート同期' },
    category: { en: 'Haptic · Cadence', id: 'Haptik · Ritme', jp: 'ハプティクス' },
    cadenceMs: 210,
    soundVoice: 'thump',
    getFrame5x5: (tick) => {
      const phase = tick % 8;
      const g = makeGrid(5, 0);
      const strong = phase === 0 || phase === 2;
      const decay = phase === 1 || phase === 3;
      if (strong) {
        g[1][1] = 3; g[1][3] = 3;
        g[2][0] = 2; g[2][1] = 3; g[2][2] = 3; g[2][3] = 3; g[2][4] = 2;
        g[3][1] = 3; g[3][2] = 3; g[3][3] = 3;
        g[4][2] = 3;
      } else if (decay) {
        g[1][1] = 1; g[1][3] = 1;
        g[2][1] = 2; g[2][2] = 2; g[2][3] = 2;
        g[3][2] = 2;
      } else {
        g[2][2] = 1;
      }
      return g;
    },
    getBar7: (tick) => {
      const phase = tick % 8;
      if (phase === 0) return [2, 3, 3, 3, 3, 3, 2];
      if (phase === 2) return [0, 2, 3, 3, 3, 2, 0];
      if (phase === 1 || phase === 3) return [0, 0, 1, 2, 1, 0, 0];
      return [0, 0, 0, 1, 0, 0, 0];
    },
  },
  {
    id: 'rmdhn-mark',
    code: '009',
    name: { en: 'RMDHN Mark', id: 'Marka RMDHN', jp: 'RMDHNマーク' },
    category: { en: 'Identity · Caret', id: 'Identitas · Caret', jp: 'アイデンティティ' },
    cadenceMs: 260,
    soundVoice: 'chime',
    getFrame5x5: (tick) => {
      const phase = tick % 6;
      const g = makeGrid(5, 0);
      // Iconic '^' caret mark in peak white
      g[1][2] = 3;
      g[2][1] = 3;
      g[2][3] = 3;
      g[3][0] = phase === 0 || phase === 3 ? 3 : 2;
      g[3][4] = phase === 0 || phase === 3 ? 3 : 2;
      // Square corner registration ticks
      const corner: LedLevel = phase === 1 || phase === 4 ? 2 : 1;
      g[0][0] = corner;
      g[0][4] = corner;
      g[4][0] = corner;
      g[4][4] = corner;
      if (phase === 2 || phase === 5) {
        g[4][2] = 2;
      }
      return g;
    },
    getBar7: (tick) => {
      const phase = tick % 6;
      return phase % 2 === 0 ? [3, 2, 1, 0, 1, 2, 3] : [1, 2, 3, 3, 3, 2, 1];
    },
  },
];

// Upscale a 5x5 matrix cleanly into an 11x11 hardware Glyph Matrix with subtle perimeter ring ticks
export function upscale5x5To11x11(grid5: LedLevel[][], tick: number): LedLevel[][] {
  const out = makeGrid(11, 0);
  // Subtle structural corner registration pixels on the 11x11 well
  const reg: LedLevel = tick % 4 === 0 ? 1 : 0;
  out[0][5] = reg;
  out[10][5] = reg;
  out[5][0] = reg;
  out[5][10] = reg;

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const val = grid5[r][c];
      if (val === 0) continue;
      // Map each 5x5 cell to a crisp spaced pixel on rows/cols 1,3,5,7,9 + subtle fill neighbor for high peak
      const rr = 1 + r * 2;
      const cc = 1 + c * 2;
      out[rr][cc] = val;
      if (val === 3) {
        if (r < 4 && grid5[r + 1][c] >= 2) out[rr + 1][cc] = 2;
        if (c < 4 && grid5[r][c + 1] >= 2) out[rr][cc + 1] = 2;
      }
    }
  }
  return out;
}

// Upscale a 9x9 user Composer grid directly into the center of the 11x11 hardware Matrix
export function center9x9In11x11(grid9: LedLevel[][]): LedLevel[][] {
  const out = makeGrid(11, 0);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      out[r + 1][c + 1] = grid9[r][c];
    }
  }
  return out;
}

// Compact 3x5 dot-matrix digit bitmap for live Clock & Timer inside the 11x11 Glyph Matrix
const DIGITS_3X5: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
};

function drawDigit(out: LedLevel[][], digit: string, top: number, left: number, level: LedLevel) {
  const bmp = DIGITS_3X5[digit];
  if (!bmp) return;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 3; c++) {
      if (bmp[r][c] === '1') {
        const rr = top + r;
        const cc = left + c;
        if (rr >= 0 && rr < 11 && cc >= 0 && cc < 11) {
          out[rr][cc] = level;
        }
      }
    }
  }
}

/** Renders stacked HH / MM live clock inside the 11x11 square Glyph Matrix */
export function buildClockMatrix11x11(date: Date): LedLevel[][] {
  const out = makeGrid(11, 0);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const blink = date.getSeconds() % 2 === 0;

  // Top row: HH (rows 0..4, cols 2..4 & 6..8)
  drawDigit(out, hh[0], 0, 2, 3);
  drawDigit(out, hh[1], 0, 6, 3);

  // Middle separator tick (row 5)
  if (blink) {
    out[5][1] = 2;
    out[5][9] = 2;
  } else {
    out[5][1] = 1;
    out[5][9] = 1;
  }

  // Bottom row: MM (rows 6..10, cols 2..4 & 6..8)
  drawDigit(out, mm[0], 6, 2, 2);
  drawDigit(out, mm[1], 6, 6, 2);
  return out;
}

/** Renders active Glyph Timer remaining seconds (00..99) or completion burst inside 11x11 Matrix */
export function buildTimerMatrix11x11(
  remainingSec: number,
  totalSec: number,
  isDone: boolean,
  tick: number
): LedLevel[][] {
  const out = makeGrid(11, 0);
  if (isDone) {
    // Celebratory concentric square pulse on 00:00
    const ring = tick % 3;
    for (let r = 0; r < 11; r++) {
      for (let c = 0; c < 11; c++) {
        const dist = Math.max(Math.abs(r - 5), Math.abs(c - 5));
        if (dist === ring * 2 || dist === ring * 2 + 1) out[r][c] = 3;
        else if (dist === 5) out[r][c] = 1;
      }
    }
    return out;
  }

  // Outer perimeter progress frame (40 perimeter LEDs)
  const progress = totalSec > 0 ? Math.max(0, Math.min(1, remainingSec / totalSec)) : 0;
  const perimeter: Array<[number, number]> = [];
  for (let c = 0; c < 11; c++) perimeter.push([0, c]);
  for (let r = 1; r < 11; r++) perimeter.push([r, 10]);
  for (let c = 9; c >= 0; c--) perimeter.push([10, c]);
  for (let r = 9; r >= 1; r--) perimeter.push([r, 0]);

  const litCount = Math.round(progress * perimeter.length);
  for (let i = 0; i < perimeter.length; i++) {
    const [r, c] = perimeter[i];
    if (i < litCount) {
      out[r][c] = i === litCount - 1 ? 3 : 1;
    }
  }

  // Centered 2-digit remaining value (minutes if >= 100s else seconds)
  const displayVal = remainingSec >= 100 ? Math.ceil(remainingSec / 60) : remainingSec;
  const digits = String(Math.min(99, Math.max(0, displayVal))).padStart(2, '0');
  drawDigit(out, digits[0], 3, 2, 3);
  drawDigit(out, digits[1], 3, 6, 3);
  return out;
}

/** Renders Alert preset choreography inside 11x11 Matrix + 7-segment Glyph Bar */
export function buildAlertChoreography(
  preset: AlertPresetId,
  tick: number
): { matrix: LedLevel[][]; bar7: LedLevel[]; redOn: boolean } {
  const out = makeGrid(11, 0);

  if (preset === 'call') {
    const beat = tick % 8;
    const radius = beat % 4;
    for (let r = 0; r < 11; r++) {
      for (let c = 0; c < 11; c++) {
        const d = Math.max(Math.abs(r - 5), Math.abs(c - 5));
        if (d === radius + 1) out[r][c] = 3;
        else if (d === radius) out[r][c] = 2;
        else if (d === 0) out[r][c] = beat % 2 === 0 ? 3 : 1;
      }
    }
    const bar7: LedLevel[] = Array.from({ length: 7 }, (_, i) => {
      if (beat === 0 || beat === 2 || beat === 5) return i % 2 === 0 ? 3 : 2;
      if (beat === 1 || beat === 3 || beat === 6) return i % 2 === 1 ? 3 : 1;
      return 0;
    });
    return { matrix: out, bar7, redOn: beat === 0 || beat === 4 };
  }

  if (preset === 'essential') {
    const phase = tick % 6;
    // Bold square frame with high-priority center beacon
    for (let r = 2; r <= 8; r++) {
      for (let c = 2; c <= 8; c++) {
        const isEdge = r === 2 || r === 8 || c === 2 || c === 8;
        if (isEdge) out[r][c] = phase < 3 ? 3 : 1;
      }
    }
    for (let r = 4; r <= 6; r++) {
      for (let c = 4; c <= 6; c++) {
        out[r][c] = phase % 2 === 0 ? 3 : 2;
      }
    }
    const bar7: LedLevel[] =
      phase < 2 ? [0, 0, 0, 0, 2, 3, 3] : phase < 4 ? [0, 0, 0, 0, 1, 2, 3] : [0, 0, 0, 0, 0, 1, 2];
    return { matrix: out, bar7, redOn: true };
  }

  if (preset === 'beat') {
    // 9-column audio spectrum inside the 11x11 well
    const bands = [
      [3, 5, 8, 6, 9, 6, 8, 5, 3],
      [5, 8, 6, 9, 7, 9, 6, 8, 5],
      [2, 4, 7, 5, 8, 5, 7, 4, 2],
      [6, 9, 5, 7, 9, 7, 5, 9, 6],
      [4, 6, 8, 9, 6, 9, 8, 6, 4],
      [3, 7, 4, 6, 8, 6, 4, 7, 3],
    ][tick % 6];

    for (let col = 0; col < 9; col++) {
      const h = bands[col];
      for (let row = 0; row < 9; row++) {
        const fromBottom = 9 - row;
        if (fromBottom <= h) {
          out[row + 1][col + 1] = fromBottom === h ? 3 : fromBottom >= h - 2 ? 2 : 1;
        }
      }
    }
    const peak = [5, 7, 4, 7, 6, 5][tick % 6];
    const bar7: LedLevel[] = Array.from({ length: 7 }, (_, i) => {
      const fromBottom = 7 - i;
      if (fromBottom <= peak) return fromBottom === peak ? 3 : 2;
      return 0;
    });
    return { matrix: out, bar7, redOn: tick % 2 === 0 };
  }

  // 'charge' — smooth climbing energy bar & square fill
  const fill = (tick % 8) + 1; // 1..8
  const chargeRows = Math.min(9, Math.round((fill / 8) * 9));
  for (let r = 1; r <= 9; r++) {
    const fromBottom = 10 - r;
    for (let c = 3; c <= 7; c++) {
      if (fromBottom <= chargeRows) {
        out[r][c] = fromBottom === chargeRows ? 3 : 2;
      } else if (r === 1 || r === 9 || c === 3 || c === 7) {
        out[r][c] = 1;
      }
    }
  }
  const barSegments = Math.min(7, fill);
  const bar7: LedLevel[] = Array.from({ length: 7 }, (_, i) => {
    const fromBottom = 7 - i;
    if (fromBottom <= barSegments) return fromBottom === barSegments ? 3 : 2;
    return 0;
  });
  return { matrix: out, bar7, redOn: fill === 8 };
}

// ---------- Procedural Nothing-Inspired Glyph Web Audio Synthesizer ----------

let glyphAudioCtx: AudioContext | null = null;

function getGlyphAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!glyphAudioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) glyphAudioCtx = new Ctx();
    }
    if (glyphAudioCtx && glyphAudioCtx.state === 'suspended') {
      glyphAudioCtx.resume().catch(() => {});
    }
    return glyphAudioCtx;
  } catch {
    return null;
  }
}

export function playGlyphStepTone(
  voice: 'click' | 'chime' | 'thump' | 'sonar' | 'complete',
  stepIndex: number,
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getGlyphAudioCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    if (voice === 'click') {
      // Crisp Nothing-style piezo micro-click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const freqs = [1480, 1760, 1320, 1980];
      osc.frequency.setValueAtTime(freqs[stepIndex % freqs.length], now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.022);

      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
      return;
    }

    if (voice === 'thump') {
      // Tactile linear-motor haptic thump + crisp top tick
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(stepIndex % 2 === 0 ? 155 : 128, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.075);

      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
      return;
    }

    if (voice === 'sonar') {
      // Minimalist crystal sonar ping (Nothing Essential alert signature)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const pitch = stepIndex % 2 === 0 ? 1046.5 : 1318.5; // C6 / E6
      osc.frequency.setValueAtTime(pitch, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
      return;
    }

    if (voice === 'complete') {
      // Clean 3-note ascending Glyph Timer completion chord
      const chord = [659.25, 880, 1318.5];
      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t0 = now + idx * 0.09;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.07, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
      return;
    }

    // 'chime' — sparse minimalist glass arpeggio
    const scale = [587.33, 739.99, 880, 1174.66, 987.77, 739.99];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(scale[stepIndex % scale.length], now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.048, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  } catch {
    // Gracefully ignore audio policy restrictions
  }
}

export function createStarterComposerGrid(): LedLevel[][] {
  // Bold geometric square frame with centered diamond dot pattern
  const g = makeGrid(9, 0);
  for (let i = 1; i <= 7; i++) {
    g[1][i] = 2;
    g[7][i] = 2;
    g[i][1] = 2;
    g[i][7] = 2;
  }
  g[4][4] = 3;
  g[3][4] = 3;
  g[5][4] = 3;
  g[4][3] = 3;
  g[4][5] = 3;
  g[1][1] = 3;
  g[1][7] = 3;
  g[7][1] = 3;
  g[7][7] = 3;
  return g;
}
