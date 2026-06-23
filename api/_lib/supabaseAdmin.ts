import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_SERVER_URL_ENV = 'SUPABASE_URL';
const SUPABASE_SERVICE_ROLE_ENV = 'SUPABASE_SERVICE_ROLE_KEY';

/** Canonical server-side Supabase configuration for Vercel API handlers. */
export interface SupabaseServerConfig {
  url: string;
  serviceRoleKey: string;
}

function requireServerEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error('[supabaseAdmin] Missing required server env', {
      name,
      hasSupabaseUrl: Boolean(process.env.SUPABASE_URL?.trim()),
      hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
      nodeEnv: process.env.NODE_ENV ?? null,
    });
    throw Object.assign(
      new Error(
        `Missing required server environment variable: ${name}. ` +
        `Add it to .env.local (for local dev) or the Vercel dashboard (for production). ` +
        `See .env file for instructions.`,
      ),
      { status: 503 },
    );
  }
  return value;
}

/** Read the canonical server-side Supabase configuration. */
export function getSupabaseServerConfig(): SupabaseServerConfig {
  return {
    url: requireServerEnv(SUPABASE_SERVER_URL_ENV),
    serviceRoleKey: requireServerEnv(SUPABASE_SERVICE_ROLE_ENV),
  };
}

/** Create the shared service-role Supabase client for Vercel API handlers. */
export function createSupabaseAdminClient(): SupabaseClient {
  const config = getSupabaseServerConfig();

  return createClient(config.url, config.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

