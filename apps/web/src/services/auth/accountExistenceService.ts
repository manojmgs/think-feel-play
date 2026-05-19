/**
 * FTUE account existence checks.
 *
 * 3-tier lookup chain:
 * 1. Supabase RPC `email_exists_for_ftue` (preferred; works in local Vite dev + production)
 * 2. Legacy serverless endpoint `/api/parent-pin?route=email-exists` (fallback for Vercel)
 * 3. `pending_consents` table (final fallback for partial FTUE records)
 *
 * See: doc/FTUE_EMAIL_VERIFICATION_FIX.md for troubleshooting
 */

import { supabase } from '@/lib/supabase';
import { buildServerlessUrl, getServerlessBaseUrlCandidates } from '@/services/api/serverlessBaseUrl';

export type AccountExistenceSource = 'invalid' | 'rpc' | 'serverless' | 'consent-fallback' | 'unavailable';

export interface AccountExistenceResult {
  exists: boolean;
  source: AccountExistenceSource;
  error?: string;
}

/** Normalize an email for exact-match account lookups. */
export function normalizeAccountLookupEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Validate the minimum email shape required for FTUE account checks. */
export function isAccountLookupEmailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeAccountLookupEmail(email));
}

/**
 * Determine whether an email is already registered.
 *
 * Order:
 * 1. Supabase RPC `email_exists_for_ftue` (preferred; works in local Vite dev)
 * 2. Legacy serverless endpoint `/api/parent-pin?route=email-exists`
 * 3. `pending_consents` fallback for partial FTUE records
 */
export async function checkAccountExistsByEmail(email: string): Promise<AccountExistenceResult> {
   const normalizedEmail = normalizeAccountLookupEmail(email);
   if (!isAccountLookupEmailValid(normalizedEmail)) {
     return { exists: false, source: 'invalid', error: 'Valid email required' };
   }

   const rpcResult = await checkViaSupabaseRpc(normalizedEmail);
   if (rpcResult) {
     console.info('[accountExistenceService] Email lookup successful via RPC:', { email: normalizedEmail, exists: rpcResult.exists });
     return rpcResult;
   }

   console.warn('[accountExistenceService] RPC lookup unavailable, trying serverless...');
   const serverlessResult = await checkViaServerlessEndpoint(normalizedEmail);
   if (serverlessResult) {
     console.info('[accountExistenceService] Email lookup successful via serverless:', { email: normalizedEmail, exists: serverlessResult.exists });
     return serverlessResult;
   }

   console.warn('[accountExistenceService] Serverless lookup unavailable, trying consent fallback...');
   const consentFallback = await checkViaConsentFallback(normalizedEmail);
   if (consentFallback) {
     console.info('[accountExistenceService] Email lookup successful via consent fallback:', { email: normalizedEmail, exists: consentFallback.exists });
     return consentFallback;
   }

   console.error('[accountExistenceService] All lookup methods failed for email:', normalizedEmail);
   return {
     exists: false,
     source: 'unavailable',
     error: 'Unable to verify whether this email already exists',
   };
 }

async function checkViaSupabaseRpc(email: string): Promise<AccountExistenceResult | null> {
   try {
     const { data, error } = await supabase.rpc('email_exists_for_ftue', { p_email: email });
     if (error) {
       // Log full error details for debugging
       console.warn('[accountExistenceService] RPC lookup failed', {
         code: error.code,
         message: error.message,
         details: (error as any).details,
         hint: (error as any).hint,
       });
       // PGRST202 = function not found in schema cache (usually temporary)
       // PERM0001 = permission denied
       // Return null to try next method
       return null;
     }

     if (typeof data === 'boolean') {
       return { exists: data, source: 'rpc' };
     }

     if (data === null) {
       return null;
     }

     return { exists: Boolean(data), source: 'rpc' };
   } catch (error) {
     console.warn('[accountExistenceService] RPC lookup threw', {
       error: error instanceof Error ? error.message : String(error),
     });
     return null;
   }
 }

async function checkViaServerlessEndpoint(email: string): Promise<AccountExistenceResult | null> {
   try {
     const qp = new URLSearchParams({ route: 'email-exists', email });
     for (const baseUrl of getServerlessBaseUrlCandidates()) {
       try {
         const response = await fetch(buildServerlessUrl(baseUrl, `/api/parent-pin?${qp.toString()}`), { method: 'GET' });
         const contentType = response.headers.get('content-type') ?? '';
         if (!contentType.toLowerCase().includes('application/json')) {
           console.warn('[accountExistenceService] Serverless response not JSON', { baseUrl, contentType });
           continue;
         }
         const data = await response.json() as { exists?: boolean; error?: string };
         if (response.ok) {
           return { exists: Boolean(data.exists), source: 'serverless' };
         }
         console.warn('[accountExistenceService] Serverless lookup failed', {
           baseUrl,
           status: response.status,
           error: data.error,
         });
       } catch (err) {
         console.warn('[accountExistenceService] Serverless endpoint threw', {
           baseUrl,
           error: err instanceof Error ? err.message : String(err),
         });
       }
     }

     return null;
   } catch (error) {
     console.warn('[accountExistenceService] Serverless lookup outer catch', {
       error: error instanceof Error ? error.message : String(error),
     });
     return null;
   }
 }

async function checkViaConsentFallback(email: string): Promise<AccountExistenceResult | null> {
   try {
     const { count, error } = await supabase
       .from('pending_consents')
       .select('id', { count: 'exact', head: true })
       .eq('email', email);

     if (error) {
       console.warn('[accountExistenceService] Consent fallback lookup failed', {
         code: error.code,
         message: error.message,
       });
       return null;
     }

     return { exists: (count ?? 0) > 0, source: 'consent-fallback' };
   } catch (error) {
     console.warn('[accountExistenceService] Consent fallback lookup threw', {
       error: error instanceof Error ? error.message : String(error),
     });
     return null;
   }
 }

