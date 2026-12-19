import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const rawSupabaseUrl = process.env.SUPABASE_URL;
const supabaseUrl = rawSupabaseUrl ? rawSupabaseUrl.replace(/\/rest\/v1\/?$/i, '') : '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const isSupabaseConfigured = () => {
  return Boolean(
    supabaseUrl &&
    supabaseServiceKey &&
    supabaseUrl.startsWith('http') &&
    supabaseServiceKey.length > 20 &&
    !supabaseUrl.includes('your-project-id')
  );
};

let supabaseClient = null;

if (isSupabaseConfigured()) {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    console.log(`[Supabase] PostgreSQL Client connected to ${supabaseUrl}`);
  } catch (err) {
    console.error(`[Supabase] Connection initialization error:`, err.message);
    supabaseClient = null;
  }
} else {
  console.log('----------------------------------------------------');
  console.log('[Supabase] Running in Local Resilience / Migration Mode.');
  console.log('[Supabase] To connect to live Supabase, configure in server/.env:');
  console.log('            SUPABASE_URL=https://<project-ref>.supabase.co');
  console.log('            SUPABASE_SERVICE_ROLE_KEY=<service-role-secret-key>');
  console.log('----------------------------------------------------');
}

export const getSupabaseStatus = () => ({
  configured: isSupabaseConfigured(),
  url: isSupabaseConfigured() ? supabaseUrl : 'Not configured (Local Resilient Fallback Active)',
  clientActive: Boolean(supabaseClient),
});

export const getSupabaseClient = () => supabaseClient;

export default supabaseClient;
