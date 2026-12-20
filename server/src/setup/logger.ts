import {
  ConsoleLogger,
  ConsoleLoggerOptions,
  filterLogLevels,
} from '@nestjs/common';
import { AppConfig } from '../common/configs/app.config.js';

export const loggerConfiguration = (config: AppConfig) => {
  const options: ConsoleLoggerOptions = {
    json: config.isProd,
    colors: !config.isProd,
    timestamp: true,
    logLevels: filterLogLevels(config.logLevel),
    flattenParams: true,
    redact: ['password', 'authorization', 'user.token'],
  };
  return new ConsoleLogger(options);
};
