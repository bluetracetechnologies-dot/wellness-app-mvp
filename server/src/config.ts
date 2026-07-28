import { readFileSync } from 'node:fs';

// Tiny zero-dependency .env loader. We deliberately avoid `dotenv` so the
// server has no extra runtime deps. Values already present in process.env
// always win, so shell/CI overrides take precedence over the file.
function loadEnvFile(file = '.env'): void {
  try {
    const raw = readFileSync(file, 'utf-8');
    for (const line of raw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // No .env file present – rely on real environment variables + defaults.
  }
}

loadEnvFile();

export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-super-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  dataFile: process.env.DATA_FILE ?? 'data/db.json',
};
