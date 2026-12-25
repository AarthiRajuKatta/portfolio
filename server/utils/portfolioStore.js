import { randomUUID } from 'crypto';
import { getSupabaseClient } from './db.js';

const TABLE = 'portfolio_records';

function unwrapRow(row) {
  if (!row) return null;
  const data = row.data && typeof row.data === 'object' ? row.data : {};
  return {
    ...data,
    _id: row.id,
    createdAt: data.createdAt || row.created_at,
    updatedAt: data.updatedAt || row.updated_at,
  };
}

function matches(record, filter) {
  return Object.entries(filter).every(([key, expected]) => {
    const actual = record[key];
    if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
      if ('$ne' in expected) return actual !== expected.$ne;
      if ('$in' in expected) return expected.$in.includes(actual);
      return false;
    }
    return actual === expected;
  });
}

function compare(left, right) {
  if (left == null && right == null) return 0;
  if (left == null) return -1;
  if (right == null) return 1;
  if (typeof left === 'number' && typeof right === 'number') return left - right;
  return String(left).localeCompare(String(right), undefined, { numeric: true });
}

function sortRecords(records, sort) {
  const entries = Array.isArray(sort) ? sort : Object.entries(sort || {});
  return records.sort((left, right) => {
    for (const [field, direction] of entries) {
      const result = compare(left[field], right[field]);
      if (result !== 0) return result * (Number(direction) < 0 ? -1 : 1);
    }
    return 0;
  });
}

function makeRow(collection, id, payload, createdAt) {
  const now = new Date().toISOString();
  const recordCreatedAt = createdAt || payload.createdAt || now;
  const data = {
    ...payload,
    _id: id,
    createdAt: recordCreatedAt,
    updatedAt: now,
  };
  return {
    collection,
    id,
    data,
    created_at: recordCreatedAt,
    updated_at: now,
  };
}

export async function listRecords(collection, { filter = {}, sort = {}, limit } = {}) {
  const { data, error } = await getSupabaseClient()
    .from(TABLE)
    .select('id,data,created_at,updated_at')
    .eq('collection', collection);
  if (error) throw new Error(`Failed to read ${collection} from Supabase: ${error.message}`);

  let records = (data || []).map(unwrapRow).filter((record) => matches(record, filter));
  records = sortRecords(records, sort);
  if (Number.isInteger(limit) && limit >= 0) records = records.slice(0, limit);
  return records;
}

export async function getRecord(collection, id) {
  const { data, error } = await getSupabaseClient()
    .from(TABLE)
    .select('id,data,created_at,updated_at')
    .eq('collection', collection)
    .eq('id', String(id))
    .maybeSingle();
  if (error) throw new Error(`Failed to read ${collection} from Supabase: ${error.message}`);
  return unwrapRow(data);
}

export async function insertRecord(collection, payload) {
  const id = String(payload._id || randomUUID());
  const row = makeRow(collection, id, payload);
  const { data, error } = await getSupabaseClient()
    .from(TABLE)
    .insert(row)
    .select('id,data,created_at,updated_at')
    .single();
  if (error) throw new Error(`Failed to insert ${collection} in Supabase: ${error.message}`);
  return unwrapRow(data);
}

export async function insertManyRecords(collection, payloads) {
  if (!payloads.length) return [];
  const rows = payloads.map((payload) =>
    makeRow(collection, String(payload._id || randomUUID()), payload),
  );
  const { data, error } = await getSupabaseClient()
    .from(TABLE)
    .insert(rows)
    .select('id,data,created_at,updated_at');
  if (error) throw new Error(`Failed to insert ${collection} in Supabase: ${error.message}`);
  return (data || []).map(unwrapRow);
}

export async function saveRecord(collection, id, payload) {
  const row = makeRow(collection, String(id), payload, payload.createdAt);
  const { data, error } = await getSupabaseClient()
    .from(TABLE)
    .update({ data: row.data, updated_at: row.updated_at })
    .eq('collection', collection)
    .eq('id', String(id))
    .select('id,data,created_at,updated_at')
    .maybeSingle();
  if (error) throw new Error(`Failed to update ${collection} in Supabase: ${error.message}`);
  if (!data) throw new Error(`Cannot update missing ${collection} record ${id}.`);
  return unwrapRow(data);
}

export async function upsertRecord(collection, id, payload) {
  const existing = await getRecord(collection, id);
  const row = makeRow(collection, String(id), payload, existing?.createdAt || payload.createdAt);
  const { data, error } = await getSupabaseClient()
    .from(TABLE)
    .upsert(row, { onConflict: 'collection,id' })
    .select('id,data,created_at,updated_at')
    .single();
  if (error) throw new Error(`Failed to save ${collection} in Supabase: ${error.message}`);
  return unwrapRow(data);
}

export async function deleteRecord(collection, id) {
  const { data, error } = await getSupabaseClient()
    .from(TABLE)
    .delete()
    .eq('collection', collection)
    .eq('id', String(id))
    .select('id,data,created_at,updated_at')
    .maybeSingle();
  if (error) throw new Error(`Failed to delete ${collection} from Supabase: ${error.message}`);
  return unwrapRow(data);
}

export async function deleteRecords(collection, filter = {}) {
  const records = await listRecords(collection, { filter });
  const ids = records.map((record) => record._id);
  if (!ids.length) return 0;

  const { error } = await getSupabaseClient()
    .from(TABLE)
    .delete()
    .eq('collection', collection)
    .in('id', ids);
  if (error) throw new Error(`Failed to delete ${collection} from Supabase: ${error.message}`);
  return ids.length;
}

export async function countRecords(collection, filter = {}) {
  return (await listRecords(collection, { filter })).length;
}
