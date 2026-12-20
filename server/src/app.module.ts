import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { appConfig } from './common/configs/app.config.js';
import { DatabaseModule } from './infra/database/database.module.js';
import { databaseConfig } from './infra/database/database.config.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: `.env.${process.env.NODE_ENV ?? 'development'}`,
      load: [appConfig, databaseConfig],
    }),
    DatabaseModule,
  ],
})
export class AppModule {}
