#!/usr/bin/env node
/**
 * Generate per-skin JS rawDataURIs bundles for offline file:/// SpinePlayer loading.
 *
 * Usage:
 *   node bundle-spine-skins.mjs [--assetsDir erpin/assets] [--outDir erpin/bundles] [--globalVar ERPIN_BUNDLES]
 *
 * Each generated skin<idx>.js defines:
 *   window.<globalVar>[idx] = {
 *     "<assetPrefix>/<Name>.skel": "data:application/octet-stream;base64,...",
 *     "<assetPrefix>/<Name>.atlas": "data:text/plain;base64,...",
 *     "<assetPrefix>/<Page>.png": "data:image/png;base64,..."
 *   };
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const assetsDir = getArg('--assetsDir', 'erpin/assets');
const outDir = getArg('--outDir', 'erpin/bundles');
const globalVar = getArg('--globalVar', 'ERPIN_BUNDLES');

const posixAssetsDir = assetsDir.replace(/\\/g, '/').replace(/\/+$/, '');
const files = fs.readdirSync(assetsDir);

// Discover all .skel files and sort base first, then Skin1..SkinN
const skels = files
    .filter(f => f.toLowerCase().endsWith('.skel'))
    .sort((a, b) => {
        const na = a.match(/(\d+)\.skel$/i);
        const nb = b.match(/(\d+)\.skel$/i);
        const ia = na ? parseInt(na[1], 10) : 0;
        const ib = nb ? parseInt(nb[1], 10) : 0;
        return ia - ib || a.localeCompare(b);
    });

if (!skels.length) {
    console.error(`No .skel files found in ${assetsDir}`);
    process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

for (let idx = 0; idx < skels.length; idx++) {
    const skelFile = skels[idx];
    const baseName = skelFile.replace(/\.skel$/i, '');
    const atlasFile = `${baseName}.atlas`;
    const atlasPath = path.join(assetsDir, atlasFile);

    if (!fs.existsSync(atlasPath)) {
        console.warn(`Skipping ${skelFile}: missing ${atlasFile}`);
        continue;
    }

    const atlasText = fs.readFileSync(atlasPath, 'utf8');
    // Collect image page names referenced by the .atlas file
    const pageFiles = [];
    for (const line of atlasText.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (/\.(png|webp|jpg|jpeg)$/i.test(trimmed) && !trimmed.includes(':')) {
            pageFiles.push(trimmed);
        }
    }

    const bundle = {};
    const toDataUri = (filePath, mime) =>
        `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;

    bundle[`${posixAssetsDir}/${skelFile}`] = toDataUri(
        path.join(assetsDir, skelFile),
        'application/octet-stream'
    );
    bundle[`${posixAssetsDir}/${atlasFile}`] = toDataUri(atlasPath, 'text/plain');

    for (const page of [...new Set(pageFiles)]) {
        const pagePath = path.join(assetsDir, page);
        if (!fs.existsSync(pagePath)) {
            console.warn(`Missing atlas page ${pagePath}`);
            continue;
        }
        const ext = path.extname(page).toLowerCase().slice(1);
        const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
        bundle[`${posixAssetsDir}/${page}`] = toDataUri(pagePath, mime);
    }

    const outPath = path.join(outDir, `skin${idx}.js`);
    const js = `window.${globalVar}=window.${globalVar}||{};window.${globalVar}[${idx}]=${JSON.stringify(bundle)};\n`;
    fs.writeFileSync(outPath, js, 'utf8');
    console.log(`Wrote ${outPath} (${Object.keys(bundle).length} entries)`);
}
