import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { startServer } from '../src/server.js';
import { demoDatabase, seedDemo } from './demo.js';

function resolveJwtSecret() {
  const configured = process.env.JWT_SECRET;
  if (configured?.trim()) return configured;

  // The Compose data volume keeps the generated key across container restarts.
  const secretFile = new URL('../data/.jwt-secret', import.meta.url);
  try {
    return readFileSync(secretFile, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const secret = randomBytes(32).toString('hex');
  try {
    writeFileSync(secretFile, secret, { mode: 0o600, flag: 'wx' });
    return secret;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    return readFileSync(secretFile, 'utf8');
  }
}

const demoEnabled = process.env.ROLEMAP_DEMO !== '0';
if (demoEnabled) await seedDemo();

await startServer({
  env: {
    ...process.env,
    JWT_SECRET: resolveJwtSecret(),
    ...(demoEnabled ? { ROLEMAP_DB_PATH: demoDatabase } : {}),
  },
});
