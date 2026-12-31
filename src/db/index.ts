import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import * as schema from './schema';

export function connect(url = process.env.DATABASE_URL) {
    if (!url) throw new Error('DATABASE_URL is not set');

    const pool = new Pool({ connectionString: url });

    return { db: drizzle(pool, { schema }), close: () => pool.end() };
}

export type Database = ReturnType<typeof connect>['db'];
