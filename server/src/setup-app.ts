import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';
import { createSwaggerUi } from './setup/swagger.js';
import { corsConfiguration } from './setup/cors.js';
import { AppConfig } from './common/configs/app.config.js';
import { loggerConfiguration } from './setup/logger.js';

export const setupApp = (app: INestApplication<any>, config: AppConfig) => {
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  app.enableCors(corsConfiguration(config));
  // Todo :needs configuration when adding swagger ui --> upgradeInsecureRequests: null
  app.useSecurityHeaders();
  // Logger configuration
  app.useLogger(loggerConfiguration(config));
  // Swagger ui
  createSwaggerUi(app, config.isProd);

  app.useGlobalPipes(new StandardSchemaValidationPipe());
};
