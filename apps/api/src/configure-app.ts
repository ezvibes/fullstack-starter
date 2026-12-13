import { INestApplication, RequestMethod, ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/http-exception.filter';
export function configureApp(app: INestApplication, webOrigin: string, swagger = true) {
  app.enableCors({ origin: webOrigin });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  app.setGlobalPrefix('api', { exclude: [
    { path: 'health/live', method: RequestMethod.GET },
    { path: 'health/ready', method: RequestMethod.GET },
  ] });
  app.enableVersioning({ type: VersioningType.URI });
  app.enableShutdownHooks();
  if (swagger) {
    const config = new DocumentBuilder().setTitle('Starter API').setVersion('1').build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
  }
}
