import { defineConfig } from 'drizzle-kit';
process.loadEnvFile(`.env.${process.env.NODE_ENV ?? 'development'}`);
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/**/*.schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
