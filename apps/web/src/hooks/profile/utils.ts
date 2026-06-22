/**
 * Pure utility functions for profile data transformation.
 *
 * No React, no I/O — deterministic helpers for converting raw data
 * to/from typed PlayerProfile and GameSession shapes.
 *
 * @module profile/utils
 */

import { playerRepository } from '@/services/storage/playerRepository';
import type { PlayerProfile, GameSession } from './types';
import { ageFromDob } from '@/config/ageBands';

// ─── Device ID ───────────────────────────────────────────────────────────────

/** Generate a fingerprint-based device ID */
function generateDeviceId(): string {
  const nav = window.navigator;
  const screen = window.screen;
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);

  const fingerprint = [
    nav.userAgent,
    nav.language,
    screen.width,
    screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
  ].join('|');

  let hash = 0;
  for (let i = 0; i < fingerprint.length; i++) {
    const char = fingerprint.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }

  return `device_${Math.abs(hash).toString(36)}_${timestamp}_${random}`;
}

/** Get or create a stable device ID (localStorage-backed) */
export function getDeviceId(): string {
  let deviceId = playerRepository.getDeviceId();
  if (!deviceId) {
    deviceId = generateDeviceId();
    playerRepository.setDeviceId(deviceId);
  }
  return deviceId;
}

// ─── Data Converters ─────────────────────────────────────────────────────────

/** Safely cast an unknown object to a typed GameSession */
export function toGameSession(obj: unknown): GameSession {
  const o = (obj ?? {}) as Record<string, unknown>;
  return {
    id: String(o.id ?? ''),
    playerId: String(o.playerId ?? o.profile_id ?? ''),
    playerName: typeof o.playerName === 'string' ? o.playerName : '',
    date: typeof o.date === 'string'
      ? o.date
      : o.started_at
        ? new Date(String(o.started_at)).toISOString()
        : new Date().toISOString(),
    difficulty: (o.difficulty as GameSession['difficulty']) || 'easy',
    score: typeof o.score === 'number'
      ? o.score
      : (o.correct_answers && o.total_questions)
        ? Math.round((Number(o.correct_answers) / Number(o.total_questions)) * 100)
        : 0,
    correctAnswers: typeof o.correctAnswers === 'number'
      ? o.correctAnswers
      : Number(o.correct_answers ?? 0),
    totalQuestions: typeof o.totalQuestions === 'number'
      ? o.totalQuestions
      : Number(o.total_questions ?? 0),
    skills: (o.skills as GameSession['skills']) || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
    skillTotals: (o.skillTotals as GameSession['skillTotals']) || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
  };
}

/** Safely cast an unknown object to a typed PlayerProfile */
export function toPlayerProfile(obj: unknown): PlayerProfile {
  const o = (obj ?? {}) as Record<string, unknown>;
  const dob = typeof o.dob === 'string' && o.dob ? o.dob : (typeof o.date_of_birth === 'string' && o.date_of_birth ? o.date_of_birth : undefined);
  const ageFromBirth = ageFromDob(dob);
  return {
    id: String(o.id ?? ''),
    name: typeof o.name === 'string' ? o.name : 'Child',
    avatar: typeof o.avatar === 'string' ? o.avatar : '🦁',
    createdAt: typeof o.createdAt === 'string'
      ? o.createdAt
      : o.created_at
        ? new Date(String(o.created_at)).toISOString()
        : new Date().toISOString(),
    deviceId: typeof o.deviceId === 'string' ? o.deviceId : getDeviceId(),
    serverId: o.serverId ? String(o.serverId) : undefined,
    synced: typeof o.synced === 'boolean' ? o.synced : false,
    dob,
    // Prefer the DOB-derived age (canonical); fall back to a stored numeric age (legacy/offline).
    age: typeof ageFromBirth === 'number'
      ? ageFromBirth
      : (typeof o.age === 'number'
        ? o.age
        : (typeof o.age === 'string' && !isNaN(Number(o.age)) ? Number(o.age) : undefined)),
  };
}

/** Serialize PlayerProfile for localStorage/repository persistence */
export function fromPlayerProfile(p: PlayerProfile | Record<string, unknown>): PlayerProfile {
  const obj = (p ?? {}) as Record<string, unknown>;
  const dob = typeof obj.dob === 'string' && obj.dob ? obj.dob : (typeof obj.date_of_birth === 'string' && obj.date_of_birth ? obj.date_of_birth : undefined);
  const ageFromBirth = ageFromDob(dob);
  return {
    id: String(obj.id ?? ''),
    name: typeof obj.name === 'string' ? obj.name : 'Child',
    avatar: typeof obj.avatar === 'string' ? obj.avatar : '🦁',
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    deviceId: typeof obj.deviceId === 'string' ? obj.deviceId : getDeviceId(),
    serverId: obj.serverId ? String(obj.serverId) : undefined,
    synced: typeof obj.synced === 'boolean' ? obj.synced : false,
    dob,
    age: typeof ageFromBirth === 'number'
      ? ageFromBirth
      : (typeof obj.age === 'number'
        ? obj.age
        : (typeof obj.age === 'string' && !isNaN(Number(obj.age)) ? Number(obj.age) : undefined)),
  };
}

