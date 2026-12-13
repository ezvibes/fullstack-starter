import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { settings } from './config';
import { configureApp } from './configure-app';
async function bootstrap() {
  const env = settings();
  const app = await NestFactory.create(AppModule);
  configureApp(app, env.webOrigin, env.nodeEnv !== 'production');
  await app.listen(env.port, '0.0.0.0');
  Logger.log('API listening on port ' + env.port);
}
bootstrap().catch((error: unknown) => {
  Logger.error(error instanceof Error ? error.message : 'Startup failed');
  process.exitCode = 1;
});
