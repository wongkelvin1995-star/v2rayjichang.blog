---
title: "XTLS Vision详解：xtls-rprx-vision流控的原理与使用条件"
description: "XTLS Vision 是 Xray 为 VLESS 提供的流控模式，配置值为 xtls-rprx-vision。本页依据 Project X 文档、Xray-core 发布说明与官方讨论帖，说明它要解决的 TLS in TLS 问题、填充与直接拷贝机制、使用条件、客户端支持和注意事项。"
h1: "XTLS Vision：xtls-rprx-vision 流控原理与使用条件"
path: "/protocols/xtls-vision/"
section: "protocols"
order: 6
navLabel: "XTLS Vision"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "XTLS Vision"
secondaryKeywords: ["xtls-rprx-vision", "Vision流控", "XTLS是什么", "xtls-rprx-vision-udp443"]
intent: "informational"
references:
  - title: "Project X 官方文档 · VLESS 出站"
    url: "https://xtls.github.io/config/outbounds/vless.html"
    note: "flow 取值、UDP 443 拦截、XTLS 可用条件与 Splice 条件，核查日期 2026-12-02"
  - title: "Project X 官方文档 · VLESS 入站"
    url: "https://xtls.github.io/config/inbounds/vless.html"
    note: "服务端 flow 设置，核查日期 2026-12-02"
  - title: "GitHub Discussions · XTLS/Xray-core #1295"
    url: "https://github.com/XTLS/Xray-core/discussions/1295"
    note: "Vision 介绍帖（2022-10-31），填充与直接拷贝的设计说明"
  - title: "GitHub · Xray-core v1.8.0 Release"
    url: "https://github.com/XTLS/Xray-core/releases/tag/v1.8.0"
    note: "2023-03-09 发布，更新 Vision 填充算法并移除 XTLS Origin、Direct、Splice 旧流控"
  - title: "sing-box 官方文档 · VLESS 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/vless/"
faq:
  - q: "XTLS Vision 是协议还是安全层？"
    a: "都不是。它是 VLESS 的 flow（流控）模式，配置为 flow: xtls-rprx-vision，作用于代理协议与安全层之间，安全层仍然是 TLS 或 REALITY，或者使用 VLESS Encryption。"
  - q: "Vision 能配合 WebSocket 使用吗？"
    a: "按 Xray 文档，XTLS 只在 TCP+TLS/REALITY 或启用 VLESS Encryption 时可用。使用 TLS/REALITY 时需要 TCP 类传输；启用 VLESS Encryption 时文档写明不限制底层传输。"
  - q: "xtls-rprx-vision 和 xtls-rprx-vision-udp443 怎么选？"
    a: "前者会拦截目标为 UDP 443 的 QUIC 流量，促使浏览器改用普通 HTTPS；后者不拦截，用于某些强制使用 QUIC、被拦截就无法工作的程序。一般按服务方提供的配置填写即可。"
  - q: "服务端开了 Vision，客户端不填 flow 可以吗？"
    a: "不建议。两端 flow 应保持一致，REALITY 仓库也写明客户端 flow 必须与服务端相同。flow 不一致是导入节点后连接失败的常见原因之一。"
  - q: "旧配置里的 xtls-rprx-direct 还能用吗？"
    a: "Xray-core v1.8.0 的 Release 说明写明移除了 XTLS Origin、Direct、Splice。旧流控值在新版本中不再可用，应改用服务方提供的 Vision 配置。"
  - q: "为什么开启 Vision 后流量统计不及时？"
    a: "Xray 文档说明，在 Linux 上满足条件时会启用 Splice，此时流量统计会滞后，要等连接断开后才计入。这是机制本身的表现，不代表统计丢失。"
---

## 技术定义与所属层级

XTLS Vision 是 Xray 为 VLESS 提供的一种流控（flow）模式，配置值为 `xtls-rprx-vision`。Project X 文档把它描述为新的 XTLS 模式，包含内层握手随机填充（见 [VLESS 出站文档](https://xtls.github.io/config/outbounds/vless.html)）。

从分层看，Vision 不是独立的代理协议，也不是安全层：代理协议是 [VLESS](/protocols/vless/)，安全层是 [TLS](/protocols/tls/) 或 [REALITY](/protocols/reality/)，Vision 位于两者之间，决定内层流量如何处理。

## 发展背景

代理流量在外层 TLS 里再承载用户访问 HTTPS 网站时的内层 TLS，就形成了“TLS in TLS”：数据被加密两次，内层握手的包长度规律也可能透过外层显现。

Xray 维护者在 [官方讨论帖 #1295](https://github.com/XTLS/Xray-core/discussions/1295)（2022-10-31）中介绍了 Vision，提出 XTLS 的核心逻辑是用真实的 TLS 把代理流量隐藏在最常见的互联网流量中。随后的时间线（据 Xray-core GitHub Releases）：

- **v1.7.0**（2022-12-26）：Release 说明包含 xtls-rprx-vision 小节，列出已知问题“有一定概率出现内层 SSL 错误”。
- **v1.8.0**（2023-03-09）：更新 Vision 填充算法，新增 0–256 字节填充和非 TLS 流量的头部填充；同时移除 XTLS Origin、Direct、Splice 旧流控，并加入 REALITY。

## 工作原理

### 握手填充

讨论帖指出，TLS 握手的前几个包长度规律明显，容易成为特征。Vision 对内层握手阶段的短包做填充，帖中给出的区间是 900 到 1400 字节；这种填充只针对握手包，而不是全部流量。

### 直接拷贝

识别到内层是 TLS 1.3 后，Vision 不再对内层已加密的数据重复加密。讨论帖的说法是，从第二个内层加密包之后，XTLS 只是单纯拷贝数据。Xray 文档说明，在 TCP+TLS/REALITY 下，如果传输的是 TLS 1.3，核心会尝试在底层 Splice 加密数据。

### 与外层 TLS 的关系

需要强调的是，Vision 并没有去掉外层 TLS 或 REALITY。外层握手仍然完整进行，对外呈现的是一条正常的 TLS 连接；Vision 只改变内层数据在这条连接里的处理方式：握手阶段做填充，之后对已加密的内层数据不再重复加密。客户端会在第一个内层加密包中插入 UUID 作为切换标记，服务端据此判断何时转入直接拷贝。

### Splice 条件

按 Xray 文档，Splice 需要同时满足：运行在 Linux；入站为纯 TCP 类型（如 Dokodemo-door、Socks、HTTP）或其他使用 XTLS 的入站；出站为 VLESS + XTLS。

## 主要功能

- `xtls-rprx-vision`：启用 Vision，并拦截目标为 UDP 443 的 QUIC 流量，促使浏览器使用普通 HTTPS，以增加可被 Splice 的流量。
- `xtls-rprx-vision-udp443`：与上面相同，但不拦截 UDP 443，适用于强制使用 QUIC 的程序。
- 服务端可在 `settings` 层设置默认 `flow`，`users` 中未填写时使用该默认值。

客户端用户配置片段（占位符）：

```json
{
  "id": "<your-uuid>",
  "encryption": "none",
  "flow": "xtls-rprx-vision"
}
```

### UDP 443 拦截的含义

QUIC 基于 UDP，而 Vision 的直接拷贝与 Splice 针对的是 TCP 上的 TLS 流量。默认的 `xtls-rprx-vision` 拦截 UDP 443，是为了让浏览器回退到基于 TCP 的普通 HTTPS，从而让更多流量能够被 Splice 处理。这一行为并不影响其他 UDP 端口的流量，只针对 443 端口的 QUIC。如果所用程序无法回退，才需要考虑不拦截的变体。

## 实际应用场景

- **VLESS + RAW + REALITY + Vision**：Xray README 中列出的示例组合，无需自有证书。
- **VLESS + TCP + TLS + Vision**：使用自有证书时的组合，Xray-core README 示例中有 VLESS-TCP-XTLS-Vision。
- **VLESS Encryption + Vision**：Xray 文档写明此时 XTLS 不限制底层传输。

Xray 传输文档提到，启用 REALITY 并搭配合适的 Vision 流控可获得明显的性能提升，但具体效果取决于部署环境，本站不提供测速数字。

## 适用客户端与版本要求

- **Xray-core**：Vision 在 v1.7.0 的发布说明中已出现，v1.8.0 更新了填充算法；当前最新稳定版 v26.11.9（GitHub Releases，核查日期 2026-12-02）。核心应通过官方 Releases 保持更新。
- **sing-box**：VLESS 出站的 `flow` 字段只列出 `xtls-rprx-vision`，最新稳定版 v1.14.7（核查日期 2026-12-02）。文档未列出 `xtls-rprx-vision-udp443`。
- **v2ray-core**：V2Fly 的 VLESS 文档没有 flow 字段。
- **GUI 客户端**：v2rayN、v2rayNG 的 README 写明支持 Xray 核心；Xray-core README 在 “Others that support VLESS, XTLS, REALITY, XUDP, PLUX...” 一栏列出了 Shadowrocket、mihomo 等。具体功能以各项目文档为准，见 [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)。

## 技术限制

- **使用条件严格**：只在 TCP+TLS/REALITY 或 VLESS Encryption 下可用。
- **只针对 VLESS**：flow 是 VLESS 的字段，Xray 的 Trojan 出站文档没有 flow 设置。
- **Splice 依赖平台**：只有 Linux 且入站、出站类型满足条件时才会启用，其他平台不走 Splice。
- **时序特征**：讨论帖作者承认，包的收发时序仍可能暴露 TLS in TLS，Vision 当时没有处理这一点。
- **流量统计滞后**：使用 Splice 时，连接断开后才计入统计。

## 安全注意事项

- Vision 不提供加密，安全性仍取决于外层 TLS、REALITY 或 VLESS Encryption 的配置是否正确，TLS 场景下不要开启 `allowInsecure`。
- 两端 flow 必须一致；不要为“能连上”随意删除 flow 字段，应向服务方确认正确配置。
- 不要使用已移除的旧流控值，也不要从非官方渠道下载“魔改”核心，核心应从 [Xray Core](/core/xray/) 页面所列的官方仓库获取。

## 常见连接问题排查

### flow 不一致

服务端启用 Vision 而客户端没有填写，或者两端一个填 `xtls-rprx-vision`、一个填其他值，都会导致连接失败。导入订阅后先确认客户端配置里保留了 flow 字段。

### 传输或安全层不满足条件

Vision 需要 TCP+TLS/REALITY，或者启用 VLESS Encryption。节点如果被改成了 WebSocket 等传输而没有启用 VLESS Encryption，就不满足文档列出的条件。

### 某些应用无法联网

使用 `xtls-rprx-vision` 时，目标为 UDP 443 的 QUIC 流量会被拦截。大多数浏览器会自动改用普通 HTTPS，但强制使用 QUIC 的程序可能因此无法工作，文档为这种情况提供了 `xtls-rprx-vision-udp443`。是否切换应先与服务方确认。

### 旧配置失效

配置中如果出现 `xtls-rprx-direct`、`xtls-rprx-origin` 或 `xtls-rprx-splice` 这类旧流控值，在 v1.8.0 之后的核心中已不可用。应向服务方索取新的配置，而不是降级核心。更多步骤见 [连接故障排查](/troubleshooting/connection/)。

## 与相关技术的比较

Vision 与 [REALITY](/protocols/reality/) 经常一起出现，但职责不同：REALITY 是安全层，替代常规 TLS 完成握手伪装；Vision 是流控，处理内层流量的填充与拷贝。与 Xray 早期的 XTLS Origin、Direct 相比，Vision 是目前文档中保留的流控模式，旧模式已在 v1.8.0 移除。

## 相关知识

- [VLESS 协议](/protocols/vless/)
- [REALITY 技术](/protocols/reality/)
- [TLS](/protocols/tls/)
- [Xray Core](/core/xray/)
- [V2Ray 与 Xray 对比](/compare/v2ray-xray/)
- [兼容性查询中心](/compatibility/)

小结：XTLS Vision 的价值在于减少 TLS in TLS 的握手特征与重复加密，使用前提是 VLESS、合适的安全层和一致的 flow 值。各品牌节点的配置情况，以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。
