/**
 * Validates every passage in content/. Run with: npm run validate-content
 * Node 22.18+ runs this TypeScript file directly (type stripping), no build step.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validatePassage } from '../src/content/validate.ts';

const dir = join(import.meta.dirname, '..', 'content');
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
let failed = 0;

if (files.length === 0) {
  console.error('No passages found in content/');
  process.exit(1);
}

for (const file of files) {
  const errors = validatePassage(JSON.parse(readFileSync(join(dir, file), 'utf8')));
  if (errors.length === 0) {
    console.log(`ok   ${file}`);
  } else {
    failed++;
    console.error(`FAIL ${file}`);
    for (const e of errors) console.error(`     ${e}`);
  }
}

process.exit(failed === 0 ? 0 : 1);
