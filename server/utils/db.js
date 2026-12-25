import { createClient } from '@supabase/supabase-js';
import { ensurePortfolioBucket } from './mediaStorage.js';

let supabase;

export async function connectDb() {
  if (supabase) return supabase;

  const url = String(process.env.SUPABASE_URL || '').trim();
  const serviceRoleKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceRoleKey) {
    throw new Error(
      'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env. Keep the service-role key server-only.',
    );
  }

  const client = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  const { error } = await client.from('portfolio_records').select('id').limit(1);
  if (error) {
    throw new Error(
      `Supabase connection failed. Check the URL/key and apply server/supabase-schema.sql: ${error.message}`,
    );
  }

  await ensurePortfolioBucket(client);
  supabase = client;
  console.log('Supabase connected');
  return supabase;
}

export function getSupabaseClient() {
  if (!supabase) {
    throw new Error('Supabase is not connected.');
  }
  return supabase;
}

export function isDbReady() {
  return Boolean(supabase);
}
