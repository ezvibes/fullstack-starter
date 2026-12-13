import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseEnv } from 'node:util';

const requireFromApi = createRequire(new URL('../apps/api/package.json', import.meta.url));

const checks = [];
function check(label, passed) {
  checks.push(passed);
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
}

function commandWorks(command, args) {
  try {
    execFileSync(command, args, { stdio: 'ignore', timeout: 10_000 });
    return true;
  } catch {
    return false;
  }
}

const [major, minor] = process.versions.node.split('.').map(Number);
check('Node.js matches the required 22.x range', major === 22 && minor >= 12);
check('npm is available', commandWorks('npm', ['--version']));
check('Python 3 is available', commandWorks('python3', ['--version']));
check('Docker Compose is available', commandWorks('docker', ['compose', 'version']));
check('Docker daemon is available', commandWorks('docker', ['info', '--format', '{{.ServerVersion}}']));

let fileEnv = {};
if (existsSync('.env')) {
  try {
    fileEnv = parseEnv(readFileSync('.env', 'utf8'));
  } catch {
    check('.env can be parsed', false);
  }
} else {
  check('.env exists', false);
}

const configured = (name) => Boolean((process.env[name] ?? fileEnv[name])?.trim());
const databaseUrl = process.env.DATABASE_URL ?? fileEnv.DATABASE_URL;
check('POSTGRES_PASSWORD is configured', configured('POSTGRES_PASSWORD'));
check('DATABASE_URL is configured', configured('DATABASE_URL'));

let databaseUrlIsPostgres = false;
if (configured('DATABASE_URL')) {
  try {
    databaseUrlIsPostgres = ['postgres:', 'postgresql:'].includes(
      new URL(databaseUrl).protocol,
    );
  } catch { /* Report only the variable name, never its value. */ }
}
check('DATABASE_URL uses PostgreSQL', databaseUrlIsPostgres);

async function databaseReady() {
  if (!databaseUrlIsPostgres) return false;
  let client;
  try {
    const { Client } = requireFromApi('pg');
    client = new Client({ connectionString: databaseUrl, connectionTimeoutMillis: 3000 });
    await client.connect();
    await client.query('SELECT 1');
    return true;
  } catch {
    return false;
  } finally {
    if (client) await client.end().catch(() => {});
  }
}
check('PostgreSQL connection and query work', await databaseReady());

if (checks.some((passed) => !passed)) {
  process.exitCode = 1;
}
