import { LOG_LEVELS } from '@nestjs/common';
import { ConfigType, registerAs } from '@nestjs/config';
import * as z from 'zod';

const appEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
  PORT: z.coerce.number().positive().int().default(3000),
  NEST_LOG_LEVEL: z
    .enum(LOG_LEVELS)
    .default('warn')
    .transform((val) => `>=${val}`),
  CLIENT_URL: z.url(),
  // Comma-separated: CORS_ORIGINS=http://localhost:4000,https://app.coordify.com
  CORS_ORIGINS: z.string().transform((value) => value.split(',').map((origin) => origin.trim())),
});

export const appConfig = registerAs('app', () => {
  const env = appEnvSchema.parse(process.env);
  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    isProd: env.NODE_ENV === 'production',
    clientUrl: env.CLIENT_URL,
    logLevel: env.NEST_LOG_LEVEL,
    corsOrigins: env.CORS_ORIGINS,
  };
});
export type AppConfig = ConfigType<typeof appConfig>;
