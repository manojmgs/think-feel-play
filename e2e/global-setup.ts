import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Playwright global setup
 *
 * Auth tokens remain supported for scenarios that need them, but mocked/local
 * Playwright suites must also be able to run without a real account.
 */
export default async function globalSetup() {
  const authToken = process.env.E2E_AUTH_TOKEN;
  if (!authToken) {
    console.warn('Playwright global setup: E2E_AUTH_TOKEN is not set. Proceeding with mocked/local-only browser tests.');
    return;
  }

  console.log('✅ Playwright E2E auth token detected.');
  void authToken;
}
