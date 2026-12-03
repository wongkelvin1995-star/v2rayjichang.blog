// 生成社交分享图 public/og/default.png（1200×630），使用本地 Playwright Chromium 渲染，无外部请求。
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(path.join(root, 'public/og'), { recursive: true });
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
body{margin:0;width:1200px;height:630px;background:#0B1423;color:#F1F5F9;font-family:"Noto Sans SC","Microsoft YaHei","PingFang SC",sans-serif;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(#263D54 1px,transparent 1px),linear-gradient(90deg,#263D54 1px,transparent 1px);background-size:60px 60px;opacity:.25}
.box{position:absolute;left:80px;top:110px;right:80px}
.k{font-family:Consolas,monospace;color:#44CCBD;font-size:26px;letter-spacing:3px}
h1{font-size:76px;margin:20px 0 10px;font-weight:700}
p{font-size:32px;color:#A8B8CB;margin:0}
.tags{margin-top:44px;display:flex;gap:16px}
.t{border:2px solid #263D54;border-radius:999px;padding:8px 22px;font-size:26px;font-family:Consolas,monospace;color:#44CCBD;background:#142338}
.bar{position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,#2563EB,#44CCBD,#8B7CF6)}
.url{position:absolute;right:80px;bottom:50px;font-family:Consolas,monospace;font-size:26px;color:#A8B8CB}
</style></head><body><div class="grid"></div><div class="box"><div class="k">V2RAY AIRPORT GUIDE · 2027</div><h1>V2Ray机场推荐</h1><p>网络协议 · 客户端兼容性 · 20家机场资料库</p>
<div class="tags"><span class="t">VMess</span><span class="t">VLESS</span><span class="t">v2rayN</span><span class="t">v2rayNG</span></div></div><div class="url">v2rayjichang.blog</div><div class="bar"></div></body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.screenshot({ path: path.join(root, 'public/og/default.png') });
await browser.close();
console.log('✔ public/og/default.png');
