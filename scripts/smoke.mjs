import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { parseEnv } from 'node:util';

const fileEnv = existsSync('.env') ? parseEnv(readFileSync('.env', 'utf8')) : {};
const databaseUrl = process.env.DATABASE_URL ?? fileEnv.DATABASE_URL;
if (!databaseUrl) {
  console.error('FAIL smoke check: DATABASE_URL is required');
  process.exit(1);
}

async function freePort() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

let child;
try {
  const port = await freePort();
  child = spawn(process.execPath, ['apps/api/dist/main.js'], {
    env: { ...process.env, DATABASE_URL: databaseUrl, API_PORT: String(port), NODE_ENV: 'test' },
    stdio: 'ignore',
  });

  const base = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 30_000;
  let ready = false;
  while (Date.now() < deadline && child.exitCode === null) {
    try {
      const body = await getJson(`${base}/health/ready`);
      if (body.status === 'ok') { ready = true; break; }
    } catch { /* The server may still be starting. */ }
    await delay(250);
  }
  if (!ready) throw new Error('API and database did not become ready');

  const live = await getJson(`${base}/health/live`);
  const status = await getJson(`${base}/api/v1/status`);
  if (live.status !== 'ok' || status.service !== 'starter-api' ||
      status.apiVersion !== '1' || status.database !== 'connected') {
    throw new Error('API responses did not match the starter contract');
  }
  console.log('PASS live API and PostgreSQL smoke check');
} catch (error) {
  console.error('FAIL smoke check:', error.message);
  process.exitCode = 1;
} finally {
  if (child && child.exitCode === null && child.signalCode === null) {
    child.kill('SIGTERM');
    await Promise.race([once(child, 'exit'), delay(5000)]);
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
  }
}
