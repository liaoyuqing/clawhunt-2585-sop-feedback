import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

/**
 * 真实截图脚本：需要先启动预览服务，再用 --base 传入它的地址。
 * 用法：node scripts/screenshot.mjs --base <预览服务地址>
 */
const args = process.argv.slice(2);
const baseIndex = args.indexOf('--base');
const base = baseIndex >= 0 ? args[baseIndex + 1] : '';

if (!base) {
  console.error('缺少 --base 参数：请先启动预览服务并传入其地址');
  process.exit(2);
}

const outDir = 'docs/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  locale: 'zh-CN',
});
const page = await context.newPage();

await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForSelector('[data-testid="feedback-list"]');
await page.waitForTimeout(400);

const total = await page.locator('[data-testid="filter-total"]').innerText();
const templates = await page.locator('.template-group').count();
const rows = await page.locator('.feedback-row').count();

await page.screenshot({ path: outDir + '/feedback-list.png', fullPage: true });
console.log('feedback-list.png :: ' + total + ' :: templates=' + templates + ' :: rows=' + rows);

await page.locator('[data-testid="feedback-row-fb-1001"]').click();
await page.waitForSelector('[data-testid="feedback-drawer"]');
await page.waitForTimeout(600);

const drawerTitle = await page.locator('.t-drawer__header').innerText();
const hasSnapshot = await page.locator('[data-testid="drawer-snapshot"]').count();
const hasInstance = await page.locator('[data-testid="drawer-instance-link"]').count();

await page.screenshot({ path: outDir + '/feedback-detail-drawer.png' });
console.log(
  'feedback-detail-drawer.png :: ' + drawerTitle + ' :: snapshot=' + hasSnapshot + ' :: instance=' + hasInstance,
);

await page.locator('[data-testid="include-next-version"]').click();
await page.locator('[data-testid="accept-submit"]').click();
await page.waitForTimeout(800);

const rowStatus = await page
  .locator('[data-testid="feedback-row-fb-1001"]')
  .getAttribute('data-status');
await page.locator('.t-drawer__close-btn').click();
await page.waitForSelector('[data-testid="feedback-drawer"]', { state: 'detached' });
await page.waitForTimeout(400);

await page.locator('[data-testid="open-release"]').click();
await page.waitForSelector('[data-testid="release-dialog"]');
await page.waitForTimeout(600);

const notesText = await page.locator('[data-testid="release-notes"]').innerText();
const notesCount = await page.locator('[data-testid="release-count"]').innerText();
await page.screenshot({ path: outDir + '/release-notes-draft.png' });
console.log('release-notes-draft.png :: row_status=' + rowStatus + ' :: ' + notesCount);
console.log('release_notes_content :: ' + notesText.replace(/\n/g, ' | '));

await browser.close();
