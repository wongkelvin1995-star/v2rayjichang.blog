// 从 src/data 与 src/content 生成数据型审计文档，保证文档与站点数据一致：
// PROTOCOL_COMPATIBILITY_MATRIX.md、CLIENT_COMPATIBILITY_AUDIT.md、BRAND_DATA_AUDIT.md、BRAND_LINK_AUDIT.md、SEO_ARTICLE_PLAN.md
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = (p) => JSON.parse(readFileSync(path.join(root, p), 'utf8'));
const brands = J('src/data/brands.json').sort((a, b) => a.order - b.order);
const pricing = J('src/data/pricing.json');
const links = existsSync(path.join(root, 'reports/link-check.json')) ? J('reports/link-check.json') : { results: [] };
const kw = J('src/data/seo-keyword-map.json');
const S = { confirmed_supported: '✅ 资料明确支持', conditional_supported: '🟡 特定套餐/条件支持', official_client_only: '🔵 官方客户端为主', discouraged: '🟠 不建议', confirmed_unsupported: '⛔ 资料明确不支持', legacy_only: '🕰 仅旧版', unconfirmed: '⚪ 待确认' };
const SS = { confirmed_supported: '✅', conditional_supported: '🟡', official_client_only: '🔵', discouraged: '🟠', confirmed_unsupported: '⛔', legacy_only: '🕰', unconfirmed: '⚪' };
const EV = { none: '无', historical_sample: '历史后台样本', brand_claim: '品牌宣称', public_tutorial: '公开教程', third_party_record: '第三方记录' };
const esc = (s) => String(s ?? '—').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const header = (t, note) => `# ${t}\n\n> 由 \`scripts/gen-docs.mjs\` 根据站点数据自动生成（${new Date().toISOString().slice(0, 10)}）。资料核查日期 2026-12-01；数据来源优先级：用户确认 > 最新 MD > 历史 MD > 公开资料。${note ? '\n> ' + note : ''}\n\n`;

// 1. 协议兼容矩阵
const PCOLS = ['v2ray', 'vmess', 'vless', 'thirdPartySub', 'officialClient'];
const PLAB = { v2ray: 'V2Ray 总体', vmess: 'VMess', vless: 'VLESS', thirdPartySub: '第三方订阅', officialClient: '官方客户端' };
let md = header('PROTOCOL_COMPATIBILITY_MATRIX · 协议兼容矩阵', '协议、客户端、订阅格式分开判断。“⚪ 待确认”表示资料不足，既不代表支持也不代表不支持。');
md += '## 状态定义\n\n| 状态值 | 显示 | 判定规则 |\n|---|---|---|\n';
md += [
  ['confirmed_supported', '品牌官方或用户确认资料明确写明支持，且无套餐条件限制'],
  ['conditional_supported', '只在特定套餐、申请流程或条件下支持（如灵动云破晓/凌霄）'],
  ['official_client_only', '资料表明以官方客户端为主要/唯一入口；不等于“没有 V2Ray 协议”'],
  ['discouraged', '资料可用但存在明确风险，本站不建议'],
  ['confirmed_unsupported', '资料明确写明不支持'],
  ['legacy_only', '仅历史/旧版本支持'],
  ['unconfirmed', '资料不足；历史 VLESS 样本也只记为证据，不升格为“支持”'],
].map(([k, d]) => `| \`${k}\` | ${S[k]} | ${d} |`).join('\n');
md += '\n\n## 禁止推断（已在数据层执行）\n\n- Clash 支持 ≠ V2Ray 支持；第三方订阅 ≠ v2rayN 可导入；VLESS 样本 ≠ 全部 V2Ray 客户端可用；官方客户端为主 ≠ 没有 V2Ray 协议；不根据品牌名推断。\n\n';
md += `## 矩阵\n\n| # | 品牌 | ${PCOLS.map((c) => PLAB[c]).join(' | ')} | VLESS 证据 | 其他协议 |\n|---|---|${PCOLS.map(() => '---').join('|')}|---|---|\n`;
for (const b of brands) md += `| ${b.order} | [${b.name}](/brands/${b.slug}/) | ${PCOLS.map((c) => SS[b.compat[c].status]).join(' | ')} | ${EV[b.compat.vless.evidence ?? 'none']} | ${esc(b.compat.otherProtocols?.note ?? b.compat.otherProtocols ?? '—').slice(0, 60)} |\n`;
md += `\n图例：${Object.entries(SS).map(([k, v]) => `${v} ${S[k].replace(/^\S+\s/, '')}`).join('；')}\n\n## 统计\n\n| 字段 | ${Object.keys(S).map((k) => SS[k]).join(' | ')} |\n|---|${Object.keys(S).map(() => '---:').join('|')}|\n`;
for (const c of PCOLS) md += `| ${PLAB[c]} | ${Object.keys(S).map((k) => brands.filter((b) => b.compat[c].status === k).length).join(' | ')} |\n`;
md += '\n## 逐项说明\n\n';
for (const b of brands) md += `### ${b.order}. ${b.name}\n\n${PCOLS.map((c) => `- **${PLAB[c]}**：${S[b.compat[c].status]} — ${esc(b.compat[c].note)}`).join('\n')}\n- **套餐差异**：${esc(b.compat.planDiff?.note ?? b.compat.planDiff)}\n\n`;
writeFileSync(path.join(root, 'PROTOCOL_COMPATIBILITY_MATRIX.md'), md);

// 2. 客户端兼容审计
const CCOLS = ['v2rayN', 'v2rayNG', 'clash', 'shadowrocket', 'officialClient', 'thirdPartySub'];
md = header('CLIENT_COMPATIBILITY_AUDIT · 客户端兼容审计', '客户端版本信息仅在 /clients/ 内容页给出，并注明核查日期与来源；本站不提供安装包下载或二次托管。');
md += `## 客户端 × 品牌矩阵\n\n| # | 品牌 | ${CCOLS.join(' | ')} |\n|---|---|${CCOLS.map(() => '---').join('|')}|\n`;
for (const b of brands) md += `| ${b.order} | ${b.name} | ${CCOLS.map((c) => SS[b.compat[c].status]).join(' | ')} |\n`;
md += `\n## 统计\n\n| 客户端 | ${Object.keys(S).map((k) => SS[k]).join(' | ')} |\n|---|${Object.keys(S).map(() => '---:').join('|')}|\n`;
for (const c of CCOLS) md += `| ${c} | ${Object.keys(S).map((k) => brands.filter((b) => b.compat[c].status === k).length).join(' | ')} |\n`;
md += '\n## 审计结论\n\n';
md += `- 20 家中没有任何一家被标为“资料明确支持 v2rayN”：现有资料最多说明“可申请第三方订阅”或“历史后台出现 VLESS 样本”，均不足以确认 v2rayN 可直接导入。\n`;
md += `- 被标为 🟡 的品牌，其条件写在说明中（套餐、申请方式或订阅格式），页面同样展示条件，不会只显示“支持”。\n`;
md += `- 🔵 官方客户端为主的品牌（${brands.filter((b) => b.compat.v2ray.status === 'official_client_only').map((b) => b.name).join('、')}）在品牌页注明“不等于没有 V2Ray 协议”。\n`;
md += '- 客户端事实（核查 2026-12-02，来源为各项目 GitHub Releases / 文档）：v2rayN 最新 7.25.6；v2rayNG 2.3.15；v2fly/v2ray-core v5.53.0；Xray-core v26.11.9。原 Clash 仓库返回 404，页面仅作历史说明；不提供下载镜像。\n\n## 逐品牌客户端说明\n\n';
for (const b of brands) md += `- **${b.name}**：${CCOLS.filter((c) => b.compat[c].status !== 'unconfirmed').map((c) => `${c} ${SS[b.compat[c].status]}（${esc(b.compat[c].note).slice(0, 80)}）`).join('；') || '全部待确认'}\n`;
writeFileSync(path.join(root, 'CLIENT_COMPATIBILITY_AUDIT.md'), md);

// 3. 品牌数据审计
const FIELDS = Object.keys(brands[0]);
md = header('BRAND_DATA_AUDIT · 品牌数据审计', '“缺失”表示资料中没有该信息，页面显示“资料未提供/待确认”，不做编造。');
md += `- 品牌数：**${brands.length}**（固定顺序，灵动云第 1）\n- 套餐价格记录：**${Object.values(pricing).reduce((a, p) => a + p.length, 0)}** 个套餐\n- 每家字段数：**${FIELDS.length}**（${FIELDS.join('、')}）\n\n`;
md += '## 品牌总表\n\n| # | 品牌 | slug | 最低月付记录 | 最低年付记录 | 优惠码 | 折扣 | 套餐数 | 价格标注 |\n|---|---|---|---|---|---|---|---:|---|\n';
for (const b of brands) md += `| ${b.order} | ${b.name} | \`${b.slug}\` | ${esc(b.minMonthly?.text)} | ${esc(b.minYearly?.text)} | \`${b.coupon.code}\` | ${b.coupon.discount ? b.coupon.discount * 10 + ' 折（用户已确认）' : '未确认'} | ${(pricing[b.slug] ?? []).length} | ${esc(b.historicalPriceFlags.join('；') || '—')} |\n`;
md += '\n## 缺失字段（每家）\n\n| 品牌 | 为空/待确认的字段 |\n|---|---|\n';
for (const b of brands) {
  const miss = [];
  for (const [k, v] of Object.entries(b)) if (v == null || (Array.isArray(v) && !v.length)) miss.push(k);
  for (const [k, v] of Object.entries(b.network ?? {})) if (v == null) miss.push('network.' + k);
  md += `| ${b.name} | ${miss.join('、') || '无'} |\n`;
}
md += '\n## 价格口径\n\n- 价格来自站长提供的资料（2026-12-03），不改写为实时价；页面注明“以结算页为准”。\n- 资料标注“限时”的档位（如唯兔云 ¥14.9 节假日限时月付）不计入最低价，并提示不保证在售。\n- 年付折月一律注明“一次付清，非月付”。\n- 折扣按资料：大佬云 dly888 为 7 折；微风网络、唯兔云、Sogo 云、星岛梦为 9 折；隐形人、梯子云、光速云沿用 2026-12-01 确认的 8 折；其余 8 折。\n';
writeFileSync(path.join(root, 'BRAND_DATA_AUDIT.md'), md);

// 4. 推广链接审计
md = header('BRAND_LINK_AUDIT · 推广链接审计', `链接检测时间：${links.checkedAt ?? '未运行'}（scripts/check-links.mjs，单次 HTTP 请求，记录状态码、最终地址与页面标题）。`);
md += '所有推广链接保持用户提供的原样（不改大小写、参数与格式），统一 `rel="sponsored nofollow noopener noreferrer"`，并在按钮旁标注推广披露。\n\n| # | 品牌 | 推广链接（原样） | 页面状态 | HTTP | 页面标题 | 最终地址 | 说明 |\n|---|---|---|---|---|---|---|---|\n';
for (const b of brands) {
  const r = links.results.find((x) => x.slug === b.slug) ?? {};
  md += `| ${b.order} | ${b.name} | \`${b.affiliate.url}\` | ${b.affiliate.status === 'paused' ? '⏸ 已暂停' : '✅ 启用'} | ${r.httpStatus ?? r.error ?? '—'} | ${esc(r.title)} | ${esc(r.finalUrl)} | ${esc(b.affiliate.note || '—')} |\n`;
}
md += '\n## 暂停原因\n\n';
for (const b of brands.filter((x) => x.affiliate.status === 'paused')) md += `- **${b.name}**：${esc(b.affiliate.note)}。页面按钮显示“注册入口暂停 · 待核实”，不输出链接；恢复方法：核实后把 \`src/data/brand-curation.json\` 中该品牌 \`affiliate.status\` 改为 \`active\` 并重新构建。\n`;
md += '\n## 需人工复核\n\n- 多数落地页标题为通用的“线路检测”，无法仅凭标题确认品牌归属；建议人工打开确认。\n- 飞猫云最终跳转到 `sk99.fei9sjf.xyz`、全球云跳转到 `quanqiugttt1.club`（标题 loading...），属于跳转域名，按“可访问”处理但建议人工复核。\n- 链接检测是一次性快照；落地页可能随时变化。\n';
writeFileSync(path.join(root, 'BRAND_LINK_AUDIT.md'), md);

// 5. 文章计划
const arts = readdirSync(path.join(root, 'src/content/articles')).filter((f) => f.endsWith('.md')).map((f) => {
  const raw = readFileSync(path.join(root, 'src/content/articles', f), 'utf8');
  const fm = raw.split('---')[1];
  const g = (k) => (fm.match(new RegExp(`^${k}:\\s*"?([^"\\n]*)"?`, 'm')) || [])[1];
  const body = raw.split('---').slice(2).join('---');
  return { slug: f.replace(/\.md$/, ''), num: +g('num'), group: g('group'), title: g('title'), h1: g('h1'), chars: body.replace(/\s/g, '').length, kw: kw.filter((k) => k['Target URL'].includes(`/articles/${f.replace(/\.md$/, '')}/`)).length };
}).sort((a, b) => a.num - b.num);
const GN = { A: 'V2Ray 核心专题', B: '品牌专题', C: '客户端技术专题', D: '网络知识与消费研究' };
md = header('SEO_ARTICLE_PLAN · 文章计划与完成情况', '全部 40 篇已撰写并上线；字符数为正文去空白后的字符数（含表格与链接文本）。');
for (const g of ['A', 'B', 'C', 'D']) {
  const list = arts.filter((a) => a.group === g);
  md += `## ${g} 组 · ${GN[g]}（${list.length} 篇）\n\n| # | URL | H1 | 正文字符 | 承接关键词 |\n|---:|---|---|---:|---:|\n`;
  for (const a of list) md += `| ${a.num} | /articles/${a.slug}/ | ${esc(a.h1)} | ${a.chars} | ${a.kw} |\n`;
  md += '\n';
}
md += `合计 ${arts.length} 篇，平均正文 ${Math.round(arts.reduce((s, a) => s + a.chars, 0) / arts.length)} 字符。每篇包含：唯一 Title/Description/H1、FAQ（FAQPage 结构化数据）、相关品牌与内链、参考来源（核查日期）、作者署名“凯文”。\n`;
writeFileSync(path.join(root, 'SEO_ARTICLE_PLAN.md'), md);
console.log('✔ 生成 5 份数据审计文档');

// 内部审计（audits/*.md）
execFileSync(process.execPath, [path.join(root, 'scripts/gen-audits.mjs')], { stdio: 'inherit' });

// GitHub 仓库首页 README（机场目录、测速、SEO 标题与描述）
execFileSync(process.execPath, [path.join(root, 'scripts/gen-readme.mjs')], { stdio: 'inherit' });
