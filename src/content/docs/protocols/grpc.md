---
title: "gRPC传输详解：基于HTTP/2的V2Ray与Xray传输方式"
description: "gRPC传输把代理流量承载在 HTTP/2 之上，并带有连接复用能力。本页依据 V2Fly 与 Xray 文档，讲解 serviceName、multiMode、健康检查等字段，Nginx 与 Caddy 反向代理路径，以及与 WebSocket、XHTTP 的区别。"
h1: "gRPC传输：HTTP/2 上的代理通道"
path: "/protocols/grpc/"
section: "protocols"
order: 9
navLabel: "gRPC"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "gRPC传输"
secondaryKeywords: ["V2Ray gRPC", "grpcSettings", "serviceName"]
intent: "informational"
references:
  - title: "V2Fly 文档 · gRPC"
    url: "https://www.v2fly.org/config/transport/grpc.html"
    note: "v4.36.0 起提供；serviceName 字段；实现来源于 Qv2ray/gun，核查日期 2026-12-02"
  - title: "Xray 文档 · gRPC"
    url: "https://xtls.github.io/config/transports/grpc.html"
    note: "multiMode、健康检查、反向代理路径、建议迁移至 XHTTP，核查日期 2026-12-02"
  - title: "Xray 文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
    note: "REALITY 仅与 RAW、XHTTP、gRPC 组合"
  - title: "Xray-core v24.11.11 版本说明"
    url: "https://github.com/XTLS/Xray-core/releases/tag/v24.11.11"
    note: "建议现有 H2、gRPC 迁移至 XHTTP"
  - title: "sing-box 文档 · V2Ray Transport"
    url: "https://sing-box.sagernet.org/configuration/shared/v2ray-transport/"
faq:
  - q: "gRPC 传输和 gRPC 框架是一回事吗？"
    a: "代理里的 gRPC 传输借用了 gRPC 的 HTTP/2 通信形式来承载数据，并不是在运行某个业务 gRPC 服务。它的作用是让流量以 HTTP/2 的形式传输，并能交给支持 gRPC 的反向代理转发。"
  - q: "serviceName 应该怎么填？"
    a: "以服务端为准，客户端必须一致。V2Fly 文档建议使用复杂的随机字符串，并且只用英文字母、数字、下划线和英文句点，避免外界探测。"
  - q: "gRPC 可以设置 Host 吗？"
    a: "Xray 文档说明 gRPC 不支持指定 Host，需要在出站地址中填写正确域名，或在 tlsSettings 中设置 serverName。authority 字段可以作为 Host 用于其他场合。"
  - q: "gRPC 能和 REALITY 一起用吗？"
    a: "可以。Xray 文档说明 REALITY 只支持与 RAW、XHTTP、gRPC 三种传输组合。V2Fly 没有 REALITY 选项。"
  - q: "为什么有文档建议从 gRPC 迁移到 XHTTP？"
    a: "Xray v24.11.11 的版本说明正式建议现有 H2、gRPC 迁移至 XHTTP，Xray 的 gRPC 文档也有同样提示。这是 Xray 项目方的建议，V2Fly 文档中没有类似说明。"
  - q: "multiMode 要不要打开？"
    a: "Xray 文档把 multiMode 标为实验性、默认关闭、仅作用于出站，并说明它在测试环境下的提升幅度因环境而异。服务端反向代理路径也会随之变化，建议保持服务方给出的设置。"
---

## 技术定义与所属层级

gRPC 是一种基于 HTTP/2 的远程调用框架。在代理软件里，gRPC传输指借用 gRPC 的 HTTP/2 通信形式来承载代理数据的“传输方式”：通信协议（VMess、VLESS、Trojan 等）的数据被装进 HTTP/2 流，下面是 TCP，通常再叠加 [TLS](/protocols/tls/) 或 Xray 的 REALITY。

V2Fly 文档的描述是：使用 HTTP/2 协议传输，内置连接复用（mux）功能。Xray 文档的描述是：基于 HTTP/2，理论上可以经由其他支持 HTTP/2 的服务器（如 Nginx）中转。

## 发展背景

V2Fly 在 v4.36.0 加入 gRPC 传输，文档的致谢部分说明其实现来源于 Qv2ray/gun 项目。Xray 同样提供 gRPC，并在此基础上增加了 `multiMode`、健康检查、窗口大小、自定义 User-Agent 等选项。

gRPC 被引入代理软件，主要是看中两点：一是 HTTP/2 自带多路复用，多个代理连接可以共用一条底层连接；二是很多 Web 服务器和 CDN 已经支持转发 gRPC，部署时可以像 WebSocket 一样放在反向代理之后，同时获得 HTTP/2 的复用能力。V2Fly 的传输列表中另有一个名为 `http` 的传输，两者是不同的配置项，不能混用；Xray 则计划把 HTTP 传输合并进 XHTTP，具体以其版本说明为准。

之后 Xray 推出 XHTTP。v24.11.11 版本说明称 XHTTP 的 stream-up 模式旨在取代现有的 H2 / gRPC over REALITY，并正式建议现有 H2、gRPC 迁移到 XHTTP。Xray 的 gRPC 文档也以醒目提示推荐 XHTTP，但没有宣布移除 gRPC。

## 工作原理

1. 客户端与服务端建立 TCP 连接，通常完成 TLS 握手，ALPN 协商为 `h2`；
2. 客户端以 HTTP/2 请求访问由 `serviceName` 决定的路径，普通模式为 `/${serviceName}/Tun`，Xray 的 multiMode 为 `/${serviceName}/TunMulti`；
3. 每个代理连接对应一条 HTTP/2 流，多条流复用同一条 TCP 连接；
4. 服务端校验 `serviceName`，取出数据交给通信协议处理。

客户端示例（占位符，V2Fly v4 格式）：

```json
"streamSettings": {
  "network": "grpc",
  "security": "tls",
  "tlsSettings": { "serverName": "example.com" },
  "grpcSettings": { "serviceName": "<your-service-name>" }
}
```

### HTTP/2 的流与复用

理解 gRPC传输，关键在于 HTTP/2 的“流”。HTTP/2 在一条 TCP 连接上划分出许多编号不同的流，每条流由若干帧组成，不同流的帧可以交错发送，接收方再按流编号重新组装。这样，多个代理连接不必各自建立 TCP 与 TLS 握手，新连接可以直接在已有连接上开一条新流，省去了握手往返。HTTP/2 还为每条流和整条连接设置了流量控制窗口，发送方必须等待对方放大窗口后才能继续发送，Xray 的 `initial_windows_size` 调整的正是流的初始窗口。

复用带来的另一面是“所有鸡蛋放在一个篮子里”：底层 TCP 连接一旦中断，上面的所有流都会一起断开，正在进行的下载和网页请求需要重新建立。这也是 Xray 提供健康检查参数的原因：在连接空闲时主动探测，尽早发现失效连接并重建。

## 主要功能

- **serviceName**：作用类似路径，服务端会校验；Xray 中以 `/` 开头时可自定义路径（至少两个斜杠）。
- **authority**（Xray）：可作为 Host 用于其他用途。
- **multiMode**（Xray，实验性，仅出站，默认 `false`）。
- **健康检查**（Xray，仅出站）：`idle_timeout` 最小 10 秒，默认不开启，文档提醒低于 60 可能导致无反向代理的服务端发送 GOAWAY；`health_check_timeout` 默认 20；`permit_without_stream` 默认 `false`。
- **initial_windows_size**（Xray，仅出站）：HTTP/2 流初始窗口，文档建议经 Cloudflare CDN 时设为 65536 或更高。
- **user_agent**（Xray，仅出站）：自定义 User-Agent，可能有助于避免部分 CDN 拦截 gRPC 流量。

## 实际应用场景

- **反向代理之后**：Nginx 使用 `grpc_pass`，Caddy 使用 HTTP/2 或 h2c 连到核心，按 `/${serviceName}/Tun` 分流。Xray 文档建议使用反向代理，理由是 gRPC 服务可能被主动探测。
- **与 REALITY 组合**：在 Xray 中，gRPC 是可与 REALITY 组合的三种传输之一。
- **经过支持 gRPC 的 CDN**：前提是 CDN 侧提供并启用了 gRPC 转发，窗口参数建议见上文。

### 用户侧的排查顺序

1. 核对 `serviceName` 是否与订阅完全一致，注意大小写与是否以斜杠开头；
2. 核对 TLS 的 `serverName`，因为 gRPC 不支持单独指定 Host；
3. 确认 `alpn` 包含 `h2`，服务方没有特别说明时保持默认即可；
4. 如果启用了 multiMode，确认服务方的反向代理也转发了 `/TunMulti` 路径；
5. 频繁断流时查看日志里是否有 GOAWAY 或超时提示，并把脱敏日志交给服务方。

通用的超时问题可参考 [连接超时排查](/troubleshooting/timeout/)。

## 适用客户端与版本要求

- **V2Fly（v2ray-core）**：v4.36.0 及以上，`network` 取值 `grpc`。
- **Xray-core**：传输列表中的 `grpc`，扩展字段见 Xray 文档。
- **sing-box**：文档列出的 V2Ray 传输包含 gRPC，并说明标准 gRPC 实现默认不编译，需要特定构建标签。
- **GUI 客户端**：v2rayN README 说明支持 Xray 与 sing-box 等核心；v2rayNG README 说明支持 Xray core 与 v2fly core。界面中可编辑哪些 gRPC 字段，以客户端官方说明为准。

当前版本见 [客户端版本查询](/tools/client-versions/)（核查日期 2026-12-02）。

## 技术限制

- **TCP 队头阻塞**：多条流复用一条 TCP 连接，一次丢包会影响所有流，原理见 [TCP 与 UDP](/protocols/tcp-udp/)。
- **不支持回落与按路径分流**：Xray 文档说明 gRPC 不支持回落到其他服务；使用回落时需把 `h2` 放在 `alpn` 首位。
- **不支持指定 Host**：需依靠地址或 `serverName`。
- **跨实现差异**：V2Fly、Xray、sing-box 对 gRPC 的扩展选项并不相同，例如 multiMode 与健康检查只在 Xray 文档中出现。服务端与客户端使用不同核心时，应只使用双方文档都列出的基础字段。
- **CDN 行为差异**：Xray 文档提到部分 CDN 可能拦截 gRPC 流量，并为此提供了 `user_agent` 与 `initial_windows_size` 等选项；能否经过某个 CDN，要看该 CDN 自身的 gRPC 支持。

## 安全注意事项

gRPC传输本身不提供加密，机密性取决于外层 TLS / REALITY 与内层协议。`serviceName` 等同于入口路径，不要在公开场合分享；示例一律使用占位符。经过会终止 TLS 的 CDN 时，CDN 能看到 TLS 以内的数据。另外，Xray 文档提醒 gRPC 服务可被主动探测，自建时建议放在反向代理之后。

## 与相关技术的比较

| 对比项 | gRPC | WebSocket | XHTTP |
| --- | --- | --- | --- |
| 承载 | HTTP/2 | HTTP/1.1 升级 | HTTP/1.1、H2、H3 |
| 复用 | 内置多路复用 | 每连接一条 | XMUX 控制 |
| REALITY | 可组合 | 不可 | 可组合 |
| 提供方 | V2Fly、Xray | V2Fly、Xray | Xray |

结构差异不等于速度高低。WebSocket 见 [WebSocket 传输](/protocols/websocket/)，XHTTP 见 [XHTTP 传输](/protocols/xhttp/)。整体来看，gRPC传输适合需要 HTTP/2 反向代理的部署，而 Xray 项目方当前更推荐 XHTTP。

## 相关知识

- [协议百科总览](/protocols/)
- [WebSocket 传输](/protocols/websocket/)
- [XHTTP 传输](/protocols/xhttp/)
- [TLS 安全机制](/protocols/tls/)
- [REALITY](/protocols/reality/)
- [Xray Core](/core/xray/)
- [V2Ray 与 Xray 对比](/compare/v2ray-xray/)
- [兼容性查询中心](/compatibility/)
