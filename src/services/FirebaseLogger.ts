/**
 * FirebaseLogger - Production-Safe Logging Service
 *
 * Provides controlled logging to Firebase Firestore with:
 * - On/off toggle via feature flags (minimizes costs in production)
 * - Configurable log levels via environment variable
 * - Essential vs verbose event categorization
 * - Sampling rate support for high-volume events
 *
 * Cost Considerations:
 * - By default, logging is OFF in production to avoid Firestore write costs
 * - Enable via VITE_FIREBASE_LOGGING_LEVEL env var or featureFlags.firebaseLogging
 * - Essential events (errors, profile/game lifecycle) are logged when enabled
 * - Verbose events (clicks, page views) only when analyticsVerbose is true
 */

import { db } from '@/config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { featureFlags } from '@/config/featureFlags';

// ============================================================================
// TYPES
// ============================================================================

export type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'off';

export interface LogEntry {
  level: LogLevel;
  message: string;
  userId?: string;
  email?: string;
  metadata?: Record<string, unknown>;
  timestamp?: number;
  category?: 'essential' | 'verbose';
}

interface LoggerConfig {
  level: LogLevel;
  enableFirestore: boolean;
  enableConsole: boolean;
  sampleRate: number; // 0-100, percentage of events to log
}

// ============================================================================
// CONSTANTS
// ============================================================================

// Essential events that are always logged when logging is enabled
const ESSENTIAL_EVENTS = new Set([
  'PROFILE_CREATED',
  'PROFILE_DELETED',
  'PROFILE_SYNCED',
  'GAME_START',
  'GAME_COMPLETE',
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
  'LOGOUT',
  'ERROR',
  'AUTH_ERROR',
  'API_ERROR',
  'PAYMENT_SUCCESS',
  'PAYMENT_FAILED',
]);

// Log level hierarchy for filtering
const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
  off: -1,
};

// ============================================================================
// CONFIGURATION
// ============================================================================

function getLoggerConfig(): LoggerConfig {
  // Read from environment
  const envLevel = (
    typeof import.meta !== 'undefined' &&
    import.meta.env?.VITE_FIREBASE_LOGGING_LEVEL
  ) || 'off';

  const envSampleRate = parseInt(
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ANALYTICS_SAMPLE_RATE) || '100',
    10
  );

  // Parse level
  let level: LogLevel = 'off';
  if (['error', 'warn', 'info', 'debug', 'off'].includes(envLevel)) {
    level = envLevel as LogLevel;
  }

  // Enable Firestore logging only if:
  // 1. featureFlags.firebaseLogging is true, AND
  // 2. level is not 'off'
  const enableFirestore = featureFlags.firebaseLogging && level !== 'off';

  // Console logging in development
  const isDev = typeof import.meta !== 'undefined' && import.meta.env?.DEV;
  const enableConsole = isDev || level === 'debug';

  return {
    level,
    enableFirestore,
    enableConsole,
    sampleRate: Math.min(100, Math.max(0, envSampleRate)),
  };
}

// ============================================================================
// FIREBASE LOGGER SERVICE
// ============================================================================

class FirebaseLoggerService {
  private config: LoggerConfig;

  constructor() {
    this.config = getLoggerConfig();
  }

  /**
   * Reload configuration (useful after feature flag changes)
   */
  reloadConfig(): void {
    this.config = getLoggerConfig();
  }

  /**
   * Check if a log level should be logged
   */
  private shouldLog(level: LogLevel): boolean {
    if (this.config.level === 'off') return false;
    return LOG_LEVEL_PRIORITY[level] <= LOG_LEVEL_PRIORITY[this.config.level];
  }

  /**
   * Check if event should be sampled (for high-volume events)
   */
  private shouldSample(): boolean {
    if (this.config.sampleRate >= 100) return true;
    if (this.config.sampleRate <= 0) return false;
    return Math.random() * 100 < this.config.sampleRate;
  }

  /**
   * Check if event is essential (always logged when logging enabled)
   */
  private isEssentialEvent(eventOrMessage: string): boolean {
    return ESSENTIAL_EVENTS.has(eventOrMessage.toUpperCase());
  }

  /**
   * Core logging method
   */
  private async log(entry: LogEntry): Promise<void> {
    const { level, message, userId, email, metadata, category } = entry;

    // Check if we should log this level
    if (!this.shouldLog(level)) return;

    // For verbose events, check analyticsVerbose flag
    if (category === 'verbose' && !featureFlags.analyticsVerbose) return;

    // Apply sampling for non-essential events
    const isEssential = this.isEssentialEvent(message) || category === 'essential';
    if (!isEssential && !this.shouldSample()) return;

    const logData = {
      level,
      message,
      userId: userId || 'anonymous',
      email,
      metadata: metadata || {},
      timestamp: Date.now(),
      category: isEssential ? 'essential' : 'verbose',
      environment: typeof import.meta !== 'undefined' ? (import.meta.env?.MODE || 'unknown') : 'unknown',
    };

    // Console logging
    if (this.config.enableConsole) {
      const consoleMethod = level === 'error' ? console.error :
        level === 'warn' ? console.warn :
          level === 'debug' ? console.debug : console.log;

      consoleMethod(`[${level.toUpperCase()}] ${message}`, metadata || '');
    }

    // Firestore logging
    if (this.config.enableFirestore && db) {
      try {
        await addDoc(collection(db, 'logs'), {
          ...logData,
          serverTimestamp: serverTimestamp(),
        });
      } catch (e) {
        // Silently fail Firestore writes to avoid cascading errors
        if (this.config.enableConsole) {
          console.warn('[FirebaseLogger] Failed to write to Firestore:', e);
        }
      }
    }
  }

  // ========== PUBLIC LOGGING METHODS ==========

  /**
   * Log error - always logged when logging is enabled
   */
  async error(message: string, metadata?: Record<string, unknown>, userId?: string): Promise<void> {
    await this.log({
      level: 'error',
      message,
      userId,
      metadata,
      category: 'essential',
    });
  }

  /**
   * Log warning - logged at warn level and above
   */
  async warn(message: string, metadata?: Record<string, unknown>, userId?: string): Promise<void> {
    await this.log({
      level: 'warn',
      message,
      userId,
      metadata,
      category: 'essential',
    });
  }

  /**
   * Log info - logged at info level and above
   */
  async info(message: string, metadata?: Record<string, unknown>, userId?: string): Promise<void> {
    await this.log({
      level: 'info',
      message,
      userId,
      metadata,
    });
  }

  /**
   * Log debug - logged at debug level only
   */
  async debug(message: string, metadata?: Record<string, unknown>, userId?: string): Promise<void> {
    await this.log({
      level: 'debug',
      message,
      userId,
      metadata,
      category: 'verbose',
    });
  }

  /**
   * Log essential event - profile lifecycle, game lifecycle, auth events
   */
  async logEssential(
    eventName: string,
    metadata?: Record<string, unknown>,
    userId?: string
  ): Promise<void> {
    await this.log({
      level: 'info',
      message: eventName,
      userId,
      metadata,
      category: 'essential',
    });
  }

  /**
   * Log verbose event - UI interactions, page views, etc.
   * Only logged when analyticsVerbose is true
   */
  async logVerbose(
    eventName: string,
    metadata?: Record<string, unknown>,
    userId?: string
  ): Promise<void> {
    await this.log({
      level: 'debug',
      message: eventName,
      userId,
      metadata,
      category: 'verbose',
    });
  }

  // ========== UTILITY METHODS ==========

  /**
   * Get current configuration (for debugging)
   */
  getConfig(): Readonly<LoggerConfig> {
    return { ...this.config };
  }

  /**
   * Check if logging is enabled
   */
  isEnabled(): boolean {
    return this.config.level !== 'off' && (this.config.enableFirestore || this.config.enableConsole);
  }

  /**
   * Check if Firestore logging is enabled
   */
  isFirestoreEnabled(): boolean {
    return this.config.enableFirestore;
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const FirebaseLogger = new FirebaseLoggerService();

export default FirebaseLogger;
