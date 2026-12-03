---
title: "TLS基础知识：TLS 1.3握手、证书校验与REALITY"
description: "TLS 是 HTTPS 的安全层，也是 VLESS、Trojan 等代理协议依赖的加密基础。本页依据 RFC 8446 与 V2Fly、Xray 官方文档，讲解 TLS 1.3 握手、证书与 SNI、tlsSettings 关键字段、allowInsecure 的风险，以及 REALITY 的定位。"
h1: "TLS基础知识"
slug: "tls"
order: 7
navLabel: "TLS 基础"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["TLS基础知识", "TLS 1.3", "V2Ray TLS", "SNI", "allowInsecure", "REALITY"]
references:
  - title: "RFC 8446 · The Transport Layer Security (TLS) Protocol Version 1.3"
    url: "https://www.rfc-editor.org/rfc/rfc8446"
  - title: "V2Fly 官方文档 · 传输配置（tlsSettings）"
    url: "https://www.v2fly.org/config/transport.html"
    note: "字段与版本说明，核查日期 2026-12-02"
  - title: "Project X 官方文档 · 传输方式（security: tls / reality）"
    url: "https://xtls.github.io/config/transport.html"
  - title: "GitHub · XTLS/Xray-core"
    url: "https://github.com/XTLS/Xray-core"
faq:
  - q: "allowInsecure 可以随便打开吗？"
    a: "不建议。V2Fly 文档说明，allowInsecure 为 true 时客户端不再校验服务器证书。这会让中间人冒充服务器变得可行，TLS 的主要保护作用也就失效了。"
  - q: "TLS 和 VMess 自带的加密有什么不同？"
    a: "TLS 是通用的传输安全层，负责服务器身份认证和整条连接的加密；VMess 的加密属于协议内部。两者可以叠加，也可以只用其一，取决于协议的设计。"
  - q: "REALITY 是 TLS 吗？"
    a: "按 Xray 文档，REALITY 是 TLS 的一种修改形式，会借用目标站点的特征来伪装，只在 Xray 中提供，并且只能配合 RAW、XHTTP、gRPC 传输。V2Fly 文档没有这个选项。"
  - q: "为什么填了 IP 地址还要设置 serverName？"
    a: "证书是签给域名的。用 IP 连接时，客户端需要知道该用哪个域名来校验证书并发送 SNI，这就是 serverName 的作用。"
---

## TLS 是什么

TLS（Transport Layer Security，传输层安全）是互联网上最常用的加密协议，HTTPS 就是“HTTP + TLS”。它的当前版本 TLS 1.3 由 [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446) 定义。TLS 通常运行在 TCP 之上，主要提供三件事：

- **机密性**：第三方看不到传输的内容；
- **完整性**：内容被篡改时能被发现；
- **身份认证**：通过证书确认对方就是它声称的服务器。

在代理的五个层次里，TLS 属于“安全层”。VLESS 和 Trojan 的保密性基本全靠它，VMess 则可以选择是否再套一层 TLS。

## TLS 1.3 握手简述

RFC 8446 描述的完整握手大致是这样的：

1. **ClientHello**：客户端发送支持的密码套件、密钥共享参数，以及 SNI 等扩展；
2. **ServerHello**：服务端选定参数，返回自己的密钥共享参数，双方据此算出握手密钥；
3. **加密的服务端消息**：之后服务端发送的证书（Certificate）、证书签名（CertificateVerify）和 Finished 都已加密；
4. **客户端 Finished**：客户端校验证书链和签名，发送 Finished，之后进入应用数据阶段。

与早期版本相比，TLS 1.3 的完整握手只需要一个往返，并移除了一批旧的算法。RFC 8446 还定义了 0-RTT 早期数据，但规范中也说明这类数据没有重放保护。

### SNI 与证书

SNI（Server Name Indication）是 ClientHello 里的一个扩展，用来告诉服务器要访问哪个域名。在标准 TLS 1.3 中，SNI 仍以明文发送。证书则由 CA 签发并绑定域名，客户端用系统内置的根证书来校验整条证书链。

## V2Ray 中的 TLS 配置

V2Fly 文档说明，V2Ray 的 TLS 由 Go 语言标准库提供，支持 TLS 1.3，不支持 DTLS。设置项写在 `streamSettings.tlsSettings` 里：

- `serverName`：校验证书用的域名，用 IP 连接时尤其重要；
- `alpn`：默认 `["h2", "http/1.1"]`；
- `allowInsecure`：仅客户端，默认 `false`，设为 `true` 就会跳过证书校验；
- `certificates`：服务端证书列表，文档建议使用完整证书链（fullchain），且不支持带密码的私钥文件；
- `disableSystemRoot`（v4.18 起）、`pinnedPeerCertificateChainSha256`（v4.38.0 起）、`verifyClientCertificate`（v4.42.0 起）。

文档特别提醒：不要从连接失败的输出里直接拿证书哈希来做固定，因为你无法确认那个证书是真的。以上版本信息核查日期为 2026-12-02（项目：v2fly/v2ray-core）。

客户端示例（占位符）：

```json
"streamSettings": {
  "network": "tcp",
  "security": "tls",
  "tlsSettings": {
    "serverName": "example.com",
    "allowInsecure": false
  }
}
```

## REALITY：Xray 的另一种安全层

Xray 的传输文档列出的 `security` 选项有三个：`none`、`tls`、`reality`。按文档描述，REALITY 是 TLS 的修改形式，会借用某个目标站点的外观和握手特征来伪装流量，只支持 RAW、XHTTP、gRPC 三种传输，并可以搭配 XTLS Vision 流控。它是 Project X 的功能，V2Fly 不提供，客户端也必须使用支持它的核心。

Xray 文档对 REALITY 有正面评价，但这是项目方的表述。本站不对 TLS 与 REALITY 做安全性排名。

## 常见误区

### “有 TLS 就什么都看不到”

TLS 加密的是连接内容，但并不隐藏所有信息。在标准 TLS 1.3 中，SNI 以明文出现在 ClientHello 里，目标 IP 和端口、连接时长、流量大小等元数据也依然可见。TLS 保护的是“内容”和“对方身份”，而不是“正在连接”这件事。

### “证书报错点继续就行”

浏览器里的证书警告和代理客户端里的证书错误，本质上是一回事：客户端无法确认对方是真正的服务器。跳过校验就等于接受了中间人冒充的可能。正确做法是查明原因，例如服务器证书过期、域名不匹配或系统时间错误。

### “TLS 版本越新越安全，旧版本一律不能用”

TLS 1.3 移除了不少旧算法，设计上更简洁，但实际安全性还取决于实现、证书管理和配置是否正确。本站不对具体部署做安全判定，只建议使用核心默认的设置，不要随意关闭校验。

## 证书问题排查

1. **核对系统时间**：证书有有效期，系统时间错误会导致校验失败。
2. **核对 serverName**：它必须与证书上的域名一致，用 IP 连接时尤其容易填错。
3. **核对 ALPN**：服务端和中间的反向代理对 ALPN 有要求时，客户端的 `alpn` 设置要匹配。
4. **核对证书链**：服务端只提供叶子证书、缺少中间证书时，部分客户端会校验失败，这也是 V2Fly 文档建议使用 fullchain 的原因。

以上排查大多需要服务方配合。作为用户，你能做的是保持系统时间准确、使用订阅中原有的参数，并在证书报错时联系服务方，而不是自行关闭校验。

## 与机场选购的关系

TLS 配置大多由机场在订阅里写好，用户要注意的是：不要为了“能连上”而随手打开 `allowInsecure`。按本站整理的 20 家品牌资料，目前没有任何品牌被确认支持 VMess，VLESS 只有历史样本或附条件记录。依赖 REALITY 的节点还要求客户端使用 Xray 核心。详见 [兼容性总览](/compatibility/)、[VLESS 兼容性](/compatibility/vless/)，相关协议见 [Trojan](/protocols/trojan/)、[WebSocket](/protocols/websocket/)。
