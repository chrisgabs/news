import postgres from 'postgres';
import { DATABASE_URL } from './env';

// Supabase pooled (transaction mode) connections cannot keep prepared statements.
export const sql = postgres(DATABASE_URL ?? '', { prepare: false });
