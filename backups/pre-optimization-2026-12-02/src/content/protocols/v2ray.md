---
title: "V2Ray是什么：工作原理、支持协议与新手入门指南"
description: "V2Ray 新手入门：分清代理核心、通信协议、传输方式、安全层和客户端 GUI 五个层次，讲清 V2Ray 的工作原理、支持哪些协议，以及它和 VPN 有什么不同。内容以 V2Fly 官方文档为依据。"
h1: "V2Ray是什么：核心、协议与客户端的关系"
slug: "v2ray"
order: 1
navLabel: "V2Ray 是什么"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["V2Ray是什么", "V2Ray原理", "V2Ray工作原理", "V2Ray支持协议", "V2Ray与VPN区别", "V2Ray入门", "V2Ray新手指南"]
references:
  - title: "V2Fly 官方文档 · 首页（Project V 介绍）"
    url: "https://www.v2fly.org/"
  - title: "V2Fly 官方文档 · 传输配置（streamSettings / tlsSettings）"
    url: "https://www.v2fly.org/config/transport.html"
  - title: "V2Fly 白话文教程"
    url: "https://guide.v2fly.org/"
  - title: "GitHub · v2fly/v2ray-core Releases"
    url: "https://github.com/v2fly/v2ray-core/releases"
    note: "v2fly/v2ray-core 最新 Release 标签为 v5.53.0，核查日期 2026-12-02；实际以官方 Releases 页为准"
  - title: "GitHub · XTLS/Xray-core"
    url: "https://github.com/XTLS/Xray-core"
  - title: "GitHub · 2dust/v2rayN"
    url: "https://github.com/2dust/v2rayN"
faq:
  - q: "V2Ray 是一个协议吗？"
    a: "不是。V2Ray 是 Project V 的代理核心程序。VMess、VLESS、Shadowsocks、Trojan 才是它支持的通信协议，日常说的“V2Ray 节点”通常指能被 V2Ray 类核心使用的节点。"
  - q: "v2rayN 和 V2Ray 是同一个东西吗？"
    a: "不是。v2rayN（Windows）和 v2rayNG（Android）是第三方开发的图形界面客户端，负责导入订阅、管理节点，底层再调用 V2Ray 或 Xray 等核心。它们不是 V2Fly 官方项目。"
  - q: "V2Ray 和 VPN 有什么区别？"
    a: "常见 VPN 在系统网络层建虚拟网卡，默认接管全部流量。V2Ray 是应用层代理，靠本地入站（SOCKS/HTTP）和路由规则决定哪些流量走代理。客户端的 TUN 模式也能接管全局，但两者的设计思路不同。"
  - q: "新手需要自己写 V2Ray 配置文件吗？"
    a: "一般不需要。用机场服务时，通常是在客户端里导入订阅链接，由客户端生成配置。理解配置结构的好处是出问题时更容易排查。"
---

## V2Ray 是什么

按 [V2Fly 官方文档](https://www.v2fly.org/) 的说法，V2Ray 是 Project V 的核心程序，是一个用来搭建专属网络通信的工具。一个 V2Ray 进程可以同时运行多个入站（inbound）和出站（outbound）协议，再按路由规则把流量分给不同的出站。

需要先说明：本站（V2RAY机场推荐）是独立的第三方资料站，和 V2Ray、V2Fly、Project X 没有官方关系。本页的技术内容整理自它们的公开文档。

## 五个层次：别把名字混为一谈

新手最常见的困惑，是把“V2Ray”同时当成软件、协议和客户端。按功能拆开，可以分成五层：

| 层次 | 作用 | 典型例子 |
| --- | --- | --- |
| 代理核心 | 实际收发、转发数据的程序 | V2Ray（v2fly/v2ray-core）、Xray（XTLS/Xray-core） |
| 通信协议 | 规定身份验证和请求格式 | VMess、VLESS、Shadowsocks、Trojan |
| 传输方式 | 数据在网络上用什么载体跑 | TCP、WebSocket、gRPC、mKCP、QUIC |
| 安全层 | 加密和证书校验 | TLS，Xray 另有 REALITY |
| 客户端 GUI | 导入订阅、切换节点的界面 | v2rayN、v2rayNG 等第三方客户端 |

“VMess + WebSocket + TLS”这类组合，指的就是协议、传输和安全层三层各选一种。核心负责实现它们，GUI 负责把配置交给核心。

## V2Ray 工作原理

### 入站、出站与路由

V2Ray 的配置有三块主干：

- **inbounds**：在本机监听，接收浏览器或系统发来的流量，常见的是 SOCKS 和 HTTP 入站。
- **outbounds**：把流量发往远端服务器（例如 VMess 出站），或者直连（freedom）、丢弃（blackhole）。
- **routing**：按域名、IP 和入站标签等条件，决定每条连接走哪个出站。

一个最小的客户端结构大致如下（仅示意，值都是占位符）：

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

### 数据流过程

浏览器把请求交给本地入站，核心按路由规则选定出站。出站用指定协议封装请求，经传输层和安全层发到服务器，服务器端核心解封后访问目标网站，再把响应原路送回。

## V2Ray 支持哪些协议

官方首页列出的协议有 Socks、HTTP、Shadowsocks、Trojan、VMess、VLESS。每种协议都可以搭配不同的传输方式，官方提到的有 TCP、mKCP、QUIC、gRPC、WebSocket 等。需要注意的是，V2Fly 文档目前把 VLESS 标注为“已被弃用并且可能被移除”，详见 [VLESS 协议](/protocols/vless/)（核查日期 2026-12-02）。

各协议的细节请看：[VMess](/protocols/vmess/)、[VLESS](/protocols/vless/)、[Shadowsocks](/protocols/shadowsocks/)、[Trojan](/protocols/trojan/)，传输与安全层请看 [WebSocket](/protocols/websocket/)、[TLS](/protocols/tls/) 和 [TCP 与 UDP](/protocols/tcp-udp/)。

## V2Ray 与 VPN 的区别

- **工作层级**：传统 VPN（如 IPsec、WireGuard）通常在系统里建虚拟网卡，在网络层转发 IP 包。V2Ray 本质上是应用层代理，程序把流量交给本地 SOCKS/HTTP 端口才会被处理。
- **分流能力**：V2Ray 自带路由模块，按规则分流是它的核心设计。VPN 也能做分流，但通常要靠客户端额外支持。
- **全局接管**：部分 GUI 客户端提供 TUN 模式，可以接管系统全局流量，这时使用体验接近 VPN，但底层仍然是代理核心在处理。

## V2Ray 与 Xray

Xray-core 的 README 说明，它的 v1.0.0 是从 v2fly-core 分叉出来的，之后加入了 XTLS、REALITY 等功能。两者配置结构相近，但不完全兼容，详见 [V2Ray 与 Xray 的区别](/protocols/v2ray-vs-xray/)。

## 版本信息

v2fly/v2ray-core 在 GitHub Releases 页显示的最新标签为 v5.53.0（项目：v2fly/v2ray-core，核查日期 2026-12-02）。后续更新请以官方 Releases 页为准。本站不提供核心或客户端的二次下载。

## 新手常见误区

### 误区一：“装了 V2Ray 就能用”

V2Ray 核心只是一个执行程序，本身不附带任何服务器。要正常使用，必须有可用的服务端节点，以及与之匹配的协议、传输和安全层参数。新手通常是通过 GUI 客户端导入服务方提供的订阅来获得这些参数，而不是自己手写。

### 误区二：“客户端名字里有 v2ray，就只能用 V2Ray 协议”

v2rayN、v2rayNG 等名字来源于早期的 V2Ray 生态，但它们是第三方客户端，能调用哪些核心、识别哪些订阅格式，要看各自官方仓库的说明。反过来，支持 Clash 订阅的服务也不等于能被 V2Ray 类客户端直接导入。

### 误区三：“协议越新越好”

协议的适用性取决于两端的核心、客户端版本和服务方的部署方式。官方文档会说明各项功能的引入版本和注意事项，但没有给出“哪个协议最好”的统一结论。与其追新，不如先确认两端支持的功能是否一致。

## 新手入门建议路径

1. **先建立分层概念**：读懂本页的五层表格，以后遇到新名词先判断它属于哪一层。
2. **再看具体协议**：从 [VMess](/protocols/vmess/) 和 [Trojan](/protocols/trojan/) 开始，比较“协议自带加密”和“依赖 TLS”两种思路。
3. **了解传输与安全层**：读 [WebSocket](/protocols/websocket/) 和 [TLS](/protocols/tls/)，理解为什么常见“协议 + WS + TLS”这样的组合。
4. **最后选客户端**：根据你的系统，去 [客户端专题](/clients/) 查看对应的官方仓库和使用说明，并参考 [新手指南](/guides/beginner/)。

遇到连不上的情况，可以按层排查：先看本地客户端和核心是否正常运行，再看协议参数（UUID、密码）是否正确，接着看传输参数（路径、端口），最后检查安全层（证书、serverName）和系统时间。

## 与机场选购的关系

很多机场的介绍里写着“支持 V2Ray”，但这通常只说明它用了某个能被 V2Ray 类核心识别的协议，不代表 v2rayN 等客户端都能直接导入。按本站目前整理的 20 家品牌资料，还没有任何一家被确认支持 VMess，VLESS 也只有历史样本或附条件记录。选购前建议先看 [协议兼容性总览](/compatibility/)，确认品牌的订阅格式和你的客户端对得上。
