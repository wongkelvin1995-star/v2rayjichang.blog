---
title: "V2Ray是什么：V2Ray核心、协议、客户端下载与使用入门（2026）"
description: "V2Ray 是 Project V 的开源代理核心。本页讲清 V2Ray 的定义、入站/出站/路由架构、VMess 与 VLESS 等协议，v2rayN、v2rayNG 官方下载与最新版本，以及 V2Ray 机场的协议和订阅怎么核对。"
h1: "V2Ray：定义、架构、客户端与使用入门"
path: "/v2ray/"
section: "v2ray"
order: 1
navLabel: "V2Ray 百科"
checkedDate: "2026-12-03"
updated: "2026-12-03"
primaryKeyword: "V2Ray"
secondaryKeywords: ["V2Ray是什么", "V2Ray怎么用", "V2Ray原理", "V2Ray架构", "V2Ray入站出站", "V2Ray路由"]
intent: "informational"
references:
  - title: "V2Fly 官方文档 · 首页"
    url: "https://www.v2fly.org/"
    note: "多入站/出站、路由、支持协议与传输方式的官方说明，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · 配置文件概述"
    url: "https://www.v2fly.org/config/overview.html"
    note: "顶层配置对象（log、dns、routing、inbounds、outbounds 等）"
  - title: "V2Fly 官方文档 · VLESS"
    url: "https://www.v2fly.org/config/protocols/vless.html"
    note: "页面标注 VLESS 已被弃用，核查日期 2026-12-02"
  - title: "GitHub · v2fly/v2ray-core"
    url: "https://github.com/v2fly/v2ray-core"
faq:
  - q: "V2Ray 是一个协议吗？"
    a: "不是。V2Ray 是 Project V 的代理核心程序，VMess、VLESS、Shadowsocks、Trojan 等才是它实现的通信协议。日常说的“V2Ray 节点”一般指能被 V2Ray 类核心使用的节点配置。"
  - q: "V2Ray 由哪几个模块组成？"
    a: "按 V2Fly 配置文档，主干是 inbounds（入站）、outbounds（出站）和 routing（路由），再加上 dns、transport、policy、stats、log 等辅助模块。入站收流量，路由做判断，出站负责发出。"
  - q: "v2rayN、v2rayNG 是 V2Ray 吗？"
    a: "不是。它们是第三方开发的图形界面客户端，负责导入订阅和管理节点，底层再调用某个代理核心。它们不属于 V2Fly 官方项目。"
  - q: "新手需要自己写 V2Ray 配置文件吗？"
    a: "通常不需要。多数人通过客户端导入服务方提供的订阅，由客户端生成配置。了解配置结构的价值在于出问题时能按模块排查。"
  - q: "没有路由规则时，流量会走哪个出站？"
    a: "V2Fly 配置文档说明，outbounds 数组中的第一个出站是主出站，当没有任何路由规则匹配时，流量会交给它处理。"
  - q: "V2Ray 和 VPN 是一回事吗？"
    a: "不是。V2Ray 是应用层代理核心，传统 VPN 通常在网络层转发 IP 包。两者的差异和各自适用场景见本站的 V2Ray VPN 专题。"
---

## V2Ray 一句话定义

**V2Ray 是 Project V 的开源代理核心程序**，由 V2Fly 社区维护（v2fly/v2ray-core，MIT 许可证）。它本身不是协议、不是客户端，也不附带服务器：VMess、VLESS、Shadowsocks、Trojan 是它实现的协议；v2rayN、v2rayNG 是调用核心的第三方图形客户端；能连上哪里，取决于你使用的节点。

| 你想做的事 | 先看这里 |
| --- | --- |
| 弄懂 V2Ray 是什么 | 本页

V2Ray 是 Project V 的核心程序。按 [V2Fly 官方文档](https://www.v2fly.org/) 的描述，它用于搭建专属的基础通信网络：一个 V2Ray 进程可以同时开启多个入站和出站协议，各自独立工作，再按配置把流量分配到不同的出口。GitHub 上 v2fly/v2ray-core 仓库的简介是“构建代理以绕过网络限制的平台”，核心以 MIT 协议开源。

所以，V2Ray 首先是一个“代理核心”，而不是一种协议，也不是某个带界面的客户端。它在整个使用链条中的位置，可以用下面的分层模型来理解：

| 层次 | 作用 | 典型例子 |
| --- | --- | --- |
| 代理核心 | 实际接收、判断、转发数据的程序 | V2Ray（v2fly/v2ray-core）、Xray（XTLS/Xray-core） |
| 通信协议 | 规定身份验证与请求格式 | VMess、VLESS、Shadowsocks、Trojan |
| 传输方式 | 数据在网络上用什么载体传递 | TCP、mKCP、WebSocket、gRPC、QUIC |
| 安全层 | 加密与证书校验 | TLS |
| 客户端 GUI | 导入订阅、切换节点的界面 | v2rayN、v2rayNG 等第三方客户端 |

“VMess + WebSocket + TLS”这样的说法，就是在协议、传输、安全层三层里各选一项。核心负责实现它们，客户端负责生成配置并启动核心。

本站是独立的第三方资料站，与 V2Ray、V2Fly、Project X 均无官方关系，本页技术内容整理自它们的公开文档。

## 发展背景

V2Ray 起源于 Project V，早期仓库位于 v2ray/v2ray-core，后来开发迁移到 V2Fly 社区维护的 v2fly/v2ray-core。之后又有 Xray-core 从 v2fly-core 分叉独立发展。完整时间线请看 [V2Ray 发展历史](/v2ray/history/)，整个生态的项目分工请看 [Project V 生态](/v2ray/project-v/)。

## 工作原理

### 入站、路由、出站

V2Fly 配置文档列出的顶层对象包括 log、api、dns、routing、policy、inbounds、outbounds、transport、stats、reverse 等。理解 V2Ray，抓住其中三块即可：

- **inbounds（入站）**：在本机或服务器上监听端口，接收流量。客户端侧常见 SOCKS、HTTP 入站，服务端侧则是 VMess、Trojan 等协议入站。
- **routing（路由）**：根据域名、IP、入站标签等条件，决定每条连接交给哪个出站。
- **outbounds（出站）**：把流量发往远端服务器，或直连（freedom）、丢弃（blackhole）。文档说明数组里第一个出站是主出站，没有规则命中时就走它。

### 传输与安全层

每个入站或出站都可以单独设置 streamSettings，选择传输方式（官方首页列出 TCP、mKCP、QUIC、gRPC、WebSocket）以及是否启用 TLS。也就是说，“用什么协议”和“协议跑在什么载体上”是两个独立的选择。

### 一条请求的完整路径

浏览器把请求交给本地 SOCKS 入站 → 路由模块匹配规则，选定出站 → 出站用 VMess 等协议封装，经 WebSocket、TLS 等发往服务器 → 服务器端核心解封后访问目标网站 → 响应按原路返回。下面是一个仅用于说明结构的客户端片段，所有值都是占位符：

```json
{
  "inbounds": [{ "port": 10808, "protocol": "socks" }],
  "outbounds": [{
    "protocol": "vmess",
    "settings": { "vnext": [{ "address": "example.com", "port": 443,
      "users": [{ "id": "<your-uuid>" }] }] },
    "streamSettings": { "network": "ws", "security": "tls" }
  }]
}
```

## 主要功能

- **多协议并存**：官方首页列出 Socks、HTTP、Shadowsocks、Trojan、VMess、VLESS。
- **灵活路由**：按域名、IP 等条件分流，配合 [GeoIP](/protocols/geoip/) 与 [GeoSite](/protocols/geosite/) 数据文件使用。
- **内置 DNS**：dns 模块可独立配置，未配置时使用系统 DNS，详见 [DNS](/protocols/dns/)。
- **流量伪装与负载均衡**：官方首页提到节点可以伪装成正常的 HTTPS 网站，并支持按探测策略和权重分配出口。
- **跨平台**：原生支持 Windows、macOS、Linux，移动端依靠第三方客户端。

## 实际应用场景

- **个人代理**：在电脑或手机上通过客户端调用核心，按规则分流国内外流量。
- **自建服务端**：在服务器上运行核心，提供 VMess、Trojan 等入站。
- **网关与路由器**：在 Linux 设备或路由器固件上运行核心，为局域网设备提供代理，相关内容见 [路由器下载](/download/router/)。
- **配合机场订阅**：多数用户并不手写配置，而是导入服务方订阅。订阅格式与客户端是否匹配，需要单独核对，见 [订阅格式](/subscription/formats/)。

### 新手常见误区

- **“装了 V2Ray 就能用”**：核心只是执行程序，本身不带任何服务器，需要有与之匹配的节点参数才能工作。
- **“客户端名字带 v2ray，就只能用 V2Ray 协议”**：v2rayN、v2rayNG 等名字源于早期生态，它们能调用哪些核心、识别哪些订阅格式，要看各自官方仓库的说明。
- **“支持 Clash 订阅就等于支持 V2Ray 客户端”**：订阅格式不同，不能互相推断。
- **“协议越新越好”**：协议是否适用取决于两端核心版本与服务方部署方式，官方文档并没有给出“哪个协议最好”的统一结论，先确认两端支持的功能一致更重要。

出问题时可以按层排查：先看客户端与核心是否正常运行，再看协议参数（UUID、密码）是否正确，接着看传输参数（路径、端口），最后检查安全层（证书、serverName）和系统时间。

## V2Ray 怎么用：三步入门

1. **准备节点**：自建服务端，或使用提供订阅的服务。注意很多机场只提供官方客户端，不提供可导入 v2rayN 的订阅，购买前先看 [兼容性查询](/compatibility/)。
2. **安装客户端**：Windows 用 [v2rayN](/clients/v2rayn/)，Android 用 [v2rayNG](/clients/v2rayng/)，iOS 用 [Shadowrocket](/clients/shadowrocket/) 等；只从 GitHub Releases 或 App Store 下载。
3. **导入并连接**：复制订阅链接或分享链接导入客户端，更新订阅、选择节点、开启系统代理或 TUN 模式。步骤见 [订阅导入](/guides/import/) 与 [TUN 模式](/guides/tun/)。

## V2Ray 机场：协议和订阅要分开核对



V2Ray 核心本身没有图形界面。桌面和移动端用户一般通过 [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/) 等第三方客户端使用，它们能调用哪些核心，以各自官方仓库说明为准。核心软件本身的版本、平台与运行方式见 [V2Ray Core](/core/v2ray/)。截至核查日期 2026-12-02，v2fly/v2ray-core 最新稳定版为 v5.53.0（发布于 2026-08-02）。

## 技术限制

- 核心只是执行程序，不附带任何服务器，必须有匹配的服务端或节点才能使用。
- 协议支持随项目变化：V2Fly 文档目前把 VLESS 标注为“已被弃用并且可能被移除”，并建议考虑 Trojan 作为替代（核查日期 2026-12-02）。详见 [VLESS](/protocols/vless/)。
- V2Ray 与 Xray 配置结构相近但并不完全通用，换核心时需要重新核对配置。

## 安全注意事项

- 核心和客户端只从官方 GitHub Releases 获取，V2Fly 为每个发布包提供 .dgst 摘要文件，可用于校验。
- 配置里的 UUID、密码等于账号凭据，不要截图外发；示例一律用占位符。
- 启用 TLS 时注意证书校验，不要随意关闭校验项。更多建议见 [安全专题](/security/)。

## 与相关技术的比较

- **V2Ray 与 VPN**：一个是应用层代理核心，一个通常工作在网络层，差异见 [V2Ray VPN](/v2ray/vpn/)。
- **V2Ray 与 Xray**：Xray-core 从 v2fly-core 分叉后独立演进，两者对比见 [V2Ray 与 Xray 对比](/compare/v2ray-xray/)。
- **V2Ray 与 Clash**：两者在订阅格式和配置方式上不同，见 [V2Ray 与 Clash 对比](/compare/v2ray-clash/)。

## 相关知识

- [V2Ray 发展历史](/v2ray/history/)
- [Project V 生态](/v2ray/project-v/)
- [V2Ray Core 核心软件](/core/v2ray/)
- [V2Fly 社区](/core/v2fly/)
- [Xray Core](/core/xray/)
- [协议百科](/protocols/)：[VMess](/protocols/vmess/)、[Trojan](/protocols/trojan/)、[WebSocket](/protocols/websocket/)、[TLS](/protocols/tls/)
- [新手指南](/guides/beginner/)

理解了“核心—协议—传输—安全层—客户端”这条分层链，再看任何 V2Ray 相关名词，先判断它属于哪一层，就不容易混淆。
