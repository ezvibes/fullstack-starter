import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { settings } from './config';
import { databaseOptions } from './db/options';
import { HealthController } from './health/health.controller';
import { StatusController } from './status/status.controller';
@Module({
  imports: [TypeOrmModule.forRootAsync({ useFactory: () => ({
    ...databaseOptions(settings().databaseUrl), retryAttempts: 3,
  }) })],
  controllers: [HealthController, StatusController],
})
export class AppModule {}
