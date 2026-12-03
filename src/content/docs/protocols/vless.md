---
title: "VLESS协议详解：原理、安全层要求与V2Fly/Xray现状"
description: "VLESS协议是不自带载荷加密的轻量代理协议，需要依靠 TLS、REALITY 或 VLESS Encryption。本页对照 V2Fly 与 Xray 官方文档，说明 VLESS 的工作原理、flow 流控、回落机制、两个项目中的不同状态和使用注意事项。"
h1: "VLESS协议：原理、使用条件与两大核心中的状态"
path: "/protocols/vless/"
section: "protocols"
order: 2
navLabel: "VLESS"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "VLESS协议"
secondaryKeywords: ["VLESS是什么", "VLESS flow", "VLESS Encryption", "VLESS弃用"]
intent: "informational"
references:
  - title: "V2Fly 官方文档 · VLESS"
    url: "https://www.v2fly.org/config/protocols/vless.html"
    note: "页面标注 VLESS 已被弃用并且可能被移除、建议考虑 Trojan，核查日期 2026-12-02"
  - title: "Project X 官方文档 · VLESS 入站"
    url: "https://xtls.github.io/config/inbounds/vless.html"
    note: "decryption、VLESS Encryption、flow 与 security none 的限制，核查日期 2026-12-02"
  - title: "Project X 官方文档 · VLESS 出站"
    url: "https://xtls.github.io/config/outbounds/vless.html"
    note: "xtls-rprx-vision 与 xtls-rprx-vision-udp443 的区别，核查日期 2026-12-02"
  - title: "sing-box 官方文档 · VLESS 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/vless/"
  - title: "GitHub · XTLS/Xray-core"
    url: "https://github.com/XTLS/Xray-core"
faq:
  - q: "VLESS 没有加密，是不是不安全？"
    a: "VLESS 的设计是把加密交给外层安全层。V2Fly 文档要求它运行在 TLS 等可靠信道上；Xray 文档只允许在可信网络中的私有地址或启用 VLESS Encryption 时不加安全层。脱离安全层单独评价 VLESS 没有意义。"
  - q: "V2Fly 说 VLESS 已弃用，还能用吗？"
    a: "V2Fly 文档写明 VLESS 已被弃用并且可能被移除，建议考虑 Trojan。Xray 文档则继续维护 VLESS 并加入了 flow、VLESS Encryption 等功能。使用 V2Fly 核心的用户要留意后续版本变化，使用 Xray 核心的用户以 Xray 文档为准。"
  - q: "encryption 字段可以留空吗？"
    a: "不可以。两个项目都要求显式填写，不使用加密时客户端 encryption 和服务端 decryption 都填 none，留空会报错。Xray 中该字段也可填 VLESS Encryption 参数，推荐用 xray vlessenc 生成。"
  - q: "导入 VLESS 节点后连不上，先查什么？"
    a: "先确认客户端调用的核心能否处理节点用到的功能，例如 REALITY 或 flow 值；再核对 flow、安全层参数和传输方式是否与服务端一致。支持 VLESS 不等于支持它的所有扩展。"
  - q: "flow 填 xtls-rprx-vision 和 xtls-rprx-vision-udp443 有什么不同？"
    a: "按 Xray 出站文档，前者会拦截目标为 UDP 443 的 QUIC 流量，促使浏览器改用普通 HTTPS；后者不拦截，适用于某些强制使用 QUIC、被拦截后无法工作的程序。"
---

## 技术定义与所属层级

VLESS协议是一种轻量代理协议，用 UUID 识别用户，协议本身**不对载荷加密**。V2Fly 文档明确说明 VLESS 没有内置加密，应在 TLS 等可靠信道上使用（见 [V2Fly 文档 · VLESS](https://www.v2fly.org/config/protocols/vless.html)）。

从分层看，VLESS 与 [VMess](/protocols/vmess/) 同属“代理协议”层，负责身份验证和请求转发；机密性与完整性由 [TLS](/protocols/tls/)、[REALITY](/protocols/reality/) 或 Xray 的 VLESS Encryption 提供。

## 发展背景

VLESS 在 v2ray-core 的 v4 系列中就已提供，V2Fly 文档记载其回落数组写法从 v4.27.2 开始。此后两个项目走向不同（核查日期 2026-12-02）：

- **V2Fly（v2fly/v2ray-core）**：文档开头写明“VLESS 已被弃用并且可能被移除”，并建议考虑使用 [Trojan](/protocols/trojan/) 作为替代。
- **Xray（XTLS/Xray-core）**：VLESS 是 Project X 的主要协议之一，文档持续更新，增加了 `flow` 流控、VLESS Encryption、极简反向代理等功能。

两种处理方式反映的是项目路线的差异，不代表协议本身的优劣。对普通用户来说，这意味着同样标着 VLESS 的节点，所需的核心可能不同：只用基础格式加 TLS 的节点，两类核心在文档层面都有对应配置；用到 Vision 或 REALITY 的节点，则需要 Xray 等提供这些功能的核心。讨论 VLESS 时，应先说明使用的是哪个核心。

## 工作原理

### 认证与转发

客户端在请求中携带 UUID，服务端核对后按请求中的目标地址转发数据。由于 VLESS 不做额外加密，数据的保护完全依赖外层。

### encryption / decryption 字段

两个项目都要求显式填写：客户端 `encryption` 填 `"none"`，服务端 `decryption` 填 `"none"`，留空会报错。V2Fly 文档的解释是，保留该字段是为了防止将来加入加密方式时被误配置。

Xray 文档说明，这个字段现在也可以填 VLESS Encryption 参数串，推荐用 `xray vlessenc` 生成。参数由点号分隔的多个块组成，第一块是握手方式，目前只有 `mlkem768x25519plus`；文档说明其中的 mlkem768 属于后量子算法。

### flow 流控

Xray 的 `flow` 为空时是普通 TLS 代理；设为 `xtls-rprx-vision` 时启用 [XTLS Vision](/protocols/xtls-vision/)，对内层握手做随机填充。V2Fly 的 VLESS 文档没有 flow 字段。

### fallbacks 回落

V2Fly 文档说明，回落只在 TCP+TLS 传输下有效：首包过短、协议版本无效或认证失败时，流量被转发到 `dest`，例如本机的 Web 服务。

## 主要功能

- UUID 认证，结构简单，没有 VMess 那样的时间同步要求。
- 回落：把非 VLESS 流量交给其他服务处理，可按 `alpn`、`path` 匹配。
- Xray 扩展：Vision 流控、VLESS Encryption、配合 REALITY 使用。

最小客户端出站示例（占位符）：

```json
{
  "protocol": "vless",
  "settings": {
    "vnext": [{
      "address": "example.com",
      "port": 443,
      "users": [{ "id": "<your-uuid>", "encryption": "none" }]
    }]
  },
  "streamSettings": {
    "network": "tcp",
    "security": "tls",
    "tlsSettings": { "serverName": "example.com" }
  }
}
```

## 实际应用场景

- **VLESS + TCP + TLS**：最基础的组合，两种核心在文档层面都有说明。
- **VLESS + TCP + REALITY + Vision**：Xray 的常见组合，不需要自有域名证书，详见 [REALITY](/protocols/reality/)。
- **VLESS + WebSocket / gRPC / XHTTP + TLS**：按传输需求选择，参见 [WebSocket](/protocols/websocket/)、[gRPC](/protocols/grpc/)、[XHTTP](/protocols/xhttp/)。

## 适用客户端与版本要求

- **Xray-core**：官方文档完整提供 VLESS 入站、出站说明，最新稳定版 v26.11.9（GitHub Releases，核查日期 2026-12-02）。
- **v2ray-core**：文档仍有 VLESS 配置，但标注已弃用；最新稳定版 v5.53.0（核查日期 2026-12-02）。
- **sing-box**：官方文档提供 VLESS 出站，`flow` 字段只列出 `xtls-rprx-vision`。
- **v2rayN / v2rayNG**：官方 README 分别写明支持 Xray、sing-box 等核心，以及 Xray 与 v2fly 核心。能否处理 REALITY、Vision 取决于所选核心，见 [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)。
- **其他**：Xray-core README 在 “Others that support VLESS, XTLS, REALITY, XUDP, PLUX...” 一栏列出了 Shadowrocket、mihomo、sing-box 等，具体到某项功能以各项目文档为准。

需要注意：出现 VLESS 不等于所有 V2Ray 客户端都能用。节点用到 flow 或 REALITY 时，只支持 V2Fly 核心的客户端无法处理。

## 技术限制

- **必须配合安全层**：Xray 文档写明，只有对端是可信网络中的私有地址，或启用了 VLESS Encryption 时，才允许 `security: "none"`。
- **回落有传输限制**：V2Fly 文档中回落只适用于 TCP+TLS。
- **扩展不通用**：flow、VLESS Encryption 是 Xray 功能，V2Fly 文档未包含。
- **V2Fly 的维护前景**：文档已标注可能移除，长期依赖 V2Fly 核心运行 VLESS 需要关注版本说明。

## 安全注意事项

- 保密性取决于外层：TLS 要校验证书，不要开启 `allowInsecure`。
- UUID 是凭据，不要公开分享节点链接或配置截图，参见 [节点安全](/security/nodes/)。
- 使用 Vision 时两端 flow 必须一致，服务端启用而客户端未填写会导致连接失败。

## 常见误区

### “VLESS 是 VMess 的升级版”

两者名字相近，都用 UUID，但设计取向不同：VMess 在协议内部加密，VLESS 把加密交给外层。它们是并列的两个协议，不是严格意义上的新旧替代关系。

### “VLESS 不加密，所以不安全”

这种说法忽略了安全层。VLESS 本来就不打算单独使用，而是要求和 TLS、REALITY 或 VLESS Encryption 一起工作，判断风险时要看整个组合。

### “所有 VLESS 节点都能互通”

基础格式在两个核心里同源，但 Xray 加入的 flow、REALITY、VLESS Encryption 在 V2Fly 文档中并不存在。节点一旦用到这些扩展，只支持 V2Fly 核心的客户端就无法处理。

## 常见连接问题排查

1. **确认核心类型**：先查客户端调用的是 V2Fly 还是 Xray 核心，或 sing-box 等其他核心，以及版本能否处理节点用到的功能。
2. **核对 flow 字段**：服务端启用了 Vision 时，客户端也要填写相同的 flow 值；服务端没有启用时，客户端也不应随意添加。
3. **核对安全层参数**：TLS 节点要看 serverName 与证书是否匹配；REALITY 节点还需要服务方提供的公钥、shortId 等参数，缺一不可。
4. **核对 encryption**：客户端的 `encryption` 不能留空，一般填 `"none"`；服务端启用了 VLESS Encryption 时，客户端要填写对应的参数串。
5. **核对传输方式**：REALITY 只能配合 RAW、XHTTP、gRPC，换成 WebSocket 等其他传输会失败。

这些参数通常都包含在服务方提供的订阅中，手动修改前建议先备份原始配置。按以上步骤核对后仍然无法连接，可以把客户端日志中的报错提供给服务方，由对方确认服务端的实际配置。更多步骤见 [连接故障排查](/troubleshooting/connection/) 与 [TLS 故障排查](/troubleshooting/tls/)。

## 与相关技术的比较

VLESS 与 VMess 的主要区别在于加密位置与时间同步要求，详细对照见 [VMess 与 VLESS 对比](/compare/vmess-vless/)。与 Trojan 相比，两者都依赖外层 TLS，Trojan 用密码的 SHA224 哈希认证，VLESS 用 UUID，并且在 Xray 中可以使用 Vision 和 REALITY。

## 相关知识

- [VMess 协议](/protocols/vmess/)
- [XTLS Vision](/protocols/xtls-vision/)
- [REALITY 技术](/protocols/reality/)
- [Trojan 协议](/protocols/trojan/)
- [Xray Core](/core/xray/) 与 [V2Fly](/core/v2fly/)
- [V2Ray 与 Xray 对比](/compare/v2ray-xray/)
- [兼容性查询中心](/compatibility/)

小结：使用VLESS协议前，先确认核心类型、安全层参数和 flow 值三项是否与服务端一致。各品牌是否提供 VLESS 节点，以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。
