import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { resolveBaseUrl } from './common/base-url';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { requestIdMiddleware } from './common/middleware/request-id.middleware';

const logger = new Logger('Bootstrap');

async function bootstrap() {
  // S1.P3 (SUG-003): falha no boot se BASE_URL faltar em produção.
  resolveBaseUrl();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Um proxy (nginx do frontend) à frente: req.ip vem do X-Forwarded-For desse salto.
  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );

  app.use(requestIdMiddleware);
  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const defaultCorsOrigins = ['http://localhost:3691', 'http://localhost:5173'];
  const parsedCorsOrigins = process.env.CORS_ORIGINS?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowlist = parsedCorsOrigins && parsedCorsOrigins.length > 0
    ? parsedCorsOrigins
    : defaultCorsOrigins;

  app.enableCors({
    origin: (origin, callback) => {
      // Permite chamadas server-to-server e ferramentas sem Origin
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowlist.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(null, false);
    },
    credentials: true,
  });

  // S1.P2 (SUG-002): sem servir estático de uploads; áudio só em GET /panic-events/:id/audio.

  // Permite desabilitar docs em runtime para ambientes mais restritos.
  const enableSwagger = (process.env.ENABLE_SWAGGER ?? 'true').toLowerCase() === 'true';
  if (enableSwagger) {
    const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Bot_Pan API')
      .setDescription('API backend do projeto Bot_Pan')
      .setVersion('0.1.0')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'jwt')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document);
  }

  const port = parseInt(process.env.PORT ?? '3001', 10);
  const host = process.env.HOST ?? '0.0.0.0';
  await app.listen(port, host);
  logger.log(`Backend rodando em http://${host}:${port}`);
}

bootstrap().catch((err: unknown) => {
  logger.error('Falha ao iniciar backend', err);
  process.exit(1);
});
