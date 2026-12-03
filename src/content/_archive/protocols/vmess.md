---
title: "VMess协议详解：原理、AEAD版本变化与配置要点"
description: "VMess 是 V2Ray 的原生加密协议。本页根据 V2Fly 官方文档整理 VMess 的认证方式、AEAD 与 alterId 的版本变化、加密选项和时间同步要求，并说明 VMess 机场的选购注意事项。"
h1: "VMess协议"
slug: "vmess"
order: 2
navLabel: "VMess 协议"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["VMess是什么", "VMess协议原理", "VMess安全性", "VMess协议版本", "VMess配置知识", "VMess机场"]
references:
  - title: "V2Fly 官方文档 · VMess"
    url: "https://www.v2fly.org/config/protocols/vmess.html"
    note: "AEAD、alterId、MD5 认证弃用时间均据此页，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · 传输配置"
    url: "https://www.v2fly.org/config/transport.html"
  - title: "V2Fly 白话文教程"
    url: "https://guide.v2fly.org/"
  - title: "GitHub · v2fly/v2ray-core Releases"
    url: "https://github.com/v2fly/v2ray-core/releases"
faq:
  - q: "VMess 的 alterId 应该填多少？"
    a: "V2Fly 文档建议填 0。alterId 为 0 时，客户端（v4.28.1 起）会使用 VMessAEAD 认证；填大于 0 的值意味着走旧的 MD5 认证，而服务端从 2022 年 1 月 1 日起默认不再兼容这种方式。"
  - q: "VMess 连不上，提示认证失败怎么办？"
    a: "先查系统时间。VMess 要求设备的 UTC 时间与标准时间相差不超过 90 秒，时区不影响。另外核对 UUID、alterId 和传输方式是否和服务端一致。"
  - q: "VMess 安全吗？"
    a: "本站不下安全结论。官方文档的建议是使用 AEAD（alterId 为 0）、加密方式选 auto；none 和 zero 只在已启用并校验证书的 TLS 下考虑。实际风险还取决于服务端配置和运营方。"
  - q: "VMess 机场多吗？"
    a: "按本站整理的 20 家品牌资料，目前没有任何品牌被确认支持 VMess，详见 VMess 兼容性页。"
---

## VMess 是什么

VMess 是 V2Ray 项目自己设计的加密传输协议，分入站和出站两部分，通常用来连接 V2Ray 客户端和 V2Ray 服务端（见 [V2Fly 文档 · VMess](https://www.v2fly.org/config/protocols/vmess.html)）。在层次上，它属于“通信协议”层：负责身份验证、请求封装和载荷加密。至于数据走 TCP 还是 WebSocket、外面套不套 TLS，由传输层和安全层另外决定。

Xray-core 同样支持 VMess，但两个项目的实现细节可能有差异，配置时请以各自的文档为准。

## VMess 协议原理

### 用户身份：UUID

每个 VMess 用户用一个 UUID 标识，客户端和服务端的 UUID 必须一致。UUID 相当于凭据，不应公开发布。

### 认证与时间同步

VMess 的认证信息与时间有关。官方文档要求运行 V2Ray 的设备 UTC 时间误差在 **90 秒以内**，时区设置不影响结果。时间偏差太大会直接导致握手失败，这是新手连不上的常见原因之一。

### 头部与载荷

按官方说明，无论载荷选哪种加密方式，VMess 的包头部分始终经过加密和认证；`security` 字段只决定载荷部分的处理方式。

## VMess 协议版本：AEAD 与 MD5

下面的版本信息均来自 V2Fly 官方文档（项目：v2fly/v2ray-core，核查日期 2026-12-02）：

- **v4.24**：引入 “taint” 机制，检测到重放探测等异常后，对应认证数据会被标记，不能再用于连接。AEAD 客户端不受影响。
- **v4.28.1**：客户端 alterId 设为 0 时启用 VMessAEAD；服务端同时兼容 AEAD 与非 AEAD 客户端。
- **v4.35.0 起**：服务端可关闭 MD5 认证兼容（配置项 `v2ray.vmess.aead.forced`）；同一版本新增了 `zero` 加密选项。
- **2022 年 1 月 1 日起**：服务端默认关闭 MD5 认证兼容。
- **v4.41.0 起**：新增实验性选项 `AuthenticatedLength`、`NoTerminationSignal`，官方说明它们不稳定、可能被移除，且需要两端同时支持。

客户端可以用环境变量 `V2RAY_VMESS_AEAD_DISABLED=true` 关闭 AEAD，但官方不推荐，这只是为了兼容 v4.28.1 之前的服务端。

## VMess 配置知识

### 关键字段

- `id`：用户 UUID。
- `alterId`：默认 0，官方推荐 0，最大 65535，不能超过服务端设置。
- `security`：载荷加密方式，可选 `aes-128-gcm`、`chacha20-poly1305`、`auto`（默认）、`none`、`zero`。

官方建议多数情况下用 `auto`：在 AMD64、ARM64、s390x 平台上选 aes-128-gcm，其他平台选 chacha20-poly1305。`none` 和 `zero` 不建议使用，除非已经启用 TLS 并校验证书，而且官方特别提醒要注意 CDN 等会解密 TLS 的中间环节。

### 最小出站示例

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
  "streamSettings": { "network": "ws", "security": "tls",
    "wsSettings": { "path": "/<your-path>" } }
}
```

VMess 经常和 [WebSocket](/protocols/websocket/)、[TLS](/protocols/tls/) 组合使用，也能直接跑在 TCP 上。

## VMess 安全性：能确定什么、不能确定什么

文档能确认的是：AEAD 认证取代了旧的 MD5 认证；包头始终加密认证；有时间窗口和重放标记机制。至于某种组合在某个网络环境下“更难识别”或“更快”，官方没有给出统一结论，本站也不做判断。与 VLESS 的对比见 [VMess 与 VLESS 的区别](/protocols/vmess-vs-vless/)。

## VMess 与传输层、安全层的组合

VMess 只决定“怎么认证、怎么封装”，并不限定数据走哪条通道。常见的几种组合思路如下：

- **VMess + TCP**：结构最简单，配置项最少，但连接特征完全由 VMess 自身决定。
- **VMess + WebSocket**：数据先封装成 WebSocket 帧，可以交给 Nginx 等 Web 服务器按路径转发。
- **VMess + WebSocket + TLS**：在上面的基础上再加一层 TLS，外部主要能看到 TLS 握手信息。
- **VMess + gRPC / mKCP 等**：V2Fly 也支持其他传输，参数各不相同，以官方文档为准。

套了 TLS 之后，VMess 内部的加密和 TLS 的加密会叠加。这也是官方允许在“已启用 TLS 并校验证书”时考虑 `none` 加密的原因，但官方同时提醒要注意会解密 TLS 的中间环节。

## 常见连接问题排查

### 时间不同步

这是 VMess 特有的问题。手机或电脑时间偏差超过 90 秒就会认证失败，而且报错信息不一定直接提示“时间”。建议开启系统的自动对时。

### alterId 不匹配

部分旧订阅或旧教程里的 alterId 不是 0。服务端已默认关闭 MD5 兼容时，这类配置会连不上。按官方建议，客户端应使用 0。

### 传输参数不一致

WebSocket 路径、Host 头、TLS 的 serverName 只要有一项和服务端对不上，都会表现为“超时”或“连接被重置”。导入订阅后不要随意修改这些字段。

### 客户端核心过旧

AEAD 等功能有明确的引入版本，太旧的核心可能无法与新服务端配合。核心版本请以官方 Releases 页为准，并通过客户端官方渠道更新。

排查时建议一次只改一项，并查看客户端日志里的具体报错，这样更容易定位到底是哪一层出了问题。

## 与机场选购的关系

搜“VMess 机场”时要注意：按本站整理的 20 家品牌资料，目前**没有任何品牌被确认支持 VMess**，VLESS 也只有历史样本或附条件记录。品牌名里带“V2”不代表就用 VMess。具体记录见 [VMess 兼容性](/compatibility/vmess/) 和 [兼容性总览](/compatibility/)。
