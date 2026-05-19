#!/usr/bin/env node
/**
 * Verify FTUE email lookup chain is working
 * Run after deploying the fix: node verify-ftue-fix.mjs
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ucdhebhcyvemdevgdtvb.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVjZGhlYmhjeXZlbWRldmdkdHZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5MzcxOTksImV4cCI6MjA5NDUxMzE5OX0.cOrSkQTLL22UFp-fUOFG5VUfva2i55-tLIS1G5AeiHw';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function verify() {
  console.log('🔍 Verifying FTUE email verification fix...\n');

  // Test 1: RPC exists and works
  console.log('1️⃣ Testing RPC: email_exists_for_ftue');
  try {
    const { data: rpcExists, error: rpcError } = await supabase.rpc('email_exists_for_ftue', {
      p_email: 'test@example.com',
    });

    if (rpcError) {
      console.error('   ❌ FAILED:', {
        code: rpcError.code,
        message: rpcError.message,
        details: (rpcError as any).details,
      });
    } else {
      console.log('   ✅ SUCCESS — RPC is callable');
      console.log('   Result for test@example.com:', rpcExists);
    }
  } catch (err) {
    console.error('   ❌ EXCEPTION:', err instanceof Error ? err.message : err);
  }

  // Test 2: pending_consents table accessible
  console.log('\n2️⃣ Testing table: pending_consents (RLS-protected anon read)');
  try {
    const { count, error: tableError } = await supabase
      .from('pending_consents')
      .select('id', { count: 'exact', head: true })
      .limit(1);

    if (tableError) {
      console.error('   ❌ FAILED:', {
        code: tableError.code,
        message: tableError.message,
      });
    } else {
      console.log('   ✅ SUCCESS — Table is accessible');
      console.log('   Current pending_consents count:', count);
    }
  } catch (err) {
    console.error('   ❌ EXCEPTION:', err instanceof Error ? err.message : err);
  }

  // Test 3: user_profiles table (sanity check)
  console.log('\n3️⃣ Testing table: user_profiles (sanity check)');
  try {
    const { count, error: profileError } = await supabase
      .from('user_profiles')
      .select('id', { count: 'exact', head: true })
      .limit(1);

    if (profileError) {
      console.error('   ❌ FAILED:', {
        code: profileError.code,
        message: profileError.message,
      });
    } else {
      console.log('   ✅ SUCCESS — Database is reachable');
      console.log('   Current user_profiles count:', count);
    }
  } catch (err) {
    console.error('   ❌ EXCEPTION:', err instanceof Error ? err.message : err);
  }

  console.log('\n✨ Verification complete.');
  console.log('\n📖 See doc/FTUE_EMAIL_VERIFICATION_FIX.md for troubleshooting.');
}

verify().catch(console.error);

