import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { HealthController } from '../src/health/health.controller';
import { StatusController } from '../src/status/status.controller';
import { configureApp } from '../src/configure-app';
import { settings } from '../src/config';
describe('Starter API', () => {
  let app: INestApplication;
  const db = { query: jest.fn() };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController, StatusController],
      providers: [{ provide: DataSource, useValue: db }],
    }).compile();
    app = module.createNestApplication();
    configureApp(app, 'http://localhost:5173');
    await app.init();
  });
  beforeEach(() => db.query.mockReset().mockResolvedValue([{ value: 1 }]));
  afterAll(async () => { await app.close(); });
  it('requires valid configuration', () => {
    expect(() => settings({})).toThrow('DATABASE_URL');
    expect(() => settings({ DATABASE_URL: 'postgresql://localhost/test', API_PORT: '3001oops' })).toThrow('API_PORT');
  });
  it('serves the explicit v1 contract', async () => {
    await request(app.getHttpServer()).get('/api/v1/status').expect(200, {
      service: 'starter-api', apiVersion: '1', database: 'connected',
    });
    await request(app.getHttpServer()).get('/api/status').expect(404);
    await request(app.getHttpServer()).get('/api/v2/status').expect(404);
  });
  it('distinguishes liveness and readiness when the database fails', async () => {
    db.query.mockRejectedValue(new Error('private connection details'));
    await request(app.getHttpServer()).get('/health/live').expect(200, { status: 'ok' });
    const response = await request(app.getHttpServer()).get('/health/ready').expect(503);
    expect(response.body.message).toBe('Database unavailable');
    expect(JSON.stringify(response.body)).not.toContain('private connection');
    await request(app.getHttpServer()).get('/api/v1/status').expect(503);
  });
  it('exposes Swagger schemas', async () => {
    const response = await request(app.getHttpServer()).get('/docs-json').expect(200);
    expect(response.body.paths['/api/v1/status']).toBeDefined();
    expect(response.body.components.schemas.StatusResponseDto).toBeDefined();
  });
});
