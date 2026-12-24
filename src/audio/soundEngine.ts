import { DEFAULT_AUDIO_MIX } from '@/src/data/presets';
import { AudioMixConfig, AudioMoodId, ComputedSceneSlot, SfxPackId } from '@/src/types/studio';

export type SoundType =
  | 'whoosh'
  | 'impact'
  | 'riser'
  | 'pop'
  | 'chime'
  | 'alert'
  | 'reveal'
  | 'click'
  | 'type';

export interface ExtractedSfxItem {
  id: string;
  type: SoundType;
  label: string;
  category: string;
  audioUrl: string;
}

export const EXTRACTED_SFX_LIBRARY: ExtractedSfxItem[] = [
  { id: 'whoosh_fast', type: 'whoosh', label: 'Whoosh Rapide', category: 'Transition', audioUrl: '/assets/sfx/sfx_whoosh_fast.mp3' },
  { id: 'swish_air', type: 'whoosh', label: 'Swish Air', category: 'Transition', audioUrl: '/assets/sfx/sfx_swish_air.mp3' },
  { id: 'whip_snap', type: 'whoosh', label: 'Whip Snap', category: 'Transition', audioUrl: '/assets/sfx/sfx_whip_snap.mp3' },
  { id: 'whoosh_deep', type: 'whoosh', label: 'Whoosh Profond', category: 'Transition', audioUrl: '/assets/sfx/sfx_whoosh_deep.mp3' },
  { id: 'pack_whoosh', type: 'whoosh', label: 'Pack Whoosh', category: 'Transition', audioUrl: '/assets/sfx/sfx_pack_whoosh.mp3' },
  { id: 'circle_swoosh', type: 'whoosh', label: 'Cercle Swoosh', category: 'Transition', audioUrl: '/assets/sfx/sfx_circle_swoosh.mp3' },
  { id: 'shape_wipe', type: 'reveal', label: 'Volet Forme', category: 'Transition', audioUrl: '/assets/sfx/sfx_shape_wipe.mp3' },
  { id: 'overlay_in', type: 'reveal', label: 'Entrée Carte', category: 'Révélation', audioUrl: '/assets/sfx/sfx_overlay_in.mp3' },
  { id: 'card_slide', type: 'whoosh', label: 'Glisse Carte', category: 'Interface', audioUrl: '/assets/sfx/sfx_card_slide.mp3' },
  { id: 'swipe_up', type: 'whoosh', label: 'Swipe Haut', category: 'Interface', audioUrl: '/assets/sfx/sfx_swipe_up.mp3' },
  { id: 'pop_clean', type: 'pop', label: 'Pop Net', category: 'Bulle', audioUrl: '/assets/sfx/sfx_pop_clean.mp3' },
  { id: 'pop_sub', type: 'pop', label: 'Pop Doux', category: 'Bulle', audioUrl: '/assets/sfx/sfx_pop_sub.mp3' },
  { id: 'box_pop', type: 'pop', label: 'Pop Boîte', category: 'Bulle', audioUrl: '/assets/sfx/sfx_box_pop.mp3' },
  { id: 'thumb_pop', type: 'pop', label: 'Pop Pouce', category: 'Social', audioUrl: '/assets/sfx/sfx_thumb_pop.mp3' },
  { id: 'boom_accent', type: 'impact', label: 'Boom Accent', category: 'Impact', audioUrl: '/assets/sfx/sfx_boom_accent.mp3' },
  { id: 'glitch_hit', type: 'alert', label: 'Glitch Hit', category: 'Impact', audioUrl: '/assets/sfx/sfx_glitch_hit.mp3' },
  { id: 'mouse_click', type: 'click', label: 'Clic Souris', category: 'Interface', audioUrl: '/assets/sfx/sfx_mouse_click.mp3' },
  { id: 'subscribe_click', type: 'click', label: 'Clic Abonné', category: 'Social', audioUrl: '/assets/sfx/sfx_subscribe_click.mp3' },
  { id: 'type_hit', type: 'type', label: 'Touche Clavier', category: 'Texte', audioUrl: '/assets/sfx/sfx_type_hit.mp3' },
  { id: 'counter_tick', type: 'type', label: 'Tick Compteur', category: 'Chiffres', audioUrl: '/assets/sfx/sfx_counter_tick.mp3' },
  { id: 'counter_roll', type: 'chime', label: 'Roulement KPI', category: 'Chiffres', audioUrl: '/assets/sfx/sfx_counter_roll.mp3' },
  { id: 'bell_ding', type: 'chime', label: 'Cloche Ding', category: 'Succès', audioUrl: '/assets/sfx/sfx_bell_ding.mp3' },
  { id: 'sparkle_bling', type: 'chime', label: 'Bling Éclat', category: 'Succès', audioUrl: '/assets/sfx/sfx_sparkle_bling.mp3' },
  { id: 'end_chime', type: 'chime', label: 'Chime Finale', category: 'Succès', audioUrl: '/assets/sfx/sfx_end_chime.mp3' },
  { id: 'kinetic_riser', type: 'riser', label: 'Riser Cinétique', category: 'Montée', audioUrl: '/assets/sfx/sfx_kinetic_riser.mp3' },
];

export const YOUTUBE_PACK_MAP: Record<SoundType, string> = {
  whoosh: '/assets/sfx/sfx_whoosh_fast.mp3',
  impact: '/assets/sfx/sfx_boom_accent.mp3',
  riser: '/assets/sfx/sfx_kinetic_riser.mp3',
  pop: '/assets/sfx/sfx_pop_clean.mp3',
  chime: '/assets/sfx/sfx_bell_ding.mp3',
  alert: '/assets/sfx/sfx_glitch_hit.mp3',
  reveal: '/assets/sfx/sfx_overlay_in.mp3',
  click: '/assets/sfx/sfx_mouse_click.mp3',
  type: '/assets/sfx/sfx_type_hit.mp3',
};

interface MoodConfig {
  bpm: number;
  chords: { bass: number; pad: number[]; arp: number[] }[];
  kickVol: number;
  hatVol: number;
  padType: OscillatorType;
}

const MOOD_CONFIGS: Record<AudioMoodId, MoodConfig> = {
  'troiscoups-lounge': {
    bpm: 98,
    kickVol: 0.11,
    hatVol: 0.016,
    padType: 'sine',
    // Warm F#m9 - Dmaj9 - Bm7 - C#7sus4 calm motion lounge progression from reference video
    chords: [
      { bass: 92.5, pad: [185.0, 220.0, 277.18, 329.63], arp: [369.99, 440.0, 554.37, 659.25] },
      { bass: 73.42, pad: [146.83, 220.0, 277.18, 329.63], arp: [293.66, 369.99, 440.0, 659.25] },
      { bass: 61.74, pad: [123.47, 185.0, 220.0, 293.66], arp: [293.66, 369.99, 440.0, 587.33] },
      { bass: 69.3, pad: [138.59, 185.0, 246.94, 329.63], arp: [277.18, 369.99, 493.88, 659.25] },
    ],
  },
  'corporate-pulse': {
    bpm: 112,
    kickVol: 0.16,
    hatVol: 0.028,
    padType: 'triangle',
    chords: [
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 329.63], arp: [293.66, 349.23, 440.0, 523.25] },
      { bass: 58.27, pad: [116.54, 174.61, 220.0, 293.66], arp: [293.66, 349.23, 440.0, 587.33] },
      { bass: 73.42, pad: [146.83, 220.0, 277.18, 369.99], arp: [293.66, 369.99, 440.0, 587.33] },
      { bass: 98.0, pad: [146.83, 196.0, 246.94, 369.99], arp: [293.66, 392.0, 493.88, 739.99] },
      { bass: 110.0, pad: [164.81, 220.0, 277.18, 329.63], arp: [329.63, 440.0, 554.37, 659.25] },
    ],
  },
  'prestige-piano': {
    bpm: 84,
    kickVol: 0.07,
    hatVol: 0.012,
    padType: 'sine',
    chords: [
      { bass: 65.41, pad: [130.81, 196.0, 246.94, 329.63], arp: [392.0, 493.88, 523.25, 659.25] },
      { bass: 87.31, pad: [174.61, 220.0, 261.63, 329.63], arp: [349.23, 440.0, 523.25, 659.25] },
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 349.23], arp: [349.23, 440.0, 523.25, 587.33] },
      { bass: 98.0, pad: [146.83, 196.0, 246.94, 329.63], arp: [392.0, 493.88, 587.33, 783.99] },
    ],
  },
  'urban-impact': {
    bpm: 124,
    kickVol: 0.24,
    hatVol: 0.04,
    padType: 'sawtooth',
    chords: [
      { bass: 55.0, pad: [110.0, 164.81, 220.0], arp: [220.0, 261.63, 329.63, 440.0] },
      { bass: 65.41, pad: [130.81, 196.0, 261.63], arp: [261.63, 329.63, 392.0, 523.25] },
      { bass: 73.42, pad: [146.83, 220.0, 293.66], arp: [293.66, 349.23, 440.0, 587.33] },
      { bass: 61.74, pad: [123.47, 185.0, 246.94], arp: [246.94, 329.63, 392.0, 493.88] },
    ],
  },
  'minimal-ambient': {
    bpm: 96,
    kickVol: 0.1,
    hatVol: 0.02,
    padType: 'sine',
    chords: [
      { bass: 82.41, pad: [164.81, 246.94, 329.63, 392.0], arp: [329.63, 392.0, 493.88, 659.25] },
      { bass: 73.42, pad: [146.83, 220.0, 293.66, 369.99], arp: [293.66, 369.99, 440.0, 587.33] },
      { bass: 65.41, pad: [130.81, 196.0, 246.94, 329.63], arp: [261.63, 329.63, 392.0, 523.25] },
      { bass: 98.0, pad: [146.83, 196.0, 293.66, 369.99], arp: [293.66, 392.0, 493.88, 587.33] },
    ],
  },
  'afro-groove': {
    bpm: 106,
    kickVol: 0.2,
    hatVol: 0.045,
    padType: 'triangle',
    chords: [
      { bass: 73.42, pad: [146.83, 220.0, 261.63, 349.23], arp: [440.0, 523.25, 587.33, 659.25] },
      { bass: 65.41, pad: [130.81, 196.0, 261.63, 329.63], arp: [392.0, 523.25, 587.33, 659.25] },
      { bass: 87.31, pad: [174.61, 220.0, 293.66, 349.23], arp: [440.0, 523.25, 659.25, 783.99] },
      { bass: 82.41, pad: [164.81, 196.0, 246.94, 329.63], arp: [392.0, 493.88, 587.33, 659.25] },
    ],
  },
  'cinematic-rise': {
    bpm: 92,
    kickVol: 0.14,
    hatVol: 0.018,
    padType: 'sawtooth',
    chords: [
      { bass: 55.0, pad: [110.0, 164.81, 220.0, 329.63], arp: [220.0, 329.63, 440.0, 554.37] },
      { bass: 65.41, pad: [130.81, 196.0, 261.63, 392.0], arp: [261.63, 392.0, 523.25, 659.25] },
      { bass: 73.42, pad: [146.83, 220.0, 293.66, 440.0], arp: [293.66, 440.0, 587.33, 739.99] },
      { bass: 82.41, pad: [164.81, 246.94, 329.63, 493.88], arp: [329.63, 493.88, 659.25, 880.0] },
    ],
  },
};

function makePinkAirBuffer(ctx: BaseAudioContext, durSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    const pink = (b0 + b1 + b2 + white * 0.12) * 1.4;
    const env = Math.sin((i / len) * Math.PI);
    data[i] = Math.max(-1, Math.min(1, pink * env));
  }
  return buf;
}

function scheduleTroiscoupsSfx(
  ctx: BaseAudioContext,
  dest: AudioNode,
  type: SoundType,
  safeWhen: number
): void {
  switch (type) {
    case 'whoosh': {
      // Silky Troiscoups satin air swish + velvet sub lift
      const dur = 0.28;
      const noise = ctx.createBufferSource();
      noise.buffer = makePinkAirBuffer(ctx, dur);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(320, safeWhen);
      bp.frequency.exponentialRampToValueAtTime(1950, safeWhen + 0.12);
      bp.frequency.exponentialRampToValueAtTime(420, safeWhen + dur);
      bp.Q.value = 1.05;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, safeWhen);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, safeWhen);
      g.gain.exponentialRampToValueAtTime(0.26, safeWhen + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, safeWhen + dur);

      noise.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      g.connect(dest);
      noise.start(safeWhen);

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(98, safeWhen + 0.02);
      sub.frequency.exponentialRampToValueAtTime(44, safeWhen + 0.19);
      subGain.gain.setValueAtTime(0.001, safeWhen + 0.02);
      subGain.gain.exponentialRampToValueAtTime(0.14, safeWhen + 0.055);
      subGain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.2);
      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(safeWhen + 0.02);
      sub.stop(safeWhen + 0.22);
      break;
    }

    case 'impact': {
      // Deep velvet sub drop + soft air knock (reference video transition/outro)
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(124, safeWhen);
      sub.frequency.exponentialRampToValueAtTime(36, safeWhen + 0.32);
      subGain.gain.setValueAtTime(0.001, safeWhen);
      subGain.gain.exponentialRampToValueAtTime(0.36, safeWhen + 0.014);
      subGain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.42);
      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(safeWhen);
      sub.stop(safeWhen + 0.44);

      const knock = ctx.createBufferSource();
      knock.buffer = makePinkAirBuffer(ctx, 0.06);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(640, safeWhen);
      const kg = ctx.createGain();
      kg.gain.setValueAtTime(0.24, safeWhen);
      kg.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.055);
      knock.connect(lp);
      lp.connect(kg);
      kg.connect(dest);
      knock.start(safeWhen);
      break;
    }

    case 'riser': {
      // Silk reverse air breath into reveal
      const dur = 0.46;
      const src = ctx.createBufferSource();
      src.buffer = makePinkAirBuffer(ctx, dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(300, safeWhen);
      bp.frequency.exponentialRampToValueAtTime(2900, safeWhen + dur);
      bp.Q.value = 1.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, safeWhen);
      g.gain.exponentialRampToValueAtTime(0.2, safeWhen + dur - 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, safeWhen + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(safeWhen);
      break;
    }

    case 'pop': {
      // Glassy bubble pop with subtle octave harmonic
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();
      const hGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(390, safeWhen);
      osc.frequency.exponentialRampToValueAtTime(920, safeWhen + 0.055);
      harm.type = 'sine';
      harm.frequency.setValueAtTime(780, safeWhen);
      harm.frequency.exponentialRampToValueAtTime(1480, safeWhen + 0.055);

      gain.gain.setValueAtTime(0.001, safeWhen);
      gain.gain.exponentialRampToValueAtTime(0.21, safeWhen + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.09);
      hGain.gain.setValueAtTime(0.001, safeWhen);
      hGain.gain.exponentialRampToValueAtTime(0.06, safeWhen + 0.01);
      hGain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.075);

      osc.connect(gain);
      harm.connect(hGain);
      gain.connect(dest);
      hGain.connect(dest);
      osc.start(safeWhen);
      harm.start(safeWhen);
      osc.stop(safeWhen + 0.1);
      harm.stop(safeWhen + 0.09);
      break;
    }

    case 'chime': {
      // Crystalline major-9th bell cascade (like $30,000 / Airbnb reveal)
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        const t0 = safeWhen + idx * 0.036;
        osc.frequency.setValueAtTime(f, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
        osc.connect(g);
        g.connect(dest);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
      break;
    }

    case 'reveal': {
      // Warm horizon chord swell + subtle sparkle ping
      [220.0, 277.18, 329.63, 440.0].forEach((f) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, safeWhen);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1400, safeWhen);
        g.gain.setValueAtTime(0.001, safeWhen);
        g.gain.exponentialRampToValueAtTime(0.085, safeWhen + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.68);
        osc.connect(lp);
        lp.connect(g);
        g.connect(dest);
        osc.start(safeWhen);
        osc.stop(safeWhen + 0.72);
      });

      const ping = ctx.createOscillator();
      const pg = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(1108.73, safeWhen + 0.08);
      pg.gain.setValueAtTime(0.001, safeWhen + 0.08);
      pg.gain.exponentialRampToValueAtTime(0.08, safeWhen + 0.1);
      pg.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.52);
      ping.connect(pg);
      pg.connect(dest);
      ping.start(safeWhen + 0.08);
      ping.stop(safeWhen + 0.55);
      break;
    }

    case 'alert': {
      // Soft muted dismiss tap (crossed pills / disabled switch)
      [0, 0.065].forEach((off, idx) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const f0 = idx === 0 ? 225 : 175;
        osc.frequency.setValueAtTime(f0, safeWhen + off);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.62, safeWhen + off + 0.055);
        lp.type = 'lowpass';
        lp.frequency.value = 460;
        g.gain.setValueAtTime(0.001, safeWhen + off);
        g.gain.exponentialRampToValueAtTime(0.16, safeWhen + off + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, safeWhen + off + 0.075);
        osc.connect(lp);
        lp.connect(g);
        g.connect(dest);
        osc.start(safeWhen + off);
        osc.stop(safeWhen + off + 0.085);
      });
      break;
    }

    case 'click': {
      // Crisp Troiscoups tactile UI toggle switch snap
      const body = ctx.createOscillator();
      const bg = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(680, safeWhen);
      body.frequency.exponentialRampToValueAtTime(310, safeWhen + 0.032);
      bg.gain.setValueAtTime(0.22, safeWhen);
      bg.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.042);
      body.connect(bg);
      bg.connect(dest);
      body.start(safeWhen);
      body.stop(safeWhen + 0.05);

      const snap = ctx.createBufferSource();
      snap.buffer = makePinkAirBuffer(ctx, 0.018);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1650;
      bp.Q.value = 2.0;
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.24, safeWhen);
      sg.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.018);
      snap.connect(bp);
      bp.connect(sg);
      sg.connect(dest);
      snap.start(safeWhen);
      break;
    }

    case 'type': {
      // Flip-counter / mechanical keystroke micro-tick (~1730Hz resonance)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1820, safeWhen);
      osc.frequency.exponentialRampToValueAtTime(540, safeWhen + 0.018);
      g.gain.setValueAtTime(0.14, safeWhen);
      g.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.024);
      osc.connect(g);
      g.connect(dest);
      osc.start(safeWhen);
      osc.stop(safeWhen + 0.028);

      const thock = ctx.createOscillator();
      const tg = ctx.createGain();
      thock.type = 'sine';
      thock.frequency.setValueAtTime(340, safeWhen);
      thock.frequency.exponentialRampToValueAtTime(140, safeWhen + 0.016);
      tg.gain.setValueAtTime(0.1, safeWhen);
      tg.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.022);
      thock.connect(tg);
      tg.connect(dest);
      thock.start(safeWhen);
      thock.stop(safeWhen + 0.026);
      break;
    }
  }
}

function scheduleSfx(
  ctx: BaseAudioContext,
  dest: AudioNode,
  type: SoundType,
  when: number,
  pack: SfxPackId = 'troiscoups'
): void {
  const safeWhen = Math.max(0, when);
  if (pack === 'troiscoups' || pack === 'youtube-pack') {
    scheduleTroiscoupsSfx(ctx, dest, type, safeWhen);
    return;
  }
  switch (type) {
    case 'whoosh': {
      const dur = 0.34;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(240, safeWhen);
      filter.frequency.exponentialRampToValueAtTime(2200, safeWhen + 0.14);
      filter.frequency.exponentialRampToValueAtTime(340, safeWhen + dur);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, safeWhen);
      gain.gain.exponentialRampToValueAtTime(0.28, safeWhen + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start(safeWhen);

      // Subtle low-end air punch
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110, safeWhen + 0.04);
      sub.frequency.exponentialRampToValueAtTime(42, safeWhen + 0.2);
      subGain.gain.setValueAtTime(0.001, safeWhen + 0.04);
      subGain.gain.exponentialRampToValueAtTime(0.18, safeWhen + 0.07);
      subGain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.22);
      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(safeWhen + 0.04);
      sub.stop(safeWhen + 0.24);
      break;
    }

    case 'impact': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, safeWhen);
      osc.frequency.exponentialRampToValueAtTime(38, safeWhen + 0.28);
      gain.gain.setValueAtTime(0.001, safeWhen);
      gain.gain.exponentialRampToValueAtTime(0.36, safeWhen + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.45);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(safeWhen);
      osc.stop(safeWhen + 0.48);

      // Crisp transient snap
      const snapLen = Math.floor(ctx.sampleRate * 0.045);
      const snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
      const snapData = snapBuf.getChannelData(0);
      for (let i = 0; i < snapLen; i++) {
        snapData[i] = (Math.random() * 2 - 1) * (1 - i / snapLen);
      }
      const snap = ctx.createBufferSource();
      snap.buffer = snapBuf;
      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.22, safeWhen);
      snapGain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.045);
      snap.connect(snapGain);
      snapGain.connect(dest);
      snap.start(safeWhen);
      break;
    }

    case 'riser': {
      const dur = 0.5;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * (i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(300, safeWhen);
      bp.frequency.exponentialRampToValueAtTime(3600, safeWhen + dur);
      bp.Q.value = 2.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, safeWhen);
      g.gain.exponentialRampToValueAtTime(0.22, safeWhen + dur - 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, safeWhen + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(safeWhen);
      break;
    }

    case 'pop': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, safeWhen);
      osc.frequency.exponentialRampToValueAtTime(880, safeWhen + 0.065);
      gain.gain.setValueAtTime(0.001, safeWhen);
      gain.gain.exponentialRampToValueAtTime(0.2, safeWhen + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.11);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(safeWhen);
      osc.stop(safeWhen + 0.12);
      break;
    }

    case 'chime': {
      [587.33, 739.99, 880.0, 1174.66].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t0 = safeWhen + idx * 0.045;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(t0);
        osc.stop(t0 + 0.48);
      });
      break;
    }

    case 'reveal': {
      [293.66, 440.0, 587.33].forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, safeWhen);
        gain.gain.setValueAtTime(0.001, safeWhen);
        gain.gain.exponentialRampToValueAtTime(0.13, safeWhen + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.58);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(safeWhen);
        osc.stop(safeWhen + 0.62);
      });
      break;
    }

    case 'alert': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(175, safeWhen);
      osc.frequency.exponentialRampToValueAtTime(88, safeWhen + 0.25);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 580;
      gain.gain.setValueAtTime(0.001, safeWhen);
      gain.gain.exponentialRampToValueAtTime(0.18, safeWhen + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.3);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(safeWhen);
      osc.stop(safeWhen + 0.32);
      break;
    }

    case 'click': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1040, safeWhen);
      osc.frequency.exponentialRampToValueAtTime(280, safeWhen + 0.045);
      gain.gain.setValueAtTime(0.2, safeWhen);
      gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.055);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(safeWhen);
      osc.stop(safeWhen + 0.065);
      break;
    }

    case 'type': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1500, safeWhen);
      osc.frequency.exponentialRampToValueAtTime(620, safeWhen + 0.02);
      gain.gain.setValueAtTime(0.1, safeWhen);
      gain.gain.exponentialRampToValueAtTime(0.001, safeWhen + 0.028);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(safeWhen);
      osc.stop(safeWhen + 0.032);
      break;
    }
  }
}

function scheduleBeatEvent(
  ctx: BaseAudioContext,
  dest: AudioNode,
  stepIndex: number,
  when: number,
  mood: AudioMoodId
): void {
  const cfg = MOOD_CONFIGS[mood];
  const beatSec = 60 / cfg.bpm;
  const beat = stepIndex / 2;
  const chordIdx = Math.floor(beat / 8) % cfg.chords.length;
  const chord = cfg.chords[chordIdx];
  const isDownbeat = stepIndex % 2 === 0;
  const beatInBar = Math.floor(beat) % 4;
  const isChordStart = Math.floor(beat) % 8 === 0 && isDownbeat;

  if (isChordStart) {
    const padDur = 8 * beatSec;
    chord.pad.forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = cfg.padType;
      osc.frequency.setValueAtTime(freq, when);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cfg.padType === 'sawtooth' ? 680 : 1100, when);
      gain.gain.setValueAtTime(0.001, when);
      gain.gain.linearRampToValueAtTime(cfg.padType === 'sawtooth' ? 0.022 : 0.036, when + 0.3);
      gain.gain.setValueAtTime(0.03, when + padDur - 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, when + padDur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + padDur + 0.05);
    });
  }

  if (isDownbeat && (beatInBar === 0 || beatInBar === 2)) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(chord.bass, when);
    gain.gain.setValueAtTime(0.001, when);
    gain.gain.exponentialRampToValueAtTime(0.13, when + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, when + beatSec * 1.4);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + beatSec * 1.45);
  }

  if (isDownbeat && (beatInBar === 0 || (mood === 'urban-impact' ? true : beatInBar === 2))) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.11);
    gain.gain.setValueAtTime(cfg.kickVol, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.16);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.18);
  }

  if (!isDownbeat) {
    const len = Math.floor(ctx.sampleRate * 0.032);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(cfg.hatVol, when);
    g.gain.exponentialRampToValueAtTime(0.001, when + 0.032);
    src.connect(hp);
    hp.connect(g);
    g.connect(dest);
    src.start(when);
  }

  const arpFreq = chord.arp[stepIndex % chord.arp.length];
  if (stepIndex % 2 === 0 || mood === 'minimal-ambient' || mood === 'afro-groove') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = mood === 'afro-groove' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(arpFreq, when);
    gain.gain.setValueAtTime(0.001, when);
    gain.gain.exponentialRampToValueAtTime(0.045, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.24);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.26);
  }
}

function createReverbImpulse(ctx: BaseAudioContext, seconds = 1.6, decay = 3.2): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const envelope = Math.pow(1 - i / length, decay);
      data[i] = (Math.random() * 2 - 1) * envelope * 0.7;
    }
  }
  return buffer;
}

function collectSceneSfxCues(
  slots: ComputedSceneSlot[],
  durationSec: number,
  pack: SfxPackId = 'troiscoups'
): { time: number; type: SoundType }[] {
  const cues: { time: number; type: SoundType }[] = [];

  for (const slot of slots) {
    const dur = Math.max(1, slot.end - slot.start);

    if (pack === 'troiscoups' || pack === 'youtube-pack') {
      // Fine-grained Troiscoups / YouTube Pack rhythm matching card transitions, typing bursts, pills & switches
      if (slot.start <= 0.02) {
        cues.push({ time: 0.06, type: 'type' });
        cues.push({ time: 0.18, type: 'type' });
        cues.push({ time: 0.34, type: 'pop' });
      } else if (slot.key === 'solution' || slot.key === 'cta') {
        cues.push({ time: slot.start, type: 'impact' });
        cues.push({ time: slot.start + 0.05, type: 'reveal' });
      } else {
        cues.push({ time: slot.start, type: 'whoosh' });
      }

      if (slot.key === 'hook') {
        cues.push({ time: slot.start + dur * 0.36, type: 'whoosh' });
        cues.push({ time: slot.start + dur * 0.46, type: 'alert' });
        cues.push({ time: slot.start + dur * 0.54, type: 'alert' });
        cues.push({ time: slot.start + dur * 0.66, type: 'whoosh' });
        cues.push({ time: slot.start + dur * 0.78, type: 'click' });
        cues.push({ time: slot.start + dur * 0.86, type: 'pop' });
      } else if (slot.key === 'tension') {
        cues.push({ time: slot.start + dur * 0.2, type: 'pop' });
        cues.push({ time: slot.start + dur * 0.35, type: 'whoosh' });
        cues.push({ time: slot.start + dur * 0.52, type: 'click' });
        cues.push({ time: slot.start + dur * 0.58, type: 'chime' });
        cues.push({ time: slot.start + dur * 0.68, type: 'impact' });
        cues.push({ time: slot.start + dur * 0.84, type: 'pop' });
      } else if (slot.key === 'solution') {
        // Search bar rapid keystroke ticks
        [0.05, 0.1, 0.15, 0.2, 0.25].forEach((frac) => {
          cues.push({ time: slot.start + dur * frac, type: 'type' });
        });
        cues.push({ time: slot.start + dur * 0.3, type: 'whoosh' });
        cues.push({ time: slot.start + dur * 0.44, type: 'riser' });
        cues.push({ time: slot.start + dur * 0.56, type: 'whoosh' });
        // 4 sequential switches turning ON
        [0.62, 0.7, 0.78, 0.86].forEach((frac) => {
          cues.push({ time: slot.start + dur * frac, type: 'click' });
        });
      } else if (slot.key === 'metrics') {
        cues.push({ time: slot.start + dur * 0.14, type: 'click' });
        cues.push({ time: slot.start + dur * 0.28, type: 'impact' });
        cues.push({ time: slot.start + dur * 0.4, type: 'pop' });
        cues.push({ time: slot.start + dur * 0.52, type: 'pop' });
        cues.push({ time: slot.start + dur * 0.64, type: 'chime' });
      } else if (slot.key === 'pillars') {
        cues.push({ time: slot.start + dur * 0.16, type: 'pop' });
        cues.push({ time: slot.start + dur * 0.34, type: 'whoosh' });
        cues.push({ time: slot.start + dur * 0.46, type: 'pop' });
        cues.push({ time: slot.start + dur * 0.6, type: 'pop' });
        cues.push({ time: slot.start + dur * 0.74, type: 'chime' });
      } else if (slot.key === 'team') {
        cues.push({ time: slot.start + dur * 0.18, type: 'riser' });
        cues.push({ time: slot.start + dur * 0.42, type: 'whoosh' });
        cues.push({ time: slot.start + dur * 0.62, type: 'pop' });
        cues.push({ time: slot.start + dur * 0.82, type: 'chime' });
      } else if (slot.key === 'cta') {
        cues.push({ time: slot.start + dur * 0.14, type: 'click' });
        cues.push({ time: slot.start + dur * 0.38, type: 'impact' });
        cues.push({ time: slot.start + dur * 0.42, type: 'reveal' });
        cues.push({ time: slot.start + dur * 0.64, type: 'chime' });
      } else {
        cues.push({ time: slot.start + dur * 0.45, type: 'pop' });
      }
      continue;
    }

    // Classic studio cues
    if (slot.start > 0.02 && slot.start < durationSec) {
      if (slot.key === 'solution' || slot.key === 'cta') {
        cues.push({ time: slot.start, type: 'impact' });
        cues.push({ time: slot.start + 0.04, type: 'reveal' });
      } else if (slot.key === 'metrics') {
        cues.push({ time: slot.start, type: 'whoosh' });
        cues.push({ time: slot.start + 0.14, type: 'chime' });
      } else {
        cues.push({ time: slot.start, type: 'whoosh' });
      }
    } else if (slot.start <= 0.02) {
      cues.push({ time: 0.08, type: 'pop' });
    }

    const mid = slot.start + dur * 0.45;
    if (mid < durationSec) {
      if (slot.key === 'tension') cues.push({ time: mid, type: 'alert' });
      else if (slot.key === 'cta') cues.push({ time: mid, type: 'click' });
      else if (slot.key === 'hook') {
        cues.push({ time: slot.start + dur * 0.56, type: 'type' });
        cues.push({ time: slot.start + dur * 0.68, type: 'type' });
        cues.push({ time: slot.start + dur * 0.82, type: 'click' });
      } else {
        cues.push({ time: mid, type: 'pop' });
      }
    }

    const preEnd = slot.end - 0.5;
    if (preEnd > slot.start + 1 && preEnd < durationSec - 0.5 && (slot.key === 'tension' || slot.key === 'team')) {
      cues.push({ time: preEnd, type: 'riser' });
    }
  }

  return cues
    .filter((c) => c.time >= 0 && c.time < durationSec - 0.05)
    .sort((a, b) => a.time - b.time);
}

class MotionSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private voiceBus: GainNode | null = null;
  private exportDest: MediaStreamAudioDestinationNode | null = null;

  private enabled = true;
  private mood: AudioMoodId = 'corporate-pulse';
  private mix: AudioMixConfig = { ...DEFAULT_AUDIO_MIX };
  private lastStep = -1;

  private decodedCache = new Map<string, AudioBuffer>();
  private loadingPromises = new Map<string, Promise<AudioBuffer | null>>();
  private activeMusicSource: AudioBufferSourceNode | null = null;
  private activeVoiceSources: { source: AudioBufferSourceNode; gain: GainNode; id: string }[] = [];
  private activeCustomMusicKey: string | null = null;
  private activeVoiceSignature: string | null = null;
  private buffersPlaying = false;

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.95 : 0;

      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      this.voiceBus = this.ctx.createGain();

      this.musicBus.gain.value = this.mix.musicVolume;
      this.sfxBus.gain.value = this.mix.sfxEnabled ? this.mix.sfxVolume : 0;
      this.voiceBus.gain.value = this.mix.voiceVolume;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.ratio.value = 3.5;

      this.musicBus.connect(this.masterGain);
      this.sfxBus.connect(this.masterGain);
      this.voiceBus.connect(this.masterGain);

      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      this.exportDest = this.ctx.createMediaStreamDestination();
      comp.connect(this.exportDest);
    }
    return this.ctx;
  }

  public async preloadAudioUrl(url: string | null): Promise<AudioBuffer | null> {
    if (!url) return null;
    const cached = this.decodedCache.get(url);
    if (cached) return cached;
    const existingPromise = this.loadingPromises.get(url);
    if (existingPromise) return existingPromise;

    const ctx = this.ensureGraph();
    if (!ctx) return null;

    const promise = (async () => {
      try {
        const resp = await fetch(url);
        const arr = await resp.arrayBuffer();
        const buf = await ctx.decodeAudioData(arr);
        this.decodedCache.set(url, buf);
        return buf;
      } catch {
        return null;
      } finally {
        this.loadingPromises.delete(url);
      }
    })();

    this.loadingPromises.set(url, promise);
    return promise;
  }

  public setMood(mood: AudioMoodId): void {
    if (this.mood !== mood) {
      this.mood = mood;
      this.lastStep = -1;
    }
  }

  private getVoiceSignature(mix: AudioMixConfig): string {
    if (mix.voiceClips && mix.voiceClips.length > 0) {
      return mix.voiceClips
        .map((c) => `${c.id}:${c.audioUrl}:${c.startSec.toFixed(2)}:${c.muted ? 1 : 0}`)
        .join('|');
    }
    return mix.voiceUrl ? `${mix.voiceUrl}:${mix.voiceDelaySec.toFixed(2)}` : '';
  }

  public setMixConfig(nextMix: AudioMixConfig): void {
    const musicChanged =
      nextMix.musicSource !== this.mix.musicSource ||
      nextMix.customMusicUrl !== this.mix.customMusicUrl;
    const voiceStructureChanged =
      this.getVoiceSignature(nextMix) !== this.getVoiceSignature(this.mix);

    this.mix = nextMix;

    if (nextMix.customMusicUrl) void this.preloadAudioUrl(nextMix.customMusicUrl);
    if (nextMix.voiceUrl) void this.preloadAudioUrl(nextMix.voiceUrl);
    if (nextMix.voiceClips) {
      for (const clip of nextMix.voiceClips) {
        if (clip.audioUrl) void this.preloadAudioUrl(clip.audioUrl);
      }
    }
    if (nextMix.sfxPack === 'youtube-pack') {
      for (const item of EXTRACTED_SFX_LIBRARY) {
        void this.preloadAudioUrl(item.audioUrl);
      }
    }
    if (nextMix.customSfxEvents) {
      for (const ev of nextMix.customSfxEvents) {
        if (ev.audioUrl) void this.preloadAudioUrl(ev.audioUrl);
      }
    }

    if (this.ctx) {
      if (this.sfxBus) {
        this.sfxBus.gain.setTargetAtTime(
          nextMix.sfxEnabled ? nextMix.sfxVolume : 0,
          this.ctx.currentTime,
          0.02
        );
      }
      if (this.voiceBus) {
        this.voiceBus.gain.setTargetAtTime(nextMix.voiceVolume, this.ctx.currentTime, 0.02);
      }
      if (this.musicBus) {
        this.musicBus.gain.setTargetAtTime(
          nextMix.musicSource === 'none' ? 0 : nextMix.musicVolume,
          this.ctx.currentTime,
          0.03
        );
      }
      if (nextMix.voiceClips) {
        for (const active of this.activeVoiceSources) {
          const clip = nextMix.voiceClips.find((c) => c.id === active.id);
          if (clip) {
            active.gain.gain.setTargetAtTime(
              clip.muted ? 0 : clip.volume,
              this.ctx.currentTime,
              0.02
            );
          }
        }
      }
    }

    if (musicChanged || voiceStructureChanged) {
      this.stopActiveBuffers();
    }
  }

  public unlock(): boolean {
    const ctx = this.ensureGraph();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx.state === 'running';
  }

  public isRunning(): boolean {
    return this.ctx?.state === 'running';
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (!val) this.stopActiveBuffers();
    const ctx = this.ensureGraph();
    if (ctx && this.masterGain) {
      if (val && ctx.state === 'suspended') {
        void ctx.resume();
      }
      this.masterGain.gain.setTargetAtTime(val ? 0.95 : 0, ctx.currentTime, 0.03);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getExportStream(): MediaStream | null {
    this.ensureGraph();
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.exportDest?.stream ?? null;
  }

  public stopActiveBuffers(): void {
    if (this.activeMusicSource) {
      try {
        this.activeMusicSource.stop();
      } catch {
        // ignore
      }
      this.activeMusicSource.disconnect();
      this.activeMusicSource = null;
    }
    for (const active of this.activeVoiceSources) {
      try {
        active.source.stop();
      } catch {
        // ignore
      }
      active.source.disconnect();
      active.gain.disconnect();
    }
    this.activeVoiceSources = [];
    this.activeCustomMusicKey = null;
    this.activeVoiceSignature = null;
    this.buffersPlaying = false;
  }

  private scheduleVoiceClipLive(
    ctx: AudioContext,
    now: number,
    time: number,
    clipId: string,
    buf: AudioBuffer,
    startSec: number,
    volume: number
  ): void {
    if (!this.voiceBus) return;
    const rel = time - startSec;
    if (rel >= buf.duration) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const clipGain = ctx.createGain();
    clipGain.gain.value = volume;
    src.connect(clipGain);
    clipGain.connect(this.voiceBus);
    if (rel < 0) {
      src.start(now + Math.abs(rel), 0);
    } else {
      src.start(now, rel);
    }
    this.activeVoiceSources.push({ source: src, gain: clipGain, id: clipId });
  }

  private startBuffersAt(time: number): void {
    this.stopActiveBuffers();
    if (!this.enabled) return;
    const ctx = this.ensureGraph();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    if (this.mix.musicSource === 'custom' && this.mix.customMusicUrl && this.musicBus) {
      const mBuf = this.decodedCache.get(this.mix.customMusicUrl);
      if (mBuf) {
        const src = ctx.createBufferSource();
        src.buffer = mBuf;
        src.loop = true;
        src.connect(this.musicBus);
        src.start(now, time % Math.max(0.1, mBuf.duration));
        this.activeMusicSource = src;
        this.activeCustomMusicKey = this.mix.customMusicUrl;
      } else {
        void this.preloadAudioUrl(this.mix.customMusicUrl);
      }
    }

    const clips = this.mix.voiceClips ?? [];
    if (clips.length > 0 && this.voiceBus) {
      for (const clip of clips) {
        if (clip.muted || !clip.audioUrl) continue;
        const vBuf = this.decodedCache.get(clip.audioUrl);
        if (vBuf) {
          this.scheduleVoiceClipLive(ctx, now, time, clip.id, vBuf, clip.startSec, clip.volume);
        } else {
          void this.preloadAudioUrl(clip.audioUrl);
        }
      }
      this.activeVoiceSignature = this.getVoiceSignature(this.mix);
    } else if (this.mix.voiceUrl && this.voiceBus) {
      const vBuf = this.decodedCache.get(this.mix.voiceUrl);
      if (vBuf) {
        this.scheduleVoiceClipLive(
          ctx,
          now,
          time,
          'legacy-voice',
          vBuf,
          this.mix.voiceDelaySec,
          1
        );
        this.activeVoiceSignature = this.getVoiceSignature(this.mix);
      } else {
        void this.preloadAudioUrl(this.mix.voiceUrl);
      }
    }

    this.buffersPlaying = true;
  }

  public reset(time = 0): void {
    const stepDur = 60 / MOOD_CONFIGS[this.mood].bpm / 2;
    this.lastStep = Math.floor(time / stepDur) - 1;
    this.stopActiveBuffers();
  }

  private scheduleSampleOrSynthSfx(
    ctx: BaseAudioContext,
    dest: AudioNode,
    type: SoundType,
    when: number,
    pack: SfxPackId,
    explicitAudioUrl?: string,
    sampleBufferOverride?: AudioBuffer | null
  ): void {
    const safeWhen = Math.max(0, when);
    const resolvedUrl =
      explicitAudioUrl ||
      ((pack === 'youtube-pack' || pack === 'troiscoups') ? YOUTUBE_PACK_MAP[type] : undefined);
    const buf = sampleBufferOverride ?? (resolvedUrl ? this.decodedCache.get(resolvedUrl) : undefined);
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(dest);
      src.start(safeWhen);
      // Keep a touch of the designed sub layer under the real sample.
      if (pack === 'troiscoups') {
        const blend = ctx.createGain();
        blend.gain.value = 0.32;
        blend.connect(dest);
        scheduleTroiscoupsSfx(ctx, blend, type, safeWhen);
      }
      return;
    }
    if (resolvedUrl) {
      void this.preloadAudioUrl(resolvedUrl);
    }
    scheduleSfx(ctx, dest, type, safeWhen, pack);
  }

  public previewSfx(
    type: SoundType = 'impact',
    packOverride?: SfxPackId,
    gainScale = 1,
    audioUrlOverride?: string
  ): void {
    this.unlock();
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxBus) return;
    const pack = packOverride ?? this.mix.sfxPack ?? 'troiscoups';
    const targetUrl =
      audioUrlOverride ||
      ((pack === 'youtube-pack' || pack === 'troiscoups') ? YOUTUBE_PACK_MAP[type] : undefined);

    const play = async () => {
      if (!this.sfxBus) return;
      let loadedBuf: AudioBuffer | null = null;
      if (targetUrl) {
        loadedBuf = this.decodedCache.get(targetUrl) ?? (await this.preloadAudioUrl(targetUrl));
      }
      const g = ctx.createGain();
      g.gain.value = gainScale;
      g.connect(this.sfxBus);
      this.scheduleSampleOrSynthSfx(
        ctx,
        g,
        type,
        ctx.currentTime + 0.015,
        pack,
        targetUrl,
        loadedBuf
      );
    };
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        void play();
      });
      return;
    }
    void play();
  }

  public syncTime(
    prevTime: number,
    currentTime: number,
    isPlaying: boolean,
    slots: ComputedSceneSlot[]
  ): void {
    if (!isPlaying || !this.enabled) {
      if (this.buffersPlaying) this.stopActiveBuffers();
      return;
    }
    const ctx = this.ensureGraph();
    if (!ctx || !this.musicBus || !this.sfxBus || ctx.state === 'suspended') return;

    const delta = currentTime - prevTime;
    if (delta <= 0 || delta > 0.25) {
      this.reset(currentTime);
      this.startBuffersAt(currentTime);
      return;
    }

    const customReady =
      this.mix.musicSource === 'custom' &&
      !!this.mix.customMusicUrl &&
      this.decodedCache.has(this.mix.customMusicUrl) &&
      this.activeCustomMusicKey !== this.mix.customMusicUrl;

    const expectedVoiceSig = this.getVoiceSignature(this.mix);
    const clipsAllDecoded =
      this.mix.voiceClips && this.mix.voiceClips.length > 0
        ? this.mix.voiceClips.every((c) => c.muted || !c.audioUrl || this.decodedCache.has(c.audioUrl))
        : !this.mix.voiceUrl || this.decodedCache.has(this.mix.voiceUrl);
    const voiceReady =
      Boolean(expectedVoiceSig) &&
      clipsAllDecoded &&
      this.activeVoiceSignature !== expectedVoiceSig;

    if (!this.buffersPlaying || customReady || voiceReady) {
      this.startBuffersAt(currentTime);
    }

    const now = ctx.currentTime;

    // Auto-duck music when ANY voice clip is actively speaking
    let voiceActiveNow = false;
    if (this.mix.duckMusicOnVoice) {
      const clips = this.mix.voiceClips ?? [];
      if (clips.length > 0) {
        for (const clip of clips) {
          if (clip.muted) continue;
          const vBuf = this.decodedCache.get(clip.audioUrl);
          const dur = vBuf?.duration ?? clip.durationSec;
          if (currentTime >= clip.startSec && currentTime <= clip.startSec + dur) {
            voiceActiveNow = true;
            break;
          }
        }
      } else if (this.mix.voiceUrl) {
        const vBuf = this.decodedCache.get(this.mix.voiceUrl);
        if (vBuf) {
          const rel = currentTime - this.mix.voiceDelaySec;
          if (rel >= 0 && rel <= vBuf.duration) {
            voiceActiveNow = true;
          }
        }
      }
    }

    const targetMusicGain =
      this.mix.musicSource === 'none'
        ? 0
        : voiceActiveNow
          ? this.mix.musicVolume * 0.28
          : this.mix.musicVolume;
    this.musicBus.gain.setTargetAtTime(targetMusicGain, now, 0.08);

    // Trigger SFX cues (automatic + custom placed SFX blocks)
    const sfxPack = this.mix.sfxPack ?? 'troiscoups';
    if (this.mix.sfxEnabled && this.mix.sfxVolume > 0) {
      if (this.mix.useAutoSfx !== false) {
        const cues = collectSceneSfxCues(slots, currentTime + 5, sfxPack);
        for (const cue of cues) {
          if (cue.time > prevTime && cue.time <= currentTime) {
            this.scheduleSampleOrSynthSfx(ctx, this.sfxBus, cue.type, now, sfxPack);
          }
        }
      }
      const customSfx = this.mix.customSfxEvents ?? [];
      for (const ev of customSfx) {
        if (ev.timeSec > prevTime && ev.timeSec <= currentTime) {
          const g = ctx.createGain();
          g.gain.value = ev.volume ?? 1;
          g.connect(this.sfxBus);
          this.scheduleSampleOrSynthSfx(ctx, g, ev.type, now, sfxPack, ev.audioUrl);
        }
      }
    }

    // Trigger procedural music beats when using preset music
    if (this.mix.musicSource === 'preset') {
      const stepDur = 60 / MOOD_CONFIGS[this.mood].bpm / 2;
      const currentStep = Math.floor(currentTime / stepDur);
      if (currentStep > this.lastStep) {
        this.lastStep = currentStep;
        scheduleBeatEvent(ctx, this.musicBus, currentStep, now, this.mood);
      }
    }
  }

  public async renderAudioBuffer(
    durationSec: number,
    mood: AudioMoodId,
    slots: ComputedSceneSlot[],
    sampleRate = 44100,
    mix: AudioMixConfig = this.mix
  ): Promise<AudioBuffer> {
    const clips = mix.voiceClips ?? [];
    const sfxPack = mix.sfxPack ?? 'troiscoups';
    const sfxUrlSet = new Set<string>();
    if (mix.sfxEnabled && mix.sfxVolume > 0) {
      if (sfxPack === 'youtube-pack' || sfxPack === 'troiscoups') {
        Object.values(YOUTUBE_PACK_MAP).forEach((u) => sfxUrlSet.add(u));
      }
      for (const ev of mix.customSfxEvents ?? []) {
        if (ev.audioUrl) sfxUrlSet.add(ev.audioUrl);
      }
    }
    const sfxUrls = Array.from(sfxUrlSet);

    const [customMusicBuf, legacyVoiceBuf, clipBufs, sfxBufs] = await Promise.all([
      mix.musicSource === 'custom' && mix.customMusicUrl
        ? this.preloadAudioUrl(mix.customMusicUrl)
        : Promise.resolve(null),
      clips.length === 0 && mix.voiceUrl
        ? this.preloadAudioUrl(mix.voiceUrl)
        : Promise.resolve(null),
      Promise.all(
        clips.map((c) =>
          !c.muted && c.audioUrl ? this.preloadAudioUrl(c.audioUrl) : Promise.resolve(null)
        )
      ),
      Promise.all(sfxUrls.map((u) => this.preloadAudioUrl(u))),
    ]);

    const sfxBufMap = new Map<string, AudioBuffer>();
    sfxUrls.forEach((u, i) => {
      const b = sfxBufs[i];
      if (b) sfxBufMap.set(u, b);
    });

    const totalSamples = Math.ceil(durationSec * sampleRate);
    const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

    const master = offline.createGain();
    master.gain.value = 0.95;

    const musicBus = offline.createGain();
    const sfxBus = offline.createGain();
    const voiceBus = offline.createGain();

    const baseMusicVol = mix.musicSource === 'none' ? 0 : mix.musicVolume;
    musicBus.gain.setValueAtTime(baseMusicVol, 0);
    sfxBus.gain.value = mix.sfxEnabled ? mix.sfxVolume : 0;
    voiceBus.gain.value = mix.voiceVolume;

    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 3.5;

    const limiter = offline.createDynamicsCompressor();
    limiter.threshold.value = -2.5;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.12;

    // Loudness stage: the bus lands around -22 LUFS before this, which is too quiet
    // for web playback. Lift after the glue compressor, then let the limiter catch peaks.
    const loudness = offline.createGain();
    loudness.gain.value = 2.0; // ≈ +6 dB → ≈ -16 LUFS integrated, true peak below -0.5 dBTP

    const reverb = offline.createConvolver();
    reverb.buffer = createReverbImpulse(offline);
    const reverbReturn = offline.createGain();
    reverbReturn.gain.value = 0.13;

    musicBus.connect(master);
    sfxBus.connect(master);
    voiceBus.connect(master);
    sfxBus.connect(reverb);
    reverb.connect(reverbReturn);
    reverbReturn.connect(master);
    master.connect(comp);
    comp.connect(loudness);
    loudness.connect(limiter);
    limiter.connect(offline.destination);

    // 1. Music layer
    if (mix.musicSource === 'custom' && customMusicBuf) {
      const src = offline.createBufferSource();
      src.buffer = customMusicBuf;
      src.loop = true;
      src.connect(musicBus);
      src.start(0, 0);
      src.stop(durationSec);
    } else if (mix.musicSource === 'preset') {
      const stepDur = 60 / MOOD_CONFIGS[mood].bpm / 2;
      const totalSteps = Math.floor(durationSec / stepDur);
      for (let s = 0; s < totalSteps; s++) {
        scheduleBeatEvent(offline, musicBus, s, s * stepDur, mood);
      }
    }

    // 2. SFX layer (auto + custom placed events)
    if (mix.sfxEnabled && mix.sfxVolume > 0) {
      if (mix.useAutoSfx !== false) {
        const cues = collectSceneSfxCues(slots, durationSec, sfxPack);
        for (const cue of cues) {
          if (cue.time < durationSec - 0.05) {
            const packUrl =
              sfxPack === 'youtube-pack' || sfxPack === 'troiscoups'
                ? YOUTUBE_PACK_MAP[cue.type]
                : undefined;
            this.scheduleSampleOrSynthSfx(
              offline,
              sfxBus,
              cue.type,
              cue.time,
              sfxPack,
              packUrl,
              packUrl ? sfxBufMap.get(packUrl) ?? null : null
            );
          }
        }
      }
      for (const ev of mix.customSfxEvents ?? []) {
        if (ev.timeSec >= 0 && ev.timeSec < durationSec - 0.05) {
          const g = offline.createGain();
          g.gain.value = ev.volume ?? 1;
          g.connect(sfxBus);
          const resolvedUrl =
            ev.audioUrl ||
            ((sfxPack === 'youtube-pack' || sfxPack === 'troiscoups')
              ? YOUTUBE_PACK_MAP[ev.type]
              : undefined);
          this.scheduleSampleOrSynthSfx(
            offline,
            g,
            ev.type,
            ev.timeSec,
            sfxPack,
            resolvedUrl,
            resolvedUrl ? sfxBufMap.get(resolvedUrl) ?? null : null
          );
        }
      }
    }

    // 3. Voiceover layer (multi-clips OR legacy single track) + ducking
    const duckRanges: { start: number; end: number }[] = [];
    if (clips.length > 0) {
      clips.forEach((clip, idx) => {
        const buf = clipBufs[idx];
        if (!buf || clip.muted || clip.startSec >= durationSec) return;
        const src = offline.createBufferSource();
        src.buffer = buf;
        const cGain = offline.createGain();
        cGain.gain.value = clip.volume;
        src.connect(cGain);
        cGain.connect(voiceBus);
        const startAt = Math.max(0, clip.startSec);
        const playDur = Math.min(buf.duration, durationSec - startAt);
        src.start(startAt, 0, playDur);
        duckRanges.push({ start: startAt, end: startAt + playDur });
      });
    } else if (legacyVoiceBuf && mix.voiceDelaySec < durationSec) {
      const vSrc = offline.createBufferSource();
      vSrc.buffer = legacyVoiceBuf;
      vSrc.connect(voiceBus);
      const startAt = Math.max(0, mix.voiceDelaySec);
      const playDur = Math.min(legacyVoiceBuf.duration, durationSec - startAt);
      vSrc.start(startAt, 0, playDur);
      duckRanges.push({ start: startAt, end: startAt + playDur });
    }

    if (mix.duckMusicOnVoice && baseMusicVol > 0 && duckRanges.length > 0) {
      const duckVol = baseMusicVol * 0.28;
      for (const r of duckRanges) {
        const duckEnd = Math.min(durationSec, r.end);
        musicBus.gain.setValueAtTime(baseMusicVol, Math.max(0, r.start - 0.05));
        musicBus.gain.linearRampToValueAtTime(duckVol, Math.min(durationSec, r.start + 0.16));
        if (duckEnd < durationSec - 0.25) {
          musicBus.gain.setValueAtTime(duckVol, Math.max(r.start, duckEnd - 0.08));
          musicBus.gain.linearRampToValueAtTime(baseMusicVol, Math.min(durationSec, duckEnd + 0.24));
        }
      }
    }

    master.gain.setValueAtTime(0.95, Math.max(0, durationSec - 0.8));
    master.gain.linearRampToValueAtTime(0.001, durationSec);

    return offline.startRendering();
  }

  public async renderWavBlob(
    durationSec: number,
    mood: AudioMoodId,
    slots: ComputedSceneSlot[],
    mix: AudioMixConfig = this.mix
  ): Promise<Blob> {
    const rendered = await this.renderAudioBuffer(durationSec, mood, slots, 44100, mix);
    return audioBufferToWavBlob(rendered);
  }

  public async renderVoiceOnlyWavBlob(
    durationSec: number,
    mix: AudioMixConfig = this.mix,
    sampleRate = 44100
  ): Promise<Blob> {
    const clips = mix.voiceClips ?? [];
    const activeClips = clips.filter((c) => !c.muted && Boolean(c.audioUrl));

    const [legacyVoiceBuf, clipBufs] = await Promise.all([
      clips.length === 0 && mix.voiceUrl
        ? this.preloadAudioUrl(mix.voiceUrl)
        : Promise.resolve(null),
      Promise.all(activeClips.map((c) => this.preloadAudioUrl(c.audioUrl))),
    ]);

    let requiredDur = durationSec;
    activeClips.forEach((c, idx) => {
      const b = clipBufs[idx];
      if (b) requiredDur = Math.max(requiredDur, c.startSec + b.duration);
    });
    if (legacyVoiceBuf) {
      requiredDur = Math.max(requiredDur, mix.voiceDelaySec + legacyVoiceBuf.duration);
    }

    const totalSamples = Math.max(1, Math.ceil(requiredDur * sampleRate));
    const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

    const voiceBus = offline.createGain();
    voiceBus.gain.value = Math.max(0.05, mix.voiceVolume);
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -8;
    comp.ratio.value = 3;
    voiceBus.connect(comp);
    comp.connect(offline.destination);

    let scheduledCount = 0;
    if (activeClips.length > 0) {
      activeClips.forEach((clip, idx) => {
        const buf = clipBufs[idx];
        if (!buf) return;
        const src = offline.createBufferSource();
        src.buffer = buf;
        const cGain = offline.createGain();
        cGain.gain.value = clip.volume ?? 1;
        src.connect(cGain);
        cGain.connect(voiceBus);
        src.start(Math.max(0, clip.startSec));
        scheduledCount++;
      });
    } else if (legacyVoiceBuf) {
      const vSrc = offline.createBufferSource();
      vSrc.buffer = legacyVoiceBuf;
      vSrc.connect(voiceBus);
      vSrc.start(Math.max(0, mix.voiceDelaySec));
      scheduledCount++;
    }

    if (scheduledCount === 0) {
      throw new Error('Aucune voix off active à télécharger.');
    }

    const rendered = await offline.startRendering();
    return audioBufferToWavBlob(rendered);
  }

  public async renderSingleVoiceClipWavBlob(
    audioUrl: string,
    gainMultiplier = 1,
    sampleRate = 44100
  ): Promise<Blob> {
    const buf = await this.preloadAudioUrl(audioUrl);
    if (!buf) {
      throw new Error('Impossible de décoder le fichier audio de ce clip vocal.');
    }
    const totalSamples = Math.max(1, Math.ceil(buf.duration * sampleRate));
    const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
    const src = offline.createBufferSource();
    src.buffer = buf;
    const gain = offline.createGain();
    gain.gain.value = Math.max(0.05, gainMultiplier);
    src.connect(gain);
    gain.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    return audioBufferToWavBlob(rendered);
  }
}

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.length;
  const blockAlign = numChannels * 2;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels = [buffer.getChannelData(0), buffer.getChannelData(1)];
  let offset = 44;
  for (let i = 0; i < samples; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export const soundEngine = new MotionSoundEngine();
