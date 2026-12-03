---
title: "WebSocket传输详解：RFC 6455握手与V2Ray ws配置要点"
description: "WebSocket传输是 V2Ray 与 Xray 常见的传输方式之一。本页依据 RFC 6455 与 V2Fly、Xray 文档，说明握手过程、它在代理分层中的位置、path、headers、早期数据等字段，以及与 TLS、反向代理、HTTPUpgrade 搭配时的注意点。"
h1: "WebSocket传输：原理、配置与限制"
path: "/protocols/websocket/"
section: "protocols"
order: 8
navLabel: "WebSocket"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "WebSocket传输"
secondaryKeywords: ["V2Ray WebSocket", "ws+tls", "wsSettings"]
intent: "informational"
references:
  - title: "RFC 6455 · The WebSocket Protocol"
    url: "https://www.rfc-editor.org/rfc/rfc6455"
  - title: "V2Fly 文档 · WebSocket"
    url: "https://www.v2fly.org/config/transport/websocket.html"
    note: "acceptProxyProtocol 自 v4.27.1，maxEarlyData 自 v4.37.0，earlyDataHeaderName 自 v4.39.0，核查日期 2026-12-02"
  - title: "Xray 文档 · WebSocket"
    url: "https://xtls.github.io/config/transports/websocket.html"
    note: "path 中 ed 参数、heartbeatPeriod、建议改用 XHTTP 的提示，核查日期 2026-12-02"
  - title: "Xray 文档 · HTTPUpgrade"
    url: "https://xtls.github.io/config/transports/httpupgrade.html"
  - title: "sing-box 文档 · V2Ray Transport"
    url: "https://sing-box.sagernet.org/configuration/shared/v2ray-transport/"
    note: "与 Xray-core 早期数据互通的设置说明"
faq:
  - q: "WebSocket 是协议还是传输方式？"
    a: "在代理语境里，WebSocket 是传输方式。VMess、VLESS、Trojan 等通信协议可以跑在 WebSocket 上，WebSocket 再跑在 TCP（通常再套 TLS）上。"
  - q: "ws 节点里的 path 填错会怎样？"
    a: "服务端或前置的反向代理通常按路径分发请求，路径不一致时请求会被当作普通网页处理或直接拒绝，表现为连不上。路径必须与服务端完全一致。"
  - q: "WebSocket 一定要配 TLS 吗？"
    a: "协议上不强制，但不加 TLS 时握手和帧内容都以明文传输，RFC 6455 的掩码不是加密。VLESS、Trojan 这类本身不加密的协议必须依赖 TLS。"
  - q: "V2Fly 与 Xray 的 WebSocket 早期数据写法一样吗？"
    a: "不完全一样。V2Fly 用 maxEarlyData 与 earlyDataHeaderName 字段；Xray 文档的写法是在 path 中加 ed 参数，首包放在 Sec-WebSocket-Protocol 头里。跨核心互通要按两边文档分别配置。"
  - q: "WebSocket 能和 REALITY 一起用吗？"
    a: "不能。Xray 文档说明 REALITY 只支持与 RAW、XHTTP、gRPC 三种传输方式组合，WebSocket 需要搭配普通 TLS。"
  - q: "HTTPUpgrade 和 WebSocket 有什么区别？"
    a: "HTTPUpgrade 是 Xray 提供的传输，只做与 WebSocket 相同的 HTTP/1.1 升级握手，之后不再使用 WebSocket 分帧，文档称其效率更高。它同样可以被 CDN 和 Nginx 按 WebSocket 方式转发。"
---

## 技术定义与所属层级

WebSocket 是由 RFC 6455 定义的双向通信协议：先用一次 HTTP/1.1 请求完成“升级”握手，之后在同一条 TCP 连接上以帧的形式双向收发数据。浏览器里的实时推送、在线聊天常用它。

在代理分层中，WebSocket传输属于“传输方式”层。它不负责用户认证，也不负责加密，只是为 VMess、VLESS、Trojan 等通信协议提供一条能穿过 HTTP 基础设施的通道。下面是 TCP，上面常叠加 [TLS](/protocols/tls/)。

## 发展背景

WebSocket 最初为浏览器与服务器之间的实时通信设计。代理软件把它作为传输方式，看中的是它“长得像网页请求”：可以交给 Nginx 等 Web 服务器按路径分流，也能经过支持 WebSocket 的 CDN。V2Fly 在 v4 系列中陆续为它加入了 PROXY protocol 接收（v4.27.1）、早期数据（v4.37.0）、早期数据头部（v4.39.0）等选项。

在 V2Ray 早期的部署实践中，“通信协议 + WebSocket + TLS”是常见组合：外层看起来是一次标准的 HTTPS 访问，服务器上可以同时运行一个正常网站，代理入口只占用其中一条路径。这种组合的流行，主要源于它对现有 Web 基础设施的兼容，而不是传输效率。

Xray 后来又提供了 HTTPUpgrade（v1.8.9 版本说明中列为新增传输）和 XHTTP。Xray 当前的 WebSocket 文档建议改用 XHTTP，以避开“ALPN 为 http/1.1”这类流量特征，但并没有宣布移除 WebSocket。

## 工作原理

### 握手

客户端发送 HTTP GET 请求，带上 `Upgrade: websocket`、`Connection: Upgrade`、随机生成并经 Base64 编码的 `Sec-WebSocket-Key`，以及 `Sec-WebSocket-Version: 13`。服务端同意时返回 `101 Switching Protocols`，并在 `Sec-WebSocket-Accept` 中给出由客户端 Key 推算的值。

### 数据帧与掩码

握手后双方以帧传输数据。RFC 6455 规定客户端发往服务端的帧必须掩码，反方向不掩码。掩码用于防止中间缓存被恶意数据污染，**不是加密**，保密要靠外层 TLS（`wss://`）。

### 早期数据

为减少建连耗时，两个核心都支持把首包数据放进握手请求：V2Fly 用 `maxEarlyData` 把数据以 Base64 附在路径后，或用 `earlyDataHeaderName` 放进指定头部；Xray 则在 `path` 中加 `ed` 参数（如 `?ed=2560`），首包放在 `Sec-WebSocket-Protocol` 头里，文档建议值 2560、最大 8192。

## 主要功能

V2Fly 的 `wsSettings` 字段：`path`（默认 `/`）、`headers`、`maxEarlyData`、`earlyDataHeaderName`、`useBrowserForwarding`（v4.37.0 起）、`acceptProxyProtocol`（仅入站）。Xray 的 `wsSettings` 另有 `host` 与 `heartbeatPeriod`（定时发送 Ping 保活，默认不发送）。两者都会识别 `X-Forwarded-For` 来覆写来源地址，优先级高于 PROXY protocol。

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

以上为 V2Fly v4 格式；Xray 的写法以其文档为准。

## 实际应用场景

- **网站与代理共用一台服务器**：Nginx 按 `path` 把 WebSocket 请求转给代理核心，其他请求照常返回网页；也可以经由 VLESS 回落按路径分流。
- **经过 CDN 转发**：支持 WebSocket 的 CDN 可以转发这类连接。
- **浏览器转发**：V2Fly 的 `useBrowserForwarding` 与 Xray 的 Browser Dialer 可以让浏览器承担 TLS 连接。

### 反向代理转发的要点

当 WebSocket 请求先到达 Nginx、Caddy 一类的 Web 服务器，再被转发给代理核心时，有三处容易出错。第一，反向代理必须把 `Upgrade` 与 `Connection` 头部原样转发，否则握手停留在普通 HTTP 请求阶段，核心收不到升级请求。第二，转发规则要与 `path` 一致；启用 V2Fly 的路径式早期数据后，数据会附在路径后面，因此服务端需要按前缀而不是完全相等来匹配路径。第三，反向代理与核心之间通常走本机明文连接，TLS 在反向代理处终止，所以核心侧的 `security` 设置要和这一部署方式对应。

### 用户侧的排查顺序

普通用户拿到的是服务方下发的配置，能检查的范围有限，建议按以下顺序：

1. 核对 `path` 是否与订阅一致，包括开头的斜杠与问号后的参数；
2. 核对 TLS 的 `serverName` 与 Host 头部是否为同一域名；
3. 确认客户端所用核心与服务端匹配，例如 Xray 的 `ed` 写法与 V2Fly 的 `maxEarlyData` 写法不同；
4. 查看客户端日志中是否有握手失败、证书错误或 HTTP 状态码提示；
5. 以上都正常时，把脱敏后的日志交给服务方，由其检查反向代理与服务端。

更完整的步骤见 [连接异常排查](/troubleshooting/connection/)。

## 适用客户端与版本要求

- **V2Fly（v2ray-core）**：`network` 取值 `ws`；早期数据需 v4.37.0 及以上。
- **Xray-core**：传输列表中的 `websocket`，字段见 Xray 文档。
- **sing-box**：文档列出的 V2Ray 传输包含 WebSocket；与 Xray-core 互通早期数据时，需把 `early_data_header_name` 设为 `Sec-WebSocket-Protocol`，并与服务端一致。
- **GUI 客户端**：v2rayN README 说明支持 Xray 与 sing-box 等核心，v2rayNG README 说明支持 Xray core 与 v2fly core。

当前版本见 [客户端版本查询](/tools/client-versions/)（核查日期 2026-12-02）。

## 技术限制

- 多了一次 HTTP 升级握手和帧头开销，传输效率不是它的长处。
- V2Fly 文档提醒：它的早期数据实现与其他项目兼容的前提是配置正确，其他项目的客户端不一定能连上 V2Ray 服务端。
- 不能与 REALITY 组合（Xray 文档）。
- 每个代理连接都要单独完成一次升级握手，短连接很多时，握手开销会比较明显；启用早期数据可以减少一部分等待，但需要两端配置一致。
- 中间的反向代理或 CDN 往往对空闲连接设有超时，长时间无数据的连接可能被断开，Xray 的 `heartbeatPeriod` 就是为此提供的保活选项。
- Xray 文档指出其存在 ALPN 为 http/1.1 的流量特征，并建议改用 [XHTTP](/protocols/xhttp/)。

## 安全注意事项

- `path` 相当于入口的“门牌号”，不要公开分享；示例中请用占位符。
- Host 头与 TLS 的 `serverName` 通常应指向同一域名，不一致时可能证书校验失败或被转到错误站点。
- 经过会终止 TLS 的中间服务（例如部分 CDN）时，该服务能看到 TLS 以内的内容，内层协议不要使用无加密模式。
- 不要为了连上而关闭证书校验，原因见 [TLS 安全机制](/protocols/tls/)。

## 与相关技术的比较

| 传输方式 | 底层 | 结构特点 |
| --- | --- | --- |
| RAW / TCP | TCP | 没有额外 HTTP 层 |
| WebSocket | TCP | HTTP/1.1 升级后分帧，便于反向代理按路径转发 |
| HTTPUpgrade | TCP | 只做升级握手，不用 WebSocket 分帧（Xray） |
| gRPC | TCP（HTTP/2） | 基于 HTTP/2，多路复用 |
| XHTTP | HTTP/1.1、H2、H3 | 上下行可分离，多种模式（Xray） |

表格只描述结构，不代表速度排名。gRPC 详见 [gRPC 传输](/protocols/grpc/)。总之，WebSocket传输的价值在于兼容 HTTP 基础设施，而非性能。

## 相关知识

- [协议百科总览](/protocols/)
- [TCP 与 UDP](/protocols/tcp-udp/)
- [TLS 安全机制](/protocols/tls/)
- [gRPC 传输](/protocols/grpc/)
- [XHTTP 传输](/protocols/xhttp/)
- [VLESS](/protocols/vless/)
- [TLS 故障排查](/troubleshooting/tls/)
- [兼容性查询中心](/compatibility/)
