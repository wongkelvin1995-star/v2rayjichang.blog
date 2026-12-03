// 生成 GitHub 仓库首页 README.md：机场资料目录（站内资料页 + 注册入口）、测速总览、V2Ray SEO 标题与描述、开发说明。
// 全部数据来自 src/data/*.json 与 dist/（构建后的真实 Title / Description），不手写价格、链接或版本。
// 由 scripts/gen-docs.mjs 调用，也可单独运行：node scripts/gen-readme.mjs（需先 npm run build）
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = (p) => JSON.parse(readFileSync(path.join(root, p), 'utf8'));
const SITE = 'https://v2rayjichang.blog';
const TELEGRAM = 'https://t.me/+qQNTB901g9diZTZl';
const brands = J('src/data/brands.json').sort((a, b) => a.order - b.order);
const perms = J('src/data/v2ray/package-permissions.json');
const checked = brands[0].checkedDate;

const PROTO = { vless: 'VLESS', vmess: 'VMess', trojan: 'Trojan', shadowsocks: 'Shadowsocks', hysteria2: 'Hysteria 2', tuic: 'TUIC' };
const PERM = { allowed: '✅ 支持', conditional: '指定套餐可申请', official_client_only: '仅官方客户端', discouraged: '不推荐' };
const esc = (s) => String(s ?? '—').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const yuan = (n) => (n == null ? '—' : `¥${Number(n).toFixed(2).replace(/\.?0+$/, '')}`);
const disc = (b) => (b.coupon.discount ? `${Math.round(b.coupon.discount * 100) / 10}折` : '以结算页为准');
const permText = (slug) => {
  const ps = perms.filter((p) => p.airport_id === slug && p.publication_status === 'published');
  if (!ps.length) return '—';
  if (ps.length === 1) return PERM[ps[0].import_permission] ?? ps[0].import_permission;
  // 多条规则（灵动云）：只显示条件套餐，例如“破晓、凌霄可申请”；其余套餐为官方客户端，细节见资料页
  const cond = ps.find((p) => p.import_permission === 'conditional');
  return cond ? `${cond.package_scope.join('、')}可申请` : ps.map((p) => PERM[p.import_permission]).join(' / ');
};

// 构建产物里的真实 Title / Description（与线上一致）
function meta(url) {
  const f = path.join(root, 'dist', url.replace(/^\//, ''), 'index.html');
  if (!existsSync(f)) return null;
  const h = readFileSync(f, 'utf8');
  const dec = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  return {
    title: dec((h.match(/<title>(.*?)<\/title>/) || [])[1] ?? ''),
    desc: dec((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] ?? ''),
    h1: dec(((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] ?? '').replace(/<[^>]+>/g, '').trim()),
  };
}

const SEO_PAGES = [
  ['/', 'V2Ray机场推荐'],
  ['/v2ray/', 'V2Ray'],
  ['/airports/', 'V2Ray机场'],
  ['/speedtest/', 'V2Ray机场测速'],
  ['/download/', 'V2Ray下载'],
  ['/clients/', 'V2Ray客户端'],
  ['/clients/v2rayn/', 'v2rayN'],
  ['/clients/v2rayng/', 'v2rayNG'],
  ['/subscription/', 'V2Ray订阅'],
  ['/protocols/', 'V2Ray协议'],
  ['/compatibility/', 'V2Ray兼容性'],
  ['/pricing/', 'V2Ray机场价格'],
  ['/deals/', 'V2Ray机场优惠码'],
  ['/guides/', 'V2Ray教程'],
];

let md = '';
md += `<div align="center">\n\n`;
md += `# V2Ray机场推荐（2026）· v2rayjichang.blog\n\n`;
md += `**V2Ray 机场资料库 · V2Ray 客户端下载 · V2Ray 协议百科 · 节点测速**\n\n`;
md += `[![网站](https://img.shields.io/badge/网站-v2rayjichang.blog-2563eb?style=for-the-badge)](${SITE}/)\n`;
md += `[![机场](https://img.shields.io/badge/机场资料-${brands.length}家-0f766e?style=for-the-badge)](${SITE}/airports/)\n`;
md += `[![资料核查](https://img.shields.io/badge/资料核查-${checked.replace(/-/g, '--')}-64748b?style=for-the-badge)](${SITE}/updates/)\n`;
md += `[![Telegram](https://img.shields.io/badge/Telegram-加入群组-229ED9?style=for-the-badge&logo=telegram&logoColor=white)](${TELEGRAM})\n\n`;
md += `[🌐 访问网站](${SITE}/) · [✈️ 机场资料库](${SITE}/airports/) · [📶 节点测速](${SITE}/speedtest/) · [⬇️ 客户端下载](${SITE}/download/) · [📘 V2Ray 是什么](${SITE}/v2ray/) · [🧩 兼容性查询](${SITE}/compatibility/)\n\n`;
md += `</div>\n\n---\n\n`;

md += `## 关于本站\n\n`;
md += `**[V2Ray机场推荐](${SITE}/)** 是一个面向中文用户的 V2Ray 资料站。它收录 ${brands.length} 家机场的资料：套餐价格、优惠码、节点协议、订阅与第三方客户端规则，以及全时段节点延迟测试。站点还提供以下内容：\n\n`;
md += `- V2Ray 百科\n- VMess、VLESS、REALITY、Trojan 等协议知识页\n- v2rayN、v2rayNG 等客户端的官方下载入口与最新版本\n- 订阅格式说明与兼容性查询工具\n\n`;
md += `> 选 V2Ray 机场前先弄清三件事：**节点用什么协议**、**能不能导入第三方客户端**、**你的客户端支持什么格式**。\n\n`;

md += `### V2Ray 是什么\n\n`;
md += `V2Ray 是 Project V 的开源代理核心程序，由 V2Fly 社区维护（[v2fly/v2ray-core](https://github.com/v2fly/v2ray-core)）。它本身不是协议，也不是带界面的客户端：\n\n`;
md += `- VMess、VLESS、Shadowsocks、Trojan 是它实现的协议。\n- v2rayN、v2rayNG 是调用核心的图形客户端。\n- “V2Ray 机场”是提供节点订阅的服务商。\n\n`;
md += `详见 [V2Ray 是什么：定义、架构、客户端与使用入门](${SITE}/v2ray/)。\n\n`;

md += `## ✈️ V2Ray 机场资料与注册入口（${brands.length} 家）\n\n`;
md += `> - 序号是**编辑推荐顺序，不是测速或兼容性排名**。\n`;
md += `> - 价格、协议、优惠码与订阅规则来自站长提供的品牌资料（核查日期 ${checked}），实付金额以结算页为准。\n`;
md += `> - **注册链接为推广链接**，本站可能获得佣金（[推广披露](${SITE}/disclosure/)）。\n\n`;
md += `| # | 机场 | 节点协议 | 最低月付 | 优惠码 | 第三方导入 | 资料指南 | 注册 |\n|:-:|---|---|---|---|---|:-:|:-:|\n`;
for (const b of brands) {
  const proto = (b.protocols ?? []).map((p) => PROTO[p] ?? p).join(' / ') || '—';
  const reg = b.affiliate.status === 'active' ? `[注册 →](${b.affiliate.url})` : '暂停';
  md += `| ${String(b.order).padStart(2, '0')} | **${esc(b.name)}** | ${esc(proto)} | ${yuan(b.minMonthly.price)} | \`${esc(b.coupon.code)}\`<br>${disc(b)} | ${esc(permText(b.slug))} | [指南](${SITE}/brands/${b.slug}/) | ${reg} |\n`;
}
md += `\n**注意**\n\n`;
md += `- “第三方导入”指能否把订阅导入 v2rayN、Clash 等第三方客户端：“✅ 支持”“仅官方客户端”“不推荐”均来自品牌资料原文。灵动云只有破晓、凌霄可经客服领取第三方订阅，其余套餐使用官方客户端。\n`;
md += `- 节点协议不等于客户端可导入。能否用 v2rayN 等第三方客户端，要看机场是否提供订阅以及订阅格式。\n`;
md += `- 逐家规则可以在 [兼容性查询](${SITE}/compatibility/) 里核对。\n\n`;

const charts = brands.flatMap((b) => (b.speedtests ?? []).filter((t) => t.kind === 'latency_chart' && !t.pending && t.summary).map((t) => ({ b, t })))
  .sort((x, y) => (x.t.window ?? '').localeCompare(y.t.window ?? ''));
if (charts.length) {
  md += `## 📶 全时段节点延迟测试（站长提供）\n\n`;
  md += `| 北京时间 | 机场 | 网络时段 | 节点 | 响应率 | 平均延迟 |\n|---|---|---|--:|--:|--:|\n`;
  for (const { b, t } of charts) md += `| ${t.window} | [${esc(b.name)}](${SITE}/brands/${b.slug}/#speedtest) | ${esc(t.period?.split(' / ')[0])} | ${t.summary.total} | ${t.summary.rate}% | ${t.summary.avg} ms |\n`;
  md += `\n**局限**\n\n`;
  md += `- 各家测试时段不同，凌晨与晚高峰的网络负载差别很大，所以这张表**不是排名**。\n`;
  md += `- 延迟不等于下载速度，也不代表长期在线率。\n\n`;
  md += `测试图与方法见 [V2Ray机场测速](${SITE}/speedtest/)。\n\n`;
}

md += `## 🔎 V2Ray 关键词与页面 SEO（Title / Description）\n\n`;
md += `本站按“**一个搜索意图对应一个 URL**”规划 V2Ray 相关关键词，避免多个页面争抢同一个词。\n\n`;
md += `- 下表的 Title 与 Description 直接读取自构建后的页面，与线上一致。\n- 完整关键词归属见 [SEO_KEYWORD_MAP.md](SEO_KEYWORD_MAP.md)。\n\n`;
md += `| 目标关键词 | 页面 | SEO Title | Meta Description |\n|---|---|---|---|\n`;
for (const [url, kw] of SEO_PAGES) {
  const m = meta(url);
  if (!m) continue;
  md += `| **${esc(kw)}** | [${url}](${SITE}${url}) | ${esc(m.title)} | ${esc(m.desc)} |\n`;
}
md += `\n**每个品牌页的标题与描述格式**\n\n`;
md += `- Title：\`{机场名}机场怎么样：{协议}协议、套餐价格、优惠码与节点测速\`\n`;
md += `- Description：资料日期、节点地区、协议、最低月付、优惠码与订阅规则\n\n`;

md += `## 💬 交流\n\n- Telegram 群组：[${TELEGRAM}](${TELEGRAM})\n- 网站：[${SITE}](${SITE}/)\n\n`;
md += `## 📌 内容原则\n\n`;
md += `- 不写“亲测”“本站实测”，第三方或品牌方测试注明来源、日期与局限。\n`;
md += `- 不托管客户端安装包，只链接项目官方 Releases 或应用商店。版本号来自 GitHub Release API / App Store。\n`;
md += `- 不公开订阅链接、UUID、Token 等凭据，示例只用占位符。\n`;
md += `- 不使用评分类结构化数据，不伪造评价。\n\n`;
md += `---\n\n`;

// 开发说明（折叠）
md += `<details>\n<summary><b>🛠 开发说明（Astro 静态站点）</b></summary>\n\n`;
md += `技术栈为 Astro（SSG）+ TypeScript strict，没有后端。收藏、对比和浏览记录只保存在访客本机的 localStorage 中。兼容性采用发布制：只有取得可核查来源的记录才进入前台（见 \`src/utils/v2ray.ts\`）。\n\n`;
md += '```powershell\nnpm install\nnpm run dev          # 本地开发\nnpm run build        # 导入数据 → V2Ray 数据中心 → 关键词归属 → astro build → sitemap、_redirects、SEO 报告\nnpm run preview      # 预览 dist（端口 4322）\n```\n\n';
md += `| 命令 | 作用 |\n|---|---|\n`;
md += `| \`npm run import\` | 解析 \`sources/*.md\` 与 \`src/data/brand-curation.json\`，生成品牌、价格、优惠码与 \`src/data/v2ray/\` 数据中心 |\n`;
md += `| \`npm run fetch:releases\` | 通过 GitHub Release API / App Store 刷新客户端版本（失败时沿用上次数据） |\n`;
md += `| \`npm run verify\` | typecheck + lint + 单元测试 + build + SEO 审查 |\n`;
md += `| \`npm run test:e2e\` | Playwright：8 个宽度溢出检查与交互测试 |\n`;
md += `| \`npm run indexnow\` | IndexNow 预演；加 \`-- --submit\` 才实际提交 |\n`;
md += `| \`node scripts/gen-docs.mjs\` | 重新生成审计文档与本 README |\n\n`;
md += `**环境变量（可选）**\n\n`;
md += `- \`BING_SITE_AUTH\`、\`BING_SITE_AUTH_XML\`：Bing 站点验证。\n`;
md += `- \`GOOGLE_SITE_VERIFICATION\`：Google 站点验证。\n`;
md += `- \`PUBLIC_CONTACT_EMAIL\`：联系页显示的邮箱。\n\n`;
md += `**部署**：\`dist/\` 是纯静态文件，可部署到 Cloudflare Pages、Netlify、Vercel 或 Nginx。\n\n`;
md += `**文档**：[CLAUDE.md](CLAUDE.md) · [PROJECT_ARCHITECTURE.md](PROJECT_ARCHITECTURE.md) · [BRAND_DATA_AUDIT.md](BRAND_DATA_AUDIT.md) · [SEO_KEYWORD_MAP.md](SEO_KEYWORD_MAP.md) · [BING_SUBMISSION_GUIDE.md](BING_SUBMISSION_GUIDE.md) · [FINAL_ACCEPTANCE_REPORT.md](FINAL_ACCEPTANCE_REPORT.md)\n\n`;
md += `</details>\n\n`;
md += `<sub>本 README 由 \`scripts/gen-readme.mjs\` 根据站点数据自动生成。</sub>\n`;

writeFileSync(path.join(root, 'README.md'), md, 'utf8');
console.log(`✔ README.md：${brands.length} 家机场，${charts.length} 条测速，${SEO_PAGES.filter(([u]) => meta(u)).length} 个 SEO 页面`);
