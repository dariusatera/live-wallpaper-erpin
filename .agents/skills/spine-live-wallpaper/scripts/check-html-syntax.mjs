#!/usr/bin/env node
// Compile every inline <script> of an HTML live wallpaper and report syntax errors.
// Usage: node check-html-syntax.mjs chibi_light_mage_live_wallpaper.html
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('usage: node check-html-syntax.mjs <file.html>');
  process.exit(2);
}

const html = readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(m => m[1])
  .filter(src => src.trim().length > 0);

let errors = 0;
scripts.forEach((src, i) => {
  try {
    // Compiles without executing; catches syntax errors only.
    new Function(src);
  } catch (e) {
    errors++;
    console.log(`script#${i}: ${e.message}`);
  }
});

console.log(`scripts: ${scripts.length}, errors: ${errors}`);

// Cheap sanity checks that catch the usual wiring mistakes.
const checks = [
  ['reaction families', /const REACTION_FAMILIES\s*=/.test(html)],
  ['voice subtitle table', /const VOICE_SUBTITLES\s*=/.test(html)],
  ['subtitle element', /id="voice-subtitle"/.test(html)],
];
for (const [label, ok] of checks) {
  if (!ok) console.log(`missing: ${label}`);
}

process.exit(errors === 0 ? 0 : 1);
