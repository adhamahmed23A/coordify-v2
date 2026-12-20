import { CorsOptions } from '@nestjs/common';
import { AppConfig } from '../common/configs/app.config.js';
export const corsConfiguration = (config: AppConfig) => {
  const options: CorsOptions = {
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
    origin: config.corsOrigins,
    preflightContinue: false,
  };
  return options;
};
