---
title: "XHTTP传输详解：从SplitHTTP演进的Xray传输方式"
description: "XHTTP传输是 Xray 基于 HTTP 的传输方式，由 SplitHTTP 升级而来，支持上下行分离与 packet-up、stream-up、stream-one 等模式。本页依据 Xray 版本说明与官方讨论帖，讲清发展脉络、工作原理、XMUX、extra 字段，并简述 HTTPUpgrade。"
h1: "XHTTP传输：Xray 的 HTTP 分离式传输"
path: "/protocols/xhttp/"
section: "protocols"
order: 10
navLabel: "XHTTP"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "XHTTP传输"
secondaryKeywords: ["SplitHTTP", "Xray XHTTP", "HTTPUpgrade"]
intent: "informational"
references:
  - title: "XTLS/Xray-core Discussion #4113 · XHTTP: Beyond REALITY"
    url: "https://github.com/XTLS/Xray-core/discussions/4113"
    note: "Xray 文档的 XHTTP 页面指向此讨论帖；模式、XMUX、extra 说明，核查日期 2026-12-02"
  - title: "Xray-core v24.10.31 版本说明"
    url: "https://github.com/XTLS/Xray-core/releases/tag/v24.10.31"
    note: "#3955 将 SplitHTTP 升级为 XHTTP；提到 SplitHTTP 首版为 v1.8.16"
  - title: "Xray-core v24.11.11 版本说明"
    url: "https://github.com/XTLS/Xray-core/releases/tag/v24.11.11"
    note: "stream-up 模式；GUI 可正式改名为 XHTTP；建议 H2、gRPC 迁移至 XHTTP"
  - title: "Xray 文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
    note: "REALITY 仅与 RAW、XHTTP、gRPC 组合"
  - title: "Xray 文档 · HTTPUpgrade"
    url: "https://xtls.github.io/config/transports/httpupgrade.html"
  - title: "Xray-core v1.8.9 版本说明"
    url: "https://github.com/XTLS/Xray-core/releases/tag/v1.8.9"
    note: "新增 HTTPUpgrade 传输方式"
faq:
  - q: "XHTTP 和 SplitHTTP 是什么关系？"
    a: "XHTTP 由 SplitHTTP 升级而来。按 Xray 版本说明，SplitHTTP 首版出现在 v1.8.16；v24.10.31 通过 #3955 将其升级为 XHTTP，实现真正的上下行分离；v24.11.11 的说明称 GUI 可以正式把 SplitHTTP 更名为 XHTTP。"
  - q: "V2Fly（v2ray-core）能用 XHTTP 吗？"
    a: "XHTTP 是 Xray 的传输方式。V2Fly 文档列出的 network 取值为 tcp、kcp、ws、http、domainsocket、quic、grpc，其中没有 XHTTP，因此需要使用 Xray 核心的客户端。"
  - q: "mode 选哪个？"
    a: "默认 auto 即可：按讨论帖说明，客户端在 TLS H2 下用 stream-up，REALITY 下用 stream-one，其余情况用 packet-up；服务端默认接受三种模式。若服务方指定了模式，以服务方为准。"
  - q: "XHTTP 能和 REALITY 一起用吗？"
    a: "可以。Xray 文档说明 REALITY 只支持与 RAW、XHTTP、gRPC 组合使用。"
  - q: "XHTTP 节点可以再开 Mux 吗？"
    a: "讨论帖说明使用 XHTTP 时不应启用 mux.cool，复用由 XHTTP 自身的 XMUX 参数控制。"
  - q: "HTTPUpgrade 和 XHTTP 是一回事吗？"
    a: "不是。HTTPUpgrade 只模拟 WebSocket 的 HTTP/1.1 升级握手，之后直接传数据；XHTTP 用普通 HTTP 请求承载数据，可分离上下行并使用 H2、H3。Xray 的 HTTPUpgrade 文档也建议改用 XHTTP。"
---

## 技术定义与所属层级

XHTTP传输是 Xray 提供的一种基于 HTTP 的“传输方式”：它用普通的 HTTP 请求与响应承载代理数据，可以经过 HTTP 中间设备和 CDN，并支持把上行与下行拆到不同的请求甚至不同的连接上。官方讨论帖用“分包上行、流式下行”概括其默认思路。

它位于通信协议（通常是 [VLESS](/protocols/vless/)）之下、TLS 或 REALITY 与 TCP/UDP 之上。与 WebSocket、gRPC 同属一层，但只在 Xray 中提供。

## 发展背景

XHTTP 的前身是 SplitHTTP。根据讨论帖 #4113，SplitHTTP 于 2024 年由社区开发者依据 RPRX 的设计实现；v24.10.31 的版本说明提到，v1.8.16 的第一版 SplitHTTP 只做了逻辑拆分，而没有实际拆分。

- **v24.9.30**：版本说明预告下个版本将把 SplitHTTP 和 HTTP 合并为 XHTTP；
- **v24.10.31**：#3955 正式将 SplitHTTP 升级为 XHTTP，实现真正的上下行分离；同版还解除了 REALITY 对 SplitHTTP 的限制（#3816）；
- **v24.11.11**：新增 stream-up 模式，称其旨在取代 H2 / gRPC over REALITY，并正式建议现有 H2、gRPC 迁移至 XHTTP；同时说明 GUI 可以正式把 SplitHTTP 更名为 XHTTP。

讨论帖 “XHTTP: Beyond REALITY” 发布于 2024 年 12 月，Xray 文档的 XHTTP 页面直接指向它作为说明。

## 工作原理

XHTTP 有四种 `mode`：

- **packet-up**：上行拆成带序号的多个 POST 请求，路径中包含会话标识与序号；下行用一个 GET 流式返回。兼容性最广，也是 H3 下的默认模式。
- **stream-up**：上行为一个持续的流式 POST，下行单独返回。讨论帖提到，配合 gRPC 头部伪装，H2 stream-up 可以经过 Cloudflare（需在其面板启用 gRPC）。
- **stream-one**：一个双向 POST 同时承载上下行。
- **auto**（默认）：客户端在 TLS H2 下选 stream-up，REALITY 下选 stream-one，其他情况选 packet-up；服务端默认三种都接受。

### 为什么要拆分上下行

WebSocket 与 gRPC 都把上行和下行放在同一条长连接里，外部看到的是一条持续双向通信的连接。XHTTP 的思路是让流量更接近普通网页访问：上行以多个短请求或一个上传请求发出，下行以一个持续的响应返回，必要时上下行还可以走不同的地址与连接。这样做的另一个目的，是让只支持普通 HTTP 请求、不支持 WebSocket 升级的中间设备和 CDN 也能转发。代价是实现更复杂：服务端要按会话标识把同一个代理连接的多个请求重新拼起来，packet-up 模式下还要依靠序号恢复上行数据的顺序。

### 一次连接的大致过程

以默认的 packet-up 为例：客户端先为本次代理连接生成会话标识，发起 GET 请求等待下行数据；需要发送数据时，把数据切成块，以带序号的 POST 请求依次发出；服务端按会话标识找到对应的下行响应，把数据写回。连接结束后，会话被清理。stream-up 与 stream-one 则减少了请求数量，用流式请求换取更高的上行效率。

HTTP 版本方面：有 TLS 或 REALITY 时客户端默认使用 H2，否则 HTTP/1.1；`alpn` 只填 `h3` 时使用基于 QUIC 的 H3，只填 `http/1.1` 时强制 HTTP/1.1。讨论帖建议服务端放在 Nginx 或 Caddy 之后，而不是直接提供 H3。

## 主要功能

- **host / path / mode**：基础字段，客户端与服务端需一致。
- **extra**：存放其余参数的 JSON 块，便于分享；按讨论帖说明，存在 `extra` 时只有 host、path、mode 三个字段在外层生效。`extra` 可包含 `downloadSettings`，为下行单独指定地址、端口与安全设置，实现上下行分离。
- **XMUX**：用 `maxConcurrency`、`maxConnections`、`cMaxReuseTimes`、`hMaxRequestTimes`、`hMaxReusableSecs`、`hKeepAlivePeriod` 控制复用；全部为 0 时使用默认值，设置其中任一项后其余默认值不再生效。
- **保活填充**：Cloudflare 在 100 秒无数据后会切断下行，服务端通过 `scStreamUpServerSecs`（默认 "20-80"）发送填充保活。

## 实际应用场景

- **与 REALITY 组合**：Xray 文档列出的三种可组合传输之一。
- **经过 CDN**：packet-up 兼容 HTTP/1.1 与常见 CDN；stream 模式下 Nginx 需把 `proxy_pass` 改为 `grpc_pass`。
- **上下行走不同路径**：借助 `downloadSettings`，上行与下行可经由不同入口。

## HTTPUpgrade 简述

HTTPUpgrade 是 Xray 在 v1.8.9 版本说明中列为新增的传输方式。它只完成与 WebSocket 相同的 HTTP/1.1 升级请求和响应，之后不再使用 WebSocket 分帧，文档称其效率更高，且 CDN 与 Nginx 可以像转发 WebSocket 一样转发它。字段写在 `httpupgradeSettings`：`acceptProxyProtocol`、`path`（可加 `?ed=2560` 启用早期数据）、`host`、`headers`。它的文档同样提示存在 ALPN 为 http/1.1 的流量特征，并建议改用 XHTTP；它不能与 REALITY 组合。

## 适用客户端与版本要求

- **Xray-core**：XHTTP 需使用 v24.10.31 及以后的版本（以版本说明为依据），stream-up 等模式见 v24.11.11 起的说明。HTTPUpgrade 自 v1.8.9 起提供。
- **V2Fly（v2ray-core）**：文档的传输列表中没有 XHTTP 与 HTTPUpgrade。
- **sing-box**：文档列出的 V2Ray 传输为 HTTP、WebSocket、QUIC、gRPC、HTTPUpgrade，不含 XHTTP。
- **GUI 客户端**：v2rayN README 说明支持 Xray 与 sing-box 等核心；v2rayNG README 说明支持 Xray core 与 v2fly core。使用 XHTTP 时需要选择 Xray 核心，界面字段以客户端官方说明为准。

当前版本见 [客户端版本查询](/tools/client-versions/)（核查日期 2026-12-02）。

## 技术限制

- 只在 Xray 中提供，跨核心互通受限。
- 参数较多，客户端与服务端的 mode、path、extra 不一致时就会连接失败。
- 依赖 CDN 时受其超时、请求数等限制，讨论帖提到 Nginx 默认每连接 1000 个请求的上限。
- 不应与 mux.cool 同时启用。
- 使用 Browser Dialer 时由浏览器决定 HTTP 版本，讨论帖说明此时 `tlsSettings` 不再生效。

排查 XHTTP 连接问题时，优先确认三件事：客户端确实在用 Xray 核心；`path`、`mode`、`host` 与服务方给出的一致；`extra` 是否被完整导入。分享链接或订阅转换工具如果丢失了 `extra`，就会出现“参数看起来都对却连不上”的情况，这时应改用服务方提供的原始配置。

## 安全注意事项

XHTTP传输本身不负责加密，机密性来自 [TLS](/protocols/tls/) 或 [REALITY](/protocols/reality/) 以及内层协议。`path`、`extra` 中的地址与参数都属于敏感配置，分享时使用占位符（如 `example.com`）。经过终止 TLS 的 CDN 时，CDN 可以看到 TLS 以内的内容。

## 与相关技术的比较

| 对比项 | XHTTP | HTTPUpgrade | WebSocket | gRPC |
| --- | --- | --- | --- | --- |
| HTTP 版本 | 1.1 / H2 / H3 | 1.1 升级 | 1.1 升级 | H2 |
| 上下行分离 | 支持 | 否 | 否 | 否 |
| REALITY | 可组合 | 不可 | 不可 | 可组合 |
| 提供方 | Xray | Xray、sing-box | V2Fly、Xray 等 | V2Fly、Xray 等 |

以上为结构对比，不是速度排名。总的来说，XHTTP传输是 Xray 项目方当前推荐的 HTTP 类传输，代价是参数复杂、只能在 Xray 生态中使用。

## 相关知识

- [协议百科总览](/protocols/)
- [WebSocket 传输](/protocols/websocket/)
- [gRPC 传输](/protocols/grpc/)
- [REALITY](/protocols/reality/)
- [XTLS Vision](/protocols/xtls-vision/)
- [Xray Core](/core/xray/)
- [V2Ray 与 Xray 对比](/compare/v2ray-xray/)
- [兼容性查询中心](/compatibility/)
