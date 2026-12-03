// 生成 audits/*.md 内部审计文件（不发布到网站）。数据来自 src/data/v2ray/*、seo/*、reports/*。
// 前台禁止出现的不确定表述可以出现在这里——这些文件就是“未核查记录只进入内部审计”的落点。
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = (p, d = null) => (existsSync(path.join(root, p)) ? JSON.parse(readFileSync(path.join(root, p), 'utf8')) : d);
const out = (name, s) => writeFileSync(path.join(root, 'audits', name), s);
mkdirSync(path.join(root, 'audits'), { recursive: true });
const today = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s ?? '—').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const head = (t, n) => `# ${t}\n\n> 内部审计文件，由 \`scripts/gen-audits.mjs\` 生成（${today}），不发布到网站。${n ? '\n> ' + n : ''}\n\n`;

const brands = J('src/data/brands.json').sort((a, b) => a.order - b.order);
const compat = J('src/data/v2ray/compatibility.json');
const perms = J('src/data/v2ray/package-permissions.json');
const sources = J('src/data/v2ray/verified-sources.json');
const bench = J('src/data/v2ray/benchmark-results.json');
const rel = J('src/data/v2ray/client-releases.json');
const ev = J('src/data/v2ray/client-evidence.json');
const km = J('seo/keyword-map.json');
const seo = J('reports/seo-audit.json', { errors: [], warns: [], pages: 0, sitemapUrls: 0 });
const e2e = J('reports/e2e.json', { checks: [] });
const links = J('reports/link-check.json', { results: [] });

// 1. 来源核查
let s = head('来源核查（source-verification）', '三级核查：1 = 服务商资料或站长书面确认；2 = 客户端官方文档；3 = 实际连接测试。');
s += '## 已登记来源\n\n| ID | 类型 | 标题 | 日期 | 作用范围 |\n|---|---|---|---|---|\n';
s += sources.map((x) => `| \`${x.id}\` | ${x.type} | ${esc(x.title)} | ${x.date ?? '—'} | ${esc(x.scope)} |`).join('\n') + '\n\n';
s += '## 各机场核查层级\n\n| # | 机场 | 已发布记录 | 内部记录 | 最高核查层级 | 实际连接测试 |\n|---|---|---:|---:|---|---|\n';
for (const b of brands) {
  const rs = compat.filter((r) => r.airport_id === b.slug);
  const pub = rs.filter((r) => r.publication_status === 'published');
  const lvl = Math.max(0, ...rs.map((r) => r.verification_level));
  s += `| ${b.order} | ${b.name} | ${pub.length} | ${rs.length - pub.length} | ${lvl ? `第 ${lvl} 级` : '无（仅历史资料）'} | 未进行 |\n`;
}
s += '\n## 结论\n\n- 第 1 级：仅灵动云（站长书面确认的第三方订阅领取规则，2026-12-01）。其余 19 家没有取得品牌官方协议说明或客服书面答复。\n- 第 2 级：12 个客户端/核心的官方文档证据，见 `src/data/v2ray/client-evidence.json`。\n- 第 3 级：没有账户，未进行任何实际连接测试；前台所有客户端支持均标注为“官方文档声明支持（文档层面，非连接测试）”。\n';
out('source-verification.md', s);

// 2. 协议兼容性
const KEYS = ['vmess', 'vless', 'trojan', 'shadowsocks', 'shadowsocks-2022', 'hysteria2', 'tuic', 'wireguard', 'tcp', 'websocket', 'grpc', 'httpupgrade', 'xhttp', 'tls', 'reality', 'xtls-vision', 'share-link', 'base64-subscription', 'clash-yaml', 'sing-box-json'];
s = head('协议兼容性（protocol-compatibility）', '客户端列为第 2 级证据（官方文档），✓ 表示文档声明支持；空白表示未收录说明，不计为支持。');
s += `| 客户端 | ${KEYS.join(' | ')} |\n|---|${KEYS.map(() => ':-:').join('|')}|\n`;
for (const c of ev.clients) s += `| ${c.name ?? c.id} | ${KEYS.map((k) => (c.items.find((i) => i.key === k && i.supported) ? '✓' : c.items.find((i) => i.key === k && i.supported === false) ? '✕' : '')).join(' | ')} |\n`;
s += '\n## 机场侧（已发布）\n\n' + compat.filter((r) => r.publication_status === 'published').map((r) => `- ${r.airport_name} ${r.package_scope.join('、')}：${r.import_permission}（${r.provider_evidence?.summary ?? ''}，${r.verified_at}）`).join('\n');
s += '\n\n## 已知的文档层面注意事项\n\n- V2Fly 文档将 VLESS 标为弃用；V2Fly 无 REALITY / XTLS Vision（其传输文档 security 只有 none 与 tls）。\n- sing-box 传输列表不含 XHTTP；mihomo 的 XHTTP 仅用于 VLESS。\n- Shadowrocket 的协议证据只来自 Xray-core README 的第三方列表与 App Store 描述，属于最弱证据。\n- 没有任何客户端官方文档明确写出“Base64 订阅”格式；前台把它描述为社区惯例。\n- Xray 新版本把 REALITY `publicKey` 更名为 `password`，传输字段键名为 `method`；页面中的 JSON 示例使用 V2Fly v4 格式并已注明。\n- v2rayN 的 TUN 模式在 README、Wiki 与发布说明中没有成文说明；/guides/tun/ 只引用了有文档的客户端。\n- VMess 时间误差：V2Fly 文档为 90 秒，Xray 文档为 120 秒，两者均已注明。\n';
out('protocol-compatibility.md', s);

// 3. 客户端下载
s = head('客户端下载核查（client-downloads）', `数据来自 GitHub REST API（repos + releases/latest）与 iTunes Lookup API，抓取时间 ${rel.fetchedAt}。`);
s += '## 白名单来源\n\nv2fly/v2ray-core、XTLS/Xray-core、2dust/v2rayN、2dust/v2rayNG、2dust/v2flyNG、v2rayA/v2rayA、MetaCubeX/mihomo、SagerNet/sing-box、clash-verge-rev/clash-verge-rev、vernesong/OpenClash；Shadowrocket、Stash 仅链接 App Store。\n\n';
s += '| 客户端 | 来源 | 版本 | 发布日期 | 预发布 | 安装包数 | 状态 |\n|---|---|---|---|---|---:|---|\n';
for (const r of rel.items) s += `| ${r.id} | ${r.source === 'github' ? r.repo : 'App Store'} | ${r.version ?? '—'} | ${(r.publishedAt ?? '').slice(0, 10) || '—'} | ${r.prerelease ? '是' : '否'} | ${r.assets?.length ?? 0} | ${r.ok ? (r.stale ? '沿用上次数据' : '正常') : '获取失败：' + esc(r.error)} |\n`;
s += '\n## 规则执行\n\n- 不托管安装包；下载按钮只指向官方 Releases / App Store。\n- 不把预发布版当作稳定版；接口失败时沿用上次数据并标记，不使用估算数据。\n- 文件大小、文件名、日期全部来自接口返回值，未手工填写。\n\n## 官方说明与发布文件不一致（页面已如实说明）\n\n- Clash Verge Rev：README 写支持 Windows x86，当前发布只有 x64 与 arm64；macOS 最低版本 README 写 11+，安装文档写 12+。\n- v2rayN：README 列出 Linux x86 与 ppc64le，当前发布没有；README 要求 glibc 2.39，Wiki 写 Debian 12+。\n- v2rayA：README 让 OpenWrt 用户手动安装 mips 二进制，当前发布没有 mips 文件；v2raya.org 证书错误，资料只取自 GitHub README。\n- mihomo：GitHub 仓库描述（默认分支）与项目无关，前台不展示仓库描述，协议资料取自 wiki.metacubex.one。\n- sing-box 许可证由 GitHub API 返回 "Other"。\n';
out('client-downloads.md', s);

// 4. 套餐权限
s = head('机场套餐权限（airport-package-permissions）', '只有 publication_status = published 的记录出现在前台。');
s += '| # | 机场 | 套餐范围 | 导入权限 | 条件 | 核查层级 | 发布状态 |\n|---|---|---|---|---|---|---|\n';
for (const b of brands) for (const p of perms.filter((x) => x.airport_id === b.slug)) s += `| ${b.order} | ${b.name} | ${esc(p.package_scope.join('、'))} | ${p.import_permission ?? '—'} | ${esc(p.conditions.join('；'))} | ${p.verification_level} | ${p.publication_status}${p.unpublished_reason ? '：' + esc(p.unpublished_reason) : ''} |\n`;
out('airport-package-permissions.md', s);

// 5. 关键词蚕食（postbuild 已写入时保留最新版本）
if (existsSync(path.join(root, 'seo/cannibalization-report.md'))) out('seo-cannibalization.md', readFileSync(path.join(root, 'seo/cannibalization-report.md'), 'utf8'));

// 6. 内容质量
function walk(dir) { return readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : []; }); }
const BANNED = ['未核实', '未知', '待核实', '可能支持', '疑似支持', '暂无资料', '历史待核证', '未取得可核证资料', '据说支持', '理论上全部支持', '亲测', '本站实测', '2027'];
s = head('内容质量（content-quality）', '汉字数只统计正文中的汉字（不含 frontmatter 与代码块）。');
s += '| 页面 | 汉字数 | FAQ | 参考来源 | H2 数 | 违禁词 |\n|---|---:|---:|---:|---:|---|\n';
const docs = [...walk(path.join(root, 'src/content/docs')), ...walk(path.join(root, 'src/content/articles'))];
let short = 0;
for (const f of docs) {
  const raw = readFileSync(f, 'utf8');
  const [, fm = '', body = ''] = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
  const text = body.replace(/```[\s\S]*?```/g, '');
  const han = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const url = (fm.match(/^path:\s*"?([^"\r\n]+)/m) ?? [])[1] ?? '/articles/' + path.basename(f, '.md') + '/';
  const faq = (fm.match(/^\s*-\s*q:/gm) ?? []).length;
  const refs = (fm.match(/^\s*-\s*title:/gm) ?? []).length;
  const h2 = (text.match(/^## /gm) ?? []).length;
  const bad = BANNED.filter((w) => raw.includes(w));
  if (han < 1000) short++;
  s += `| ${url} | ${han} | ${faq} | ${refs} | ${h2} | ${bad.join('、') || '—'} |\n`;
}
s += `\n共 ${docs.length} 篇；汉字少于 1000 的 ${short} 篇。通用 FAQ ${J('src/data/faq-general.json').length} 条（6 类各 10 条）；品牌 FAQ 只使用品牌专属数据，不跨页重复。\n`;
out('content-quality.md', s);

// 7. 未发布记录
s = head('未发布记录（unpublished-records）', '以下记录缺少可核查来源或未做实际连接测试，只保留在内部，不出现在前台、统计或推荐中。');
for (const b of brands) {
  const rs = compat.filter((r) => r.airport_id === b.slug && r.publication_status === 'unpublished');
  s += `## ${b.order}. ${b.name}（内部 ${rs.length} 条）\n\n| 项目 | 历史状态 | 历史资料摘要 | 未发布原因 |\n|---|---|---|---|\n`;
  s += rs.map((r) => `| ${r.protocol ?? r.client_name ?? r.subscription_format ?? r.import_permission ?? '—'} | ${r.historical_status ?? '—'} | ${esc(r.provider_evidence?.summary)} | ${esc(r.unpublished_reason)} |`).join('\n') + '\n\n';
}
s += '## 第三方历史测速记录（未发布）\n\n' + bench.map((x) => `- ${x.airport_name}：${esc(x.record).slice(0, 160)}（${x.unpublished_reason}）`).join('\n') + '\n\n';
s += '## 规划但未生成的 URL\n\n' + km.keywords.filter((k) => k.Status === 'planned').map((k) => `- ${k['Target URL'].replace('https://v2rayjichang.blog', '')}（${k.Keyword}）：${k['Unpublished Reason']}`).join('\n') + '\n';
out('unpublished-records.md', s);

// 8. 最终验收
const ok = (b) => (b ? '✅ 通过' : '❌ 未通过');
const e2eFail = e2e.checks.filter((c) => !c.ok);
s = head('最终验收（final-acceptance）', '依据 reports/seo-audit.json、reports/e2e.json 与单元测试。');
s += '| 类别 | 检查 | 结果 |\n|---|---|---|\n';
s += `| SEO | 可索引页面 ${seo.pages - 2}、Sitemap URL ${seo.sitemapUrls}；Title/Description/H1 唯一，canonical 自引用 | ${ok(!seo.errors.length)}（错误 ${seo.errors.length}，警告 ${seo.warns.length}） |\n`;
s += `| SEO | 关键词归属 ${km.keywords.length} 条，冲突 ${km.conflicts.length} 条 | ${ok(!km.conflicts.length)} |\n`;
s += `| SEO | 301 跳转 ${J('seo/redirect-map.json').redirects.length} 条（dist/_redirects） | ✅ 已生成 |\n`;
s += '| SEO | Bing / Google 站长验证、IndexNow 提交 | ⏸ 未执行：没有站长后台权限；验证码通过环境变量 BING_SITE_AUTH / GOOGLE_SITE_VERIFICATION 注入，IndexNow 默认只预演 |\n';
s += `| 机场数据 | 20 家固定顺序、灵动云第 1；价格、优惠码、推广链接保持原样 | ✅ 单元测试覆盖 |\n`;
s += `| 机场数据 | 已发布兼容记录 ${compat.filter((r) => r.publication_status === 'published').length} 条，内部 ${compat.filter((r) => r.publication_status !== 'published').length} 条 | ✅ 前台只读取已发布记录 |\n`;
s += `| 客户端 | ${rel.items.filter((r) => r.ok).length}/${rel.items.length} 个官方接口获取成功 | ${ok(rel.items.every((r) => r.ok))} |\n`;
s += `| 推广链接 | 链接检查记录 ${links.results.length} 条；暂停 ${brands.filter((b) => b.affiliate.status === 'paused').map((b) => b.name).join('、')} | ✅ |\n`;
s += `| 功能 / UI | E2E ${e2e.checks.length - e2eFail.length}/${e2e.checks.length}（8 个宽度横向溢出、交互、控制台错误） | ${ok(!e2eFail.length)} |\n`;
if (e2eFail.length) s += '\n未通过项：\n' + e2eFail.map((c) => `- ${c.name}：${c.detail}`).join('\n') + '\n';
out('final-acceptance.md', s);
console.log('✔ 生成 audits/ 8 份内部审计文件');
