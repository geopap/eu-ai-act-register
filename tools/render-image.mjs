// Renders the README image from the skill's own HTML output (summary card only, fixed width).
// Usage: node tools/render-image.mjs > /tmp/register.html, then screenshot it,
// for example with headless Chrome at --window-size=1352,1120 --force-device-scale-factor=2.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { register } from '../scripts/aiact.mjs';
import { registerHtml } from '../scripts/html.mjs';

const input = JSON.parse(readFileSync(fileURLToPath(new URL('../examples/company-register.json', import.meta.url)), 'utf8'));
const reg = register(input, { asOf: process.argv[2] ?? '2026-11-28' });
console.log(registerHtml(reg, { snapshot: true }));
