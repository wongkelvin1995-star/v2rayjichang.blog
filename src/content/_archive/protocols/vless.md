---
title: "VLESS协议详解：原理、使用条件与V2Fly/Xray现状"
description: "VLESS 是不自带加密的轻量代理协议，必须依靠 TLS 等安全层。本页对照 V2Fly 与 Xray 官方文档，说明 VLESS 的原理、encryption 字段、flow 与 REALITY 的关系、在两个项目里的不同状态，以及 VLESS 机场的选购注意点。"
h1: "VLESS协议"
slug: "vless"
order: 3
navLabel: "VLESS 协议"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["VLESS是什么", "VLESS协议原理", "VLESS安全性", "VLESS使用条件", "VLESS机场"]
references:
  - title: "V2Fly 官方文档 · VLESS"
    url: "https://www.v2fly.org/config/protocols/vless.html"
    note: "页面标注 VLESS 已被弃用并且可能被移除，核查日期 2026-12-02"
  - title: "Project X 官方文档 · VLESS 入站"
    url: "https://xtls.github.io/config/inbounds/vless.html"
    note: "flow、decryption、VLESS Encryption 说明，核查日期 2026-12-02"
  - title: "Project X 官方文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
  - title: "GitHub · XTLS/Xray-core"
    url: "https://github.com/XTLS/Xray-core"
  - title: "RFC 8446 · TLS 1.3"
    url: "https://www.rfc-editor.org/rfc/rfc8446"
faq:
  - q: "VLESS 没有加密，是不是不安全？"
    a: "VLESS 的设计就是把加密交给外层安全层。按官方文档，它应该跑在 TLS 等可靠信道上；Xray 文档只允许在可信私有网络或启用 VLESS Encryption 时不加安全层。脱离这些条件谈安全性没有意义。"
  - q: "V2Fly 和 Xray 里的 VLESS 一样吗？"
    a: "基础格式同源，但状态不同。V2Fly 文档标注 VLESS 已被弃用、可能被移除；Xray 则持续开发 VLESS，增加了 flow（如 xtls-rprx-vision）和 VLESS Encryption 等功能。"
  - q: "为什么我的客户端导入 VLESS 节点后连不上？"
    a: "常见原因是客户端调用的核心不支持节点用到的功能，例如 REALITY 或某个 flow 值。请确认客户端使用的核心类型和版本，以官方 Releases 页为准。"
  - q: "有 VLESS 机场就一定能用 v2rayN 吗？"
    a: "不一定。支持 VLESS 不等于所有 V2Ray 客户端都能用，还要看传输、安全层和订阅格式能不能对上。"
---

## VLESS 是什么

VLESS 是一种轻量代理协议，用 UUID 验证用户，协议本身**不对载荷加密**。它在设计上把加密和防篡改交给外层的 [TLS](/protocols/tls/) 等安全层，自己只负责身份验证和请求转发。从五个层次看，VLESS 属于“通信协议”层，和 [VMess](/protocols/vmess/) 处于同一位置。

## 在 V2Fly 与 Xray 中的状态

同一个名字，在两个代理核心里的处境不同（核查日期 2026-12-02）：

- **V2Fly（v2fly/v2ray-core）**：官方文档写明 VLESS“已被弃用并且可能被移除”，并建议改用 [Trojan](/protocols/trojan/)。文档还说明 VLESS 没有内置加密，应在可靠信道（如 TLS）上使用。
- **Xray（XTLS/Xray-core）**：VLESS 是 Project X 的主要协议之一，官方文档持续更新，新增了 `flow` 流控模式和 VLESS Encryption。

所以讨论 VLESS 时，最好先说清楚用的是哪个核心。

这种差异对普通用户的直接影响是：同样写着“VLESS”的节点，有的只用了基础格式加 TLS，两种核心大多都能识别；有的用了 Vision 流控或 REALITY，只有 Xray 核心能处理。看到节点类型是 VLESS 时，最好再看一眼它的安全层是 tls 还是 reality、有没有 flow 字段，就能大致判断需要哪种核心。如果客户端支持切换核心，遇到无法识别的情况时可以先检查这一项。

## VLESS 协议原理

### encryption / decryption 字段

两个项目都要求显式填写：客户端 `encryption` 填 `"none"`，服务端 `decryption` 填 `"none"`，留空会报错。V2Fly 文档的解释是，保留这个字段是为了将来加入加密方式时不至于被误配置。

Xray 文档进一步说明，`decryption` 现在也可以填 VLESS Encryption 的参数串，推荐用 `xray vlessenc` 命令生成。文档称其握手使用后量子密钥交换方法，但没有标注是从哪个版本加入的，具体以官方 Releases 页为准。

### flow 与 XTLS Vision

Xray 的 `flow` 字段为空时，就是普通的 TLS 代理；设为 `xtls-rprx-vision` 时，启用 XTLS 的 Vision 模式，会对内层握手做随机填充。按文档，这一模式要配合 TCP+TLS/REALITY 或 VLESS Encryption 使用。V2Fly 的 VLESS 文档没有提到 flow。

### fallbacks 回落

V2Fly 文档说明，`fallbacks` 只在 TCP+TLS 传输下有效，数组形式的写法需要 v4.27.2 以上。回落可以把非 VLESS 流量转给本机的 Web 服务处理。

## VLESS 使用条件

1. **必须有安全层**：一般是 TLS；在 Xray 中也可以是 REALITY。Xray 文档写明，只有对端是可信网络里的私有地址，或者启用了 VLESS Encryption 时，才允许 `security: "none"`。
2. **两端核心要匹配**：REALITY 和 Vision 是 Xray 的功能。按 Xray 传输文档，REALITY 只能配合 RAW、XHTTP、gRPC 传输使用。
3. **客户端要能识别**：GUI 客户端的底层核心决定能不能识别这些字段。

最小客户端出站示例（占位符）：

```json
{
  "protocol": "vless",
  "settings": {
    "vnext": [{ "address": "example.com", "port": 443,
      "users": [{ "id": "<your-uuid>", "encryption": "none" }] }]
  },
  "streamSettings": { "network": "tcp", "security": "tls",
    "tlsSettings": { "serverName": "example.com" } }
}
```

## VLESS 安全性怎么看

VLESS 的保密性主要取决于外层安全层是否配置正确，比如证书是否校验、`allowInsecure` 是否关闭。官方文档描述了各项机制的作用，但没有给出“哪种组合最安全”的统一结论，本站也不替代判断。与 VMess 的差异见 [VMess 与 VLESS 的区别](/protocols/vmess-vs-vless/)。

## 关于 VLESS 的常见误区

### “VLESS 是 VMess 的升级版”

两者名字相近，都用 UUID，但设计取向不同：VMess 在协议内部做加密，VLESS 把加密交给外层。它们是并列的两个协议，不存在严格意义上的新旧替代关系。

### “VLESS 不加密，所以不安全”

这种说法忽略了安全层。VLESS 本来就不打算单独使用，而是要求和 TLS、REALITY 或 VLESS Encryption 一起工作。判断风险时要看整个组合，而不是只看协议这一层。

### “所有带 VLESS 的节点都能互通”

VLESS 的基础格式在两个核心里是同源的，但 Xray 加入的 flow、REALITY、VLESS Encryption 在 V2Fly 中并不存在。节点一旦用到这些扩展，只支持 V2Fly 核心的客户端就无法连接。

## 连接排查思路

1. **确认核心类型**：先查客户端调用的是 V2Fly 还是 Xray 核心，以及版本是否支持节点用到的功能。
2. **核对 flow 字段**：服务端启用了 Vision 时，客户端也必须填写相同的 flow 值；反之亦然。
3. **核对安全层参数**：TLS 要看 serverName 与证书；REALITY 节点还需要服务方提供的公钥等参数，缺一不可。
4. **核对 encryption**：客户端的 `encryption` 不能留空，一般填 `"none"`；若服务端启用了 VLESS Encryption，客户端需要相应的参数。
5. **核对传输方式**：REALITY 只能配合 RAW、XHTTP、gRPC，换成其他传输会失败。

这些参数通常都包含在服务方提供的订阅中。手动修改前，建议先备份原始配置。如果按以上步骤核对后仍然无法连接，应把客户端日志中的报错信息提供给服务方，由对方确认服务端的实际配置。

## 与机场选购的关系

按本站整理的 20 家品牌资料，VLESS **只有历史样本或附条件记录**，还没有任何品牌被确认支持 VMess。看到“VLESS 机场”的宣传时，请先确认套餐条件、订阅格式和所需客户端。记录详见 [VLESS 兼容性](/compatibility/vless/) 与 [兼容性总览](/compatibility/)。
