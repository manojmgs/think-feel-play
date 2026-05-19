import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * Playwright global setup
 *
 * Strict mode (no dev-bypass): ensure the E2E auth token is provided before any browser tests execute.
 */
export default async function globalSetup() {
  const authToken = process.env.E2E_AUTH_TOKEN;
  if (!authToken) {
    throw new Error('E2E_AUTH_TOKEN is missing. Provide a bearer token for Playwright tests.');
  }

  console.log('✅ Playwright E2E auth token detected.');
  void authToken;
}
