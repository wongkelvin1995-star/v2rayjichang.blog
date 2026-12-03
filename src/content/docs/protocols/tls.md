---
title: "TLS安全机制详解：TLS 1.3握手、证书校验与代理配置"
description: "TLS安全机制是 HTTPS 与 VLESS、Trojan 等代理协议依赖的加密层。本页依据 RFC 8446 与 V2Fly、Xray 文档，讲解 TLS 1.3 握手、证书与 SNI、tlsSettings 关键字段、allowInsecure 的风险、指纹与 ECH 选项，以及 REALITY 的定位。"
h1: "TLS安全机制：握手、证书与代理中的配置"
path: "/protocols/tls/"
section: "protocols"
order: 11
navLabel: "TLS"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "TLS安全机制"
secondaryKeywords: ["TLS 1.3", "V2Ray TLS", "allowInsecure", "SNI"]
intent: "informational"
references:
  - title: "RFC 8446 · The Transport Layer Security (TLS) Protocol Version 1.3"
    url: "https://www.rfc-editor.org/rfc/rfc8446"
  - title: "V2Fly 文档 · 传输配置（tlsSettings）"
    url: "https://www.v2fly.org/config/transport.html"
    note: "TLS 由 Golang 提供、支持 TLS 1.3、不支持 DTLS；disableSystemRoot 自 4.18，pinnedPeerCertificateChainSha256 自 v4.38.0，verifyClientCertificate 自 4.42.0，核查日期 2026-12-02"
  - title: "Xray 文档 · TLS"
    url: "https://xtls.github.io/config/transports/tls.html"
    note: "allowInsecure 已弃用、pinnedPeerCertSha256、fingerprint、ECH 字段，核查日期 2026-12-02"
  - title: "Xray 文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
    note: "security 可选 none / tls / reality；REALITY 仅与 RAW、XHTTP、gRPC 组合"
faq:
  - q: "allowInsecure 可以随便打开吗？"
    a: "不可以。V2Fly 文档说明它为 true 时不检查远端证书的有效性；Xray 文档明确指出实际场景中不应设为 true，否则可能遭受中间人攻击，并已将该选项标为弃用，改用 pinnedPeerCertSha256 指定证书。"
  - q: "TLS 和 VMess 自带的加密有什么不同？"
    a: "TLS 是通用的传输安全层，负责服务器身份认证和整条连接的加密；VMess 的加密属于协议内部。两者可以叠加。VLESS、Trojan 本身不加密，保密性依赖 TLS 或 REALITY。"
  - q: "REALITY 是 TLS 吗？"
    a: "REALITY 是 Xray 提供的另一种 security 选项，与 tls 并列，只能与 RAW、XHTTP、gRPC 组合。V2Fly 文档没有这个选项。详细机制见本站 REALITY 页面。"
  - q: "为什么用 IP 连接时还要填 serverName？"
    a: "证书是签给域名的。用 IP 连接时，客户端需要知道该用哪个域名校验证书；Xray 文档还说明 serverName 是域名时才会作为 SNI 发送。"
  - q: "fingerprint 是做什么的？"
    a: "Xray 文档说明 fingerprint 通过 uTLS 库设置 ClientHello 指纹，默认 chrome，可选 firefox、safari、ios、android、edge、random 等。启用后，部分影响指纹的 TLS 选项会被 uTLS 覆盖。"
  - q: "证书报错时应该怎么办？"
    a: "先核对系统时间和 serverName，再联系服务方检查证书是否过期、证书链是否完整。不要通过关闭证书校验来“解决”报错。"
---

## 技术定义与所属层级

TLS（Transport Layer Security，传输层安全）是互联网最常用的加密协议，HTTPS 就是 HTTP 加 TLS。当前版本 TLS 1.3 由 RFC 8446 定义。TLS安全机制提供三项保障：

- **机密性**：第三方看不到传输内容；
- **完整性**：内容被篡改时能被发现；
- **身份认证**：通过证书确认对方就是它声称的服务器。

在代理分层里，TLS 属于“安全层”，通常位于 TCP 之上、WebSocket / gRPC / XHTTP 等传输方式之下或与 RAW 直接组合。VLESS 与 Trojan 的保密性依赖它，VMess 可以选择再套一层。

## 发展背景

TLS 由早年的 SSL 演进而来，先后有 1.0、1.1、1.2、1.3 等版本。TLS 1.3 精简了握手、移除了一批旧算法。代理软件采用 TLS，是因为它与普通 HTTPS 使用同一套机制，且可借助成熟的证书体系完成服务器认证。

对代理来说，TLS 的意义不只是加密。没有 TLS 时，VLESS、Trojan 这类协议的认证信息和数据都会以明文出现在网络上；有了 TLS，外部观察者只能看到一次指向某个域名的加密连接。同时，证书校验让客户端可以确认自己连上的是真正的服务器，而不是被中途替换的冒充者，这一点常被忽视。

V2Fly 文档说明其 TLS 由 Golang 提供，支持 TLS 1.3，不支持 DTLS。Xray 在此基础上加入了 uTLS 指纹、ECH 等选项，并另行提供 REALITY。

## 工作原理

RFC 8446 描述的完整握手大致为：

1. **ClientHello**：客户端发送支持的密码套件、密钥共享参数，以及 SNI、ALPN 等扩展；
2. **ServerHello**：服务端选定参数并返回自己的密钥共享，双方算出握手密钥；
3. **加密的服务端消息**：证书（Certificate）、证书签名（CertificateVerify）与 Finished 均已加密发送；
4. **客户端 Finished**：客户端校验证书链与签名后发送 Finished，进入应用数据阶段。

完整握手只需一个往返。RFC 8446 还定义了 0-RTT 早期数据，但规范说明这类数据没有重放保护。

### SNI 与证书

SNI 是 ClientHello 中的扩展，告诉服务器要访问哪个域名；在标准 TLS 1.3 中它以明文发送。证书由 CA 签发并绑定域名，客户端用信任的根证书校验整条证书链。ECH（Encrypted Client Hello）用于加密 ClientHello 中的敏感部分，Xray 已提供相关字段。

### 证书链如何被校验

服务器发送的通常是一条证书链：最底层是签给域名的叶子证书，中间是一张或多张中间证书，最上层的根证书预置在操作系统或程序的信任列表中。客户端逐级验证签名，同时检查有效期，并确认叶子证书中的域名与 `serverName` 相符。任一环节不通过，握手就会失败。服务端只提供叶子证书、缺少中间证书时，部分客户端无法补全链条，这就是 V2Fly 与 Xray 文档都建议使用完整证书链（fullchain）的原因。Xray 还提供 `useSystemCA` 选项，用操作系统的证书列表代替程序内置列表。

### ALPN 的作用

ALPN 是 ClientHello 中的另一个扩展，用来在 TLS 握手阶段协商上层使用的应用协议，例如 `h2` 或 `http/1.1`。它决定了握手完成后双方说哪种 HTTP 版本：gRPC 依赖 `h2`，WebSocket 依赖 `http/1.1` 的升级机制，XHTTP 则会根据 ALPN 选择 HTTP 版本。ALPN 填写与服务端或反向代理不匹配时，常见表现是握手成功但后续请求失败。

## 主要功能

### V2Fly 的 tlsSettings

- `serverName`：校验证书用的域名；
- `alpn`：默认 `["h2", "http/1.1"]`；
- `allowInsecure`：仅客户端，默认 `false`；
- `certificates`：证书列表，文档建议使用 fullchain；
- `disableSystemRoot`（4.18 起）、`pinnedPeerCertificateChainSha256`（v4.38.0 起）、`verifyClientCertificate`（4.42.0 起）。

### Xray 的 tlsSettings

除上述常见字段外，Xray 文档还列出 `verifyPeerCertByName`、`rejectUnknownSni`、`minVersion` / `maxVersion`、`useSystemCA`、`enableSessionResumption`、`fingerprint`（默认 `chrome`）、`pinnedPeerCertSha256`、`curvePreferences`、`echServerKeys` / `echConfigList` 等。`allowInsecure` 已标为弃用。

客户端示例（占位符）：

```json
"streamSettings": {
  "network": "tcp",
  "security": "tls",
  "tlsSettings": {
    "serverName": "example.com",
    "alpn": ["h2", "http/1.1"]
  }
}
```

## 实际应用场景

- **VLESS / Trojan + TLS**：协议本身不加密，必须依赖 TLS。
- **WebSocket、gRPC、XHTTP 外层**：让传输方式对外表现为 HTTPS，并可交给反向代理处理。
- **ALPN 协商**：gRPC 需要 `h2`；Xray 文档提醒使用回落时把 `h2` 放在 `alpn` 首位。

## 适用客户端与版本要求

- **V2Fly（v2ray-core）**：`security` 设为 `tls`；证书固定需 v4.38.0 及以上。
- **Xray-core**：`security` 可选 `none`、`tls`、`reality`，字段见 Xray TLS 文档。
- **GUI 客户端**：v2rayN README 说明支持 Xray 与 sing-box 等核心；v2rayNG README 说明支持 Xray core 与 v2fly core。依赖 REALITY 或 uTLS 指纹的配置需要选用相应核心，界面字段以客户端官方说明为准。

当前版本见 [客户端版本查询](/tools/client-versions/)（核查日期 2026-12-02）。

## 技术限制

- **元数据仍然可见**：目标 IP、端口、连接时长、流量大小，以及未启用 ECH 时的 SNI，都不在 TLS 保护范围内。
- **依赖证书体系**：证书过期、域名不匹配、缺少中间证书都会导致握手失败。
- **依赖系统时间**：时间错误会让有效证书被判为无效。
- **指纹覆盖**：Xray 启用 `fingerprint` 后，`serverName`、`pinnedPeerCertSha256` 等部分选项会被 uTLS 覆盖。

## 安全注意事项

- 不要打开 `allowInsecure`。Xray 文档指出这可能遭受中间人攻击，并建议改用 `pinnedPeerCertSha256` 指定证书。
- 不要从连接失败的输出里直接复制证书哈希来做固定，因为无法确认那张证书是真的。
- 不熟悉时不要配置 `cipherSuites`，Xray 文档对此有明确提示。
- `masterKeyLog` 会把密钥写入文件，只应在调试时使用。
- 证书报错的排查步骤见 [TLS 故障排查](/troubleshooting/tls/)。

### 遇到证书错误时的检查顺序

1. **系统时间**：打开自动对时，时间错误会让有效证书被判为过期或尚未生效；
2. **serverName**：必须与证书上的域名一致，用 IP 连接时最容易漏填；
3. **ALPN**：保持服务方给出的值，不要随意删改；
4. **证书链**：需要服务方确认是否部署了完整证书链；
5. **网络环境**：公共 Wi-Fi 的认证页面、公司网络的流量检查设备都可能插入自己的证书，此时报错恰恰说明校验在正常工作。

作为用户，能做的是保持系统时间准确、使用订阅中原有的参数，并在证书报错时联系服务方，而不是关闭校验让连接“看起来正常”。

## 与相关技术的比较

| 对比项 | TLS | REALITY | 协议内加密（如 VMess） |
| --- | --- | --- | --- |
| 所属层 | 安全层 | 安全层（Xray） | 通信协议内部 |
| 提供方 | V2Fly、Xray 等 | 仅 Xray | 由协议决定 |
| 可组合传输 | 大多数传输 | RAW、XHTTP、gRPC | 任意 |

REALITY 的机制与配置见 [REALITY](/protocols/reality/)，基于 TLS 的流控见 [XTLS Vision](/protocols/xtls-vision/)。本站不对 TLS 与 REALITY 做安全性排名。总结而言，TLS安全机制的效果取决于证书校验是否完整开启，这一点比选择哪种传输更重要。

## 相关知识

- [协议百科总览](/protocols/)
- [TCP 与 UDP](/protocols/tcp-udp/)
- [WebSocket 传输](/protocols/websocket/)
- [gRPC 传输](/protocols/grpc/)
- [XHTTP 传输](/protocols/xhttp/)
- [Trojan](/protocols/trojan/)
- [VLESS](/protocols/vless/)
- [TLS 故障排查](/troubleshooting/tls/)
