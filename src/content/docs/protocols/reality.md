---
title: "REALITY技术详解：Xray传输安全层的原理与配置要点"
description: "REALITY技术是 Xray 提供的传输安全方案，通过借用目标网站的 TLS 外观完成握手伪装，服务端无需自备域名证书。本页依据 XTLS/REALITY 仓库与 Project X 文档，说明其原理、关键参数、可用传输、客户端支持和安全注意事项。"
h1: "REALITY技术：原理、参数与使用限制"
path: "/protocols/reality/"
section: "protocols"
order: 5
navLabel: "REALITY"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "REALITY技术"
secondaryKeywords: ["REALITY是什么", "Xray REALITY", "REALITY配置", "VLESS REALITY"]
intent: "informational"
references:
  - title: "GitHub · XTLS/REALITY"
    url: "https://github.com/XTLS/REALITY"
    note: "原理、目标网站条件、服务端与客户端字段说明，核查日期 2026-12-02"
  - title: "Project X 官方文档 · REALITY"
    url: "https://xtls.github.io/config/transports/reality.html"
    note: "realitySettings 字段、回落转发风险与限速建议，核查日期 2026-12-02"
  - title: "Project X 官方文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
    note: "REALITY 只能配合 RAW、XHTTP、gRPC，核查日期 2026-12-02"
  - title: "GitHub · Xray-core v1.8.0 Release"
    url: "https://github.com/XTLS/Xray-core/releases/tag/v1.8.0"
    note: "2023-03-09 发布，Release 说明中首次列出 REALITY"
  - title: "sing-box 官方文档 · TLS"
    url: "https://sing-box.sagernet.org/configuration/shared/tls/"
faq:
  - q: "REALITY 是一种新协议吗？"
    a: "不是代理协议，而是传输安全层，作用位置与 TLS 相同，在 Xray 中通过 streamSettings.security 设为 reality 启用。它通常与 VLESS 一起使用，负责握手伪装和加密，VLESS 负责用户认证和转发。"
  - q: "使用 REALITY 还需要买域名和证书吗？"
    a: "按 Xray v1.8.0 的 Release 说明与 REALITY 仓库，服务端借用目标网站的 TLS 外观，无需自备域名和证书。但目标网站需要满足支持 TLS 1.3 与 H2 等条件。"
  - q: "REALITY 可以和 WebSocket 一起用吗？"
    a: "不可以。Xray 传输文档写明 REALITY 只能配合 RAW、XHTTP、gRPC 使用，WebSocket、HTTPUpgrade、mKCP 等不在支持之列。"
  - q: "客户端的 password 和以前的 publicKey 是一回事吗？"
    a: "是。Xray 文档说明 password 旧称 publicKey，是服务端私钥对应的公钥，用 xray x25519 -i 加私钥生成；改名是为了避免误解，因为它由客户端持有且不应公开。"
  - q: "REALITY 节点连不上，先查哪些参数？"
    a: "依次核对 serverName 是否在服务端 serverNames 列表中、password 是否与服务端私钥匹配、shortId 是否在 shortIds 列表中、fingerprint 是否已填写，以及传输方式是否为 RAW、XHTTP 或 gRPC。"
  - q: "REALITY 是不是绝对安全？"
    a: "Xray 文档称它是目前最安全的传输安全方案之一，但并非没有风险：鉴权失败的流量会被转发到目标网站，配置不当可能让服务器被当作端口转发；回落限速本身也会成为特征。"
---

## 技术定义与所属层级

REALITY技术是 Xray 提供的一种传输安全方案。Project X 文档的定义是：REALITY 是对 TLS 的一种修改，通过借用目标站点的 TLS 外观与握手特征来完成伪装（见 [传输方式文档](https://xtls.github.io/config/transport.html)）。

从分层看，REALITY 与 [TLS](/protocols/tls/) 处在同一位置，即“传输安全层”，而不是代理协议。它在配置中写作 `streamSettings.security: "reality"`，上层通常是 [VLESS](/protocols/vless/)，可再叠加 [XTLS Vision](/protocols/xtls-vision/) 流控。

## 发展背景

常规 TLS 代理需要服务端持有自己的域名和证书，服务端的 TLS 特征也可能与普通网站不同。[XTLS/REALITY](https://github.com/XTLS/REALITY) 仓库是基于 Go 语言 tls 包修改的服务端实现，客户端部分在 Xray-core 中。

REALITY 首次出现在 Xray-core v1.8.0 的 Release 说明中（2023-03-09 发布），关键词包括“无需买域名”“消除服务端 TLS 指纹”。此后 Xray 文档又陆续加入了 ML-DSA-65 后量子签名、回落限速等选项。

## 工作原理

按 REALITY 仓库说明：

1. 服务端用 `xray x25519` 生成密钥对，私钥留在服务端，对应公钥交给客户端。
2. 合法客户端在握手中完成认证，收到由临时认证密钥签发的“临时可信证书”，连接正常进行。
3. 认证不通过的连接会被转发到 `target`（目标网站），对方看到的是目标网站的真实证书和响应。
4. 客户端如果收到的是目标网站的真实证书（例如遭遇中间人或被拒绝），会进入“爬虫模式”，按 `spiderX` 访问目标网站；收到无效证书则发送 TLS 警报并断开。

Xray 文档补充：如果目标网站支持 X25519MLKEM768，REALITY 客户端会自动使用该后量子密钥交换算法，可以用 `xray tls ping` 检查。

## 主要功能

服务端关键字段（`realitySettings`）：

- `target`（旧称 `dest`）：必填，格式同 VLESS 回落的 `dest`。
- `serverNames`：必填，客户端可用的 SNI 列表，不支持通配符；可包含空字符串表示接受无 SNI 的连接。
- `privateKey`：必填，由 `xray x25519` 生成。
- `shortIds`：必填，用于区分客户端，十六进制、偶数位、最长 16 个字符。
- 可选：`maxTimeDiff`、`minClientVer`、`maxClientVer`、`xver`、`show`、`mldsa65Seed`、`limitFallbackUpload` / `limitFallbackDownload`。

客户端关键字段：

- `serverName`：服务端 `serverNames` 之一。
- `fingerprint`：必填，uTLS 指纹，文档说明只有 chrome、firefox、safari 的 MLKEM 支持有保证。
- `password`（旧称 `publicKey`）：服务端私钥对应的公钥。
- `shortId`、`spiderX`、可选的 `mldsa65Verify`。

客户端示例（全部为占位符）：

```json
{
  "protocol": "vless",
  "settings": {
    "vnext": [{
      "address": "example.com",
      "port": 443,
      "users": [{ "id": "<your-uuid>", "encryption": "none", "flow": "xtls-rprx-vision" }]
    }]
  },
  "streamSettings": {
    "network": "raw",
    "security": "reality",
    "realitySettings": {
      "serverName": "<target-sni>",
      "fingerprint": "chrome",
      "password": "<server-public-key>",
      "shortId": "<short-id>",
      "spiderX": "/"
    }
  }
}
```

### 目标网站怎么选

REALITY 仓库给出了选择目标网站的建议。最低要求是：境外网站、支持 TLS 1.3 与 H2、域名不是跳转用的。加分项包括：服务器 IP 与目标网站距离较近、Server Hello 之后的握手消息一起加密、支持 OCSP Stapling。Xray 文档还建议优先选用与服务器同 ASN 的网站。普通用户不需要自己选择目标网站，这些参数由服务方在部署时确定，客户端只需按订阅填写 serverName。

## 实际应用场景

- **VLESS + RAW + REALITY + Vision**：Xray README 示例中的组合，Xray 传输文档提到搭配合适的 Vision 流控可显著提升性能。
- **VLESS + XHTTP / gRPC + REALITY**：需要使用这两种传输时的选择，参见 [XHTTP](/protocols/xhttp/) 与 [gRPC](/protocols/grpc/)。
- **没有自有域名的服务端**：REALITY 借用目标网站外观，不需要申请证书。

## 适用客户端与版本要求

- **Xray-core**：REALITY 自 v1.8.0 起提供；当前最新稳定版 v26.11.9（GitHub Releases，核查日期 2026-12-02）。服务端可用 `minClientVer` 限制客户端最低版本，新选项（如 mldsa65）需要两端版本都支持。
- **sing-box**：官方 TLS 文档包含 `reality` 字段，客户端使用 `public_key` 与 `short_id`，最新稳定版 v1.14.7（核查日期 2026-12-02）。
- **v2ray-core**：V2Fly 传输配置文档中 `security` 只有 `none` 与 `tls` 两个值，没有 REALITY；REALITY 节点应选择文档中提供该功能的核心。
- **GUI 客户端**：v2rayN README 写明支持 Xray、sing-box 等核心，v2rayNG README 写明支持 Xray 核心；Xray-core README 在 “Others that support VLESS, XTLS, REALITY, XUDP, PLUX...” 一栏列出了 Shadowrocket、mihomo 等。具体功能以各项目文档为准，见 [v2rayN](/clients/v2rayn/) 与 [Shadowrocket](/clients/shadowrocket/)。

## 技术限制

- **传输限制**：只能配合 RAW、XHTTP、gRPC。
- **目标网站条件**：仓库建议目标网站至少支持 TLS 1.3 与 H2，且域名不是跳转；最好 IP 距离服务器较近。
- **参数较多**：serverName、password、shortId、fingerprint 任一不匹配都会失败。
- **核心绑定**：需要实现了 REALITY 的核心，V2Fly 文档未提供该安全层。

## 安全注意事项

- **非法请求会被转发**：Xray 文档警告，鉴权失败的流量会直接转发到 target；若 target 是 CDN 等特殊 IP，服务器可能被当作端口转发而被扫描或盗用流量，可前置 Nginx 过滤 SNI。
- **限速本身是特征**：文档建议优先选用同 ASN 网站作为目标，不建议随意开启回落限速，面板和脚本应随机化这类参数。
- **避免 TLS in TLS**：仓库提醒 REALITY 也能配合非 XTLS 的协议使用，但不建议这样做，因为 TLS in TLS 特征明显。
- **保护私钥与参数**：`password` 虽是公钥，文档仍说明它不应公开；不要分享包含这些参数的节点链接，参见 [节点安全](/security/nodes/)。

## 常见连接问题排查

### 参数逐项核对

REALITY 的参数比常规 TLS 多，连接失败时建议按以下顺序核对：

1. `serverName` 是否在服务端 `serverNames` 列表中，注意服务端不支持通配符；
2. `password`（旧称 `publicKey`）是否与服务端私钥配对；
3. `shortId` 是否在服务端 `shortIds` 列表中，位数是否为偶数，奇数位会直接报错；
4. `fingerprint` 是否已填写，它是必填项；
5. 传输方式是否为 RAW、XHTTP 或 gRPC；
6. 如果节点使用 Vision，两端 `flow` 是否一致。

### 客户端收到目标网站的真实页面

这说明认证没有通过，连接被转发到了 target。通常是上面某个参数不匹配，或者客户端核心不支持 REALITY。

### 新选项导致不兼容

服务端设置了 `minClientVer`，或启用了 `mldsa65Seed` 等较新的选项时，过旧的客户端核心无法通过。此时应更新客户端核心，而不是修改参数绕过。更多步骤见 [TLS 故障排查](/troubleshooting/tls/) 与 [连接故障排查](/troubleshooting/connection/)。

## 与相关技术的比较

与常规 [TLS](/protocols/tls/) 相比，REALITY 不需要自有证书，并以目标网站的外观应对探测；代价是只能在 Xray 等实现了它的核心中使用，传输选择也更少。与 [XTLS Vision](/protocols/xtls-vision/) 的关系是互补：REALITY 负责安全层，Vision 负责流控填充。

## 相关知识

- [VLESS 协议](/protocols/vless/)
- [XTLS Vision](/protocols/xtls-vision/)
- [TLS](/protocols/tls/)
- [Xray Core](/core/xray/)
- [TLS 故障排查](/troubleshooting/tls/)
- [兼容性查询中心](/compatibility/)

小结：REALITY技术用借来的 TLS 外观替代自有证书，使用时重点核对参数并选择合适的目标网站。各品牌是否提供 REALITY 节点，以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。
