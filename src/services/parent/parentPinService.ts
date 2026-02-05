/**
 * Parent PIN Service (local-first)
 *
 * Scope:
 * - Gate parent-only actions (Parent portal, profile creation).
 * - Store a device-local PIN so offline mode works.
 * - Best-effort sync hook can be added later (premium).
 *
 * Note: This is NOT high-security. It's a friction gate for kids.
 */

const STORAGE_KEY = 'pequemente_parent_pin_v1';
const CLOUD_CACHE_KEY = 'pequemente_parent_pin_cloudcache_v1';

type ParentPinRecordV1 = {
  version: 1;
  pin: string; // 4 digits
  updatedAtIso: string;
};

type ParentPinCloudCacheV1 = {
  version: 1;
  uid: string;
  pinHash: string;
  ts: number; // ms
};

function safeParse(raw: string | null): ParentPinRecordV1 | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ParentPinRecordV1> | null;
    if (!parsed || parsed.version !== 1) return null;
    if (typeof parsed.pin !== 'string') return null;
    if (!/^\d{4}$/.test(parsed.pin)) return null;
    return {
      version: 1,
      pin: parsed.pin,
      updatedAtIso: typeof parsed.updatedAtIso === 'string' ? parsed.updatedAtIso : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function isParentPinSet(storage: Storage = localStorage): boolean {
  const record = safeParse(storage.getItem(STORAGE_KEY));
  return !!record;
}

export function setParentPin(pin: string, storage: Storage = localStorage): void {
  if (!/^\d{4}$/.test(pin)) throw new Error('PIN must be 4 digits');
  const record: ParentPinRecordV1 = { version: 1, pin, updatedAtIso: new Date().toISOString() };
  storage.setItem(STORAGE_KEY, JSON.stringify(record));
}

export function verifyParentPin(candidatePin: string, storage: Storage = localStorage): boolean {
  const record = safeParse(storage.getItem(STORAGE_KEY));
  if (!record) return false;
  return candidatePin === record.pin;
}

export function clearParentPin(storage: Storage = localStorage): void {
  storage.removeItem(STORAGE_KEY);
}

function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(input);
  return crypto.subtle.digest('SHA-256', data).then((buf) => {
    const bytes = new Uint8Array(buf);
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  });
}

export async function pushParentPinToCloud(params: {
  uid: string;
  pin: string;
  force?: boolean;
  ttlMs?: number;
}): Promise<void> {
  const { uid, pin, force = false, ttlMs = 1000 * 60 * 60 * 24 * 30 } = params; // 30d TTL
  if (!uid) return;
  if (!/^\d{4}$/.test(pin)) throw new Error('PIN must be 4 digits');

  // Compute hash (don’t store plaintext in cloud)
  const pinHash = await sha256Hex(`${uid}:${pin}`);

  // TTL-gated: if same hash already pushed recently, skip
  try {
    const raw = localStorage.getItem(CLOUD_CACHE_KEY);
    if (!force && raw) {
      const cached = JSON.parse(raw) as Partial<ParentPinCloudCacheV1> | null;
      if (cached && cached.version === 1 && cached.uid === uid && cached.pinHash === pinHash && typeof cached.ts === 'number') {
        if (Date.now() - cached.ts < ttlMs) return;
      }
    }
  } catch {
    // ignore
  }

  // Dynamic import to keep initial bundle light
  const [{ doc, setDoc, serverTimestamp }, { db }] = await Promise.all([
    import('firebase/firestore'),
    import('@/config/firebase'),
  ]);

  await setDoc(doc(db, 'users', uid), {
    parentPinHashV1: pinHash,
    parentPinUpdatedAt: serverTimestamp(),
  }, { merge: true });

  try {
    const cache: ParentPinCloudCacheV1 = { version: 1, uid, pinHash, ts: Date.now() };
    localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

export async function pullParentPinHashFromCloud(params: {
  uid: string;
  ttlMs?: number;
}): Promise<string | null> {
  const { uid, ttlMs = 1000 * 60 * 60 * 24 * 7 } = params; // 7d TTL
  if (!uid) return null;

  // TTL-gated read
  try {
    const raw = localStorage.getItem(CLOUD_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as Partial<ParentPinCloudCacheV1> | null;
      if (cached && cached.version === 1 && cached.uid === uid && typeof cached.pinHash === 'string' && typeof cached.ts === 'number') {
        if (Date.now() - cached.ts < ttlMs) return cached.pinHash;
      }
    }
  } catch {
    // ignore
  }

  const [{ doc, getDoc }, { db }] = await Promise.all([
    import('firebase/firestore'),
    import('@/config/firebase'),
  ]);

  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data() as Record<string, unknown>;
  const hash = typeof data.parentPinHashV1 === 'string' ? data.parentPinHashV1 : null;

  if (hash) {
    try {
      const cache: ParentPinCloudCacheV1 = { version: 1, uid, pinHash: hash, ts: Date.now() };
      localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(cache));
    } catch {
      // ignore
    }
  }

  return hash;
}
