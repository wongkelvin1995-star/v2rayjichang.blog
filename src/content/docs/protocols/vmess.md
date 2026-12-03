---
title: "VMess协议详解：AEAD认证、alterId变化与配置要点"
description: "VMess协议是 V2Ray 项目的原生加密代理协议。本页依据 V2Fly 与 Xray 官方文档，说明 VMess 的认证方式、AEAD 与 MD5 认证的版本变化、加密选项、时间同步要求、安全注意事项和客户端适配情况。"
h1: "VMess协议：原理、AEAD版本变化与使用要点"
path: "/protocols/vmess/"
section: "protocols"
order: 1
navLabel: "VMess"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "VMess协议"
secondaryKeywords: ["VMess是什么", "VMess AEAD", "VMess alterId", "VMess时间同步"]
intent: "informational"
references:
  - title: "V2Fly 官方文档 · VMess"
    url: "https://www.v2fly.org/config/protocols/vmess.html"
    note: "AEAD、alterId、taint 机制、MD5 认证默认关闭时间、加密选项与 90 秒时间要求均据此页，核查日期 2026-12-02"
  - title: "Project X 官方文档 · VMess 出站"
    url: "https://xtls.github.io/config/outbounds/vmess.html"
    note: "Xray 的 security 选项、experiments 字段与 120 秒时间要求，核查日期 2026-12-02"
  - title: "sing-box 官方文档 · VMess 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/vmess/"
    note: "alter_id 与 AEAD 的对应关系，核查日期 2026-12-02"
  - title: "GitHub · v2fly/v2ray-core"
    url: "https://github.com/v2fly/v2ray-core"
faq:
  - q: "VMess 的 alterId 应该填多少？"
    a: "V2Fly 文档推荐填 0，默认值也是 0。自 v4.28.1 起，客户端 alterId 为 0 时使用 VMessAEAD 认证；大于 0 则走旧的 MD5 认证，而服务端从 2022 年 1 月 1 日起默认不再兼容 MD5 认证。"
  - q: "VMess 连不上，日志提示认证失败怎么办？"
    a: "先检查系统时间。V2Fly 文档要求 UTC 时间误差在 90 秒以内，Xray 文档写的是 120 秒以内，时区设置不影响。然后核对 UUID、alterId 和传输参数是否与服务端一致。"
  - q: "VMess 的 security 选 none 可以吗？"
    a: "V2Fly 文档说明 none 只做校验不加密，zero 既不加密也不认证，两者都不建议使用，除非已经启用 TLS 并校验证书；经过会解密 TLS 的 CDN 或中转时也不建议。一般保持默认的 auto。"
  - q: "VMess 是 V2Fly 独有的吗？"
    a: "不是。VMess 起源于 V2Ray 项目，但 Xray-core、sing-box 等核心的官方文档也提供 VMess 配置。不同实现的细节会有差别，例如时间误差要求和可选字段，配置时以所用核心的文档为准。"
  - q: "VMess 和 VLESS 怎么选？"
    a: "两者都用 UUID，但 VMess 自带加密，VLESS 把加密交给 TLS 等外层。具体差异见本站的 VMess 与 VLESS 对比页，选择时还要看服务端提供哪种节点、客户端核心支持哪些字段。"
  - q: "看到 ErrTainted 错误是什么意思？"
    a: "这是 V2Fly 自 v4.24 引入的 taint 机制：服务端检测到重放探测等异常后，会标记相应认证数据，之后不能再用于建立连接。使用 AEAD 认证的客户端不受影响，所以先确认 alterId 是否为 0。"
---

## 技术定义与所属层级

VMess协议是 V2Ray 项目设计的加密代理协议，分为入站和出站两部分，用于在客户端和服务端之间建立经过认证和加密的代理连接（见 [V2Fly 文档 · VMess](https://www.v2fly.org/config/protocols/vmess.html)）。

从分层角度看，VMess 属于“代理协议”层，负责三件事：用 UUID 识别用户、封装目标地址等请求信息、加密载荷。数据走 [TCP](/protocols/tcp-udp/) 还是 [WebSocket](/protocols/websocket/)、外面是否套 [TLS](/protocols/tls/)，由传输层和安全层另行配置，VMess 本身不限定。

## 发展背景

VMess 是 V2Ray 的原生协议，目前由 V2Fly 社区维护的 v2ray-core 继续提供（项目背景见 [V2Fly 介绍](/core/v2fly/)）。Xray-core 从 V2Ray 分支而来，也保留了 VMess。

VMess 的演进主要集中在认证方式上。根据 V2Fly 文档（核查日期 2026-12-02）：

- **v4.24**：引入 taint 机制，检测到重放探测等异常后，对应认证数据被标记，不能再用于连接；AEAD 客户端不受影响。
- **v4.28.1**：客户端 alterId 设为 0 时启用 VMessAEAD，服务端自动兼容 AEAD 与非 AEAD 客户端。
- **v4.35.0**：新增 `zero` 加密选项；服务端可通过环境变量 `v2ray.vmess.aead.forced` 控制是否兼容 MD5 认证。
- **2022 年 1 月 1 日起**：服务端默认关闭 MD5 认证兼容，使用 MD5 认证的客户端无法连接这类服务端。
- **v4.41.0**：新增实验选项 `AuthenticatedLength`、`NoTerminationSignal`。

## 工作原理

### 用户标识与时间窗口

每个用户由一个 UUID 标识，两端必须一致。VMess 的认证依赖系统时间：V2Fly 文档要求 UTC 误差在 90 秒以内，Xray 文档的表述是 120 秒以内，时区不影响。时间偏差过大会直接导致认证失败。

### 包头与载荷

V2Fly 文档说明，无论载荷采用哪种加密方式，VMess 的包头始终经过加密和认证；`security` 字段只决定载荷的处理方式。

### AEAD 与 MD5 两种认证

旧版 VMess 使用基于 MD5 的认证，alterId 大于 0；VMessAEAD 在 alterId 为 0 时启用。sing-box 文档也采用同样的对应关系：`alter_id` 为 0 使用 AEAD 协议，为 1 使用旧协议。

## 主要功能

V2Fly 文档中 VMess 出站的关键字段：

- `id`：用户 UUID。
- `alterId`：默认 0，推荐 0，最大 65535，不能超过服务端设置。
- `security`：载荷加密方式，可选 `aes-128-gcm`、`chacha20-poly1305`、`auto`（默认）、`none`、`zero`。

`auto` 在 AMD64、ARM64、s390x 平台上选择 aes-128-gcm，其他平台选择 chacha20-poly1305。Xray 文档补充说明，`auto` 只判断客户端的 AES 硬件加速情况，如果服务端没有 AES 加速，可以手动指定 chacha20-poly1305。

最小出站示例（占位符）：

```json
{
  "protocol": "vmess",
  "settings": {
    "vnext": [{
      "address": "example.com",
      "port": 443,
      "users": [{ "id": "<your-uuid>", "alterId": 0, "security": "auto" }]
    }]
  },
  "streamSettings": {
    "network": "ws",
    "security": "tls",
    "wsSettings": { "path": "/<your-path>" }
  }
}
```

## 实际应用场景

- **VMess + TCP**：结构最简单，配置项最少，连接特征完全由 VMess 自身决定。
- **VMess + WebSocket + TLS**：数据封装为 WebSocket 帧，可交给 Web 服务器按路径转发，外层由 TLS 保护。
- **VMess + gRPC 等其他传输**：参数各不相同，以所用核心的传输文档为准，可参考 [gRPC](/protocols/grpc/)。

在订阅中，VMess 节点通常以分享链接或 JSON 片段的形式出现，格式说明见 [订阅格式](/subscription/formats/)。

## 适用客户端与版本要求

客户端能否连接 VMess 节点，取决于它调用的核心：

- **v2ray-core（V2Fly）**：VMess 是其原生协议。AEAD 认证要求 v4.28.1 以上；按官方 GitHub Releases，最新稳定版为 v5.53.0（核查日期 2026-12-02）。
- **Xray-core**：官方文档提供 VMess 出站配置，最新稳定版为 v26.11.9（核查日期 2026-12-02）。
- **sing-box**：官方文档提供 VMess 出站，支持 `alter_id` 与 AEAD。
- **v2rayN**：官方 README 写明支持 Xray、sing-box 等核心；**v2rayNG**：README 写明支持 Xray 核心与 v2fly 核心。协议能力以所选核心的文档为准，客户端介绍见 [v2rayN](/clients/v2rayn/) 与 [v2rayNG](/clients/v2rayng/)。

太旧的核心可能不支持 AEAD，而服务端已默认拒绝 MD5 认证，所以核心版本应通过官方 Releases 保持更新。版本信息可在 [客户端版本查询](/tools/client-versions/) 查看。

## 技术限制

- **依赖时间同步**：设备时间不准会导致认证失败，而且报错不一定直接提示时间问题。
- **实现差异**：V2Fly 与 Xray 对时间误差、实验字段的说明不完全一致，混用不同核心时要分别对照文档。
- **实验选项需要两端配合**：`AuthenticatedLength` 要求两端都开启并使用相同版本；官方说明实验选项不稳定，可能随时移除。
- **旧配置的兼容问题**：alterId 不为 0 的旧订阅，在默认关闭 MD5 兼容的服务端上无法连接。

## 安全注意事项

- 保持 alterId 为 0，使用 AEAD 认证。V2Fly 文档不推荐用环境变量 `V2RAY_VMESS_AEAD_DISABLED=true` 关闭 AEAD，它只用于兼容 v4.28.1 之前的服务端。
- `security` 一般保持 `auto`；`none` 和 `zero` 只在已启用 TLS 并校验证书时考虑，经过会解密 TLS 的中间环节时不要使用。
- UUID 就是凭据，不要公开分享订阅链接或节点截图。更多做法见 [节点安全](/security/nodes/)。
- 套用 TLS 时不要开启 `allowInsecure` 跳过证书校验。

## 常见连接问题排查

### 时间不同步

这是 VMess 特有的问题。手机或电脑时间偏差超出文档允许的范围就会认证失败，而且客户端报错不一定直接提示“时间”。建议开启系统的自动对时，再重新测试连接。注意只调整时区没有用，文档要求的是 UTC 时间准确。

### alterId 与认证方式不匹配

部分旧订阅或旧教程里的 alterId 不是 0。服务端已默认关闭 MD5 兼容时，这类配置会连不上；服务端日志中如果出现 “invalid user” 或 “ErrTainted”，也可以从这个方向排查。按官方建议，客户端应使用 0。

### 传输参数不一致

WebSocket 路径、Host 头、TLS 的 serverName 只要有一项与服务端对不上，就会表现为超时或连接被重置。导入订阅后不要随意修改这些字段。

### 核心过旧

AEAD 等功能有明确的引入版本，过旧的核心可能无法与新服务端配合。排查时一次只改一项，并查看客户端日志里的具体报错，更容易判断问题出在哪一层。更多步骤见 [连接故障排查](/troubleshooting/connection/) 与 [超时问题排查](/troubleshooting/timeout/)。

## 与相关技术的比较

VMess 与 [VLESS](/protocols/vless/) 的核心区别在于加密位置：VMess 在协议内部加密，VLESS 依赖外层安全层。详细对照见 [VMess 与 VLESS 对比](/compare/vmess-vless/)。与 [Trojan](/protocols/trojan/) 相比，VMess 不强制使用 TLS，但需要两端时间同步；Trojan 则把加密完全交给 TLS。

## 相关知识

- [VLESS 协议](/protocols/vless/)
- [Trojan 协议](/protocols/trojan/)
- [Shadowsocks 协议](/protocols/shadowsocks/)
- [TLS](/protocols/tls/) 与 [WebSocket](/protocols/websocket/)
- [V2Ray 与 Xray 对比](/compare/v2ray-xray/)
- [连接故障排查](/troubleshooting/connection/)
- [兼容性查询中心](/compatibility/)

小结：VMess协议的使用要点是 alterId 为 0、加密方式保持 auto、设备时间准确、核心版本足够新。具体机场是否提供 VMess 节点，以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。
