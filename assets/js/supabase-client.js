// Ajay's Art - Supabase Client
// Initialises Supabase if credentials are configured, otherwise falls back to localStorage demo mode.

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

let supabase = null;

function isSupabaseConfigured() {
  return (
    SUPABASE_URL &&
    SUPABASE_URL !== 'PASTE_SUPABASE_URL_HERE' &&
    SUPABASE_ANON_KEY &&
    SUPABASE_ANON_KEY !== 'PASTE_SUPABASE_ANON_KEY_HERE'
  );
}

async function initSupabase() {
  if (!isSupabaseConfigured()) return null;
  try {
    const { createClient } = await import(CDN);
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return supabase;
  } catch (err) {
    console.warn('Supabase init failed:', err);
    return null;
  }
}

async function getClient() {
  if (supabase) return supabase;
  return await initSupabase();
}

// ── Safe helpers ──────────────────────────────────────────────────────────────

async function safeInsert(table, data) {
  const client = await getClient();
  if (!client) return { data: null, error: { message: 'Supabase not configured' }, offline: true };
  const result = await client.from(table).insert(data).select();
  return result;
}

async function safeSelect(table, { filters = {}, order = null, limit = null, single = false } = {}) {
  const client = await getClient();
  if (!client) return { data: null, error: { message: 'Supabase not configured' }, offline: true };

  let query = client.from(table).select('*');

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null) {
      query = query.eq(key, value);
    }
  }
  if (order) query = query.order(order.column, { ascending: order.ascending ?? false });
  if (limit) query = query.limit(limit);
  if (single) return await query.single();
  return await query;
}

async function safeUpdate(table, id, data) {
  const client = await getClient();
  if (!client) return { data: null, error: { message: 'Supabase not configured' }, offline: true };
  const result = await client.from(table).update(data).eq('id', id).select();
  return result;
}

async function safeUpsert(table, data, conflictColumn = 'email') {
  const client = await getClient();
  if (!client) return { data: null, error: { message: 'Supabase not configured' }, offline: true };
  const result = await client.from(table).upsert(data, { onConflict: conflictColumn }).select();
  return result;
}

async function safeDelete(table, id) {
  const client = await getClient();
  if (!client) return { data: null, error: { message: 'Supabase not configured' }, offline: true };
  return await client.from(table).delete().eq('id', id);
}

export {
  supabase,
  isSupabaseConfigured,
  getClient,
  safeInsert,
  safeSelect,
  safeUpdate,
  safeUpsert,
  safeDelete,
};
