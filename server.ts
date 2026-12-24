/// <reference types="node" />
import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const SAMPLE_RATE = 24000;

type VoicePersonaId =
  | 'troiscoups-kore'
  | 'troiscoups-zephyr'
  | 'garcon-charon'
  | 'garcon-puck'
  | 'garcon-fenrir';

type VoiceToneId = 'troiscoups' | 'doux' | 'grave' | 'energique' | 'chirurgical';

interface VoiceSegmentInput {
  uid: string;
  start: number;
  end: number;
  text: string;
}

interface VoiceGenerateBody {
  segments?: VoiceSegmentInput[];
  totalDuration?: number;
  voicePersona?: VoicePersonaId;
  voiceTone?: VoiceToneId;
  stylePrompt?: string;
}

const PERSONA_CONFIGS: Record<
  VoicePersonaId,
  { voiceName: string; baseDescription: string }
> = {
  'troiscoups-kore': {
    voiceName: 'Kore',
    baseDescription:
      'Voix féminine française native (28 ans), timbre studio chaleureux et proche du micro, posée, assurée et naturelle',
  },
  'troiscoups-zephyr': {
    voiceName: 'Zephyr',
    baseDescription:
      'Voix féminine française native (25 ans), douce, claire, lumineuse et délicate, proche du micro',
  },
  'garcon-charon': {
    voiceName: 'Charon',
    baseDescription:
      'Voix masculine française native (35 ans), timbre grave, profond, chaud et charismatique, proche du micro',
  },
  'garcon-puck': {
    voiceName: 'Puck',
    baseDescription:
      'Voix masculine française native (26 ans), timbre clair, moderne, agile et engageant, proche du micro',
  },
  'garcon-fenrir': {
    voiceName: 'Fenrir',
    baseDescription:
      'Voix masculine française native (38 ans), timbre posé, autoritaire et corporate de direction générale, proche du micro',
  },
};

const TONE_STYLE_INSTRUCTIONS: Record<VoiceToneId, string> = {
  troiscoups:
    'Style narration motion design Troiscoups : débit fluide et naturel à vitesse normale, articulation cristalline, pauses nettes entre chaque phrase, sans précipitation.',
  doux:
    'Ton particulièrement doux, apaisant, chaleureux et bienveillant : voix feutrée proche du micro, intonations rondes et rassurantes à rythme naturel.',
  grave:
    'Ton grave, solennel, posé et prestigieux : respiration calme, autorité naturelle, diction posée et profonde qui inspire confiance.',
  energique:
    'Ton dynamique, clair et engageant de film publicitaire premium : voix vivante et naturelle sans jamais accélérer artificiellement.',
  chirurgical:
    'Ton professionnel, précis et chirurgical : clarté maximale sur chaque mot-clé, neutralité élégante, rigueur stratégique.',
};

const clipCache = new Map<string, Buffer>();

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Clé GEMINI_API_KEY non configurée côté serveur. Ajoutez-la dans Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractPcmFromWav(wavBuf: Buffer): Buffer {
  if (
    wavBuf.length >= 44 &&
    wavBuf.toString('ascii', 0, 4) === 'RIFF' &&
    wavBuf.toString('ascii', 8, 12) === 'WAVE'
  ) {
    let offset = 12;
    while (offset + 8 <= wavBuf.length) {
      const chunkId = wavBuf.toString('ascii', offset, offset + 4);
      const chunkSize = wavBuf.readUInt32LE(offset + 4);
      const dataStart = offset + 8;
      if (chunkId === 'data') {
        const dataEnd = Math.min(wavBuf.length, dataStart + chunkSize);
        return wavBuf.subarray(dataStart, dataEnd);
      }
      offset = dataStart + chunkSize + (chunkSize % 2);
    }
    return wavBuf.subarray(44);
  }
  return wavBuf;
}

function trimSilenceEdges(pcm: Buffer, threshold = 160): Buffer {
  const totalSamples = Math.floor(pcm.length / 2);
  if (totalSamples < 480) return pcm;

  let startIdx = 0;
  while (startIdx < totalSamples && Math.abs(pcm.readInt16LE(startIdx * 2)) < threshold) {
    startIdx++;
  }
  let endIdx = totalSamples - 1;
  while (endIdx > startIdx && Math.abs(pcm.readInt16LE(endIdx * 2)) < threshold) {
    endIdx--;
  }

  const padStart = Math.max(0, startIdx - Math.floor(SAMPLE_RATE * 0.04));
  const padEnd = Math.min(totalSamples, endIdx + Math.floor(SAMPLE_RATE * 0.08));
  if (padEnd <= padStart) return pcm;
  return pcm.subarray(padStart * 2, padEnd * 2);
}

function buildMasterWavFromBuffer(pcm: Buffer): Buffer {
  const samples = new Int16Array(Math.floor(pcm.length / 2));
  for (let i = 0; i < samples.length; i++) {
    samples[i] = pcm.readInt16LE(i * 2);
  }
  return buildMasterWav(samples);
}

function buildMasterWav(pcmSamples: Int16Array): Buffer {
  const dataSize = pcmSamples.length * 2;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);

  const body = Buffer.from(pcmSamples.buffer, pcmSamples.byteOffset, pcmSamples.byteLength);
  return Buffer.concat([header, body]);
}

/**
 * Splits a natural-speed multi-paragraph TTS recording on deliberate silence gaps (>= 320ms)
 * into clean per-scene voice clips — without any artificial speed-up or time compression.
 */
function splitPcmBySilenceGaps(pcm: Buffer, targetCount: number): Buffer[] | null {
  if (targetCount <= 1) return [pcm];
  const totalSamples = Math.floor(pcm.length / 2);
  const windowSize = Math.floor(SAMPLE_RATE * 0.02); // 20ms RMS window
  const silentWindows: boolean[] = [];

  for (let i = 0; i + windowSize <= totalSamples; i += windowSize) {
    let peak = 0;
    for (let j = 0; j < windowSize; j++) {
      const v = Math.abs(pcm.readInt16LE((i + j) * 2));
      if (v > peak) peak = v;
    }
    silentWindows.push(peak < 210);
  }

  // Find non-silent regions bridging micro pauses < 340ms (17 windows)
  const minGapWindows = 17;
  const segments: { startWin: number; endWin: number }[] = [];
  let inSpeech = false;
  let speechStart = 0;
  let gapCount = 0;

  for (let w = 0; w < silentWindows.length; w++) {
    if (!silentWindows[w]) {
      if (!inSpeech) {
        inSpeech = true;
        speechStart = w;
      }
      gapCount = 0;
    } else if (inSpeech) {
      gapCount++;
      if (gapCount >= minGapWindows) {
        segments.push({ startWin: speechStart, endWin: w - gapCount });
        inSpeech = false;
        gapCount = 0;
      }
    }
  }
  if (inSpeech) {
    segments.push({ startWin: speechStart, endWin: silentWindows.length - 1 });
  }

  if (segments.length !== targetCount) {
    return null;
  }

  return segments.map((seg) => {
    const sSample = Math.max(0, seg.startWin * windowSize - Math.floor(SAMPLE_RATE * 0.04));
    const eSample = Math.min(totalSamples, (seg.endWin + 1) * windowSize + Math.floor(SAMPLE_RATE * 0.06));
    return pcm.subarray(sSample * 2, eSample * 2);
  });
}

async function synthesizeNaturalPcm(
  ai: GoogleGenAI,
  text: string,
  voiceName: string,
  style: string
): Promise<Buffer> {
  const cacheKey = `${voiceName}::${style}::${text}`;
  const cached = clipCache.get(cacheKey);
  if (cached) return cached;

  let lastErr: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error('Le modèle vocal n’a renvoyé aucune donnée audio.');
      }

      const rawWav = Buffer.from(base64Audio, 'base64');
      const pcm = trimSilenceEdges(extractPcmFromWav(rawWav));

      if (clipCache.size > 80) {
        const firstKey = clipCache.keys().next().value;
        if (firstKey) clipCache.delete(firstKey);
      }
      clipCache.set(cacheKey, pcm);
      return pcm;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('GenerateRequestsPerDay') || msg.includes('429')) {
        throw new Error(
          'Quota Gemini TTS atteint sur cette clé API. Utilisez directement le Micro ou l’Import MP3/WAV dans la barre Voix en bas (sans quota et 100% libre).'
        );
      }
      if (msg.includes('503') || msg.includes('UNAVAILABLE')) {
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        continue;
      }
      break;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const rawKey = (process.env.GEMINI_API_KEY || '').trim();
    const hasGeminiKey = Boolean(rawKey && rawKey !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, voiceReady: hasGeminiKey });
  });

  /**
   * Dev-only: persist a generated export (MP4/WAV) straight to ./exports.
   * Useful when the browser blocks large blob downloads (embedded browsers).
   * Enabled from the client with localStorage["hc-capture-downloads"] = "1".
   */
  if (process.env.NODE_ENV !== 'production') {
    app.post('/api/dev/save-blob', express.raw({ type: '*/*', limit: '512mb' }), (req, res) => {
      try {
        const rawName = String(req.query.name || 'export.bin');
        const name = rawName.replace(/[^a-z0-9._-]+/gi, '_') || 'export.bin';
        const dir = path.join(process.cwd(), 'exports');
        fs.mkdirSync(dir, { recursive: true });
        const file = path.join(dir, name);
        const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        fs.writeFileSync(file, body);
        res.json({ ok: true, file, bytes: body.length });
      } catch (err) {
        res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
      }
    });
  }

  /**
   * Generates natural-speed (1.0x, ZERO speedup) voice clips in ONE single Gemini request
   * to preserve API quota (1 request per full video instead of 7).
   */
  app.post('/api/voice/generate', async (req, res) => {
    try {
      const body = (req.body || {}) as VoiceGenerateBody;
      const rawSegments = Array.isArray(body.segments) ? body.segments : [];
      const segments = rawSegments
        .map((s) => ({
          uid: String(s.uid || ''),
          start: Math.max(0, Number(s.start) || 0),
          end: Math.max(0.5, Number(s.end) || 0.5),
          text: String(s.text || '').trim(),
        }))
        .filter((s) => s.text.length > 0);

      if (segments.length === 0) {
        res.status(400).json({ error: 'Aucune phrase de narration fournie.' });
        return;
      }

      const ai = getGeminiClient();
      const personaId: VoicePersonaId =
        body.voicePersona && body.voicePersona in PERSONA_CONFIGS
          ? body.voicePersona
          : 'troiscoups-kore';
      const toneId: VoiceToneId =
        body.voiceTone && body.voiceTone in TONE_STYLE_INSTRUCTIONS
          ? body.voiceTone
          : 'troiscoups';

      const persona = PERSONA_CONFIGS[personaId];
      const toneDesc = TONE_STYLE_INSTRUCTIONS[toneId];
      const customNote =
        typeof body.stylePrompt === 'string' && body.stylePrompt.trim().length > 0
          ? ` Indication complémentaire : ${body.stylePrompt.trim()}`
          : '';
      const style = `${persona.baseDescription}. ${toneDesc}${customNote} Marque une pause franche d'une demi-seconde à chaque saut de ligne.`;

      // Combine all segments into 1 SINGLE request with explicit pauses so 1 video = 1 API call
      const combinedText =
        segments.length === 1
          ? segments[0].text
          : segments.map((s) => s.text).join('\n\n... \n\n');

      const fullPcm = await synthesizeNaturalPcm(ai, combinedText, persona.voiceName, style);

      // Try clean silence split at natural 1.0x speed (never accelerated!)
      const splitClips = splitPcmBySilenceGaps(fullPcm, segments.length);

      const clips: {
        uid: string;
        startSec: number;
        durationSec: number;
        audioBase64: string;
      }[] = [];

      if (splitClips && splitClips.length === segments.length) {
        let cursorSec = 0;
        for (let i = 0; i < segments.length; i++) {
          const clipPcm = trimSilenceEdges(splitClips[i]);
          const durSec = clipPcm.length / 2 / SAMPLE_RATE;
          const startSec = Math.max(cursorSec, segments[i].start + 0.12);
          cursorSec = startSec + durSec + 0.1;
          clips.push({
            uid: segments[i].uid,
            startSec: Number(startSec.toFixed(2)),
            durationSec: Number(durSec.toFixed(2)),
            audioBase64: buildMasterWavFromBuffer(clipPcm).toString('base64'),
          });
        }
      } else {
        const durSec = fullPcm.length / 2 / SAMPLE_RATE;
        clips.push({
          uid: segments[0].uid,
          startSec: Number((segments[0].start + 0.12).toFixed(2)),
          durationSec: Number(durSec.toFixed(2)),
          audioBase64: buildMasterWavFromBuffer(fullPcm).toString('base64'),
        });
      }

      const totalDuration = Math.max(
        5,
        Number(body.totalDuration) || segments[segments.length - 1].end
      );

      res.json({
        mimeType: 'audio/wav',
        voicePersona: personaId,
        voiceTone: toneId,
        durationSec: totalDuration,
        clips,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erreur lors de la synthèse vocale Gemini.';
      console.error('[api/voice/generate]', message);
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd || !fs.existsSync(distDir)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Studio Motion HC server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
