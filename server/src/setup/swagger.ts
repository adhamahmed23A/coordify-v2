import { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerDocumentOptions,
  SwaggerModule,
} from '@nestjs/swagger';
import { ZodType } from 'zod';
import { createSchema } from 'zod-openapi';
const isZodSchema = (s: unknown): s is ZodType =>
  typeof s === 'object' &&
  s !== null &&
  (s as { '~standard'?: { vendor?: string } })['~standard']?.vendor === 'zod';

const documentOptions: SwaggerDocumentOptions = {
  standardSchemaConverter: (schema, { schemaType }) => {
    if (!isZodSchema(schema)) return undefined;
    const { schema: converted, components } = createSchema(schema, {
      io: schemaType,
      openapiVersion: '3.0.0',
    });
    return { schema: converted, components };
  },
  ignoreGlobalPrefix: true,
};
const swaggerConfig = new DocumentBuilder()
  .setTitle('Coordify')
  .setDescription('The cats API description')
  .setVersion('1.0')
  .build();

// Todo :check the node environment before serving swagger (should be served in development only!!)
export const createSwaggerUi = (app: INestApplication, isProd: boolean) => {
  const documentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig, documentOptions);
  if (!isProd) {
    SwaggerModule.setup('swagger', app, documentFactory, {
      jsonDocumentUrl: 'swagger/json',
      yamlDocumentUrl: 'swagger/yaml',
    });
  }
};
