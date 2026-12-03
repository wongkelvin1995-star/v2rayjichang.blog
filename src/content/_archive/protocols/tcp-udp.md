---
title: "TCP与UDP的区别：传输层基础与代理中的UDP转发"
description: "TCP 和 UDP 是代理流量底层的两种传输层协议。本页依据 RFC 9293、RFC 768 和 V2Fly 文档，讲清两者在连接、可靠性、头部开销上的差异，以及 V2Ray 中 UDP 转发、FullCone 映射和基于 UDP 的传输方式。"
h1: "TCP与UDP"
slug: "tcp-udp"
order: 8
navLabel: "TCP 与 UDP"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["TCP与UDP区别", "TCP UDP", "UDP转发", "V2Ray UDP", "FullCone"]
references:
  - title: "RFC 9293 · Transmission Control Protocol (TCP)"
    url: "https://www.rfc-editor.org/rfc/rfc9293"
    note: "取代 RFC 793"
  - title: "RFC 793 · Transmission Control Protocol（历史版本）"
    url: "https://www.rfc-editor.org/rfc/rfc793"
  - title: "RFC 768 · User Datagram Protocol"
    url: "https://www.rfc-editor.org/rfc/rfc768"
  - title: "V2Fly 官方文档 · 传输配置"
    url: "https://www.v2fly.org/config/transport.html"
  - title: "V2Fly 官方文档 · Shadowsocks（udp / packetEncoding）"
    url: "https://www.v2fly.org/config/protocols/shadowsocks.html"
faq:
  - q: "代理节点为什么要单独说明是否支持 UDP？"
    a: "很多代理协议默认只转发 TCP，UDP 需要服务端显式开启、客户端也支持才行。例如 V2Fly 的 Shadowsocks 入站默认 udp 为 false。语音通话、部分游戏和 DNS 查询会用到 UDP。"
  - q: "UDP 比 TCP 快吗？"
    a: "UDP 少了握手和重传机制，头部也更小，但这不等于实际体验一定更快。丢包时 TCP 会重传，UDP 要靠上层自己处理。实际速度取决于线路和应用，不能一概而论。"
  - q: "FullCone 是什么意思？"
    a: "V2Fly 文档把 packetEncoding 设为 Packet 的模式称为端点无关映射，也就是 FullCone（NAT1）：同一个本地端口发出的 UDP，对外映射保持一致，不随目标变化。默认模式与目标地址和端口有关。"
  - q: "TCP 和 TLS 是什么关系？"
    a: "TLS 通常运行在 TCP 之上：TCP 负责可靠送达，TLS 负责加密和认证。代理里常见的 “TCP + TLS” 就是这种叠加。"
---

## 为什么要懂 TCP 与 UDP

所有代理流量最终都要交给传输层送出去。你在配置里看到的 `network: tcp`、Shadowsocks 的 `udp` 开关、节点说明里的 “支持 UDP”，都和这一层有关。在五个层次里，TCP 和 UDP 是“传输方式”的底座：WebSocket、gRPC 建立在 TCP 上，mKCP 和 QUIC 则建立在 UDP 上。

## TCP：面向连接的可靠传输

TCP 最初由 RFC 793 定义，现行规范是 [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)。它的主要特点：

- **面向连接**：通信前先用三次握手（SYN、SYN-ACK、ACK）建立连接，结束时再做挥手；
- **可靠有序**：用序列号和确认号保证数据按顺序到达，丢失的数据会重传；
- **流量控制与拥塞控制**：通过接收窗口避免把对方塞满，并在网络拥堵时降低发送速度；
- **字节流**：应用看到的是连续的字节流，没有消息边界。

可靠性的代价是建连要多一个往返，头部最少 20 字节，丢包时还可能出现队头阻塞。

## UDP：无连接的数据报

UDP 由 [RFC 768](https://www.rfc-editor.org/rfc/rfc768) 定义，规范非常短。它的特点：

- **无连接**：不握手，直接发送；
- **不保证送达和顺序**：没有确认，也没有重传；
- **保留消息边界**：每个数据报独立收发；
- **头部固定 8 字节**：只有源端口、目标端口、长度和校验和四个字段。

DNS 查询、实时语音视频和很多在线游戏都用 UDP，因为偶尔丢一个包比等待重传更能接受。

## 对比一览

| 对比项 | TCP | UDP |
| --- | --- | --- |
| 连接 | 需要三次握手 | 无连接 |
| 可靠性 | 确认、重传、按序交付 | 不保证 |
| 数据形态 | 字节流 | 独立数据报 |
| 最小头部 | 20 字节 | 8 字节 |
| 典型用途 | 网页、文件传输、TLS | DNS、语音、游戏 |

## 代理中的 TCP 与 UDP

### 传输方式的底层选择

V2Fly 文档列出的 `network` 取值有 `tcp`（默认）、`kcp`、`ws`、`http`、`domainsocket`、`quic`、`grpc`。其中 `ws`、`http`、`grpc` 运行在 TCP 上，`kcp`（mKCP）和 `quic` 运行在 UDP 上。注意，“传输方式用 TCP”和“能不能转发 UDP 流量”是两回事：不少协议可以把用户的 UDP 包封装进 TCP 连接里转发。

### UDP 转发设置

以 V2Fly 文档为例：

- Shadowsocks 入站的 `udp` 默认是 `false`，需要时手动开启；
- Shadowsocks 和 Trojan 都提供 `packetEncoding` 选项：`None` 是默认的地址和端口相关映射，`Packet` 是端点无关映射（FullCone）。

服务端示例片段（占位符）：

```json
{
  "protocol": "shadowsocks",
  "port": 8388,
  "settings": { "method": "aes-128-gcm",
    "password": "<your-password>", "udp": true }
}
```

客户端能否处理 UDP，还取决于本地入站。例如 SOCKS 入站要开启 UDP 支持，或者使用 GUI 客户端的 TUN 模式。具体选项以所用客户端的官方说明为准。

## 常见误区

### “延迟低就等于速度快”

客户端里显示的延迟，通常只反映一次连接或一次请求往返所需的时间。它和带宽是两个不同的指标：延迟低的线路，带宽不一定高；反之亦然。不能用延迟数值换算出下载速度。

### “用 UDP 传输就不会被限速”

传输层用 TCP 还是 UDP，与网络运营方是否对某类流量做限制没有必然关系。某些网络环境对 UDP 的处理反而更严格。基于 UDP 的传输方式能否正常工作，要看实际网络环境，官方没有给出统一结论。

### “节点支持 UDP，所有应用就都能走 UDP”

UDP 能否走代理，要同时满足三个条件：服务端开启了 UDP 转发；客户端本地入站支持 UDP；应用的流量确实被交给了代理。比如浏览器只设置了 HTTP 代理时，UDP 流量根本不会经过代理核心。

### “TCP 套 TCP 没有代价”

很多代理传输本身跑在 TCP 上，用户访问网页又是 TCP 连接，这就形成了 TCP 套 TCP。外层连接丢包重传时，内层连接也会被一起拖慢，在丢包较多的网络中，这种叠加效应会更明显。这是结构上的特性，并不意味着某种传输方式一定不好，只是排查卡顿时值得考虑。

## TCP 上的队头阻塞与多路复用

TCP 保证按序交付，前一个包丢了，后面已经到达的数据也要等它重传完成才能交给应用，这就是队头阻塞。当多个逻辑连接共用一条 TCP 连接时（例如基于 HTTP/2 的 gRPC 传输），一个丢包可能拖慢所有逻辑连接。QUIC 这类基于 UDP 的设计在传输层内部区分了多条流，用来缓解这个问题。这只是结构上的差异，实际表现仍取决于网络状况。

## 与机场选购的关系

如果你需要语音通话或游戏，应确认机场的节点和你的客户端都支持 UDP 转发，这类信息要以服务方的说明为准。按本站整理的 20 家品牌资料，目前没有任何品牌被确认支持 VMess，VLESS 只有历史样本或附条件记录。请结合 [兼容性总览](/compatibility/) 与 [网络环境指南](/guides/network/) 判断，相关传输见 [WebSocket](/protocols/websocket/)、[TLS](/protocols/tls/)。
