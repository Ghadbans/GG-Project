#!/usr/bin/env node
/**
 * scripts/sync-releases.js
 * Syncs latest.yml, Windows Setup .exe, Android .apk, and version.json
 * into server/public/downloads/ after building.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version;
const parts = version.split('.').map(n => parseInt(n, 10) || 0);
const versionCode = (parts[0] || 0) * 10000 + (parts[1] || 0) * 100 + (parts[2] || 0);

const distDir = path.join(root, 'dist');
const downloadsDir = path.join(root, 'server', 'public', 'downloads');
const archiveDir = path.join(root, '..', 'Release_Archive');
if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
}

// Archive older versioned installers out of server/public/downloads/ so Railway stays lean (~330MB)
const keepNames = new Set([
  `Global Gate Setup ${version}.exe`,
  `Global Gate Setup ${version}.exe.blockmap`,
  'Global Gate Setup.exe',
  'GlobalGateSetup.exe',
  `GlobalGate-v${version}.apk`,
  'GlobalGate.apk',
  'latest.yml',
  'version.json',
]);
for (const entry of fs.readdirSync(downloadsDir)) {
  if (!keepNames.has(entry) && /\.(exe|blockmap|apk)$/i.test(entry)) {
    fs.mkdirSync(archiveDir, { recursive: true });
    fs.renameSync(path.join(downloadsDir, entry), path.join(archiveDir, entry));
    console.log(`[sync-releases] Archived old release ${entry} -> ${archiveDir}`);
  }
}

const copyIfExists = (src, dest) => {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`[sync-releases] Copied ${path.basename(src)} -> ${dest}`);
    return true;
  }
  return false;
};

copyIfExists(
  path.join(distDir, `Global Gate Setup ${version}.exe`),
  path.join(downloadsDir, `Global Gate Setup ${version}.exe`)
);
copyIfExists(
  path.join(distDir, `Global Gate Setup ${version}.exe`),
  path.join(downloadsDir, 'Global Gate Setup.exe')
);
copyIfExists(
  path.join(distDir, `Global Gate Setup ${version}.exe`),
  path.join(downloadsDir, 'GlobalGateSetup.exe')
);
copyIfExists(
  path.join(distDir, `Global Gate Setup ${version}.exe.blockmap`),
  path.join(downloadsDir, `Global Gate Setup ${version}.exe.blockmap`)
);
copyIfExists(
  path.join(distDir, 'latest.yml'),
  path.join(downloadsDir, 'latest.yml')
);

const versionJson = {
  version,
  minSupportedVersion: '3.7.0',
  versionCode,
  updatedAt: new Date().toISOString()
};
fs.writeFileSync(
  path.join(downloadsDir, 'version.json'),
  JSON.stringify(versionJson, null, 2)
);
console.log(`[sync-releases] Wrote version.json (${version}, code ${versionCode})`);

// Keep .dockerignore pinned strictly to the active release binaries so Railway never exceeds disk quota
const dockerignorePath = path.join(root, '.dockerignore');
if (fs.existsSync(dockerignorePath)) {
  let di = fs.readFileSync(dockerignorePath, 'utf8');
  di = di
    .replace(/!server\/public\/downloads\/GlobalGate-v[^\r\n]+\.apk/g, `!server/public/downloads/GlobalGate-v${version}.apk`)
    .replace(/!server\/public\/downloads\/Global Gate Setup [^\r\n]+\.exe\.blockmap/g, `!server/public/downloads/Global Gate Setup ${version}.exe.blockmap`)
    .replace(/!server\/public\/downloads\/Global Gate Setup [^\r\n]+\.exe(?=\r?\n)/g, `!server/public/downloads/Global Gate Setup ${version}.exe`);
  fs.writeFileSync(dockerignorePath, di);
  console.log(`[sync-releases] Pinned .dockerignore to active release v${version}`);
}
