// 统一 V2Ray 数据中心：生成 src/data/v2ray/*.json，供全站页面与工具读取。
// 发布规则（publication_status）：
//   published   —— 有有效证据（品牌书面规则/站长确认、官方文档），可在前端显示
//   unpublished —— 仅有历史资料/推广描述/无证据，只进入内部审计，不在前端显示，也不计入统计与推荐
// 第三级实际连接测试：本项目没有合法测试订阅与账号，test_result 一律为 not_tested，前端不得显示“实测通过”。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'src/data/v2ray');
mkdirSync(dir, { recursive: true });
const J = (p) => JSON.parse(readFileSync(path.join(root, p), 'utf8'));
const W = (name, data) => writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2) + '\n');
const brands = J('src/data/brands.json').sort((a, b) => a.order - b.order);
const pricing = J('src/data/pricing.json');
const CHECKED = '2026-12-02';

// ---------- 已取得有效证据的品牌规则（第一级：品牌资料核查） ----------
// 来源：站长书面确认的灵动云客服规则（V1.0 执行指令，2026-12-01）。没有公开 URL，记录为内部来源 ID。
const PROVIDER_RULES = {
  lingdongyun: [
    {
      package_scope: ['破晓', '凌霄'],
      import_permission: 'conditional',
      conditions: ['仅限破晓（700GB/月）、凌霄（1.5TB/月）套餐', '需联系客服领取第三方订阅配置', '配置格式由客服在领取时说明'],
      subscription_format: '客服提供的第三方订阅配置（格式在领取时说明）',
      requires_support: true,
      summary: '破晓、凌霄套餐可联系客服领取第三方订阅配置。',
    },
    {
      package_scope: null, // 其余全部套餐
      import_permission: 'official_client_only',
      conditions: ['拂风、驭浪、穿云、闲云、惊云、飞云、至尊私人定制等其余套餐使用官方客户端'],
      subscription_format: '官方客户端',
      requires_support: false,
      summary: '破晓、凌霄以外的套餐使用官方客户端，不提供第三方订阅配置。',
    },
  ],
};
const OWNER_SOURCE = { id: 'owner-confirmation-2026-12-01', type: 'owner_written_confirmation', title: '站长书面确认的品牌规则（V2RAY机场推荐执行指令 V1.0）', url: null, date: '2026-12-01', label: '站长书面确认' };
// 第二个第一级来源：站长提供的 19 家品牌资料（2026-12-03），逐家写明“协议 / 订阅链接 / 第三方客户端”政策。
const OWNER_MD = { id: 'owner-md-2026-12-03', type: 'owner_provided_brand_data', title: '推荐机场资料库_19家_2026-12-03.md（站长提供）', url: null, date: '2026-12-03', label: '站长提供的品牌资料' };

/** 把品牌资料中的订阅 / 第三方客户端政策归类为导入权限（不做任何推断：只看资料原文的措辞） */
function policyRule(b) {
  const cp = b.clientPolicy;
  if (!cp || (!cp.subscription && !cp.thirdParty)) return null;
  const sub = cp.subscription ?? '';
  const tp = cp.thirdParty ?? '';
  const listed = (tp.match(/(?:导入|用于)\s*([^，。；]+?)(?:等|$)/) || sub.match(/用于\s*([^，。；]+?)(?:等|$)/) || [])[1] ?? null;
  let perm;
  if (/^支持|提供通用订阅/.test(tp) || /提供通用订阅/.test(sub)) perm = 'allowed';
  else if (/不支持|不提供|不对外|不再提供/.test(tp + sub)) perm = 'official_client_only';
  else if (/不推荐/.test(tp + sub)) perm = 'discouraged';
  else return null;
  const conditions = [`订阅链接：${sub || '资料未写'}`, `第三方客户端：${tp || '资料未写'}`];
  if (perm === 'allowed') conditions.push(`资料列出的客户端：${listed ?? '未列出'}；未列出 v2rayN / v2rayNG 时，导入前先确认订阅格式`);
  const summary = perm === 'allowed' ? `品牌资料写明支持第三方客户端导入（${listed ?? '客户端未列出'}）。`
    : perm === 'official_client_only' ? '品牌资料写明不提供订阅链接或不支持第三方客户端，使用官方客户端。'
    // 订阅不推荐、但资料写明可导入某客户端（如大佬云“可导入 Clash”）：原样转述，不外推到 v2rayN 等其他客户端
    : /^可导入|^可用于/.test(tp) ? `品牌资料写明不推荐使用订阅链接，建议使用官方客户端；资料另写明第三方客户端${tp}（仅限所列客户端，不代表 v2rayN 等可用）。`
    : '品牌资料写明不推荐使用订阅链接和第三方客户端，建议使用官方客户端。';
  return [{ package_scope: null, import_permission: perm, conditions, subscription_format: perm === 'allowed' ? '通用订阅（格式以账户中心为准）' : '官方客户端', requires_support: false, summary, listedClients: perm === 'allowed' ? listed?.trim() ?? null : null }];
}

// ---------- airports.json ----------
const airports = brands.map((b) => ({
  airport_id: b.slug, order: b.order, name: b.name, displayName: b.displayName, url: `/brands/${b.slug}/`,
  plans: (pricing[b.slug] ?? []).map((p) => p.name),
  coupon: { code: b.coupon.code, discountStatus: b.coupon.discountStatus, discount: b.coupon.discount },
  affiliateStatus: b.affiliate.status, dataCheckedDate: b.checkedDate,
}));
W('airports.json', airports);

// ---------- package-permissions.json & compatibility.json ----------
const permissions = [];
const compat = [];
const baseRecord = (b) => ({
  airport_id: b.slug, airport_name: b.name, protocol: null, transport: null, security_type: null,
  client_name: null, client_version: null, core_name: null, core_version: null, operating_system: null,
});
for (const b of brands) {
  const plans = (pricing[b.slug] ?? []).map((p) => p.name);
  const rules = PROVIDER_RULES[b.slug] ?? policyRule(b);
  const SRC = PROVIDER_RULES[b.slug] ? OWNER_SOURCE : OWNER_MD;
  // 品牌资料写明的代理协议（第一级：站长提供的品牌资料）。只说明“机场节点使用该协议”，不代表任何客户端可导入。
  if (b.dataVersion === 'md-2026-12-03') {
    for (const proto of b.protocols ?? []) {
      compat.push({
        ...baseRecord(b), package_scope: plans, protocol: proto, security_type: (b.securityLayers ?? []).join('/') || null,
        subscription_format: null, import_permission: null,
        provider_evidence: { type: OWNER_MD.type, summary: `品牌资料记载协议：${b.network.protocolsRaw}`, source_id: OWNER_MD.id, date: OWNER_MD.date },
        client_evidence: null, test_result: 'not_tested', verification_level: 1, verified_at: OWNER_MD.date,
        source_url: `internal:${OWNER_MD.id}`, publication_status: 'published', record_kind: 'provider_protocol',
      });
    }
  }
  if (rules) {
    const covered = new Set(rules.flatMap((r) => r.package_scope ?? []));
    for (const r of rules) {
      const scope = r.package_scope ?? plans.filter((p) => !covered.has(p));
      permissions.push({ airport_id: b.slug, airport_name: b.name, package_scope: scope, import_permission: r.import_permission, conditions: r.conditions, requires_support: r.requires_support, summary: r.summary, listed_clients: r.listedClients ?? null, source_id: SRC.id, source_label: SRC.label, verified_at: SRC.date, verification_level: 1, publication_status: 'published' });
      compat.push({
        ...baseRecord(b), package_scope: scope, client_name: r.import_permission === 'allowed' || r.import_permission === 'conditional' ? '第三方客户端' : '官方客户端',
        subscription_format: r.subscription_format, import_permission: r.import_permission,
        provider_evidence: { type: SRC.type, summary: r.summary, source_id: SRC.id, date: SRC.date },
        client_evidence: null, test_result: 'not_tested', verification_level: 1, verified_at: SRC.date,
        source_url: `internal:${SRC.id}`, publication_status: 'published', record_kind: 'import_permission',
      });
    }
  } else {
    permissions.push({ airport_id: b.slug, airport_name: b.name, package_scope: plans, import_permission: null, conditions: [], requires_support: null, summary: null, source_id: null, verified_at: null, verification_level: 0, publication_status: 'unpublished', unpublished_reason: '没有当前有效的品牌书面规则或官方文档；仅有历史 MD 资料。' });
  }
  // 历史资料中的协议/客户端记录：只进入内部审计
  const c = b.compat;
  const hist = [['vmess', 'protocol'], ['vless', 'protocol'], ['thirdPartySub', 'permission'], ['v2rayN', 'client'], ['v2rayNG', 'client'], ['clash', 'client'], ['shadowrocket', 'client'], ['officialClient', 'client']];
  for (const [k, kind] of hist) {
    if (rules && (k === 'thirdPartySub' || k === 'officialClient')) continue; // 已由已发布规则覆盖
    const item = c[k];
    if (!item) continue;
    compat.push({
      ...baseRecord(b), package_scope: plans,
      protocol: kind === 'protocol' ? k : null, client_name: kind === 'client' ? k : null,
      subscription_format: null, import_permission: kind === 'permission' ? 'unknown' : null,
      provider_evidence: { type: item.evidence && item.evidence !== 'none' ? item.evidence : 'historical_md', summary: item.note, source_id: 'md-2026-12-01', date: b.checkedDate },
      client_evidence: null, test_result: 'not_tested', verification_level: 0, verified_at: null,
      source_url: 'internal:sources/20家机场核心资料_推广链接完整版.md', publication_status: 'unpublished',
      unpublished_reason: '仅有历史 MD / 推广描述，缺少当前品牌官方证据；未进行实际连接测试。',
      historical_status: item.status,
    });
  }
}
W('package-permissions.json', permissions);
W('compatibility.json', compat);

// ---------- protocols.json / transports.json ----------
W('protocols.json', [
  { id: 'vmess', name: 'VMess', layer: 'proxy-protocol', doc: '/protocols/vmess/', spec: 'https://www.v2fly.org/config/protocols/vmess.html' },
  { id: 'vless', name: 'VLESS', layer: 'proxy-protocol', doc: '/protocols/vless/', spec: 'https://xtls.github.io/config/inbounds/vless.html' },
  { id: 'trojan', name: 'Trojan', layer: 'proxy-protocol', doc: '/protocols/trojan/', spec: 'https://www.v2fly.org/config/protocols/trojan.html' },
  { id: 'shadowsocks', name: 'Shadowsocks', layer: 'proxy-protocol', doc: '/protocols/shadowsocks/', spec: 'https://shadowsocks.org/' },
  { id: 'shadowsocks-2022', name: 'Shadowsocks 2022', layer: 'proxy-protocol', doc: '/protocols/shadowsocks/', spec: 'https://github.com/Shadowsocks-NET/shadowsocks-specs' },
  { id: 'hysteria2', name: 'Hysteria 2', layer: 'proxy-protocol', doc: null, spec: 'https://v2.hysteria.network/' },
  { id: 'tuic', name: 'TUIC', layer: 'proxy-protocol', doc: null, spec: 'https://github.com/tuic-protocol/tuic' },
  { id: 'wireguard', name: 'WireGuard', layer: 'proxy-protocol', doc: null, spec: 'https://www.wireguard.com/' },
]);
W('transports.json', [
  { id: 'tcp', name: 'TCP', layer: 'transport', doc: '/protocols/tcp-udp/' },
  { id: 'websocket', name: 'WebSocket', layer: 'transport', doc: '/protocols/websocket/' },
  { id: 'grpc', name: 'gRPC', layer: 'transport', doc: '/protocols/grpc/' },
  { id: 'httpupgrade', name: 'HTTPUpgrade', layer: 'transport', doc: '/protocols/xhttp/' },
  { id: 'xhttp', name: 'XHTTP', layer: 'transport', doc: '/protocols/xhttp/' },
  { id: 'tls', name: 'TLS', layer: 'security', doc: '/protocols/tls/' },
  { id: 'reality', name: 'REALITY', layer: 'security', doc: '/protocols/reality/' },
  { id: 'xtls-vision', name: 'XTLS Vision', layer: 'flow-control', doc: '/protocols/xtls-vision/' },
]);

// ---------- clients.json（目录，协议能力来自 client-evidence.json，版本来自 client-releases.json） ----------
W('clients.json', [
  { id: 'v2rayn', name: 'v2rayN', originalName: 'v2rayN', os: ['windows', 'macos', 'linux'], distribution: 'github', page: '/clients/v2rayn/', download: '/clients/v2rayn/download/', guide: '/clients/v2rayn/guide/' },
  { id: 'v2rayng', name: 'v2rayNG', originalName: 'v2rayNG', os: ['android'], distribution: 'github', page: '/clients/v2rayng/', download: '/clients/v2rayng/download/', guide: '/clients/v2rayng/guide/' },
  { id: 'v2flyng', name: 'v2flyNG', originalName: 'v2flyNG', os: ['android'], distribution: 'github', page: '/download/android/', download: '/download/android/', guide: null },
  { id: 'clash-verge-rev', name: 'Clash Verge Rev', originalName: 'clash-verge-rev', os: ['windows', 'macos', 'linux'], distribution: 'github', page: '/compatibility/clash/', download: '/download/windows/', guide: null },
  { id: 'mihomo', name: 'Mihomo', originalName: 'mihomo (Clash.Meta)', os: ['windows', 'macos', 'linux', 'android'], distribution: 'github', page: '/compatibility/mihomo/', download: '/download/linux/', guide: null, kind: 'core' },
  { id: 'sing-box', name: 'sing-box', originalName: 'sing-box', os: ['windows', 'macos', 'linux', 'android', 'ios'], distribution: 'github', page: '/compatibility/sing-box/', download: '/download/linux/', guide: null, kind: 'core' },
  { id: 'v2raya', name: 'v2rayA', originalName: 'v2rayA', os: ['linux', 'windows', 'macos', 'openwrt'], distribution: 'github', page: '/download/linux/', download: '/download/linux/', guide: null },
  { id: 'v2ray-core', name: 'V2Ray Core', originalName: 'v2ray-core (V2Fly)', os: ['windows', 'macos', 'linux'], distribution: 'github', page: '/core/v2ray/', download: '/download/linux/', guide: null, kind: 'core' },
  { id: 'xray-core', name: 'Xray Core', originalName: 'Xray-core', os: ['windows', 'macos', 'linux'], distribution: 'github', page: '/core/xray/', download: '/download/linux/', guide: null, kind: 'core' },
  { id: 'openclash', name: 'OpenClash', originalName: 'OpenClash', os: ['openwrt'], distribution: 'github', page: '/download/router/', download: '/download/router/', guide: null },
  { id: 'shadowrocket', name: 'Shadowrocket', originalName: 'Shadowrocket（小火箭）', os: ['ios'], distribution: 'appstore', page: '/clients/shadowrocket/', download: '/download/ios/', guide: null },
  { id: 'stash', name: 'Stash', originalName: 'Stash - Rule Based Proxy', os: ['ios'], distribution: 'appstore', page: '/download/ios/', download: '/download/ios/', guide: null },
]);

// ---------- subscription-formats.json ----------
W('subscription-formats.json', [
  { id: 'share-link', name: '单节点分享链接', example: 'vless://<uuid>@example.com:443?security=tls&type=ws#name', doc: '/subscription/formats/' },
  { id: 'base64-subscription', name: 'Base64 通用订阅', example: '（多行分享链接整体 Base64 编码）', doc: '/subscription/formats/' },
  { id: 'clash-yaml', name: 'Clash / Mihomo YAML', example: 'proxies:\n  - name: example\n    type: vmess', doc: '/subscription/formats/' },
  { id: 'sing-box-json', name: 'sing-box JSON', example: '{ "outbounds": [ { "type": "vless" } ] }', doc: '/subscription/formats/' },
  { id: 'qr-code', name: '二维码', example: '（分享链接的二维码形式）', doc: '/guides/import/' },
]);

// ---------- verified-sources.json ----------
const releases = existsSync(path.join(dir, 'client-releases.json')) ? JSON.parse(readFileSync(path.join(dir, 'client-releases.json'), 'utf8')) : { items: [] };
W('verified-sources.json', [
  { ...OWNER_SOURCE, scope: '灵动云第三方订阅领取规则' },
  { ...OWNER_MD, scope: '19 家品牌的套餐价格、优惠码、推广链接、节点、协议、订阅与第三方客户端政策、测速记录' },
  { id: 'md-2026-12-01', type: 'historical_md', title: '20家机场核心资料_推广链接完整版.md', url: null, date: '2026-12-01', scope: '品牌名称、套餐、历史价格、优惠码、推广链接；协议与兼容性记录只作内部参考' },
  ...releases.items.filter((x) => x.ok).map((x) => ({ id: `release-${x.id}`, type: x.source === 'github' ? 'github_release_api' : 'app_store_api', title: `${x.repo ?? x.name} 发布信息`, url: x.releaseUrl ?? x.storeUrl, date: (x.checkedAt ?? '').slice(0, 10), scope: '版本、发布日期、安装包文件、许可证' })),
  { id: 'client-evidence', type: 'official_docs', title: '各客户端官方 README / 文档（见 client-evidence.json 中每项的 source）', url: null, date: CHECKED, scope: '客户端协议、传输、导入格式支持' },
]);

// ---------- benchmark-results.json ----------
// 站长提供（2026-12-03 资料）的测速图与测试记录：注明来源、日期、测试条件与局限后发布；
// 2026-12-01 历史 MD 中的第三方测速记录：无法复核测试条件，仅内部保留。
const KIND_LABEL = { latency_chart: '站长提供的节点延迟测试图', owner_speedtest: '站长提供的单节点测速', brand_speedtest: '品牌方提供的测速', brand_connectivity: '品牌方提供的连通性检测' };
W('benchmark-results.json', [
  ...brands.flatMap((b) => (b.speedtests ?? []).map((t) => ({
    airport_id: b.slug, airport_name: b.name, kind: t.kind, kind_label: KIND_LABEL[t.kind] ?? t.kind, head: t.head,
    window: t.window ?? null, summary: t.summary ?? null, source_id: OWNER_MD.id,
    publication_status: t.pending ? 'unpublished' : 'published', unpublished_reason: t.pending ? '资料写明测试图尚未上传，没有数据。' : undefined,
  }))),
  ...brands.flatMap((b) => (b.tests ?? []).map((t) => ({
    airport_id: b.slug, airport_name: b.name, record: t, source: (t.match(/https?:\/\/\S+/) || [null])[0], kind: 'third_party_historical',
    publication_status: 'unpublished', unpublished_reason: '第三方历史记录，无法复核测试条件；不在前端作为测速结果展示。',
  }))),
]);

const pub = compat.filter((r) => r.publication_status === 'published').length;
console.log(`✔ V2Ray 数据中心：${airports.length} 家机场，兼容记录 ${compat.length} 条（已发布 ${pub}，内部 ${compat.length - pub}），套餐权限 ${permissions.length} 条`);
