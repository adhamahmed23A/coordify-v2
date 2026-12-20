import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupApp } from './setup-app.js';
import { AppConfig, appConfig } from './common/configs/app.config.js';
import { Logger } from '@nestjs/common';
const processLogger = new Logger('Process');
const bootstrapLogger = new Logger('Bootstrap');
process.on('unhandledRejection', (reason) => {
  const err = reason instanceof Error ? reason.stack : String(reason);
  processLogger.fatal('Unhandled promise rejection', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  processLogger.fatal(`Uncaught exception: ${err.message}`, err.stack);
  process.exit(1);
});
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    abortOnError: false,
  });
  const config = app.get<AppConfig>(appConfig.KEY);
  setupApp(app, config);
  await app.listen(config.port);
}
await bootstrap().catch((err) => {
  bootstrapLogger.fatal(
    `Application failed to start: ${err.message}`,
    err.stack,
  );
  process.exit(1);
});
