#!/usr/bin/env node
/**
 * Reproducibly generates frontend/public/og.png (1200x630) from repo assets
 * using headless Google Chrome via DevTools Protocol / puppeteer-core.
 *
 * Usage: node scripts/generate_og.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const puppeteerPath = '/Users/vaibhavarya/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core';
const puppeteer = require(puppeteerPath);
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const memojiPath = path.join(repoRoot, 'frontend', 'public', 'assets', 'memoji', 'landing.png');
const playfairBoldPath = path.join(repoRoot, 'frontend', 'public', 'fonts', 'playfair-display-700.woff2');
const playfairItalicPath = path.join(repoRoot, 'frontend', 'public', 'fonts', 'playfair-display-400-italic.woff2');
const interRegularPath = path.join(repoRoot, 'frontend', 'public', 'fonts', 'inter-400.woff2');
const interSemiBoldPath = path.join(repoRoot, 'frontend', 'public', 'fonts', 'inter-600.woff2');

const memojiB64 = fs.readFileSync(memojiPath).toString('base64');
const playfairBoldB64 = fs.readFileSync(playfairBoldPath).toString('base64');
const playfairItalicB64 = fs.readFileSync(playfairItalicPath).toString('base64');
const interRegularB64 = fs.readFileSync(interRegularPath).toString('base64');
const interSemiBoldB64 = fs.readFileSync(interSemiBoldPath).toString('base64');

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Playfair Display';
    font-weight: 700;
    font-style: normal;
    src: url(data:font/woff2;base64,${playfairBoldB64}) format('woff2');
  }
  @font-face {
    font-family: 'Playfair Display';
    font-weight: 400;
    font-style: italic;
    src: url(data:font/woff2;base64,${playfairItalicB64}) format('woff2');
  }
  @font-face {
    font-family: 'Inter';
    font-weight: 400;
    font-style: normal;
    src: url(data:font/woff2;base64,${interRegularB64}) format('woff2');
  }
  @font-face {
    font-family: 'Inter';
    font-weight: 600;
    font-style: normal;
    src: url(data:font/woff2;base64,${interSemiBoldB64}) format('woff2');
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 630px;
    background: #FDFDFD;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    color: #0f172a;
  }
  .blob-1 {
    position: absolute;
    top: -120px;
    left: -100px;
    width: 560px;
    height: 560px;
    border-radius: 9999px;
    background: radial-gradient(circle, rgba(196, 181, 253, 0.35) 0%, rgba(196, 181, 253, 0) 70%);
  }
  .blob-2 {
    position: absolute;
    bottom: -140px;
    right: -80px;
    width: 600px;
    height: 600px;
    border-radius: 9999px;
    background: radial-gradient(circle, rgba(147, 197, 253, 0.35) 0%, rgba(147, 197, 253, 0) 70%);
  }
  .card {
    position: relative;
    z-index: 2;
    width: 1040px;
    height: 490px;
    background: rgba(255, 255, 255, 0.85);
    border: 2px solid #e2e8f0;
    border-radius: 40px;
    box-shadow: 0 24px 60px rgba(15, 23, 42, 0.08);
    display: flex;
    align-items: center;
    padding: 56px 72px;
    gap: 56px;
  }
  .memoji-wrap {
    width: 240px;
    height: 240px;
    border-radius: 48px;
    background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%);
    border: 2px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .memoji {
    width: 200px;
    height: 200px;
    object-fit: contain;
  }
  .content {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }
  .eyebrow {
    font-family: 'Playfair Display', Georgia, serif;
    font-style: italic;
    font-size: 34px;
    color: #334155;
  }
  .name {
    font-family: 'Playfair Display', Georgia, serif;
    font-weight: 700;
    font-size: 76px;
    line-height: 1.04;
    letter-spacing: -0.025em;
    color: #0f172a;
  }
  .role {
    font-size: 34px;
    font-weight: 600;
    color: #2563eb;
    margin-top: 2px;
  }
  .url-pill {
    margin-top: 14px;
    padding: 12px 24px;
    border-radius: 9999px;
    background: #0f172a;
    color: #ffffff;
    font-size: 24px;
    font-weight: 600;
    letter-spacing: 0.01em;
  }
</style>
</head>
<body>
  <div class="blob-1"></div>
  <div class="blob-2"></div>
  <div class="card">
    <div class="memoji-wrap">
      <img class="memoji" src="data:image/png;base64,${memojiB64}" alt="Vaibhav Arya" />
    </div>
    <div class="content">
      <div class="eyebrow">Hey, I'm</div>
      <div class="name">Vaibhav Arya</div>
      <div class="role">AI Engineer</div>
      <div class="url-pill">vaibhavarya.is-a.dev</div>
    </div>
  </div>
</body>
</html>`;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const outPath = path.join(repoRoot, 'frontend', 'public', 'og.png');
  await page.screenshot({ path: outPath, type: 'png' });
  await browser.close();

  const stats = fs.statSync(outPath);
  console.log(`Generated ${outPath} (${stats.size} bytes)`);
})();
