// 分享链接与订阅内容的本地解析（只在浏览器内运行，不发起任何网络请求）。
// 输出中的 UUID、密码、服务器地址等敏感字段一律打码。

export interface ParsedLink {
  scheme: string;            // 原始前缀，如 vmess / vless / hy2
  protocol: string | null;   // 数据中心 key：vmess vless trojan shadowsocks shadowsocks-2022 hysteria2 tuic
  transport: string | null;  // 原始传输值（ws/grpc/tcp…）
  transportKey: string | null;
  security: string | null;   // 原始安全层值（tls/reality/none）
  securityKey: string | null;
  flow: string | null;
  port: string | null;
  host: string | null;       // 已打码
  sni: string | null;        // 已打码
  credential: string | null; // 已打码
  method: string | null;     // Shadowsocks 加密方式
  remark: string | null;
  extras: string[];
  error?: string;
}

export const SCHEMES = ['vmess', 'vless', 'trojan', 'ss', 'hysteria2', 'hy2', 'tuic'];
const LINK_RE = /^(vmess|vless|trojan|ss|hysteria2|hy2|tuic):\/\//i;
export const isShareLink = (s: string) => LINK_RE.test(s.trim());

export function mask(s: string | null | undefined): string | null {
  if (!s) return null;
  const t = String(s);
  if (t.length <= 4) return '****';
  return `${t.slice(0, 4)}…（共 ${t.length} 字符，已打码）`;
}

export function b64decode(input: string): string | null {
  let s = input.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/=]+$/.test(s)) return null;
  s = s.replace(/=+$/, '');
  if (s.length % 4 === 1) return null;
  s += '='.repeat((4 - (s.length % 4)) % 4);
  try {
    const bin = atob(s);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return null;
  }
}

const TRANSPORT_MAP: Record<string, string> = {
  tcp: 'tcp', raw: 'tcp', ws: 'websocket', websocket: 'websocket', grpc: 'grpc', gun: 'grpc',
  httpupgrade: 'httpupgrade', xhttp: 'xhttp', splithttp: 'xhttp',
};
const SECURITY_MAP: Record<string, string> = { tls: 'tls', reality: 'reality', xtls: 'tls' };

function decodeFrag(s: string) {
  try { return decodeURIComponent(s); } catch { return s; }
}

function splitAuthority(rest: string) {
  // rest = userinfo@host:port?query#frag
  const hashI = rest.indexOf('#');
  const frag = hashI >= 0 ? decodeFrag(rest.slice(hashI + 1)) : null;
  const noFrag = hashI >= 0 ? rest.slice(0, hashI) : rest;
  const qI = noFrag.indexOf('?');
  const query = new URLSearchParams(qI >= 0 ? noFrag.slice(qI + 1) : '');
  const auth = (qI >= 0 ? noFrag.slice(0, qI) : noFrag).replace(/\/$/, '');
  const at = auth.lastIndexOf('@');
  const user = at >= 0 ? decodeFrag(auth.slice(0, at)) : null;
  const hp = at >= 0 ? auth.slice(at + 1) : auth;
  let host = hp;
  let port: string | null = null;
  const m = hp.match(/^\[(.+)\]:(\d+)$/) || hp.match(/^([^:]+):(\d+)$/);
  if (m) { host = m[1]; port = m[2]; }
  return { user, host, port, query, frag };
}

function base(scheme: string): ParsedLink {
  return { scheme, protocol: null, transport: null, transportKey: null, security: null, securityKey: null, flow: null, port: null, host: null, sni: null, credential: null, method: null, remark: null, extras: [] };
}

function applyStream(r: ParsedLink, net: string | null | undefined, sec: string | null | undefined, flow: string | null | undefined) {
  const n = (net || '').toLowerCase();
  if (n) { r.transport = n; r.transportKey = TRANSPORT_MAP[n] ?? null; }
  const s = (sec || '').toLowerCase();
  if (s) { r.security = s; r.securityKey = SECURITY_MAP[s] ?? null; }
  if (flow) r.flow = flow;
}

export function parseLink(raw: string): ParsedLink {
  const line = raw.trim();
  const m = line.match(LINK_RE);
  if (!m) return { ...base('?'), error: '不是可识别的分享链接前缀' };
  const scheme = m[1].toLowerCase();
  const rest = line.slice(m[0].length);
  const r = base(scheme);

  if (scheme === 'vmess') {
    r.protocol = 'vmess';
    const body = rest.split('#')[0];
    const json = b64decode(body);
    if (json && json.trim().startsWith('{')) {
      try {
        const j = JSON.parse(json) as Record<string, unknown>;
        const g = (k: string) => (j[k] == null || j[k] === '' ? null : String(j[k]));
        applyStream(r, g('net') ?? 'tcp', g('tls'), null);
        r.port = g('port'); r.host = mask(g('add')); r.sni = mask(g('sni') ?? g('host'));
        r.credential = mask(g('id')); r.remark = g('ps');
        if (g('type') && g('type') !== 'none') r.extras.push(`伪装类型 ${g('type')}`);
        if (g('path')) r.extras.push('含 path（已隐藏）');
        if (g('alpn')) r.extras.push(`ALPN ${g('alpn')}`);
        if (g('fp')) r.extras.push(`指纹 ${g('fp')}`);
        return r;
      } catch { /* fall through */ }
    }
    const a = splitAuthority(rest);
    if (!a.port) return { ...r, error: 'VMess 链接内容无法解码（常见格式为 Base64 编码的 JSON）' };
    applyStream(r, a.query.get('type') ?? a.query.get('net') ?? 'tcp', a.query.get('security'), null);
    r.port = a.port; r.host = mask(a.host); r.sni = mask(a.query.get('sni')); r.credential = mask(a.user); r.remark = a.frag;
    return r;
  }

  if (scheme === 'ss') {
    const hashI = rest.indexOf('#');
    r.remark = hashI >= 0 ? decodeFrag(rest.slice(hashI + 1)) : null;
    let body = hashI >= 0 ? rest.slice(0, hashI) : rest;
    if (!body.includes('@')) {
      const dec = b64decode(body.split('?')[0]);
      if (!dec) return { ...r, protocol: 'shadowsocks', error: 'Shadowsocks 链接内容无法解码' };
      body = dec + (body.includes('?') ? body.slice(body.indexOf('?')) : '');
    }
    const a = splitAuthority(body);
    let userinfo = a.user ?? '';
    if (!userinfo.includes(':')) userinfo = b64decode(userinfo) ?? userinfo;
    const ci = userinfo.indexOf(':');
    const method = ci >= 0 ? userinfo.slice(0, ci) : null;
    r.method = method;
    r.protocol = method && /^2022-/.test(method) ? 'shadowsocks-2022' : 'shadowsocks';
    r.credential = mask(ci >= 0 ? userinfo.slice(ci + 1) : null);
    r.port = a.port; r.host = mask(a.host);
    const plugin = a.query.get('plugin');
    if (plugin) r.extras.push(`插件 ${plugin.split(';')[0]}`);
    return r;
  }

  const a = splitAuthority(rest);
  r.port = a.port; r.host = mask(a.host); r.remark = a.frag;
  const q = a.query;
  r.sni = mask(q.get('sni') ?? q.get('peer') ?? q.get('host'));

  if (scheme === 'vless') {
    r.protocol = 'vless';
    r.credential = mask(a.user);
    applyStream(r, q.get('type') ?? 'tcp', q.get('security'), q.get('flow'));
    if (q.get('pbk')) r.extras.push('含 REALITY 公钥（已隐藏）');
    if (q.get('sid')) r.extras.push('含 REALITY shortId（已隐藏）');
    if (q.get('fp')) r.extras.push(`指纹 ${q.get('fp')}`);
    if (q.get('path') || q.get('serviceName')) r.extras.push('含 path / serviceName（已隐藏）');
  } else if (scheme === 'trojan') {
    r.protocol = 'trojan';
    r.credential = mask(a.user);
    applyStream(r, q.get('type') ?? 'tcp', q.get('security') ?? 'tls', q.get('flow'));
    if (q.get('path') || q.get('serviceName')) r.extras.push('含 path / serviceName（已隐藏）');
  } else if (scheme === 'hysteria2' || scheme === 'hy2') {
    r.protocol = 'hysteria2';
    r.credential = mask(a.user);
    r.transport = 'quic（Hysteria 2 自带）';
    r.security = 'tls（QUIC 内置）';
    if (q.get('obfs')) r.extras.push(`混淆 ${q.get('obfs')}`);
    if (q.get('insecure') === '1') r.extras.push('insecure=1：跳过证书校验，存在安全风险');
  } else if (scheme === 'tuic') {
    r.protocol = 'tuic';
    r.credential = mask(a.user);
    r.transport = 'quic（TUIC 自带）';
    r.security = 'tls（QUIC 内置）';
    if (q.get('congestion_control')) r.extras.push(`拥塞控制 ${q.get('congestion_control')}`);
    if (q.get('alpn')) r.extras.push(`ALPN ${q.get('alpn')}`);
  }
  return r;
}

/** 解析结果对应的数据中心 key（协议、传输、安全层/流控）。 */
export function keysOf(p: ParsedLink): string[] {
  const k: string[] = [];
  if (p.protocol) k.push(p.protocol);
  if (p.transportKey) k.push(p.transportKey);
  if (p.securityKey) k.push(p.securityKey);
  if (p.flow && /vision/i.test(p.flow)) k.push('xtls-vision');
  return k;
}
