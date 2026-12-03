---
title: "V2Ray Mihomo兼容：VMess与VLESS字段在mihomo中的映射"
description: "V2Ray Mihomo兼容的字段级对照：依据 mihomo 官方文档，把 V2Ray 与 Xray 配置中的加密、alterId、flow、VLESS Encryption、传输和 REALITY 参数逐项映射到 YAML，并说明 UDP 编码与内核版本差异。"
h1: "V2Ray Mihomo兼容：字段映射与版本差异"
path: "/compatibility/mihomo/"
section: "compatibility"
order: 3
navLabel: "Mihomo 兼容"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray Mihomo兼容"
secondaryKeywords: ["mihomo VLESS配置", "mihomo REALITY", "mihomo xhttp"]
intent: "informational"
references:
  - title: "mihomo 文档 · VMess"
    url: "https://wiki.metacubex.one/config/proxies/vmess/"
    note: "cipher、alterId、packet-encoding、network 取值；核查日期 2026-12-02"
  - title: "mihomo 文档 · VLESS"
    url: "https://wiki.metacubex.one/config/proxies/vless/"
    note: "flow、encryption、network、packet-encoding"
  - title: "mihomo 文档 · 传输层配置"
    url: "https://wiki.metacubex.one/config/proxies/transport/"
  - title: "mihomo 文档 · TLS"
    url: "https://wiki.metacubex.one/config/proxies/tls/"
    note: "reality-opts 处声明不考虑 xray v26.7.11+ 的兼容性"
  - title: "MetaCubeX/mihomo · GitHub（Meta 分支 README）"
    url: "https://github.com/MetaCubeX/mihomo/tree/Meta"
    note: "最新稳定版 v1.19.34（发布于 2026-11-11），核查日期 2026-12-02；仓库 About 简介与内核内容不符，以 Meta 分支 README 为准"
  - title: "Project X 官方文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
    note: "Xray 侧的传输与安全层取值，用于对照"
faq:
  - q: "mihomo 支持 VLESS 的 XHTTP 传输吗？"
    a: "mihomo 传输文档列有 xhttp，并注明仅 VLESS 支持该传输。文档提供 path、host、mode 等字段，这属于文档层面的兼容，实际能否连接还要看服务端参数是否都能对应上。"
  - q: "mihomo 能表达 Xray 的 VLESS Encryption 吗？"
    a: "mihomo VLESS 文档中的 encryption 字段用于 VLESS encryption 客户端配置，示例格式以 mlkem768x25519plus 开头，密钥可用 mihomo generate vless-x25519 与 vless-mlkem768 生成。具体参数须与服务端一致。"
  - q: "REALITY 节点在 mihomo 里一定能用吗？"
    a: "不一定。mihomo 文档在 reality-opts 处声明，由于 xray-core 的不兼容改动，不考虑 xray v26.7.11 及以后版本的兼容性，并建议无法使用时更换服务端或改用其他协议。"
  - q: "packet-encoding 应该填什么？"
    a: "按服务端核心选择。mihomo 文档说明 packetaddr 由 v2ray 5+ 支持，xudp 由 xray 支持，留空则使用原始编码。"
  - q: "文档里有的字段，我的客户端为什么报错？"
    a: "mihomo 文档说明其内容面向最新 Alpha 分支，旧版本可能缺少部分功能。客户端内置的内核版本较旧时，新字段可能无法识别，先确认内核版本。"
---

## V2Ray Mihomo兼容：从概念到字段

[V2Ray Clash兼容](/compatibility/clash/) 讲的是“V2Ray 节点能不能放进 Clash 系客户端”的整体判断。本页更进一步，讨论V2Ray Mihomo兼容的细节：V2Ray 与 Xray 配置里的每个关键参数，在 mihomo YAML 中对应哪个字段，哪些地方需要特别注意。

mihomo 由 MetaCubeX 维护，最新稳定版为 v1.19.34（核查日期 2026-12-02）。它的文档在 wiki.metacubex.one，并说明内容面向最新 Alpha 分支。

> 本页只做**文档层面的映射**。本站没有连接测试记录，字段能对应上不等于实际连接一定成功。

## VMess 字段映射

| V2Ray / Xray 配置 | mihomo 字段 | 说明 |
| --- | --- | --- |
| `id` | `uuid` | 用户 UUID |
| `security` | `cipher` | 可选 auto、none、zero、aes-128-gcm、chacha20-poly1305 |
| `alterId` | `alterId` | 必填；不为 0 时启用旧协议 |
| `streamSettings.network` | `network` | ws、http、h2、grpc、mkcp、mekya；不写为 tcp |
| — | `global-padding` | 启用后随机浪费流量；文档注明 v2ray 中默认开启且无法关闭 |
| — | `authenticated-length` | 启用长度块加密 |
| UDP 编码 | `packet-encoding` | packetaddr（v2ray 5+）或 xudp（xray） |

[VMess](/protocols/vmess/) 依赖系统时间，这一点与客户端无关，换到 mihomo 后同样需要两端时间准确。

## VLESS 字段映射

| V2Ray / Xray 配置 | mihomo 字段 | 说明 |
| --- | --- | --- |
| `id` | `uuid` | 用户 UUID |
| `flow` | `flow` | 可用值 `xtls-rprx-vision` |
| `encryption` | `encryption` | 用于 VLESS encryption 客户端配置；示例以 mlkem768x25519plus 开头 |
| `streamSettings.network` | `network` | ws、http、h2、grpc、xhttp；不写为 tcp |
| `realitySettings` | `reality-opts` | 填 `public-key`、`short-id` |
| UDP 编码 | `packet-encoding` | packetaddr 或 xudp |

### VLESS Encryption

Xray 的 VLESS 加密在 mihomo 中写进 `encryption` 字段。文档说明密钥可用 `mihomo generate vless-x25519` 和 `mihomo generate vless-mlkem768` 生成，替换时要去掉方括号；padding 可选，且只适用于 1-RTT。参数必须与服务端完全一致。

## 传输参数映射

| Xray 传输 | mihomo `network` | 参数对象 | 限制 |
| --- | --- | --- | --- |
| raw（tcp） | 不写 | — | — |
| websocket | `ws` | `ws-opts`：path、headers、max-early-data、early-data-header-name | — |
| httpupgrade | `ws` | `ws-opts` 中的 `v2ray-http-upgrade` | — |
| grpc | `grpc` | `grpc-opts`：grpc-service-name 等 | — |
| xhttp | `xhttp` | path、host、mode 等 | 仅 VLESS |
| mkcp | `mkcp` | mtu、tti、seed、header 等 | 仅 VMess |

mihomo 另有 `http`、`h2` 传输和仅 VMess 可用的 `mekya`。注意 mihomo 文档写明 mKCP 仅 VMess 支持、xhttp 仅 VLESS 支持，请勿在其他协议上使用，因此像 VLESS + mKCP 这样的组合无法按 mihomo 文档写出。

## 安全层映射

### TLS

`tls: true` 开启 TLS；VMess、VLESS 的 SNI 写在 `servername`。`client-fingerprint` 对应 uTLS 指纹（如 chrome、random）；`fingerprint` 是证书的完整 SHA-256 指纹，用来校验服务端证书，两者容易混淆。`skip-cert-verify` 会跳过证书校验，不建议开启，见 [TLS 基础](/protocols/tls/)。

### REALITY

非空的 `reality-opts` 即启用 [REALITY](/protocols/reality/)。但 mihomo 文档在这里明确声明：由于 xray-core 的刻意不兼容改动，不考虑 xray v26.7.11 及以后版本的兼容性，若无法使用，建议更换服务端（如 mihomo 原生 listener、sing-box 或旧版 xray-core）或改用其他协议。

## 一个 VLESS + REALITY 节点（占位符）

```yaml
proxies:
  - name: "<node-name>"
    type: vless
    server: example.com
    port: 443
    uuid: <your-uuid>
    network: tcp
    tls: true
    servername: example.com
    flow: xtls-rprx-vision
    client-fingerprint: chrome
    reality-opts:
      public-key: <public-key>
      short-id: <short-id>
```

## UDP 编码怎么选

`packet-encoding` 决定 UDP 数据如何在 VMess 或 VLESS 连接中封装，它必须与服务端核心一致。mihomo 文档列出两个可选值：`packetaddr` 由 v2ray 5+ 支持，`xudp` 由 xray 支持；留空则使用原始编码。服务端是 Xray 时通常对应 xudp，是 V2Fly 核心时对应 packetaddr。TCP 能用而 UDP 应用异常时，这个字段容易被忽略，值得优先核对，相关背景见 [TCP 与 UDP](/protocols/tcp-udp/)。

## 内核版本与文档版本

mihomo 文档说明其内容面向最新 Alpha 分支，旧版本可能缺少部分功能。这意味着：

- 文档里新增的字段，在稳定版或客户端内置的旧内核中未必存在；
- Clash Verge Rev 等客户端允许切换 Alpha 内核，但 Alpha 属于测试性质，日常使用仍以稳定版为主；
- 遇到“未识别字段”类报错时，先查看客户端内置的内核版本，再对照该版本的 Releases 说明。

当前稳定版 v1.19.34 来自 MetaCubeX/mihomo 的 GitHub Releases，核查日期 2026-12-02。

## 文档兼容不等于实际可用

字段能一一对应，只说明这个节点可以按 mihomo 文档写出来。实际连接还受几项因素影响：服务端核心的版本和独有改动，例如上文的 REALITY 声明；客户端内置内核的版本；服务方是否允许在第三方客户端中使用订阅。本站没有连接测试记录，不对任何组合给出“可用”的结论，只提供按文档核对的方法。

## 字段核对步骤

拿到一个 V2Ray 或 Xray 节点，准备写成 mihomo YAML 时，可以按这个顺序核对：

1. 协议类型对应 `type`；
2. 传输对应 `network`，并确认该传输允许用于这个协议；
3. 传输参数写进对应的 opts 对象，例如 `ws-opts`；
4. TLS、SNI、指纹写在节点顶层；
5. REALITY 参数写进 `reality-opts`，并确认服务端核心版本；
6. UDP 编码与服务端核心一致。

## 品牌兼容资料

字段能映射，不代表服务商提供 mihomo 可用的订阅。品牌兼容资料以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。目前唯一公开的品牌规则是 [灵动云](/brands/lingdongyun/)：破晓、凌霄套餐可联系客服领取第三方订阅配置，配置格式在领取时由客服说明；其他套餐使用官方客户端。sing-box 侧的对照见 [V2Ray sing-box兼容](/compatibility/sing-box/)。

总结：V2Ray Mihomo兼容在字段层面覆盖面较广，重点要核对传输的协议限制、VLESS Encryption 参数和 REALITY 的服务端版本声明。
