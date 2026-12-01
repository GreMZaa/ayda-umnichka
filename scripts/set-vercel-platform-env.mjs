#!/usr/bin/env node
/**
 * Push Supabase + LiveKit (and optional SMTP) from .env.local to Vercel projects.
 *
 * Prerequisites:
 *   vercel login   # account that owns ayda-um / lk-ayda-um (team proverka-ban)
 *
 * Usage (PowerShell):
 *   cd E:\WEBBOT\PLATFORMA
 *   $env:VERCEL_SCOPE = 'proverka-ban'
 *   node scripts/set-vercel-platform-env.mjs
 *
 * Optional:
 *   $env:VERCEL_PROJECTS = 'lk-ayda-um,ayda-um'
 *   $env:ENV_FILE = '.env.local'
 */
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const PROJECTS = (process.env.VERCEL_PROJECTS || 'lk-ayda-um,ayda-um')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const ENV_TARGETS = ['production', 'preview', 'development'];

const PLATFORM_KEYS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'LIVEKIT_URL',
  'LIVEKIT_API_KEY',
  'LIVEKIT_API_SECRET',
  'LIVEKIT_URL_PRIMARY',
  'LIVEKIT_API_KEY_PRIMARY',
  'LIVEKIT_API_SECRET_PRIMARY',
  'LIVEKIT_URL_SECONDARY',
  'LIVEKIT_API_KEY_SECONDARY',
  'LIVEKIT_API_SECRET_SECONDARY',
  'NEXT_PUBLIC_SITE_URL',
  'NEXT_PUBLIC_LK_URL',
  'ADMIN_SECRET_KEY',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'SMTP_FROM',
  'SMTP_FROM_NAME',
  'TELEGRAM_ALERT_BOT_TOKEN',
  'TELEGRAM_ALERT_CHAT_ID',
];

function parseEnvFile(filePath) {
  if (!existsSync(filePath)) {
    console.error(`Env file not found: ${filePath}`);
    process.exit(1);
  }
  const text = readFileSync(filePath, 'utf8');
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function vercel(args, input) {
  const scope = process.env.VERCEL_SCOPE;
  const fullArgs = [...args];
  if (scope) {
    fullArgs.push('--scope', scope);
  }
  if (process.env.VERCEL_TOKEN) {
    fullArgs.push('--token', process.env.VERCEL_TOKEN);
  }
  fullArgs.push('--yes');
  const r = spawnSync('vercel', fullArgs, {
    cwd: root,
    input: input ?? undefined,
    encoding: 'utf8',
    shell: true,
    stdio: input !== undefined ? ['pipe', 'inherit', 'inherit'] : 'inherit',
  });
  return r.status === 0;
}

function upsertVar(name, value, target) {
  const updated = vercel(['env', 'update', name, target], value);
  if (updated) {
    console.log(`  ✓ update ${name} (${target})`);
    return;
  }
  const added = vercel(['env', 'add', name, target], value);
  if (added) {
    console.log(`  ✓ add ${name} (${target})`);
    return;
  }
  console.error(`  ✗ failed ${name} (${target})`);
  process.exitCode = 1;
}

function main() {
  const envFile = resolve(root, process.env.ENV_FILE || '.env.local');
  const parsed = parseEnvFile(envFile);

  const toPush = {};
  for (const key of PLATFORM_KEYS) {
    const v = parsed[key];
    if (v !== undefined && v !== '') {
      toPush[key] = v;
    }
  }

  if (Object.keys(toPush).length === 0) {
    console.error('No platform variables found in env file.');
    process.exit(1);
  }

  console.log(`Source: ${envFile}`);
  console.log(`Keys: ${Object.keys(toPush).join(', ')}`);
  console.log(`Projects: ${PROJECTS.join(', ')}`);
  if (process.env.VERCEL_SCOPE) {
    console.log(`Scope: ${process.env.VERCEL_SCOPE}`);
  } else {
    console.warn('Tip: set VERCEL_SCOPE=proverka-ban if projects are on that team.');
  }

  for (const project of PROJECTS) {
    console.log(`\n=== Project: ${project} ===`);
    const linkArgs = ['link', '--project', project];
    if (!vercel(linkArgs)) {
      console.error(`Cannot link project ${project}. Check vercel login / VERCEL_SCOPE.`);
      process.exitCode = 1;
      continue;
    }

    for (const target of ENV_TARGETS) {
      console.log(`-- ${target} --`);
      for (const [name, value] of Object.entries(toPush)) {
        upsertVar(name, value, target);
      }
    }
  }

  console.log('\nDone. Redeploy if needed: npm run deploy:lk && npm run deploy:main');
}

main();
