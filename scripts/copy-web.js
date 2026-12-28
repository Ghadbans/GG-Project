const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, '../index.html');
const destPath = path.join(__dirname, '../dist_web/index.html');
const buildDestPath = path.join(__dirname, '../build/index.html');
const iconSrcPath = path.join(__dirname, '../Icon.png');
const iconDestWeb = path.join(__dirname, '../dist_web/Icon.png');
const iconDestBuild = path.join(__dirname, '../build/Icon.png');

let indexHtml = fs.readFileSync(srcPath, 'utf8');

// Use a timestamp to bust the Cloudflare edge cache and browser cache on every build
const cacheBuster = Date.now();
const webHtml = indexHtml.replace('./build/js/app.js', `./build/js/app.js?v=${cacheBuster}`);

const distWebDir = path.dirname(destPath);
if (!fs.existsSync(distWebDir)) {
  fs.mkdirSync(distWebDir, { recursive: true });
}
fs.writeFileSync(destPath, webHtml);

const buildDir = path.dirname(buildDestPath);
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}
fs.writeFileSync(buildDestPath, webHtml);

// Copy brand icon for PWA Apple touch icon & favicon
if (fs.existsSync(iconSrcPath)) {
  fs.copyFileSync(iconSrcPath, iconDestWeb);
  fs.copyFileSync(iconSrcPath, iconDestBuild);
}

// Copy public Privacy Policy HTML for direct Cloudflare Pages serving (/privacy-policy & /privacy-policy.html)
const privacySrcPath = path.join(__dirname, '../public/privacy-policy.html');
if (fs.existsSync(privacySrcPath)) {
  fs.copyFileSync(privacySrcPath, path.join(distWebDir, 'privacy-policy.html'));
  const privacyCleanDir = path.join(distWebDir, 'privacy-policy');
  if (!fs.existsSync(privacyCleanDir)) {
    fs.mkdirSync(privacyCleanDir, { recursive: true });
  }
  fs.copyFileSync(privacySrcPath, path.join(privacyCleanDir, 'index.html'));
}

console.log('Copied index.html, Icon.png, and privacy-policy.html to dist_web/ (and build/) with cache busting!');
