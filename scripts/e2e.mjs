// 端到端测试：用内置静态服务器托管 dist，再用 Playwright Chromium 检查 8 个宽度下的横向溢出、
// 控制台错误与核心交互（搜索、矩阵筛选、对比、收藏、复制、计算器、主题、移动菜单）。
// 截图输出到 reports/screenshots/，结果写入 reports/e2e.json。需先运行 npm run build。
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const shots = path.join(root, 'reports/screenshots');
mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };

const server = createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(dist, url);
  if (!file.startsWith(dist)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(readFileSync(path.join(dist, '404.html'))); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440, 1920];
const PAGES = ['/', '/airports/', '/brands/lingdongyun/', '/brands/stardream/', '/ranking/', '/compatibility/', '/compatibility/matrix/', '/pricing/', '/pricing/value/', '/deals/', '/compare/',
  '/download/', '/download/windows/', '/clients/', '/clients/v2rayn/', '/clients/v2rayn/download/', '/v2ray/', '/protocols/', '/protocols/reality/',
  '/tools/', '/tools/client-matcher/', '/tools/protocol-identifier/', '/tools/format-checker/', '/tools/traffic-calculator/', '/tools/pricing-calculator/',
  '/tools/permission-lookup/', '/tools/client-versions/', '/tools/protocol-checker/', '/troubleshooting/', '/articles/protocol-client-subscription/', '/faq/', '/account/', '/no-such-page-e2e/'];
const results = { at: new Date().toISOString(), overflow: [], consoleErrors: [], checks: [] };
const check = (name, ok, detail = '') => { results.checks.push({ name, ok, detail }); console.log(`${ok ? '✔' : '✘'} ${name}${detail ? ' — ' + detail : ''}`); };

const browser = await chromium.launch();

// 1) 响应式：8 个宽度 × 关键页面，检查横向溢出；首页与品牌页截图
for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') results.consoleErrors.push(`${w}px ${page.url()} ${m.text()}`); });
  page.on('pageerror', (e) => results.consoleErrors.push(`${w}px ${page.url()} ${e.message}`));
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: 'load' });
    const o = await page.evaluate(() => {
      const docW = document.documentElement.clientWidth;
      const sw = document.documentElement.scrollWidth;
      // 找出越界元素（表格容器内允许横向滚动，因此跳过 .table-wrap 内部）
      const bad = [];
      for (const el of document.querySelectorAll('body *')) {
        if (el.closest('.table-wrap, dialog, pre')) continue;
        const r = el.getBoundingClientRect();
        if (r.width && r.right > docW + 1) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`);
        if (bad.length > 4) break;
      }
      return { sw, docW, bad };
    });
    if (o.sw > o.docW + 1) results.overflow.push({ width: w, page: p, scrollWidth: o.sw, viewport: o.docW, elements: o.bad });
  }
  for (const [p, name] of [['/', 'home'], ['/brands/lingdongyun/', 'brand-lingdongyun']]) {
    await page.goto(BASE + p, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(shots, `${name}-${w}.png`), fullPage: false });
  }
  await ctx.close();
}
check(`8 个宽度 × ${PAGES.length} 页无横向溢出`, results.overflow.length === 0, results.overflow.slice(0, 3).map((o) => `${o.width}px ${o.page} ${o.scrollWidth}>${o.viewport} ${o.elements.join(',')}`).join(' | '));

// 1b) 默认浅色主题（即使系统偏好暗色，未手动选择时也使用浅色企业主题）
for (const w of [390, 1440]) {
  const dctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'dark' });
  const dp = await dctx.newPage();
  for (const [p, name] of [['/', 'home'], ['/compatibility/', 'compat']]) {
    await dp.goto(BASE + p, { waitUntil: 'load' });
    await dp.screenshot({ path: path.join(shots, `dark-${name}-${w}.png`) });
  }
  const theme = await dp.evaluate(() => document.documentElement.dataset.theme);
  check(`默认浅色主题（${w}px）`, theme === 'light', theme);
  await dctx.close();
}

// 2) 交互
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
page.on('pageerror', (e) => results.consoleErrors.push(`交互 ${page.url()} ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') results.consoleErrors.push(`交互 ${page.url()} ${m.text()}`); });

// 品牌卡片顺序
await page.goto(BASE + '/airports/');
const firstBrand = await page.locator('main a[href="/brands/lingdongyun/"]').count();
check('机场资料库包含灵动云链接', firstBrand > 0);
const firstOrder = await page.locator('main .brand-grid a[href^="/brands/"]').first().getAttribute('href');
check('机场资料库第一家为灵动云', firstOrder === '/brands/lingdongyun/', firstOrder ?? '');

// 301 跳转配置存在
const redirects = readFileSync(path.join(dist, '_redirects'), 'utf8');
check('_redirects 包含旧 URL 301', redirects.includes('/brands/ /airports/ 301') && redirects.includes('/coupons/ /deals/ 301'));

// 搜索
await page.goto(BASE + '/');
await page.click('#search-open');
await page.fill('#search-input', '灵动云');
await page.waitForSelector('#search-results a[href="/brands/lingdongyun/"]', { timeout: 5000 }).then(() => check('全站搜索命中灵动云', true), () => check('全站搜索命中灵动云', false));
await page.fill('#search-input', 'vmess');
await page.waitForSelector('#search-results a[href^="/protocols/vmess"]', { timeout: 5000 }).then(() => check('全站搜索命中 VMess', true), () => check('全站搜索命中 VMess', false));
await page.keyboard.press('Escape');

// 主题
const before = await page.evaluate(() => document.documentElement.dataset.theme);
await page.click('#theme-toggle');
const after = await page.evaluate(() => document.documentElement.dataset.theme);
await page.reload();
const persisted = await page.evaluate(() => document.documentElement.dataset.theme);
check('主题切换并持久化', before !== after && persisted === after, `${before}→${after}，刷新后 ${persisted}`);
await page.click('#theme-toggle');

// 复制优惠码
await page.goto(BASE + '/deals/');
await page.locator('[data-copy="ld888"]').first().click();
const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
check('复制优惠码 ld888', clip === 'ld888', `剪贴板：${clip}`);

// 收藏 + 对比
await page.goto(BASE + '/brands/lingdongyun/');
await page.locator('main [data-fav]').first().click();
const favCount = await page.textContent('#fav-count');
check('收藏写入并更新计数', favCount === '1', `计数 ${favCount}`);
await page.locator('main [data-compare="lingdongyun"]').first().click();
await page.goto(BASE + '/brands/twilight/');
await page.locator('main [data-compare="twilight"]').first().click();
const trayShown = await page.locator('#compare-tray.show').count();
const cmpList = await page.evaluate(() => JSON.parse(localStorage.getItem('v2j-compare') ?? '[]'));
check('对比栏加入 2 家并显示', trayShown === 1 && cmpList.length === 2, JSON.stringify(cmpList));
await page.goto(BASE + '/compare/?b=lingdongyun,twilight');
await page.waitForTimeout(300);
const cmpText = await page.textContent('#cmp-table');
check('对比页渲染两家', !!cmpText && cmpText.includes('灵动云') && cmpText.includes('暮光加速'));

// 兼容性查询中心：灵动云破晓 → 有来源；其他品牌不给兼容结论
await page.goto(BASE + '/compatibility/');
await page.selectOption('#cc-brand', 'lingdongyun');
await page.selectOption('#cc-plan', '破晓');
await page.waitForTimeout(100);
const ccText = (await page.textContent('#cc-out')) ?? '';
check('兼容查询：灵动云破晓显示条件第三方订阅', ccText.includes('指定套餐可申请第三方订阅'), ccText.slice(0, 60));
// 暮光：2026-12-03 品牌资料写明不推荐第三方导入 → 显示“不推荐”，不给出可用结论
await page.selectOption('#cc-brand', 'twilight');
await page.waitForTimeout(100);
const ccText2 = (await page.textContent('#cc-out')) ?? '';
check('兼容查询：暮光显示不推荐第三方导入', !ccText2.includes('指定套餐可申请') && ccText2.includes('不推荐第三方导入'), ccText2.slice(0, 60));
// 大佬云：2026-12-03 资料写明订阅不推荐、可导入 Clash → 原样显示，不给出“支持第三方导入”结论
await page.selectOption('#cc-brand', 'dalaoyun');
await page.waitForTimeout(100);
const ccText3 = (await page.textContent('#cc-out')) ?? '';
check('兼容查询：大佬云只转述“可导入 Clash”，不外推', ccText3.includes('不推荐第三方导入') && ccText3.includes('Clash') && !ccText3.includes('支持第三方客户端导入'), ccText3.slice(0, 60));

// 兼容矩阵：点击单元格显示来源
await page.goto(BASE + '/compatibility/matrix/');
const cells = await page.locator('.mx-btn').count();
await page.locator('.mx-btn').first().click();
const detail = (await page.textContent('#mx-detail')) ?? '';
check('兼容矩阵点击显示来源', cells > 0 && /来源/.test(detail) && /非连接测试/.test(detail), `${cells} 格`);

// 套餐计算器
await page.goto(BASE + '/tools/pricing-calculator/');
await page.fill('#b-budget', '25');
await page.fill('#b-gb', '100');
await page.locator('#b-budget').dispatchEvent('input');
await page.waitForTimeout(200);
const rows = await page.locator('#b-rows tr').count();
const summary = (await page.textContent('#b-summary')) ?? '';
check('套餐计算器产出结果', rows > 0 && summary.trim().length > 0, `${rows} 行`);

// 流量计算器
await page.goto(BASE + '/tools/traffic-calculator/');
await page.waitForTimeout(200);
const tTotal = (await page.textContent('#t-total')) ?? '';
const tDaily = (await page.textContent('#t-daily')) ?? '';
check('流量计算器显示月/日流量', /\d/.test(tTotal) && /\d/.test(tDaily), tTotal.trim().slice(0, 40));

// 协议识别（本地解析，占位符链接）
await page.goto(BASE + '/tools/protocol-identifier/');
await page.fill('#pi-input', 'vless://00000000-0000-0000-0000-000000000000@example.com:443?type=ws&security=tls&sni=example.com#demo');
await page.click('#pi-run');
await page.waitForTimeout(200);
const piText = (await page.textContent('#pi-table')) ?? '';
check('协议识别解析 VLESS 并打码', /VLESS/i.test(piText) && !piText.includes('00000000-0000-0000-0000-000000000000'), piText.slice(0, 60));

// 订阅格式检测
await page.goto(BASE + '/tools/format-checker/');
await page.fill('#fc-input', 'proxies:\n  - name: demo\n    type: vless\n    server: example.com\n    port: 443\n');
await page.click('#fc-run');
await page.waitForTimeout(200);
const fcText = (await page.textContent('#fc-out')) ?? '';
check('订阅格式检测识别 Clash YAML', /Clash/i.test(fcText), fcText.slice(0, 60));

// 协议兼容性检查
await page.goto(BASE + '/tools/protocol-checker/');
await page.waitForTimeout(200);
const pkRows = await page.locator('#pk-rows tr').count();
check('协议兼容性检查渲染客户端行', pkRows > 0, `${pkRows} 行`);

// 第三方订阅权限查询
await page.goto(BASE + '/tools/permission-lookup/?b=lingdongyun');
await page.waitForTimeout(200);
const plText = (await page.textContent('#pl-out')) ?? '';
check('权限查询显示灵动云破晓/凌霄规则', plText.includes('破晓') && plText.includes('凌霄'), plText.slice(0, 60));

// 客户端版本查询
await page.goto(BASE + '/tools/client-versions/');
const cvRows = await page.locator('main table tbody tr').count();
check('客户端版本表渲染', cvRows >= 10, `${cvRows} 行`);
// 推广按钮：2026-12-03 资料更换入口后 Sogo 云恢复，链接带完整 rel
await page.goto(BASE + '/brands/sogo/');
const sogoLinks = page.locator('main a[rel="sponsored nofollow noopener noreferrer"]');
const sogoHref = (await sogoLinks.count()) ? await sogoLinks.first().getAttribute('href') : '';
check('Sogo 云推广按钮使用新入口', !!sogoHref && sogoHref.startsWith('http'), sogoHref ?? '');

// 移动菜单
const mctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
const mp = await mctx.newPage();
await mp.goto(BASE + '/');
const navHiddenBefore = !(await mp.locator('#main-nav').isVisible());
await mp.click('#menu-toggle');
const navVisible = await mp.locator('#main-nav').isVisible();
const expanded = await mp.getAttribute('#menu-toggle', 'aria-expanded');
check('移动菜单展开', navHiddenBefore && navVisible && expanded === 'true');
await mp.screenshot({ path: path.join(shots, 'menu-open-375.png') });
await mctx.close();

await browser.close();
server.close();
// 故意访问的不存在页面会返回 HTTP 404（正确行为），浏览器为此记录的资源错误不计入
results.consoleErrors = results.consoleErrors.filter((e) => !(e.includes('/no-such-page-e2e/') && e.includes('status of 404')));
check('无页面脚本错误/控制台错误', results.consoleErrors.length === 0, results.consoleErrors.slice(0, 3).join(' | '));
writeFileSync(path.join(root, 'reports/e2e.json'), JSON.stringify(results, null, 2));
const failed = results.checks.filter((c) => !c.ok).length;
console.log(`E2E：${results.checks.length - failed}/${results.checks.length} 通过`);
if (failed) process.exitCode = 1;
