import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const client = postgres(process.env.DATABASE_URL || 'postgresql://postgres:miro@localhost:5433/postgres');

export const db = drizzle(client, { schema });