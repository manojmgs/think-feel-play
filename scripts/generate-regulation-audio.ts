/**
 * generate-regulation-audio.ts
 *
 * Dev tooling: pre-renders age- and emotion-aware regulation voice clips with
 * ElevenLabs and writes them to apps/web/public/audio/regulation/<lang>/<band>/.
 *
 * Cost discipline (ElevenLabs Free = 10k credits/month):
 *   - English-only by default. Other languages stay OFF until UX is validated,
 *     so we don't burn credits on locales we haven't tested the feel of.
 *   - Only the base "calm" emotion is enabled by default. Extra emotions are
 *     scaffolded but kept minimal — generating all bands x emotions x langs
 *     upfront (25+ clips) is wasteful before we like the voices.
 *
 * Usage:
 *   npx tsx scripts/generate-regulation-audio.ts --check     # verify key + show credits, no generation
 *   npx tsx scripts/generate-regulation-audio.ts --dry-run   # list clips + estimated character cost
 *   npx tsx scripts/generate-regulation-audio.ts --age=3-5   # generate one band only
 *   npx tsx scripts/generate-regulation-audio.ts             # generate all enabled English clips
 *
 * Voice IDs can be overridden via env (ELEVENLABS_VOICE_ID_3_5, ..._14_18).
 */

import { config as loadEnv } from "dotenv";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

// .env.local holds the real secrets; override anything a base .env may have set
// (e.g. an empty ELEVENLABS_API_KEY placeholder).
loadEnv({ path: ".env.local", override: true });

// ─── Config ─────────────────────────────────────────────────────────────────

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  throw new Error("Missing ELEVENLABS_API_KEY in .env.local");
}

// Canonical bands (packages/config/src/ageBands.ts). Local copy: this is a
// standalone build script, not app domain logic.
type AgeBand = "3-5" | "6-7" | "8-10" | "11-13" | "14-18";

type VoiceSettings = {
  stability: number;
  similarityBoost: number;
  style: number;
  speed: number;
  useSpeakerBoost: boolean;
};

type VoiceProfile = {
  /** ElevenLabs premade voice id. */
  voiceId: string;
  /** Human label, for logs only. */
  name: string;
  /** Why this voice fits the band. */
  note: string;
  settings: VoiceSettings;
};

/**
 * Voice profile per age band.
 * speed:     <1 slows speech; >1 speeds up.
 * stability: higher = calmer/flatter; lower = more emotional range.
 * style:     higher = more expressive (also costs latency/credits).
 */
const VOICE_BY_AGE: Record<AgeBand, VoiceProfile> = {
  // Warm caregiver, soft storybook narrator. Slow, gentle, non-threatening.
  "3-5": {
    voiceId: process.env.ELEVENLABS_VOICE_ID_3_5 ?? "XrExE9yKIg1WjnnlVkGX", // Matilda
    name: "Matilda",
    note: "warm caregiver / toddler storybook",
    settings: { stability: 0.62, similarityBoost: 0.8, style: 0.3, speed: 0.78, useSpeakerBoost: true },
  },
  // Cheerful young guide, bright kindergarten-teacher energy.
  "6-7": {
    voiceId: process.env.ELEVENLABS_VOICE_ID_6_7 ?? "cgSgspJ2msm6clMCkdW9", // Jessica
    name: "Jessica",
    note: "cheerful, encouraging young guide",
    settings: { stability: 0.45, similarityBoost: 0.8, style: 0.45, speed: 0.88, useSpeakerBoost: true },
  },
  // Confident, friendly adventure / mission narrator. Clear, lightly heroic.
  "8-10": {
    voiceId: process.env.ELEVENLABS_VOICE_ID_8_10 ?? "JBFqnCBsd6RMkjVDRZzb", // George
    name: "George",
    note: "confident game / mission narrator",
    settings: { stability: 0.5, similarityBoost: 0.8, style: 0.4, speed: 0.97, useSpeakerBoost: true },
  },
  // Steady, supportive, respectful older-sibling tone. Calm, not childish.
  "11-13": {
    voiceId: process.env.ELEVENLABS_VOICE_ID_11_13 ?? "EXAVITQu4vr4xnSDxMaL", // Sarah
    name: "Sarah",
    note: "supportive older-sibling",
    settings: { stability: 0.55, similarityBoost: 0.8, style: 0.25, speed: 1.0, useSpeakerBoost: true },
  },
  // Mature, grounded, low-energy. Calm coach / meditation. Warm but quiet.
  "14-18": {
    voiceId: process.env.ELEVENLABS_VOICE_ID_14_18 ?? "pFZP5JQG7iQjIQuC4Bku", // Lily
    name: "Lily",
    note: "calm coach / meditation",
    settings: { stability: 0.72, similarityBoost: 0.85, style: 0.15, speed: 0.9, useSpeakerBoost: true },
  },
};

/**
 * Emotion = the regulation intent of the clip. "calm" is the base anchor used
 * before a session. Add more (e.g. "frustrated", "excited") later — keep the
 * set minimal until we've validated the calm voices, to protect free credits.
 */
type Emotion = "calm";

type Clip = {
  id: string;
  band: AgeBand;
  emotion: Emotion;
  text: string;
};

// Breathing copy: pacing via commas/ellipses (not emoji). Explicit breath
// structure — "in, hold, out" — reads more reliably than dots alone.
// Shame-free, learning language only. No medical / therapy claims.
const CLIPS: Clip[] = [
  {
    id: "start",
    band: "3-5",
    emotion: "calm",
    text:
      "Hi friend. Let's wake up Bear Belly together. Put your hands on your tummy... " +
      "Big breath in... hold for a moment... and soft breath out. You did it.",
  },
  {
    id: "start",
    band: "6-7",
    emotion: "calm",
    text:
      "Hi superstar! Let's power up our calm. Breathe in, two, three... " +
      "hold for a moment... and slowly let it go. Nice and easy. You're ready.",
  },
  {
    id: "start",
    band: "8-10",
    emotion: "calm",
    text:
      "Mission check. Let's charge your Focus Shield. Big breath in... " +
      "hold for a moment... and breathe out slowly. Shield ready. Let's go.",
  },
  {
    id: "start",
    band: "11-13",
    emotion: "calm",
    text:
      "Hey. Quick reset before we start. Take a slow breath in... " +
      "hold for a second... and let it go. Notice how your body feels right now.",
  },
  {
    id: "start",
    band: "14-18",
    emotion: "calm",
    text:
      "Take a moment to arrive. Breathe in slowly... hold... and release. " +
      "There's no right answer here. Just notice what's present.",
  },
];

const LANG = "en";
const MODEL_ID = "eleven_multilingual_v2";
const OUTPUT_FORMAT = "mp3_44100_128";

// ─── CLI ──────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const hasFlag = (name: string) => args.includes(`--${name}`);
const flagValue = (name: string): string | undefined =>
  args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];

const CHECK_ONLY = hasFlag("check");
const DRY_RUN = hasFlag("dry-run");
const AGE_FILTER = flagValue("age") as AgeBand | undefined;

const outputPath = (clip: Clip) =>
  `apps/web/public/audio/regulation/${LANG}/${clip.band}/${clip.emotion}-${clip.id}.mp3`;

// ─── ElevenLabs ─────────────────────────────────────────────────────────────

const elevenlabs = new ElevenLabsClient({ apiKey });

type Subscription = {
  tier?: string;
  character_count?: number;
  character_limit?: number;
};

/** Verify the key works and report remaining credits via the REST endpoint. */
async function checkKey(): Promise<Subscription | null> {
  const res = await fetch("https://api.elevenlabs.io/v1/user/subscription", {
    headers: { "xi-api-key": apiKey as string },
  });

  if (res.ok) {
    const sub = (await res.json()) as Subscription;
    const used = sub.character_count ?? 0;
    const limit = sub.character_limit ?? 0;
    console.log(`Key OK. Tier: ${sub.tier ?? "unknown"}`);
    console.log(`Credits: ${used} / ${limit} used (${Math.max(limit - used, 0)} remaining)`);
    return sub;
  }

  const body = await res.text().catch(() => "");
  // A scoped key authenticates but may lack `user_read`. That still means the
  // key is valid for text_to_speech — we just can't report credit balance.
  if (res.status === 401 && body.includes("missing_permissions")) {
    console.log("Key OK (scoped). Credit balance unavailable — key lacks `user_read` permission.");
    console.log("  Tip: create a key with `user_read` if you want this script to show remaining credits.");
    return null;
  }

  throw new Error(`ElevenLabs key check failed: ${res.status} ${res.statusText} ${body}`.trim());
}

async function toBuffer(audio: unknown): Promise<Buffer> {
  if (audio instanceof ArrayBuffer) return Buffer.from(audio);
  if (audio instanceof Uint8Array) return Buffer.from(audio);

  if (audio && typeof audio === "object" && "arrayBuffer" in audio) {
    const candidate = audio as { arrayBuffer: () => Promise<ArrayBuffer> };
    return Buffer.from(await candidate.arrayBuffer());
  }

  if (audio && typeof audio === "object" && Symbol.asyncIterator in audio) {
    const chunks: Buffer[] = [];
    for await (const chunk of audio as AsyncIterable<Uint8Array>) {
      chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  throw new Error("Unsupported ElevenLabs audio response type");
}

async function generateClip(clip: Clip): Promise<void> {
  const profile = VOICE_BY_AGE[clip.band];
  const path = outputPath(clip);
  console.log(`Generating ${clip.band}/${clip.emotion} -> ${profile.name} (${profile.note})`);

  const audio = await elevenlabs.textToSpeech.convert(profile.voiceId, {
    text: clip.text,
    modelId: MODEL_ID,
    outputFormat: OUTPUT_FORMAT,
    voiceSettings: profile.settings,
  });

  const buffer = await toBuffer(audio);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, buffer);
  console.log(`  Wrote ${path} (${buffer.length} bytes)`);
}

// ─── Main ───────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  await checkKey();
  if (CHECK_ONLY) return;

  const selected = CLIPS.filter((c) => !AGE_FILTER || c.band === AGE_FILTER);
  if (selected.length === 0) {
    throw new Error(
      `No clips match --age=${AGE_FILTER ?? ""}. Valid bands: ${Object.keys(VOICE_BY_AGE).join(", ")}`,
    );
  }

  const totalChars = selected.reduce((sum, c) => sum + c.text.length, 0);
  console.log(`\nPlan: ${selected.length} clip(s), lang=${LANG}, ~${totalChars} characters (credits).`);

  if (DRY_RUN) {
    for (const clip of selected) {
      console.log(`  [dry] ${outputPath(clip)} (${clip.text.length} chars)`);
    }
    console.log("\nDry run only. No audio generated, no credits used.");
    return;
  }

  for (const clip of selected) {
    await generateClip(clip);
  }
  console.log("\nDone generating regulation audio.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});