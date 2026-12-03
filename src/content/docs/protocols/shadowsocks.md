---
title: "Shadowsocks协议详解：AEAD加密、SS2022与V2Ray实现"
description: "Shadowsocks协议是独立的开源加密代理协议，也被 V2Ray、Xray、sing-box 等核心实现。本页依据 Shadowsocks 官方文档与各核心文档，讲解 AEAD 加密结构、Shadowsocks 2022（SIP022）的改进、加密方式支持差异和使用注意事项。"
h1: "Shadowsocks协议：AEAD原理、2022版本与核心支持"
path: "/protocols/shadowsocks/"
section: "protocols"
order: 4
navLabel: "Shadowsocks"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "Shadowsocks协议"
secondaryKeywords: ["Shadowsocks是什么", "Shadowsocks 2022", "SS AEAD加密", "V2Ray和Shadowsocks区别"]
intent: "informational"
references:
  - title: "Shadowsocks 文档 · AEAD ciphers"
    url: "https://shadowsocks.org/doc/aead.html"
    note: "AEAD 结构、HKDF-SHA1 子密钥、单块载荷上限，核查日期 2026-12-02"
  - title: "Shadowsocks 文档 · SIP022（Shadowsocks 2022）"
    url: "https://shadowsocks.org/doc/sip022.html"
    note: "2022 加密方式、BLAKE3 密钥派生、30 秒时间窗口与重放防护，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · Shadowsocks"
    url: "https://www.v2fly.org/config/protocols/shadowsocks.html"
    note: "加密方式列表、udp、ivCheck、packetEncoding，核查日期 2026-12-02"
  - title: "Project X 官方文档 · Shadowsocks 出站"
    url: "https://xtls.github.io/config/outbounds/shadowsocks.html"
    note: "2022-blake3 系列加密方式与密钥长度，核查日期 2026-12-02"
  - title: "sing-box 官方文档 · Shadowsocks 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/shadowsocks/"
faq:
  - q: "V2Ray 和 Shadowsocks 是什么关系？"
    a: "V2Ray 是多协议代理核心，Shadowsocks 是协议。V2Ray 内置了 Shadowsocks 协议实现，所以能连接 Shadowsocks 节点；Shadowsocks 也有自己独立的服务端和客户端实现。"
  - q: "Shadowsocks 2022 和以前的 AEAD 有什么区别？"
    a: "按 SIP022 规范，2022 版用 BLAKE3 取代 HKDF-SHA1 派生会话子密钥，要求使用固定长度的 base64 密钥而不是普通密码，并在包头加入时间戳，时间差超过 30 秒的消息按重放处理，服务端还要记录 salt 防止重放。"
  - q: "V2Ray 能用 Shadowsocks 2022 节点吗？"
    a: "本页查阅的 V2Fly Shadowsocks 文档列出的是 aes-256-gcm、aes-128-gcm、chacha20-poly1305 和 none，没有 2022 系列。Xray 与 sing-box 的官方文档则列出了 2022-blake3 系列加密方式。使用 2022 节点时请选择文档中明确列出该方式的核心。"
  - q: "Shadowsocks 2022 的密码怎么填？"
    a: "2022 系列使用预共享密钥：2022-blake3-aes-128-gcm 需要 16 字节，aes-256-gcm 与 chacha20-poly1305 需要 32 字节，均以 base64 编码。Xray 文档建议用 openssl rand -base64 加对应长度生成。节点密钥由服务方提供，不要自行改动。"
  - q: "Shadowsocks 节点能用 UDP 吗？"
    a: "协议支持 UDP 转发，但 V2Fly 入站默认不开启（udp 为 false），需要服务端显式启用，客户端也要支持。"
  - q: "加密方式 none 可以用吗？"
    a: "V2Fly 文档说明 none（也写作 plain）从 4.27.0 起可用，此时服务端不校验密码，文档建议配合 TLS 等安全传输使用。单独使用 none 会让内容和凭据暴露在传输路径上。"
---

## 技术定义与所属层级

Shadowsocks协议是一种开源的加密代理协议，客户端与服务端共享同一个密钥和加密方式，直接用它加密每条连接的数据。它不依附于 V2Ray，有自己的协议文档和多种语言实现。

从分层看，Shadowsocks 属于“代理协议”层。需要区分**协议**与**程序**：shadowsocks-rust 等是独立实现，V2Ray、Xray、sing-box 是同时实现多种协议的核心，它们都可以处理 Shadowsocks 节点，但支持的加密方式不完全相同。

## 发展背景

Shadowsocks 的加密方式经历了几代演进。官方文档目前把加密方式分为 Stream、AEAD 等类别，AEAD 文档明确建议“尽可能使用 AEAD 加密”。随后社区通过 SIP022 规范提出 Shadowsocks 2022，对密钥派生、重放防护和包头格式做了较大调整。

各核心的跟进程度不同：V2Fly 文档列出的仍是 AEAD 方式；Xray 文档把 2022-blake3 系列列为推荐；sing-box 文档同时列出 2022 系列、AEAD 系列，并把 Stream 方式归入 “Legacy encryption methods”（均核查于 2026-12-02）。

## 工作原理

### AEAD 结构

按 [AEAD 文档](https://shadowsocks.org/doc/aead.html)：

- **子密钥派生**：每个会话用随机 salt 和主密钥，通过 HKDF-SHA1 派生子密钥；同一主密钥下 salt 不能重复。
- **TCP**：数据流以 salt 开头，后接若干数据块，每块包含加密的长度字段与标签、加密载荷与标签；单块载荷最大 16×1024−1 字节。
- **UDP**：每个包由 salt、加密载荷和标签组成，各包独立加密。

文档要求合规实现必须支持 ChaCha20-Poly1305，有 AES 硬件加速的设备还应实现 AES-GCM。

### Shadowsocks 2022（SIP022）

按 [SIP022 规范](https://shadowsocks.org/doc/sip022.html)：

- **加密方式**：必选 `2022-blake3-aes-128-gcm`、`2022-blake3-aes-256-gcm`；ChaCha 系列为可选，面向没有 AES 硬件加速的设备。
- **密钥**：用户提供固定长度、base64 编码的预共享密钥（AES-128 为 16 字节，AES-256 为 32 字节），规范禁止从密码派生密钥。
- **子密钥派生**：用 BLAKE3 的密钥派生模式取代旧版的 HKDF-SHA1。
- **重放防护**：包头带 8 字节 Unix 时间戳，时间差超过 30 秒的消息必须按重放处理；TCP 服务端保存 60 秒内的 salt 用于比对，UDP 使用滑动窗口过滤。
- **填充**：请求必须携带初始载荷或填充，填充最长 900 字节。

## 主要功能

V2Fly 文档中的 Shadowsocks 选项：

- `method`：`aes-256-gcm`、`aes-128-gcm`、`chacha20-poly1305`（也写作 `chacha20-ietf-poly1305`）、`none`（也写作 `plain`，4.27.0 起）。
- `udp`：入站默认 `false`。
- `ivCheck`：4.37.0 起，用于增加部分 IV 重放攻击的难度，默认关闭。
- `packetEncoding`：入站选项，`Packet` 为端点无关映射（FullCone）。

最小出站示例（占位符）：

```json
{
  "protocol": "shadowsocks",
  "settings": {
    "servers": [{
      "address": "example.com",
      "port": 8388,
      "method": "aes-128-gcm",
      "password": "<your-password>"
    }]
  }
}
```

### 不同核心的字段差异

同一个 Shadowsocks 节点在不同核心中的写法略有差别。例如 V2Fly 的 `ivCheck` 和 `packetEncoding` 是它自己的扩展选项；Xray 文档说明 2022 系列的密钥长度由加密方式决定，并提到其 Go 实现内部总是使用 32 字节密钥；sing-box 的字段命名又有所不同。迁移配置时，应按目标核心的文档逐项对照，而不是直接复制。

## 实际应用场景

- **单一协议节点**：只需连接 Shadowsocks 节点时，独立实现或多协议客户端都可以使用。
- **多协议订阅**：服务方同时提供多种协议时，调用 Xray、sing-box 等核心的客户端更方便，订阅格式差异见 [订阅格式](/subscription/formats/)。
- **路由器与透明代理**：在路由器上运行代理插件时，也会遇到 Shadowsocks 节点，插件对加密方式的支持以其项目文档为准，相关资料见 [路由器下载](/download/router/)。

## 适用客户端与版本要求

- **v2ray-core**：支持上文所列 AEAD 方式与 none，最新稳定版 v5.53.0（GitHub Releases，核查日期 2026-12-02）；文档未列出 2022 系列。
- **Xray-core**：文档列出 2022-blake3-aes-128-gcm、2022-blake3-aes-256-gcm、2022-blake3-chacha20-poly1305，以及 aes-gcm、chacha20-poly1305、xchacha20-poly1305，最新稳定版 v26.11.9（核查日期 2026-12-02）。
- **sing-box**：文档列出 2022 系列、AEAD 系列与旧式加密方式，最新稳定版 v1.14.7（核查日期 2026-12-02）。
- **v2rayN / v2rayNG**：README 写明分别支持 Xray、sing-box 等核心和 Xray、v2fly 核心；2022 节点需要选择列出该加密方式的核心，见 [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)。

## 技术限制

- **没有加密方式协商**：两端 `method` 和密码必须完全一致，否则服务端无法解密。
- **核心支持不一致**：同一个节点能在 Xray 中使用，不代表能在 V2Fly 核心中使用，2022 系列尤其如此。
- **2022 版依赖时间**：30 秒时间窗口意味着设备时间偏差过大会被当作重放拒绝。
- **插件参数**：生态中有通过插件扩展传输的做法，V2Fly 文档未涉及，带插件参数的节点要确认客户端是否支持。

## 安全注意事项

- 优先使用 AEAD 或 2022 系列，旧式 Stream 加密在 sing-box 文档中已归为 Legacy。
- `none` 方式下服务端不校验密码，只应配合 TLS 等安全传输使用。
- 密码或预共享密钥就是凭据，泄露后他人可以连接服务端，不要分享节点链接或配置截图，参见 [节点安全](/security/nodes/)。

## 常见连接问题排查

### 加密方式不受支持

导入节点后提示无法解析或直接失败时，先看节点的 `method`。如果是 2022-blake3 系列，而客户端当前使用的核心文档没有列出这类方式，就需要换用列出它的核心。旧订阅里出现本页没有提到的加密方式时，同样以所用核心的文档为准。

### 密码或密钥格式错误

2022 系列要求 base64 编码的固定长度密钥，长度不对会直接报错。普通 AEAD 方式的密码可以是任意字符串，但两端必须完全一致，多一个空格也会导致服务端无法解密。

### 时间偏差

使用 2022 系列时，设备时间与服务端相差超过 30 秒，请求会被当作重放拒绝。开启系统自动对时后再测试。

### UDP 不通

服务端入站默认不开启 UDP，需要服务方启用；客户端侧也要确认没有关闭 UDP 转发。更多步骤见 [连接故障排查](/troubleshooting/connection/)。

## 与相关技术的比较

V2Ray 与 Shadowsocks 不在同一层：前者是同时支持 VMess、VLESS、Trojan、Shadowsocks 的核心，后者是单一协议。与 [VMess](/protocols/vmess/) 相比，Shadowsocks 用预共享密钥而非 UUID；与 [Trojan](/protocols/trojan/) 相比，它自带加密，不依赖 TLS。核心层面的差异见 [V2Ray 与 Xray 对比](/compare/v2ray-xray/)。

## 相关知识

- [VMess 协议](/protocols/vmess/)
- [Trojan 协议](/protocols/trojan/)
- [TCP 与 UDP](/protocols/tcp-udp/)
- [sing-box 兼容性](/compatibility/sing-box/)
- [Clash 兼容性](/compatibility/clash/)
- [兼容性查询中心](/compatibility/)

小结：使用Shadowsocks协议时，先看节点的加密方式，再确认所用核心是否在文档中列出该方式。各品牌提供哪些节点，以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。
