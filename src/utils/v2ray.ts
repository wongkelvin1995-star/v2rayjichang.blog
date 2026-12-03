// 统一数据中心读取层：全站兼容性、客户端、下载信息只能从这里取，禁止页面各自硬编码。
import releasesJson from '../data/v2ray/client-releases.json';
import evidenceJson from '../data/v2ray/client-evidence.json';
import clientsJson from '../data/v2ray/clients.json';
import compatJson from '../data/v2ray/compatibility.json';
import permissionsJson from '../data/v2ray/package-permissions.json';
import protocolsJson from '../data/v2ray/protocols.json';
import transportsJson from '../data/v2ray/transports.json';

export interface Asset { name: string; size: number; url: string; updatedAt: string }
export interface Release {
  id: string; source: 'github' | 'appstore'; ok: boolean; stale?: boolean; checkedAt: string;
  repo?: string; repoUrl?: string; description?: string | null; homepage?: string | null; license?: string | null; archived?: boolean; owner?: string;
  version?: string; releaseName?: string; prerelease?: boolean; publishedAt?: string; releaseUrl?: string; releasesUrl?: string; assets?: Asset[];
  name?: string; developer?: string; minimumOsVersion?: string; price?: string | null; storeUrl?: string; sellerUrl?: string | null; error?: string;
}
export interface EvidenceItem { kind: 'protocol' | 'transport' | 'security' | 'format' | string; key: string; supported: boolean; source: string; note?: string; minVersion?: string }
export interface ClientEvidence { id: string; name?: string; developer?: string; os?: string[]; cores?: string[]; license?: string; statusNote?: string; items: EvidenceItem[] }
export interface ClientMeta { id: string; name: string; originalName: string; os: string[]; distribution: 'github' | 'appstore'; page: string; download: string; guide: string | null; kind?: string }
export interface CompatRecord {
  airport_id: string; airport_name: string; package_scope: string[]; protocol: string | null; transport: string | null; security_type: string | null;
  client_name: string | null; client_version: string | null; core_name: string | null; core_version: string | null; operating_system: string | null;
  subscription_format: string | null; import_permission: string | null;
  provider_evidence: { type: string; summary: string; source_id: string; date: string } | null; client_evidence: unknown;
  test_result: string; verification_level: number; verified_at: string | null; source_url: string; publication_status: 'published' | 'unpublished';
}
export interface Permission {
  airport_id: string; airport_name: string; package_scope: string[]; import_permission: string | null; conditions: string[];
  requires_support: boolean | null; summary: string | null; verified_at: string | null; verification_level: number; publication_status: 'published' | 'unpublished';
  source_label?: string; listed_clients?: string | null;
}

export const RELEASES_FETCHED_AT: string = (releasesJson as { fetchedAt: string }).fetchedAt;
export const releases = (releasesJson as { items: Release[] }).items;
export const releaseById = (id: string) => releases.find((r) => r.id === id && r.ok);
export const evidence = (evidenceJson as { checkedAt: string | null; clients: ClientEvidence[] });
export const clientCatalog = clientsJson as ClientMeta[];
export const protocolsList = protocolsJson as { id: string; name: string; layer: string; doc: string | null }[];
export const transportsList = transportsJson as { id: string; name: string; layer: string; doc: string | null }[];
const allCompat = compatJson as unknown as CompatRecord[];
const allPermissions = permissionsJson as unknown as Permission[];

/** 只有 publication_status = published 的记录可以进入前端、统计与推荐 */
export const publishedCompat = allCompat.filter((r) => r.publication_status === 'published');
export const publishedPermissions = allPermissions.filter((p) => p.publication_status === 'published');
export const unpublishedCount = allCompat.length - publishedCompat.length;
export const permissionsFor = (slug: string) => publishedPermissions.filter((p) => p.airport_id === slug);
export const compatFor = (slug: string) => publishedCompat.filter((r) => r.airport_id === slug);
export const brandsWithPublished = [...new Set(publishedCompat.map((r) => r.airport_id))];

export const OS_LABEL: Record<string, string> = { windows: 'Windows', macos: 'macOS', linux: 'Linux', android: 'Android', ios: 'iOS / iPadOS', openwrt: 'OpenWrt 路由器' };
export const OS_PAGE: Record<string, string> = { windows: '/download/windows/', macos: '/download/macos/', linux: '/download/linux/', android: '/download/android/', ios: '/download/ios/', openwrt: '/download/router/' };
export const PERMISSION_LABEL: Record<string, string> = { conditional: '指定套餐可申请第三方订阅', allowed: '支持第三方客户端导入', official_client_only: '仅官方客户端', discouraged: '不推荐第三方导入', not_allowed: '不提供第三方导入' };
export const PERMISSION_TONE: Record<string, string> = { allowed: 'ok', conditional: 'cond', official_client_only: 'official', discouraged: 'official' };
/** 已发布的品牌协议记录（来自品牌资料，只说明节点协议，不代表任何客户端可导入） */
export const protocolsFor = (slug: string) => [...new Set(publishedCompat.filter((r) => r.airport_id === slug && r.protocol).map((r) => r.protocol as string))];
/** 权限适用范围的展示文字：覆盖该品牌全部套餐时显示“全部套餐” */
export const scopeText = (p: Permission, allPlans: string[]) =>
  allPlans.length && allPlans.every((x) => p.package_scope.includes(x)) ? '全部套餐'
    : p.package_scope.length > 4 ? `${p.package_scope.slice(0, 3).join('、')} 等 ${p.package_scope.length} 个套餐` : p.package_scope.join('、');
export const ITEM_LABEL: Record<string, string> = {
  vmess: 'VMess', vless: 'VLESS', trojan: 'Trojan', shadowsocks: 'Shadowsocks', 'shadowsocks-2022': 'Shadowsocks 2022', hysteria2: 'Hysteria 2', tuic: 'TUIC', wireguard: 'WireGuard',
  tcp: 'TCP', websocket: 'WebSocket', grpc: 'gRPC', httpupgrade: 'HTTPUpgrade', xhttp: 'XHTTP', tls: 'TLS', reality: 'REALITY', 'xtls-vision': 'XTLS Vision',
  'share-link': '分享链接', 'base64-subscription': 'Base64 订阅', 'clash-yaml': 'Clash YAML', 'sing-box-json': 'sing-box JSON', 'qr-code': '二维码',
};
export const PROTOCOL_KEYS = ['vmess', 'vless', 'trojan', 'shadowsocks', 'shadowsocks-2022', 'hysteria2', 'tuic', 'wireguard'];
export const TRANSPORT_KEYS = ['tcp', 'websocket', 'grpc', 'httpupgrade', 'xhttp'];
export const SECURITY_KEYS = ['tls', 'reality', 'xtls-vision'];
export const FORMAT_KEYS = ['share-link', 'base64-subscription', 'clash-yaml', 'sing-box-json', 'qr-code'];

export const evidenceFor = (id: string) => evidence.clients.find((c) => c.id === id);
export function supportItem(id: string, key: string): EvidenceItem | undefined {
  return evidenceFor(id)?.items.find((i) => i.key === key);
}
export const supportedKeys = (id: string, keys: string[]) => keys.filter((k) => supportItem(id, k)?.supported === true);

/** 从真实安装包文件名推断平台与架构（只做文件名解析，不臆造） */
export function assetPlatform(name: string): { os: string | null; arch: string | null } {
  const n = name.toLowerCase();
  const os = /windows|win(32|64)?[-_.]|\.exe$|\.msi$/.test(n) ? 'windows'
    : /macos|darwin|osx|\.dmg$|\.pkg$/.test(n) ? 'macos'
    : /\.apk$|android/.test(n) ? 'android'
    : /linux|\.deb$|\.rpm$|\.appimage$|\.tar\.gz$/.test(n) && !/android/.test(n) ? 'linux'
    : /openwrt|\.ipk$/.test(n) ? 'openwrt' : null;
  const arch = /arm64|aarch64|arm64-v8a/.test(n) ? 'arm64'
    : /armeabi-v7a|armv7|arm32|arm-v7/.test(n) ? 'armv7'
    : /x86_64|amd64|x64|64\b/.test(n) ? 'x64'
    : /x86|386|i686|32\b/.test(n) ? 'x86'
    : /universal/.test(n) ? 'universal' : null;
  return { os, arch };
}
export function assetsFor(id: string, os?: string): Asset[] {
  const r = releaseById(id);
  if (!r?.assets) return [];
  return r.assets.filter((a) => !/\.(sha256|sha256sum|dgst|sig|asc|txt|md5)$/i.test(a.name) && (!os || assetPlatform(a.name).os === os));
}
export const archesFor = (id: string, os?: string) => [...new Set(assetsFor(id, os).map((a) => assetPlatform(a.name).arch).filter(Boolean))] as string[];
export const fmtSize = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);
export const fmtDate = (s?: string | null) => (s ? s.slice(0, 10) : '');
export const clientsForOs = (os: string) => clientCatalog.filter((c) => c.os.includes(os));
