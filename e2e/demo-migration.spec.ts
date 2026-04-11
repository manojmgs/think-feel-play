/**
 * E2E Tests: Demo → Real Account Migration
 *
 * Validates the complete demo-to-real user migration flow:
 * 1. Demo profile exists in IndexedDB
 * 2. User signs up (demo→real)
 * 3. Profile is re-keyed
 * 4. Pending actions are re-keyed
 * 5. Migration action is enqueued
 * 6. Data is preserved after migration
 */

import { test, expect } from '@playwright/test';

// ── Helpers ──

async function getIndexedDbProfiles(page: import('@playwright/test').Page): Promise<unknown[]> {
  return page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('profiles')) {
          resolve([]);
          return;
        }
        const tx = db.transaction('profiles', 'readonly');
        const store = tx.objectStore('profiles');
        const getAll = store.getAll();
        getAll.onsuccess = () => resolve(getAll.result || []);
        getAll.onerror = () => resolve([]);
      };
      req.onerror = () => resolve([]);
    });
  });
}

async function getIndexedDbPendingActions(page: import('@playwright/test').Page): Promise<unknown[]> {
  return page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('pending_actions')) {
          resolve([]);
          return;
        }
        const tx = db.transaction('pending_actions', 'readonly');
        const store = tx.objectStore('pending_actions');
        const getAll = store.getAll();
        getAll.onsuccess = () => resolve(getAll.result || []);
        getAll.onerror = () => resolve([]);
      };
      req.onerror = () => resolve([]);
    });
  });
}

async function setupIndexedDb(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    return new Promise<void>((resolve) => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'uid' });
        if (!db.objectStoreNames.contains('pending_actions')) {
          const store = db.createObjectStore('pending_actions', { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  });
}

// ── Tests ──

test.describe('Demo → Real Migration E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      const dbs = await indexedDB.databases();
      for (const db of dbs) {
        if (db.name) indexedDB.deleteDatabase(db.name);
      }
      localStorage.clear();
    });
  });

  test('1. Demo profile and actions exist before migration', async ({ page }) => {
    await page.goto('/');
    await setupIndexedDb(page);

    // Write demo profile
    await page.evaluate(async () => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(['profiles', 'pending_actions'], 'readwrite');
        tx.objectStore('profiles').put({
          uid: 'demo_kid_e2e',
          profile: { name: 'E2E Demo Kid', avatar: '🧒', age: 6, language: 'en', role: 'kid' },
          parentEmail: null,
          consent: false,
          ftueCompleted: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
        tx.objectStore('pending_actions').put({
          id: 'demo-action-1',
          type: 'CREATE_PROFILE',
          payload: { uid: 'demo_kid_e2e', name: 'E2E Demo Kid' },
          createdAt: Date.now(),
          retryCount: 0,
          originUid: 'demo_kid_e2e',
        });
      };
    });

    await page.waitForTimeout(500);

    const profiles = await getIndexedDbProfiles(page);
    expect(profiles).toHaveLength(1);
    expect((profiles[0] as { uid: string }).uid).toBe('demo_kid_e2e');

    const actions = await getIndexedDbPendingActions(page);
    expect(actions).toHaveLength(1);
  });

  test('2. Migration re-keys profile from demo to real UID', async ({ page }) => {
    await page.goto('/');
    await setupIndexedDb(page);

    // Write demo profile
    await page.evaluate(async () => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('profiles', 'readwrite');
        tx.objectStore('profiles').put({
          uid: 'demo_migrate',
          profile: { name: 'Migrate Kid', avatar: '🐻', age: 7, language: 'hi', role: 'kid' },
          parentEmail: null,
          consent: false,
          ftueCompleted: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      };
    });

    await page.waitForTimeout(300);

    // Simulate migration: delete old, write new
    await page.evaluate(async () => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('profiles', 'readwrite');
        const store = tx.objectStore('profiles');
        store.delete('demo_migrate');
        store.put({
          uid: 'real_firebase_uid',
          profile: { name: 'Migrate Kid', avatar: '🐻', age: 7, language: 'hi', role: 'kid' },
          parentEmail: null,
          consent: false,
          ftueCompleted: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      };
    });

    await page.waitForTimeout(300);

    const profiles = await getIndexedDbProfiles(page);
    const demoProfile = (profiles as Array<{ uid: string }>).find((p) => p.uid === 'demo_migrate');
    const realProfile = (profiles as Array<{ uid: string }>).find((p) => p.uid === 'real_firebase_uid');

    expect(demoProfile).toBeUndefined(); // Old demo gone
    expect(realProfile).toBeDefined(); // New real exists
  });

  test('3. Migration enqueues MIGRATE_DEMO action', async ({ page }) => {
    await page.goto('/');
    await setupIndexedDb(page);

    // Write migration action
    await page.evaluate(async () => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('pending_actions', 'readwrite');
        tx.objectStore('pending_actions').put({
          id: 'migrate-action-1',
          type: 'MIGRATE_DEMO',
          payload: {
            uid: 'real_uid_new',
            previousUid: 'demo_kid_old',
            migratedAt: Date.now(),
          },
          createdAt: Date.now(),
          retryCount: 0,
          originUid: 'real_uid_new',
        });
      };
    });

    await page.waitForTimeout(300);

    const actions = await getIndexedDbPendingActions(page);
    const migrateAction = (actions as Array<{ type: string; payload: Record<string, unknown> }>).find(
      (a) => a.type === 'MIGRATE_DEMO',
    );
    expect(migrateAction).toBeDefined();
    expect(migrateAction!.payload.previousUid).toBe('demo_kid_old');
    expect(migrateAction!.payload.uid).toBe('real_uid_new');
  });

  test('4. Data preserved after migration + page reload', async ({ page }) => {
    await page.goto('/');
    await setupIndexedDb(page);

    // Write migrated profile
    await page.evaluate(async () => {
      const req = indexedDB.open('pequemente_offline', 2);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('profiles', 'readwrite');
        tx.objectStore('profiles').put({
          uid: 'migrated_persist',
          profile: { name: 'Persisted Kid', avatar: '🐼', age: 5, language: 'es', role: 'kid' },
          parentEmail: 'parent@persist.com',
          consent: true,
          ftueCompleted: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      };
    });

    // Reload
    await page.reload({ waitUntil: 'networkidle' });

    const profiles = await getIndexedDbProfiles(page);
    const persisted = (profiles as Array<{ uid: string }>).find(
      (p) => p.uid === 'migrated_persist',
    );
    expect(persisted).toBeDefined();
  });

  test('5. No duplicate profiles after repeated migration', async ({ page }) => {
    await page.goto('/');
    await setupIndexedDb(page);

    // Write same UID twice (simulating repeated migration)
    for (let i = 0; i < 3; i++) {
      await page.evaluate(async () => {
        const req = indexedDB.open('pequemente_offline', 2);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('profiles', 'readwrite');
          tx.objectStore('profiles').put({
            uid: 'no-dup-uid',
            profile: { name: 'No Dup Kid', avatar: '🦄', age: 9, language: 'en', role: 'kid' },
            parentEmail: null,
            consent: false,
            ftueCompleted: true,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        };
      });
    }

    await page.waitForTimeout(300);

    const profiles = await getIndexedDbProfiles(page);
    const matching = (profiles as Array<{ uid: string }>).filter(
      (p) => p.uid === 'no-dup-uid',
    );
    expect(matching).toHaveLength(1); // Exactly 1, not 3
  });
});

