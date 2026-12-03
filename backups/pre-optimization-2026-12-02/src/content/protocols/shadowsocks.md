---
title: "Shadowsocks协议：AEAD加密原理及与V2Ray的区别"
description: "Shadowsocks 是一种独立的加密代理协议，也是 V2Ray 支持的协议之一。本页依据 Shadowsocks 与 V2Fly 官方文档，讲解 AEAD 加密结构、V2Ray 支持的加密方式和 UDP 选项，并说明 V2Ray 和 Shadowsocks 的区别。"
h1: "Shadowsocks协议"
slug: "shadowsocks"
order: 4
navLabel: "Shadowsocks"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["Shadowsocks是什么", "Shadowsocks协议原理", "V2Ray和Shadowsocks区别", "Shadowsocks AEAD", "SS协议"]
references:
  - title: "Shadowsocks 官方网站"
    url: "https://shadowsocks.org/"
  - title: "Shadowsocks 文档 · AEAD ciphers"
    url: "https://shadowsocks.org/doc/aead.html"
  - title: "V2Fly 官方文档 · Shadowsocks"
    url: "https://www.v2fly.org/config/protocols/shadowsocks.html"
    note: "加密方式列表与版本说明，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · 首页"
    url: "https://www.v2fly.org/"
  - title: "RFC 768 · UDP"
    url: "https://www.rfc-editor.org/rfc/rfc768"
faq:
  - q: "V2Ray 和 Shadowsocks 是什么关系？"
    a: "V2Ray 是代理核心，Shadowsocks 是协议。V2Ray 内置了 Shadowsocks 协议的实现，所以能连接 Shadowsocks 节点；Shadowsocks 也有自己独立的服务端和客户端实现。"
  - q: "V2Ray 支持哪些 Shadowsocks 加密方式？"
    a: "V2Fly 文档列出的是 aes-256-gcm、aes-128-gcm、chacha20-poly1305（也写作 chacha20-ietf-poly1305）和 none（也写作 plain，4.27.0 起）。其他加密方式是否支持，以所用核心的官方文档为准。"
  - q: "Shadowsocks 节点能用 UDP 吗？"
    a: "协议支持 UDP 转发，但 V2Fly 的入站默认不开启（udp: false），需要服务端显式启用，客户端也要支持。"
  - q: "Shadowsocks 2022 能在 V2Ray 里用吗？"
    a: "本页查阅的 V2Fly Shadowsocks 文档没有提到 Shadowsocks 2022，本站无法确认，请以所用核心的官方文档和 Releases 页为准。"
---

## Shadowsocks 是什么

Shadowsocks 是一种开源的加密代理协议。它的官网把自己定位为快速的隧道代理，强调异步 I/O、可选加密算法和对移动网络的优化。它不依附于 V2Ray，有自己的协议文档和多种语言实现。

从五个层次看，Shadowsocks 属于“通信协议”层。要区分的是：**Shadowsocks 协议**和用来运行它的**程序**（如 shadowsocks-libev、shadowsocks-rust，或 V2Ray、Xray 这类多协议核心）不是一回事。

## Shadowsocks 协议原理

### 预共享密钥

Shadowsocks 不像 VMess 那样用 UUID，而是两端共享同一个密码（主密钥）和加密方式。服务端用这个密码解开客户端发来的数据，没有单独的握手往返。

### AEAD 加密结构

[Shadowsocks 文档](https://shadowsocks.org/doc/aead.html) 建议“尽可能使用 AEAD 加密”。AEAD 能同时提供机密性、完整性和真实性。它的基本结构是：

- **子密钥派生**：每个会话用随机 salt 加主密钥，通过 HKDF-SHA1 派生出子密钥；在同一主密钥下 salt 不能重复。
- **TCP**：数据流以 salt 开头，后面是一个个数据块，每块包含带认证标签的加密长度和加密载荷，单块载荷最大 16×1024−1 字节。
- **UDP**：每个包由 salt、加密载荷和标签组成，各包独立加密。

文档要求合规实现必须支持 ChaCha20-Poly1305，有 AES 硬件加速的设备推荐用 AES-GCM。

## V2Ray 中的 Shadowsocks

V2Fly 文档列出的加密方式（核查日期 2026-12-02）：

- `aes-256-gcm`、`aes-128-gcm`
- `chacha20-poly1305`（也写作 `chacha20-ietf-poly1305`）
- `none`（也写作 `plain`，V2Ray 4.27.0 起）：服务端不校验密码，文档建议配合 TLS 等安全传输使用

其他相关选项：

- `udp`：入站默认 `false`，需要时手动开启。
- `ivCheck`：4.37.0 起，用于 IV 重放检查，默认关闭，文档称未来版本计划默认开启。
- `packetEncoding`：UDP 映射方式，`Packet` 为端点无关映射（FullCone）。

最小出站示例（占位符）：

```json
{
  "protocol": "shadowsocks",
  "settings": {
    "servers": [{ "address": "example.com", "port": 8388,
      "method": "aes-128-gcm", "password": "<your-password>" }]
  }
}
```

## V2Ray 和 Shadowsocks 的区别

这两个经常被拿来比较，但它们不在同一层：

| 对比项 | V2Ray | Shadowsocks |
| --- | --- | --- |
| 本质 | 代理核心（平台） | 通信协议（及其独立实现） |
| 协议范围 | 同时支持 VMess、VLESS、Trojan、Shadowsocks 等 | 只有 Shadowsocks 本身 |
| 认证方式 | 因协议而异（VMess 用 UUID） | 预共享密码 |
| 传输与路由 | 内置多种传输和路由分流 | 协议本身不规定，常靠插件扩展 |
| 配置复杂度 | 较高 | 较低 |

再从使用者的角度看：如果你只需要连接单一的 Shadowsocks 节点，独立的 Shadowsocks 客户端就够用了；如果服务方同时提供多种协议的节点，或者你需要按域名分流，那么调用 V2Ray、Xray 等多协议核心的客户端会更方便。两者并不冲突，同一个 Shadowsocks 节点可以被这两类客户端识别，只要加密方式和参数受支持。

所以“V2Ray 好还是 Shadowsocks 好”这个问题本身就不太成立。更准确的问法是：你的客户端用什么核心，服务方提供哪种协议的节点。性能和抗干扰能力受部署方式影响很大，官方没有统一结论，本站也不给排名。

## 常见误区与使用注意

### “Shadowsocks 客户端”和“V2Ray 客户端”可以互换吗

不能简单互换。Shadowsocks 节点可以被支持该协议的多种客户端识别，包括调用 V2Ray 或 Xray 核心的 GUI 客户端；但 VMess、VLESS 节点不能被只支持 Shadowsocks 的客户端识别。导入前要看客户端支持的协议列表和订阅格式。

### 加密方式必须两端一致

Shadowsocks 没有协商加密方式的握手过程，两端的 `method` 和密码必须完全一致，否则服务端无法解密，表现为连接失败。旧订阅中如果出现本页列表以外的加密方式，所用核心不一定支持，请以官方文档为准。

### none 加密不等于“更快更好”

V2Fly 文档说明，`none` 方式下服务端不校验密码，因此建议配合 TLS 等安全传输使用。单独使用 none 等于把内容和凭据都暴露在传输路径上。

### 密码就是凭据

Shadowsocks 的安全性依赖预共享密码。密码泄露后，任何人都可以用它连接服务端或解读流量。不要在公开场合分享节点链接，也不要截图带有密码的配置界面。

### 关于插件和扩展

Shadowsocks 生态中有通过插件扩展传输方式的做法。不同实现对插件的支持差异较大，V2Ray 的 Shadowsocks 文档未涉及这部分。遇到带插件参数的节点时，请确认你的客户端是否支持。如果客户端不认识这些参数，节点可能能导入却无法连接，这时应查看客户端文档或联系服务方确认。

## 与机场选购的关系

不少机场同时提供 Shadowsocks 节点和其他协议节点，订阅格式也各不相同。按本站整理的 20 家品牌资料，目前没有任何品牌被确认支持 VMess，VLESS 只有历史样本或附条件记录。导入前请看 [兼容性总览](/compatibility/) 和 [客户端选择](/clients/selection/)，传输层基础见 [TCP 与 UDP](/protocols/tcp-udp/)。
