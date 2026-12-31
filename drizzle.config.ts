import { existsSync } from 'node:fs';
import { defineConfig } from 'drizzle-kit';

// Variables that are already set are kept
// The first file to set a variable wins, so .env.local overrides .env
for (const file of ['.env.local', '.env']) if (existsSync(file)) process.loadEnvFile(file);

export default defineConfig({
    dialect: 'postgresql',
    schema: './src/db/schema.ts',
    out: './drizzle',
    dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});
