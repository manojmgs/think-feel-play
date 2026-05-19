// @ts-nocheck
// @ts-ignore - Deno runtime import
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_FUNCTION_URL_ENV = 'SUPABASE_URL';
const SUPABASE_FUNCTION_SERVICE_ROLE_ENV = 'SUPABASE_SERVICE_ROLE_KEY';

declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
};

/** Canonical Supabase edge-function configuration. */
export interface SupabaseFunctionConfig {
  url: string;
  serviceRoleKey: string;
}

function requireFunctionEnv(name: string): string {
  const value = Deno.env.get(name)?.trim();
  if (!value) {
    throw Object.assign(new Error(`Missing required edge environment variable: ${name}`), { status: 500 });
  }

  return value;
}

/** Read the canonical Supabase edge-function configuration. */
export function getSupabaseFunctionConfig(): SupabaseFunctionConfig {
  return {
    url: requireFunctionEnv(SUPABASE_FUNCTION_URL_ENV),
    serviceRoleKey: requireFunctionEnv(SUPABASE_FUNCTION_SERVICE_ROLE_ENV),
  };
}

/** Create the shared service-role Supabase client for edge functions. */
export function createSupabaseAdminClient() {
  const config = getSupabaseFunctionConfig();

  return createClient(config.url, config.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

