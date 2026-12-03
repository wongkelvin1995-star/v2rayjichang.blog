---
title: "Trojan协议原理：TLS伪装设计及与VMess的区别"
description: "Trojan 是依赖 TLS 的代理协议，通过让流量看起来像普通 HTTPS 来降低被识别的概率。本页依据 Trojan 协议文档和 V2Fly 文档，讲解它的认证格式、回落机制、V2Ray 中的配置字段，以及 Trojan 与 VMess 的区别。"
h1: "Trojan协议"
slug: "trojan"
order: 5
navLabel: "Trojan 协议"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["Trojan是什么", "Trojan协议原理", "Trojan与VMess区别", "Trojan回落", "Trojan机场"]
references:
  - title: "Trojan 项目文档 · The Trojan Protocol"
    url: "https://trojan-gfw.github.io/trojan/protocol"
  - title: "V2Fly 官方文档 · Trojan"
    url: "https://www.v2fly.org/config/protocols/trojan.html"
    note: "回落完整支持自 v4.31.0 起，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · VMess"
    url: "https://www.v2fly.org/config/protocols/vmess.html"
  - title: "RFC 8446 · TLS 1.3"
    url: "https://www.rfc-editor.org/rfc/rfc8446"
faq:
  - q: "Trojan 可以不用 TLS 吗？"
    a: "按协议设计，Trojan 服务端监听的始终是 TLS 套接字，V2Fly 文档也说明 Trojan 应运行在正确配置的 TLS 隧道中。去掉 TLS 就失去了它的加密和伪装基础。"
  - q: "Trojan 和 VMess 哪个更好？"
    a: "两者设计思路不同：Trojan 把加密完全交给 TLS，VMess 自带加密，可以不套 TLS 单独使用。官方没有给出统一的优劣结论，要看客户端支持情况和服务方的部署方式。"
  - q: "Trojan 节点需要证书吗？"
    a: "需要。服务端要有有效的 TLS 证书，Trojan 协议文档提醒使用者自行确保证书有效。客户端不应开启 allowInsecure 跳过校验。"
  - q: "Trojan 密码泄露有什么影响？"
    a: "密码就是 Trojan 的身份凭据，泄露后别人可以用你的身份连接。请不要公开分享订阅链接或节点信息。"
---

## Trojan 是什么

Trojan 是一种代理协议，最早由 trojan-gfw 项目提出。它的核心思路是：**让代理流量本身就是一条标准的 TLS 连接**，在外部观察者看来与访问普通 HTTPS 网站相似。V2Ray 和 Xray 都内置了 Trojan 协议的实现。

从五个层次看，Trojan 属于“通信协议”层，但它在设计上强依赖 [TLS](/protocols/tls/) 安全层。V2Fly 文档明确指出，Trojan 被设计为在正确配置的加密 TLS 隧道中工作。

## Trojan 协议原理

### 认证格式

按 [Trojan 协议文档](https://trojan-gfw.github.io/trojan/protocol)，TLS 握手完成后，客户端发送的第一段数据依次是：

1. 密码的 SHA224 哈希，编码为 56 个十六进制字符；
2. CRLF；
3. 类似 SOCKS5 的请求：命令（CONNECT 或 UDP ASSOCIATE）、地址类型、目标地址、2 字节端口；
4. 再一个 CRLF，后面可以直接带上载荷。

首包可以携带载荷，文档提到这有助于避免基于长度的识别。

### 非 Trojan 流量的处理

如果哈希或请求格式不对，服务端会把它当作“其他协议”，将解密后的 TLS 流量转发给预设端点，默认是本机的 HTTP 服务。主动探测者因此看到的是一个普通 Web 服务器的行为。若 TLS 握手本身失败，服务端会像 HTTPS 服务器一样直接关闭连接。

## V2Ray 中的 Trojan

V2Fly 文档中的主要字段：

- 入站 `clients`：每个用户的 `password`（必填，任意字符串）、`email`、`level`；
- 入站 `fallbacks`：回落规则，字段为 `alpn`、`path`、`dest`、`xver`；
- 出站 `servers`：`address`、`port`、`password`；
- `packetEncoding`：UDP 映射方式。

V2Fly 文档说明，自 v4.31.0 起 V2Ray 的 Trojan 完整支持回落，配置方式与 VLESS 回落一致（核查日期 2026-12-02）。触发回落的条件包括：首包短于 58 字节、第 57 字节不是 `\r`，或认证失败。

最小出站示例（占位符）：

```json
{
  "protocol": "trojan",
  "settings": {
    "servers": [{ "address": "example.com", "port": 443,
      "password": "<your-password>" }]
  },
  "streamSettings": { "network": "tcp", "security": "tls",
    "tlsSettings": { "serverName": "example.com" } }
}
```

## Trojan 与 VMess 的区别

| 对比项 | Trojan | VMess |
| --- | --- | --- |
| 凭据 | 任意字符串密码（传输时为 SHA224 哈希） | UUID |
| 加密来源 | 完全依赖 TLS | 协议自带加密，可另外套 TLS |
| 是否必须 TLS | 按设计必须 | 不强制 |
| 时间同步 | 协议本身无此要求 | 两端 UTC 误差须在 90 秒内 |
| 回落 | 原生设计，V2Fly 中 v4.31.0 起完整支持 | 无同类回落字段 |
| 起源 | trojan-gfw 项目 | V2Ray 项目原生协议 |

从排障角度看，两者的差别也很明显：VMess 连不上时，要先查系统时间、UUID 和 alterId；Trojan 连不上时，要先查证书、serverName 和密码。从部署角度看，Trojan 需要服务端持有有效证书，VMess 在不套 TLS 时可以不需要证书，但套上 TLS 之后同样要处理证书问题。另外，Trojan 的回落机制让服务端在收到非 Trojan 流量时表现得像普通网站，这是它协议设计的一部分；VMess 没有同类的回落字段。

简单说，Trojan 把安全性押在 TLS 是否配置正确上，VMess 则在协议内部自己处理加密和认证。哪种更适合，取决于服务方怎么部署、你的客户端支持什么，本站不做性能或安全排名。VMess 的细节见 [VMess 协议](/protocols/vmess/)。

## 使用中的注意点

### 证书校验不能省

Trojan 的身份认证和保密性都建立在 TLS 之上。如果客户端为了“能连上”而开启 `allowInsecure`，就等于放弃校验服务器身份，Trojan 的设计前提也就不成立了。证书错误时，应该让服务方修复，而不是在客户端绕过。

### SNI 与 serverName

用 IP 地址连接时，必须正确填写 `serverName`，否则证书校验会失败。订阅里通常已经写好，手动修改前请先确认服务方的说明。

### 密码泄露的影响

与 VMess 的 UUID 一样，Trojan 的密码就是用户凭据。协议传输的是密码的 SHA224 哈希，但它被包在 TLS 内部，安全性仍然取决于 TLS 是否正确建立。

### UDP 支持

Trojan 协议格式中包含 UDP ASSOCIATE 命令，V2Fly 也提供 `packetEncoding` 选项来控制 UDP 映射。不过服务端是否放行 UDP、客户端是否处理 UDP，要分别确认。传输层基础见 [TCP 与 UDP](/protocols/tcp-udp/)。

## 常见连接问题排查

1. **TLS 握手失败**：检查 serverName、系统时间（证书有效期校验依赖时间）以及服务端证书是否过期。
2. **能握手但无法访问网站**：一个可能的原因是密码不对。认证失败的流量会被回落到 Web 服务，客户端看到的是网页响应而不是代理数据。
3. **偶发断流**：可能与线路或中间设备有关，Trojan 协议本身没有提供专门的诊断字段，需要结合客户端日志判断。建议记录出现问题的时间段和所用节点，再向服务方反馈，比单纯描述“连不上”更有助于定位原因。

## 与机场选购的关系

某个机场是否提供 Trojan 节点，要以品牌资料为准，不能凭宣传或品牌名推断。按本站整理的 20 家品牌数据，目前没有任何品牌被确认支持 VMess，VLESS 只有历史样本或附条件记录。导入前请看 [兼容性总览](/compatibility/)，客户端选择见 [客户端专题](/clients/)。
