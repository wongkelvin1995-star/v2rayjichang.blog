// 读取客户端/核心的真实发布信息，写入 src/data/v2ray/client-releases.json。
// 来源：GitHub REST API（仓库信息 + 最新稳定 Release，不含预发布）与 Apple iTunes Lookup API。
// 任何请求失败都如实记录 error，不使用随机或虚构数据补位；失败时保留上一次成功的数据并标记 stale。
// 用法：node scripts/fetch-releases.mjs   （可设置环境变量 GITHUB_TOKEN 提高速率限制）
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'src/data/v2ray/client-releases.json');
mkdirSync(path.dirname(out), { recursive: true });
const prev = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { items: [] };

const GH = [
  { id: 'v2ray-core', repo: 'v2fly/v2ray-core' },
  { id: 'xray-core', repo: 'XTLS/Xray-core' },
  { id: 'v2rayn', repo: '2dust/v2rayN' },
  { id: 'v2rayng', repo: '2dust/v2rayNG' },
  { id: 'v2flyng', repo: '2dust/v2flyNG' },
  { id: 'v2raya', repo: 'v2rayA/v2rayA' },
  { id: 'mihomo', repo: 'MetaCubeX/mihomo' },
  { id: 'sing-box', repo: 'SagerNet/sing-box' },
  { id: 'clash-verge-rev', repo: 'clash-verge-rev/clash-verge-rev' },
  { id: 'openclash', repo: 'vernesong/OpenClash' },
];
const APPS = [
  { id: 'shadowrocket', appId: '932747118', expect: /shadowrocket/i },
  { id: 'stash', appId: '1596063349', expect: /stash/i },
];

const headers = { 'User-Agent': 'v2rayjichang-release-check', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const getJson = async (url, h = headers) => {
  const res = await fetch(url, { headers: h, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
};

const now = new Date().toISOString();
const items = [];
for (const g of GH) {
  try {
    const repo = await getJson(`https://api.github.com/repos/${g.repo}`);
    const rel = await getJson(`https://api.github.com/repos/${g.repo}/releases/latest`);
    items.push({
      id: g.id, source: 'github', repo: g.repo, ok: true, checkedAt: now,
      repoUrl: repo.html_url, description: repo.description, homepage: repo.homepage || null,
      license: repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : (repo.license?.name ?? null),
      archived: repo.archived, owner: repo.owner?.login,
      version: rel.tag_name, releaseName: rel.name, prerelease: rel.prerelease, draft: rel.draft,
      publishedAt: rel.published_at, releaseUrl: rel.html_url, releasesUrl: `${repo.html_url}/releases`,
      assets: (rel.assets ?? []).map((a) => ({ name: a.name, size: a.size, url: a.browser_download_url, updatedAt: a.updated_at })),
    });
    console.log(`✔ ${g.repo} ${rel.tag_name} (${rel.published_at?.slice(0, 10)}) ${rel.assets?.length ?? 0} 个文件`);
  } catch (e) {
    const old = prev.items.find((x) => x.id === g.id && x.ok);
    items.push(old ? { ...old, stale: true, lastError: String(e.message), lastErrorAt: now } : { id: g.id, source: 'github', repo: g.repo, ok: false, error: String(e.message), checkedAt: now });
    console.log(`✘ ${g.repo}：${e.message}${old ? '（保留上次成功数据，标记 stale）' : ''}`);
  }
}
for (const a of APPS) {
  try {
    const data = await getJson(`https://itunes.apple.com/lookup?id=${a.appId}&country=us`, { 'User-Agent': headers['User-Agent'] });
    const r = data.results?.[0];
    if (!r) throw new Error('App Store 未返回结果');
    if (!a.expect.test(r.trackName)) throw new Error(`应用名称不符：${r.trackName}`);
    items.push({
      id: a.id, source: 'appstore', ok: true, checkedAt: now, appId: a.appId,
      name: r.trackName, developer: r.artistName, version: r.version, publishedAt: r.currentVersionReleaseDate,
      minimumOsVersion: r.minimumOsVersion, price: r.formattedPrice ?? null, currency: r.currency,
      storeUrl: r.trackViewUrl.split('?')[0], sellerUrl: r.sellerUrl ?? null, region: 'us',
    });
    console.log(`✔ App Store ${r.trackName} ${r.version}`);
  } catch (e) {
    const old = prev.items.find((x) => x.id === a.id && x.ok);
    items.push(old ? { ...old, stale: true, lastError: String(e.message), lastErrorAt: now } : { id: a.id, source: 'appstore', ok: false, error: String(e.message), checkedAt: now });
    console.log(`✘ App Store ${a.id}：${e.message}`);
  }
}
writeFileSync(out, JSON.stringify({ fetchedAt: now, items }, null, 2));
console.log(`写入 ${path.relative(root, out)}：成功 ${items.filter((x) => x.ok && !x.stale).length}/${items.length}`);
