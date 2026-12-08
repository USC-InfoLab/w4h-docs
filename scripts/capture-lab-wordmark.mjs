/**
 * Lab header text (wordmark) shots for What's New → Labs and People.
 * Signs in as the seeded docs Admin on w4h-sample, sets the lab's header text to "InfoLab"
 * (only when the lab has no logo), captures Lab settings → Name and mark and the header,
 * then restores the previous header text.
 *
 *   cd ../w4h-api && npm run start:sample   # API on w4h-sample
 *   node scripts/capture-lab-wordmark.mjs
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertSampleApiAcceptsLogin, loadCaptureCredentials, loginForCapture } from './lib/docs-capture-env.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_ROOT = path.resolve(__dirname, '..');
const APP_ROOT = path.resolve(DOCS_ROOT, '../w4h-app');
const { chromium } = createRequire(path.join(APP_ROOT, 'package.json'))('playwright');
const OUT = path.join(DOCS_ROOT, 'media', 'whats-new');
const WORDMARK = process.env.LAB_WORDMARK || 'InfoLab';
const creds = loadCaptureCredentials('admin');
const { appUrl: APP_URL, apiUrl: API_URL } = creds;

if (!process.env.PLAYWRIGHT_BROWSERS_PATH) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(os.homedir(), 'Library/Caches/ms-playwright');
}
fs.mkdirSync(OUT, { recursive: true });

async function apiCall(token, method, rel, body) {
  const res = await fetch(new URL(rel, API_URL).href, {
    method,
    headers: { authorization: token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${rel} → ${res.status} ${JSON.stringify(data)}`);
  return data;
}

async function hideOverlays(page) {
  await page.addStyleTag({
    content:
      '#__vue-devtools-container__, .vue-devtools-frame, .vue-devtools__anchor { display: none !important; }',
  });
}

async function main() {
  await assertSampleApiAcceptsLogin(creds);
  const login = await fetch(new URL('users/login', API_URL).href, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: creds.email, password: creds.password }),
  }).then((r) => r.json());
  const token = login.token;

  const labs = await apiCall(token, 'GET', 'labs');
  const lab = (Array.isArray(labs) ? labs : labs.labs || [])[0];
  if (!lab) throw new Error(`${creds.email} has no lab on this database`);
  if (lab.has_logo) {
    throw new Error(`Lab "${lab.name}" has a logo, so the header shows the logo, not header text. Remove it first.`);
  }
  const previous = lab.wordmark || '';
  await apiCall(token, 'PATCH', `labs/${lab.id}`, { wordmark: WORDMARK });
  console.log(`lab "${lab.name}": header text "${previous}" → "${WORDMARK}" (restored at the end)`);


  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
    await loginForCapture(page, creds);
    // Mark What's New as seen in this browser (WhatsNewModal.vue stores the app version).
    const appVersion = JSON.parse(fs.readFileSync(path.join(APP_ROOT, 'package.json'), 'utf8')).version;
    await page.evaluate((v) => localStorage.setItem('w4h.whatsNewSeenVersion', v), appVersion);

    await page.goto(`${APP_URL}/lab/settings`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await hideOverlays(page);

    const card = page.locator('section[aria-labelledby="lab-identity-heading"]');
    await card.waitFor();
    await card.screenshot({ path: path.join(OUT, 'lab-settings-wordmark.png') });
    console.log('shot media/whats-new/lab-settings-wordmark.png');

    const trigger = page.locator('#projectContextDropdown');
    await trigger.waitFor();
    const tb = await trigger.boundingBox();
    const clip = { x: 0, y: 0, width: Math.min(1280, Math.ceil(tb.x + tb.width + 24)), height: Math.ceil(tb.y + tb.height + 12) };
    await page.screenshot({ path: path.join(OUT, 'lab-header-wordmark.png'), clip });
    console.log('shot media/whats-new/lab-header-wordmark.png');
  } finally {
    await browser.close();
    await apiCall(token, 'PATCH', `labs/${lab.id}`, { wordmark: previous });
    console.log(`restored header text "${previous}"`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
