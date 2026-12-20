import { Global, Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { databaseProvider, poolProvider } from './database.provider.js';
import { DATABASE, PG_POOL } from './database.constants.js';
import { Pool } from 'pg';
@Global()
@Module({
  providers: [poolProvider, databaseProvider],
  exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}
  async onApplicationShutdown() {
    await this.pool.end();
  }
}
