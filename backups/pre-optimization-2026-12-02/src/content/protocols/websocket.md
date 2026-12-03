---
title: "WebSocket传输详解：RFC 6455握手与V2Ray ws配置"
description: "WebSocket 是 V2Ray 常用的传输方式之一。本页依据 RFC 6455 和 V2Fly 文档，说明 WebSocket 的握手过程、它在代理分层中的位置、wsSettings 的 path、headers、maxEarlyData 等字段，以及搭配 TLS 和反向代理时要注意的问题。"
h1: "WebSocket传输"
slug: "websocket"
order: 6
navLabel: "WebSocket"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["WebSocket传输", "V2Ray WebSocket", "ws+tls", "WebSocket原理", "wsSettings"]
references:
  - title: "RFC 6455 · The WebSocket Protocol"
    url: "https://www.rfc-editor.org/rfc/rfc6455"
  - title: "V2Fly 官方文档 · WebSocket 传输"
    url: "https://www.v2fly.org/config/transport/websocket.html"
    note: "maxEarlyData 自 v4.37.0、earlyDataHeaderName 自 v4.39.0，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · 传输配置"
    url: "https://www.v2fly.org/config/transport.html"
  - title: "Project X 官方文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
faq:
  - q: "WebSocket 是协议还是传输方式？"
    a: "在代理语境里，WebSocket 是传输方式。VMess、VLESS、Trojan 这些通信协议可以跑在 WebSocket 上，WebSocket 再跑在 TCP（通常套 TLS）上。"
  - q: "ws 节点里的 path 填错会怎样？"
    a: "服务端或前置的反向代理通常按路径分发流量，路径不对时，请求会被当作普通网页请求处理或直接拒绝，表现为连不上。路径必须与服务端一致。"
  - q: "WebSocket 一定要配 TLS 吗？"
    a: "不是强制的，但不加 TLS 时，WebSocket 握手和帧内容都是明文可见的，只剩内层协议（如 VMess）的加密。像 VLESS、Trojan 这类本身不加密的协议，必须有 TLS。"
  - q: "WebSocket 会让速度变快吗？"
    a: "WebSocket 本身会增加握手和分帧开销，它的用处主要在于能经过 HTTP 反向代理或 CDN 转发。速度受线路和部署影响，官方没有给出统一结论。"
---

## WebSocket 是什么

WebSocket 是由 [RFC 6455](https://www.rfc-editor.org/rfc/rfc6455) 定义的双向通信协议。它先用一次 HTTP/1.1 请求完成“升级”握手，之后在同一条 TCP 连接上，以帧的形式双向收发数据。浏览器里的在线聊天、实时推送等功能，常用的就是它。

在代理的五个层次里，WebSocket 属于“传输方式”层。它不负责用户认证，也不负责加密，只是给上层协议提供一条能穿过 HTTP 基础设施的通道。

## RFC 6455 握手过程

### 客户端请求

客户端发送一个普通的 HTTP GET 请求，带上这几个关键头部：

- `Upgrade: websocket` 与 `Connection: Upgrade`：请求协议升级；
- `Sec-WebSocket-Key`：一个随机值，经 Base64 编码；
- `Sec-WebSocket-Version: 13`。

### 服务端响应

服务端同意升级时返回 `101 Switching Protocols`，并在 `Sec-WebSocket-Accept` 里给出由客户端 Key 推算出的值，证明它理解 WebSocket 协议。之后连接进入数据帧阶段。

### 数据帧与掩码

RFC 6455 规定，客户端发往服务端的帧必须做掩码处理，服务端发往客户端的帧不做掩码。掩码的目的是防止中间缓存设备被恶意构造的数据污染，它**不是加密**。要保密，还得依靠外层的 TLS（即 `wss://`）。

## V2Ray 中的 WebSocket 配置

V2Fly 文档中，WebSocket 传输写在 `streamSettings` 里，`network` 设为 `ws`，相关参数放在 `wsSettings`：

- `path`：WebSocket 使用的 HTTP 路径，默认 `/`；
- `headers`：自定义 HTTP 头部，例如 Host；
- `maxEarlyData`（v4.37.0 起）：早期数据的最大长度，用来减少建连耗时；数据按 Base64 编码附在路径后，因此服务端要按前缀匹配路径；
- `earlyDataHeaderName`（v4.39.0 起）：把早期数据改放在指定的 HTTP 头部里；
- `acceptProxyProtocol`（v4.27.1 起，仅入站）：接收 PROXY protocol 头。

文档还提到，`X-Forwarded-For` 头可以覆盖来源地址，并且优先级高于 PROXY protocol。以上版本信息核查日期为 2026-12-02（项目：v2fly/v2ray-core）。

客户端示例（占位符）：

```json
"streamSettings": {
  "network": "ws",
  "security": "tls",
  "tlsSettings": { "serverName": "example.com" },
  "wsSettings": {
    "path": "/<your-path>",
    "headers": { "Host": "example.com" }
  }
}
```

## 为什么常见 “协议 + WS + TLS” 组合

- **能交给 Web 服务器转发**：V2Fly 文档说明，WebSocket 连接可以由 Nginx 等 HTTP 服务器分流，也可以经由 VLESS 回落路径处理。这样一台服务器可以同时托管网站和代理入口。
- **对外表现为 HTTPS**：套上 [TLS](/protocols/tls/) 后，外部观察者主要能看到 TLS 握手中的元信息，例如 SNI。
- **代价**：多了 HTTP 升级握手和帧头开销。V2Fly 文档也提醒，它的早期数据实现与其他项目的兼容只在配置正确时成立，其他项目的客户端不一定能连上 V2Ray 服务端。

Xray 文档的传输列表里也有 `websocket`，并另外提供 `httpupgrade`、`xhttp` 等传输。不同核心之间的参数不一定通用，请以各自的文档为准。

## WebSocket 与其他传输方式的比较

V2Fly 和 Xray 都提供多种传输方式，WebSocket 只是其中之一。按底层和用途，可以粗略这样区分：

| 传输方式 | 底层 | 主要特点 |
| --- | --- | --- |
| TCP / RAW | TCP | 结构最简单，没有额外的 HTTP 层 |
| WebSocket | TCP | 先走 HTTP 升级，便于交给 Web 服务器或反向代理按路径转发 |
| gRPC | TCP（HTTP/2） | 基于 HTTP/2，可以多路复用 |
| mKCP | UDP | V2Ray 自己的基于 UDP 的可靠传输 |
| QUIC | UDP | 基于 UDP，自带加密 |

表格只描述结构差异，不代表性能排名。哪种传输更合适，要看服务端部署方式、中间网络环境和客户端支持情况，官方没有给出统一结论。

## 使用中的注意点

### 路径相当于“门牌号”

当服务器同时托管网站和代理时，反向代理通常靠 `path` 判断一个请求该交给网站还是交给代理核心。所以路径必须和服务端完全一致，也不宜公开分享。

### Host 头与 serverName

`headers` 里的 Host 和 TLS 的 `serverName` 通常指向同一个域名。两者不一致时，可能出现证书校验失败，或者被前置服务器转到错误的站点。

### 早期数据要两端一致

启用 `maxEarlyData` 后，早期数据会附在路径后面或放进指定头部。服务端如果没有按前缀匹配路径，或者头部名称不一致，就会连接失败。不确定时，保持订阅原样即可。

### 经过 CDN 时的信任问题

如果流量经过会终止 TLS 的中间服务（例如部分 CDN），中间服务能看到 TLS 层以内的内容。V2Fly 的 VMess 文档也专门提醒过，在这类情况下不要使用 none 或 zero 加密。

## 常见问题排查思路

1. 核对 `path` 是否与服务端完全一致，包括开头的斜杠；
2. 核对 TLS 的 `serverName` 和 Host 头部；
3. 如果中间经过反向代理，确认它正确转发了 `Upgrade` 头部。

作为普通用户，第三项通常由服务方负责。你能检查的主要是前两项，以及客户端日志中是否出现握手失败一类的提示。

## 与机场选购的关系

机场订阅里的节点可能标注 “ws” 或 “WebSocket”，但这只描述传输层，不说明内层用的是哪种协议。按本站整理的 20 家品牌资料，目前没有任何品牌被确认支持 VMess，VLESS 只有历史样本或附条件记录。请对照 [兼容性总览](/compatibility/) 和 [VMess 兼容性](/compatibility/vmess/) 判断，底层传输知识见 [TCP 与 UDP](/protocols/tcp-udp/)。
