import { Logger, Provider } from '@nestjs/common';
import { DATABASE, PG_POOL } from './database.constants.js';
import { Pool } from 'pg';
import { databaseConfig, DatabaseConfig } from './database.config.js';
import { drizzle } from 'drizzle-orm/node-postgres';
export const poolProvider: Provider = {
  provide: PG_POOL,
  useFactory: async (config: DatabaseConfig) => {
    const logger = new Logger('Database');
    const pool = new Pool({
      connectionString: config.databaseUrl,
    });
    pool.on('error', (err) => {
      logger.error(`Idle client error : ${err.message}`, err.stack);
    });
    await pool.query('SELECT 1');
    logger.log('Database connected');
    return pool;
  },
  inject: [databaseConfig.KEY],
};
export const databaseProvider: Provider = {
  provide: DATABASE,
  inject: [PG_POOL],
  useFactory: (pool: Pool) => drizzle({ client: pool }),
};
