import { ConfigType, registerAs } from '@nestjs/config';
import * as z from 'zod';
const databaseEnvSchema = z.object({
  DATABASE_URL: z.url(),
});

export const databaseConfig = registerAs('database', () => {
  const env = databaseEnvSchema.parse(process.env);

  return {
    databaseUrl: env.DATABASE_URL,
  };
});
export type DatabaseConfig = ConfigType<typeof databaseConfig>;
