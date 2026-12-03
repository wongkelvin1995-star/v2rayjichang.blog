---
title: "Trojan协议原理：TLS伪装设计、回落机制与配置要点"
description: "Trojan协议是依托 TLS 的代理协议，设计目标是让代理连接在外部看来接近普通 HTTPS。本页依据 Trojan 协议文档以及 V2Fly、Xray、sing-box 官方文档，讲解认证格式、回落机制、配置字段、安全注意事项和与其他协议的差异。"
h1: "Trojan协议：原理、回落机制与使用要点"
path: "/protocols/trojan/"
section: "protocols"
order: 3
navLabel: "Trojan"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "Trojan协议"
secondaryKeywords: ["Trojan是什么", "Trojan回落", "Trojan证书", "Trojan与VMess区别"]
intent: "informational"
references:
  - title: "Trojan 项目文档 · The Trojan Protocol"
    url: "https://trojan-gfw.github.io/trojan/protocol"
    note: "请求格式、SHA224 认证、非 Trojan 流量处理，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · Trojan"
    url: "https://www.v2fly.org/config/protocols/trojan.html"
    note: "v4.31.0 起完整支持回落、回落触发条件、packetEncoding，核查日期 2026-12-02"
  - title: "Project X 官方文档 · Trojan 出站"
    url: "https://xtls.github.io/config/outbounds/trojan.html"
    note: "Trojan 需配合 TLS 等传输安全使用，核查日期 2026-12-02"
  - title: "sing-box 官方文档 · Trojan 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/trojan/"
faq:
  - q: "Trojan 可以不用 TLS 吗？"
    a: "按协议设计，Trojan 服务端监听 TLS 连接；V2Fly 文档说明 Trojan 被设计在正确配置的 TLS 隧道中工作，Xray 文档也要求配合 TLS 等传输安全使用，只在可信网络中的私有地址场景例外。"
  - q: "Trojan 节点需要证书吗？"
    a: "需要。Trojan 协议文档提醒运营者自行提供有效证书，伪装效果依赖于此。客户端不应开启 allowInsecure 跳过校验。"
  - q: "为什么 Trojan 能握手却打不开网页？"
    a: "一种常见原因是密码不对。认证失败的流量会被当作其他协议转发到回落端点，通常是 Web 服务，客户端收到的是网页响应而不是代理数据。"
  - q: "Trojan 支持 UDP 吗？"
    a: "协议格式包含 UDP ASSOCIATE 命令和 UDP 包格式；V2Fly 提供 packetEncoding 选项控制 UDP 映射。服务端是否放行 UDP、客户端是否处理 UDP 需要分别确认。"
  - q: "Trojan 密码泄露有什么影响？"
    a: "密码就是 Trojan 的身份凭据，泄露后他人可以以你的身份连接。传输中虽然是 SHA224 哈希，但仍不应公开分享订阅链接或节点配置。"
---

## 技术定义与所属层级

Trojan协议是一种代理协议，最早由 trojan-gfw 项目提出。它的核心思路是让代理连接本身就是一条真实的 TLS 连接，在外部观察者看来与访问普通 HTTPS 网站相近（见 [Trojan 协议文档](https://trojan-gfw.github.io/trojan/protocol)）。

从分层看，Trojan 属于“代理协议”层，但它在设计上强依赖 [TLS](/protocols/tls/) 安全层：认证和数据都在 TLS 内部完成，协议本身不另做加密。

## 发展背景

Trojan 起源于独立的 trojan-gfw 项目，后来 V2Ray（V2Fly）、Xray、sing-box 等多协议核心都在官方文档中提供了 Trojan 配置。V2Fly 文档说明，自 v4.31.0 起其 Trojan 实现完整支持与 VLESS 相同的回落配置（核查日期 2026-12-02）。V2Fly 在 VLESS 文档中还建议把 Trojan 作为 VLESS 的替代选择，背景见 [VLESS 协议](/protocols/vless/)。

## 工作原理

### 认证格式

按 Trojan 协议文档，客户端先完成真实的 TLS 握手，然后发送：

1. 密码的 SHA224 哈希，编码为 56 个十六进制字符；
2. CRLF；
3. 类似 SOCKS5 的请求：命令（CONNECT 或 UDP ASSOCIATE）、地址类型（IPv4、域名、IPv6）、目标地址、2 字节端口；
4. 第二个 CRLF，之后是载荷。

首包可以直接携带载荷，文档说明这样有助于避免基于长度特征的识别，也能减少包数量。

### 非 Trojan 流量的处理

服务端检查首包的哈希和请求结构，任何一项不符合时，把连接视为“其他协议”，将解密后的流量转发到预设端点，默认是本机的 HTTP 服务。主动探测者因此看到的是一台普通 Web 服务器。TLS 握手本身失败时，服务端像 HTTPS 服务器一样关闭连接。

### V2Fly 中的回落触发条件

V2Fly 文档列出的触发条件：首包短于 58 字节、第 57 字节不是 `\r`（Trojan 没有协议版本字段，因此用这一位置判断），或认证失败。

## 主要功能

V2Fly 文档中的主要字段：

- 入站 `clients`：`password`（必填，任意字符串）、`email`、`level`；
- 入站 `fallbacks`：`alpn`、`path`、`dest`、`xver`；
- 入站 `packetEncoding`：默认 `None`；设为 `Packet` 时 UDP 使用端点无关映射（FullCone）；
- 出站 `servers`：`address`、`port`、`password`。

最小出站示例（占位符）：

```json
{
  "protocol": "trojan",
  "settings": {
    "servers": [{
      "address": "example.com",
      "port": 443,
      "password": "<your-password>"
    }]
  },
  "streamSettings": {
    "network": "tcp",
    "security": "tls",
    "tlsSettings": { "serverName": "example.com" }
  }
}
```

## 实际应用场景

- **Trojan + TCP + TLS**：协议原始设计的形态，服务端 443 端口同时承担代理和网站回落。
- **Trojan + WebSocket / gRPC + TLS**：在多协议核心中可以换用其他传输，参数以对应核心的传输文档为准，参见 [WebSocket](/protocols/websocket/) 与 [gRPC](/protocols/grpc/)。
- **订阅导入**：Trojan 节点通常以分享链接形式出现在订阅中，格式差异见 [订阅格式](/subscription/formats/)。

## 适用客户端与版本要求

- **v2ray-core**：官方文档提供 Trojan 入站和出站，完整回落需 v4.31.0 以上；最新稳定版 v5.53.0（GitHub Releases，核查日期 2026-12-02）。
- **Xray-core**：官方文档提供 Trojan 出站，最新稳定版 v26.11.9（核查日期 2026-12-02）。
- **sing-box**：官方文档提供 Trojan 出站，字段包括 `password`、`tls`、`transport`、`multiplex`。
- **v2rayN / v2rayNG**：README 写明分别支持 Xray、sing-box 等核心和 Xray、v2fly 核心，Trojan 能力以所选核心文档为准，见 [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)。

## 部署与使用要点

### 证书与域名

Trojan 服务端需要一个有效证书，协议文档把提供有效证书列为运营者的责任，伪装效果依赖于此。因此 Trojan 节点通常绑定一个域名，客户端连接时的 serverName 也应填写这个域名。

### 回落端点

回落端点通常是一个真实可访问的网站。这样当探测者或认证失败的客户端连入时，得到的是正常网页，而不是异常断开。V2Fly 中回落可以按 `alpn` 和 `path` 分流到不同的 `dest`，并用 `xver` 传递 PROXY protocol 头。

### 密码管理

V2Fly 文档中的密码可以是任意字符串，多用户时每个用户一个密码，并可用 `email` 区分。更换密码后，旧订阅需要同步更新，否则会被当作非 Trojan 流量回落。

## 技术限制

- **离不开 TLS**：证书、SNI、系统时间任何一项出问题，连接都会失败。
- **无版本字段**：协议没有版本号，扩展能力有限，各实现在传输、UDP 处理上的附加功能并不统一。
- **时序特征**：TLS 只能隐藏内容，不能隐藏连接的时序和流量模式，协议文档并未声称能消除这些特征。

## 安全注意事项

- **证书校验不能省**：开启 `allowInsecure` 等于放弃校验服务器身份，Trojan 的安全前提随之失效。证书错误应由服务方修复，参见 [TLS 故障排查](/troubleshooting/tls/)。
- **serverName 要正确**：用 IP 连接时必须填写正确的 `serverName`，否则证书校验失败。
- **密码即凭据**：不要公开分享节点链接或配置截图，参见 [节点安全](/security/nodes/)。

## 常见连接问题排查

### TLS 握手失败

先检查 serverName 是否与证书一致，再检查设备系统时间，因为证书有效期校验依赖时间；最后确认服务端证书没有过期。这几项都属于 TLS 层的问题，与 Trojan 密码无关。

### 能握手但无法访问网站

一个常见原因是密码不对。按协议设计，认证失败的流量会被回落到 Web 服务，客户端收到的是网页响应而不是代理数据，所以日志里可能看不到明确的“认证失败”。核对订阅中的密码是否被改动过。

### UDP 应用无法使用

协议本身包含 UDP 格式，但服务端是否放行、客户端是否启用 UDP 转发要分别确认。游戏、语音等依赖 UDP 的应用出现问题时，可以先从这一项排查，传输层基础见 [TCP 与 UDP](/protocols/tcp-udp/)。

### 偶发断流

可能与线路或中间设备有关。Trojan 协议没有专门的诊断字段，需要结合客户端日志判断。记录出现问题的时间段和所用节点再向服务方反馈，比单纯描述“连不上”更有助于定位原因。更多步骤见 [连接故障排查](/troubleshooting/connection/)。

## 与相关技术的比较

| 对比项 | Trojan | VMess | VLESS |
| --- | --- | --- | --- |
| 凭据 | 任意字符串密码（传输时为 SHA224 哈希） | UUID | UUID |
| 加密来源 | 完全依赖 TLS | 协议自带加密 | 依赖外层安全层 |
| 时间同步要求 | 协议本身无 | 有 | 协议本身无 |
| 回落 | 原生设计 | 无同类字段 | 支持 |

三者的详细取舍不在本页展开，VMess 与 VLESS 的对照见 [VMess 与 VLESS 对比](/compare/vmess-vless/)。

## 相关知识

- [TLS](/protocols/tls/)
- [VMess 协议](/protocols/vmess/)
- [VLESS 协议](/protocols/vless/)
- [Shadowsocks 协议](/protocols/shadowsocks/)
- [连接故障排查](/troubleshooting/connection/)
- [兼容性查询中心](/compatibility/)

小结：Trojan协议把安全性建立在正确配置的 TLS 之上，使用时重点检查证书、serverName 和密码。具体机场是否提供 Trojan 节点，以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。
