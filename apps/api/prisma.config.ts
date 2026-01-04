/**
 * Prisma 7 Configuration File
 *
 * This file configures Prisma ORM for database connections and migrations.
 * In Prisma 7+, datasource URL is configured here instead of schema.prisma.
 *
 * @see https://www.prisma.io/docs/orm/reference/prisma-config-reference
 */
import { defineConfig, env } from 'prisma/config';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables from root .env file
config({ path: resolve(__dirname, '../../.env') });

export default defineConfig({
  // Path to the Prisma schema file (relative to this config file in apps/api)
  schema: '../../prisma/schema.prisma',

  // Migrations configuration
  migrations: {
    path: '../../prisma/migrations',
    seed: 'npx ts-node --compiler-options {"module":"CommonJS"} seed.ts',
  },

  // Database connection configuration
  datasource: {
    url: env('DATABASE_URL'),
  },
});
