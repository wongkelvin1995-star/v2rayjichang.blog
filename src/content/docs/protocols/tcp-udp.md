---
title: "TCP与UDP的区别：传输层基础与V2Ray中的UDP转发"
description: "TCP与UDP是代理流量最底层的两种传输层协议。本页依据 RFC 9293、RFC 768 与 V2Fly、Xray 文档，讲清两者在连接、可靠性、头部开销上的差异，以及 V2Ray 中 UDP 转发、FullCone 映射和基于 UDP 的传输方式。"
h1: "TCP与UDP：代理流量的传输层基础"
path: "/protocols/tcp-udp/"
section: "protocols"
order: 7
navLabel: "TCP 与 UDP"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "TCP与UDP"
secondaryKeywords: ["TCP UDP区别", "V2Ray UDP转发", "FullCone"]
intent: "informational"
references:
  - title: "RFC 9293 · Transmission Control Protocol (TCP)"
    url: "https://www.rfc-editor.org/rfc/rfc9293"
    note: "TCP 现行规范，取代 RFC 793"
  - title: "RFC 768 · User Datagram Protocol"
    url: "https://www.rfc-editor.org/rfc/rfc768"
  - title: "V2Fly 文档 · 传输配置"
    url: "https://www.v2fly.org/config/transport.html"
    note: "network 取值 tcp / kcp / ws / http / domainsocket / quic / grpc，核查日期 2026-12-02"
  - title: "V2Fly 文档 · Shadowsocks"
    url: "https://www.v2fly.org/config/protocols/shadowsocks.html"
    note: "入站 udp 默认 false；packetEncoding 的 None / Packet 模式，核查日期 2026-12-02"
  - title: "Xray 文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
    note: "传输方式列表，核查日期 2026-12-02"
faq:
  - q: "代理节点为什么要单独说明是否转发 UDP？"
    a: "很多代理协议默认只处理 TCP，UDP 需要服务端显式开启、客户端本地入站也能接收才行。例如 V2Fly 文档中 Shadowsocks 入站的 udp 字段默认为 false。语音通话、部分游戏和 DNS 查询会用到 UDP。"
  - q: "UDP 一定比 TCP 快吗？"
    a: "不一定。UDP 省去了握手和重传，头部也更小，但丢包时需要上层自己处理。实际体验取决于线路质量和应用本身，不能只凭传输层协议下结论。"
  - q: "FullCone 是什么意思？"
    a: "V2Fly 文档把 packetEncoding 设为 Packet 的模式描述为端点独立映射，也就是常说的 FullCone（NAT1）：同一本地端口发出的 UDP 对外映射保持一致，不随目标变化。默认的 None 模式按目标地址映射。"
  - q: "传输方式用 TCP，是不是就不能转发 UDP 流量？"
    a: "不是。传输方式描述的是客户端与服务端之间那条连接用什么承载，而用户的 UDP 数据包可以被封装进这条 TCP 连接里转发。能否转发 UDP 要看协议和服务端设置。"
  - q: "TCP 和 TLS 是什么关系？"
    a: "TLS 通常运行在 TCP 之上：TCP 负责可靠、有序地送达字节，TLS 负责加密和身份认证。代理里常说的 TCP + TLS 就是这种叠加。"
  - q: "浏览器设置了代理，游戏的 UDP 为什么没走代理？"
    a: "浏览器的 HTTP 代理设置只影响浏览器自身的 TCP 请求。其他程序的 UDP 流量要被交给代理核心，通常需要 SOCKS 入站开启 UDP，或使用客户端的 TUN 模式。"
---

## 技术定义与所属层级

TCP（传输控制协议）与 UDP（用户数据报协议）是 TCP/IP 体系中**传输层**的两个基础协议。TCP与UDP决定了数据以“可靠字节流”还是“独立数据报”的形式在两台主机之间传递。

在代理配置的分层里，它们位于最底部：VMess、VLESS、Trojan 等通信协议定义“说什么”，WebSocket、gRPC 等传输方式定义“怎么包装”，而包装后的数据最终都要交给 TCP 或 UDP 送出。理解这一层，是读懂 `network`、`udp` 开关和“是否转发 UDP”这类说明的前提。

## 发展背景

UDP 由 RFC 768 定义，规范篇幅很短，只规定了端口、长度和校验和。TCP 最早由 RFC 793 定义，几十年间陆续有补充规范，现行统一版本是 RFC 9293，它取代了 RFC 793。

代理软件出现后，最初的转发对象主要是 TCP 连接，例如网页和文件下载。随着语音、游戏和基于 QUIC 的应用增多，代理是否能转发 UDP、如何映射 UDP 端口，成为配置中单独出现的选项。V2Fly 文档中的 `packetEncoding`、Xray 文档中基于 UDP 的传输方式，都是这一需求的体现。

## 工作原理

### TCP：面向连接的可靠字节流

- **三次握手**：通信前用 SYN、SYN-ACK、ACK 建立连接，结束时再挥手关闭；
- **序列号与确认**：每个字节都有序号，接收方确认收到，丢失的数据会被重传；
- **流量控制与拥塞控制**：接收窗口防止发送方压垮接收方，拥塞控制在网络拥堵时降速；
- **字节流语义**：应用看到的是连续字节，没有消息边界；头部最少 20 字节。

### UDP：无连接的数据报

- **无握手**：直接发送，没有建立连接的往返；
- **不保证送达与顺序**：没有确认和重传；
- **保留消息边界**：每个数据报独立收发；
- **头部固定 8 字节**：源端口、目标端口、长度、校验和四个字段。

## 主要功能

| 对比项 | TCP | UDP |
| --- | --- | --- |
| 连接 | 三次握手 | 无连接 |
| 可靠性 | 确认、重传、按序交付 | 不保证 |
| 数据形态 | 字节流 | 独立数据报 |
| 最小头部 | 20 字节 | 8 字节 |
| 典型用途 | 网页、文件、TLS | DNS、语音、游戏、QUIC |

在代理里，TCP 承担了大多数传输方式的底座；UDP 一方面是用户需要被转发的流量类型，另一方面也是 mKCP、QUIC 一类传输方式的底层。

## 实际应用场景

### 传输方式的底层选择

V2Fly 文档列出的 `network` 取值为 `tcp`（默认）、`kcp`、`ws`、`http`、`domainsocket`、`quic`、`grpc`。其中 `ws`、`http`、`grpc` 运行在 TCP 之上，`kcp`（mKCP）和 `quic` 运行在 UDP 之上。Xray 文档的传输列表以 `raw` 为默认，另有 `xhttp`、`mkcp`、`grpc`、`websocket`、`httpupgrade` 等。

### UDP 转发设置

以 V2Fly 文档中的 Shadowsocks 为例：入站 `udp` 默认 `false`，需要时手动开启；`packetEncoding` 可选 `None`（按目标地址映射，默认）或 `Packet`（端点独立映射，即 FullCone）。服务端片段示例（占位符）：

```json
{
  "protocol": "shadowsocks",
  "port": 8388,
  "settings": {
    "method": "aes-128-gcm",
    "password": "<your-password>",
    "udp": true
  }
}
```

### 本地接收 UDP

客户端这一侧，UDP 能否进入代理核心取决于本地入站：SOCKS 入站需要支持 UDP，或者使用 GUI 客户端的 TUN 模式接管系统流量，详见 [TUN 模式指南](/guides/tun/)。

### 判断 UDP 是否真正经过代理

UDP 能否被代理，需要三个环节同时成立：第一，服务端的协议开启了 UDP 转发；第二，客户端本地入站能接收 UDP；第三，应用的流量确实被交给了代理核心。任何一环缺失，UDP 都会直接走本地网络或被丢弃。排查时可以先看客户端日志里是否出现目标端口为 53、443 之类的 UDP 连接记录，再确认所用模式是系统代理还是 TUN。系统代理通常只影响遵循代理设置的程序，而游戏、语音软件往往不读取这一设置，这也是“开了代理游戏却没走代理”的常见原因，相关说明见 [系统代理](/protocols/system-proxy/)。

### 端口与连接标识

无论 TCP 还是 UDP，操作系统都用“源地址、源端口、目标地址、目标端口、协议”五个要素区分一条通信。TCP 连接在握手后有明确的开始和结束，代理核心可以随连接关闭而释放资源；UDP 没有连接概念，核心只能为每个“源端口到目标”的映射设置超时，长时间没有数据就回收。这也是 UDP 映射方式（按目标映射还是端点独立映射）会影响部分游戏联机效果的原因。

## 适用客户端与版本要求

TCP 与 UDP 由操作系统协议栈实现，不存在“客户端是否支持 TCP”的问题。需要区分的是代理核心层面的选项：

- **V2Fly（v2ray-core）**：`network` 列表、Shadowsocks 的 `udp` 与 `packetEncoding` 均见 V2Fly 文档；
- **Xray-core**：传输列表见 Xray 文档；
- **GUI 客户端**：v2rayN 的 README 说明它支持 Xray 与 sing-box 等核心，v2rayNG 的 README 说明它支持 Xray core 与 v2fly core。UDP 相关开关在界面中的位置以各客户端官方说明为准。

当前各核心与客户端的稳定版本，可在 [客户端版本查询](/tools/client-versions/) 查看（数据核查日期 2026-12-02）。

## 技术限制

- **TCP 队头阻塞**：TCP 按序交付，前面一个包丢失，后续已到达的数据也要等待重传。当多个逻辑连接复用一条 TCP 连接（如基于 HTTP/2 的 gRPC 传输）时，一次丢包可能拖慢全部逻辑连接。
- **TCP 套 TCP**：用户的网页连接本身是 TCP，再被封装进 TCP 传输，外层重传会连带拖慢内层，丢包多的网络里更明显。
- **UDP 的网络环境差异**：部分网络对 UDP 的处理更严格，基于 UDP 的传输能否正常工作要看实际环境。
- **“延迟低”不等于“带宽高”**：客户端显示的延迟只是一次往返的耗时，不能换算成下载速度。

## 安全注意事项

TCP 与 UDP 本身都不加密。机密性和身份认证要靠上层：[TLS](/protocols/tls/) 运行在 TCP 上，QUIC 在 UDP 上自带加密，通信协议也可能有自己的加密。开启 UDP 转发后，DNS 等流量的走向也会改变，建议同时阅读 [DNS 设置](/protocols/dns/)，避免一部分查询绕过代理。公开分享配置时，端口、密码等字段请换成占位符。

## 与相关技术的比较

- **TCP 与 QUIC**：QUIC 跑在 UDP 上，在协议内部区分多条流，用来缓解 TCP 的队头阻塞，并内置加密。
- **TCP 与 mKCP**：mKCP 是 V2Ray 在 UDP 之上实现的可靠传输，自己处理重传与拥塞，具体参数与取舍见 V2Fly 文档的 mKCP 章节。
- **传输层与传输方式**：TCP/UDP 是操作系统的传输层；[WebSocket](/protocols/websocket/)、[gRPC](/protocols/grpc/)、[XHTTP](/protocols/xhttp/) 是建立在其上的“传输方式”，两者不是同一层的概念。

总结来说，TCP与UDP的差异决定了代理里“传输方式用什么承载”和“能否转发 UDP”这两个独立问题，排查时要分开看。

## 相关知识

- [协议百科总览](/protocols/)
- [WebSocket 传输](/protocols/websocket/)
- [gRPC 传输](/protocols/grpc/)
- [XHTTP 传输](/protocols/xhttp/)
- [TLS 安全机制](/protocols/tls/)
- [Shadowsocks](/protocols/shadowsocks/)
- [网络环境指南](/guides/network/)
- [连接超时排查](/troubleshooting/timeout/)
