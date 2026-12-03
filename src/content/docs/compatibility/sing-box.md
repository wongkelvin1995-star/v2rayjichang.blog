---
title: "V2Ray sing-box兼容：协议、传输与REALITY字段对照"
description: "V2Ray sing-box兼容怎么判断？本页依据 sing-box 官方配置文档，对照 VMess、VLESS、Trojan 出站字段，说明其 V2Ray Transport 覆盖哪些传输、与 Xray 的细节差异、REALITY 与 uTLS 限制，并区分文档兼容与实际连接。"
h1: "V2Ray sing-box兼容：V2Ray 节点在 sing-box 中的写法与限制"
path: "/compatibility/sing-box/"
section: "compatibility"
order: 2
navLabel: "sing-box 兼容"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray sing-box兼容"
secondaryKeywords: ["sing-box支持VLESS吗", "sing-box V2Ray Transport", "sing-box REALITY"]
intent: "informational"
references:
  - title: "sing-box 文档 · Outbound"
    url: "https://sing-box.sagernet.org/configuration/outbound/"
    note: "出站类型列表；核查日期 2026-12-02"
  - title: "sing-box 文档 · V2Ray Transport"
    url: "https://sing-box.sagernet.org/configuration/shared/v2ray-transport/"
    note: "HTTP、WebSocket、QUIC、gRPC、HTTPUpgrade 及与 v2ray-core 的差异说明"
  - title: "sing-box 文档 · VLESS 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/vless/"
    note: "flow 可用值 xtls-rprx-vision；packet_encoding 默认 xudp"
  - title: "sing-box 文档 · VMess 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/vmess/"
  - title: "sing-box 文档 · TLS"
    url: "https://sing-box.sagernet.org/configuration/shared/tls/"
    note: "reality、utls 字段；engine 为 apple 或 windows 时不支持 utls 与 reality"
  - title: "SagerNet/sing-box · Releases"
    url: "https://github.com/SagerNet/sing-box/releases"
    note: "最新稳定版 v1.14.7（发布于 2026-12-01），核查日期 2026-12-02"
faq:
  - q: "sing-box 能用 V2Ray 节点吗？"
    a: "sing-box 出站文档列有 vmess、vless、trojan、shadowsocks 等类型，可以表达大部分 V2Ray 系节点。但传输方式要逐项核对：其 V2Ray Transport 只列出 HTTP、WebSocket、QUIC、gRPC、HTTPUpgrade。文档能写不等于一定连得上，本站没有连接测试记录。"
  - q: "sing-box 支持 mKCP 或 XHTTP 吗？"
    a: "sing-box 的 V2Ray Transport 文档说明不包含 mKCP 和 DomainSocket，其传输列表中也没有 XHTTP。使用这些传输的节点无法在 sing-box 中按文档写出。"
  - q: "sing-box 支持 REALITY 和 Vision 吗？"
    a: "VLESS 出站的 flow 可填 xtls-rprx-vision；TLS 设置中有 reality 对象，需填写 public_key 和 short_id。但 TLS 文档说明当 engine 为 apple 或 windows 时不支持 reality 与 utls。"
  - q: "V2Ray 的 JSON 配置能直接给 sing-box 用吗？"
    a: "不能。sing-box 同样使用 JSON，但字段结构不同，例如 VMess 的 alterId 在 sing-box 中写作 alter_id，传输写在 transport 对象里。需要按 sing-box 文档重写。"
  - q: "WebSocket 节点在 sing-box 中连不上 Xray 服务端，先看什么？"
    a: "先看 early data 设置。sing-box 文档说明，要与 Xray-core 兼容，early_data_header_name 应设为 Sec-WebSocket-Protocol，并且必须与服务端一致。"
---

## V2Ray sing-box兼容的含义

sing-box 是 SagerNet 维护的通用代理平台，自有一套 JSON 配置格式。V2Ray sing-box兼容指的是：V2Ray 系（v2ray-core、Xray-core）的节点，能否用 sing-box 文档里的字段完整表达。判断同样分四层——协议、传输、安全层、配置格式。

> 本页只讨论**文档层面的兼容**。本站没有连接测试记录，文档提供了字段不代表实际连接一定成功，最终以服务端配置和实际结果为准。

sing-box 最新稳定版为 v1.14.7（核查日期 2026-12-02，来源 SagerNet/sing-box Releases）。

## 协议对照

sing-box 出站文档列出的类型中，与 V2Ray 系直接相关的有：

| V2Ray 系协议 | sing-box `type` | 关键字段 |
| --- | --- | --- |
| VMess | `vmess` | `uuid`、`security`、`alter_id`、`global_padding`、`authenticated_length`、`packet_encoding`、`transport` |
| VLESS | `vless` | `uuid`、`flow`、`packet_encoding`、`tls`、`transport` |
| Trojan | `trojan` | `password`、`tls`、`multiplex`、`transport` |
| Shadowsocks | `shadowsocks` | 详见 sing-box 文档 Shadowsocks 页 |

### VMess 字段

`security` 可选 auto、none、zero、aes-128-gcm、chacha20-poly1305；`alter_id` 为 0 时使用 AEAD 协议。文档注明 `global_padding` 在 v2ray 中默认启用且不可关闭，`packet_encoding` 中 `packetaddr` 由 v2ray 5+ 支持，`xudp` 由 Xray 支持。

### VLESS 字段

`flow` 的可用值为 `xtls-rprx-vision`。`packet_encoding` 不填时默认 `xudp`。VLESS 本身不加密，必须配合 `tls` 对象使用，背景见 [VLESS 协议](/protocols/vless/)。

## 传输对照

sing-box 把 V2Ray 风格的传输统一放在 `transport` 对象中，文档列出 5 种：

| 传输 | 与 v2ray-core / Xray-core 的差异 |
| --- | --- |
| HTTP | 不强制 TLS，未配置 TLS 时使用明文 HTTP/1.1；路径校验与 V2Ray 不同 |
| WebSocket | 与 Xray 兼容时 `early_data_header_name` 应设为 `Sec-WebSocket-Protocol` |
| QUIC | 无额外加密层；文档注明 Xray-core 与 v2ray-core 在这一点上互不兼容 |
| gRPC | 标准 gRPC 默认不包含，需要构建标签；文档评价为兼容性好、性能差 |
| HTTPUpgrade | 文档列出 |

### 文档没有覆盖的传输

- **没有独立的 TCP 传输**：文档说明明文 HTTP 伪装已并入 HTTP 传输；
- **不包含 mKCP 和 DomainSocket**；
- **列表中没有 XHTTP**：Xray 的 [XHTTP](/protocols/xhttp/) 节点无法按这份文档写出。

## 安全层：TLS、REALITY 与 uTLS

sing-box 的 TLS 出站设置中有 `reality` 对象，包含 `enabled`、`public_key`、`short_id`；`utls` 对象可设置 `fingerprint`，可选 chrome、firefox、safari、ios、android、random 等，留空默认 Chrome 指纹。需要注意两点：

1. 文档把 uTLS 标为不推荐，理由是指纹模拟曾多次出现问题；
2. 当 TLS `engine` 设为 `apple` 或 `windows` 时，不支持 `utls` 与 `reality`。

## 一个 VLESS + WebSocket 出站（占位符）

```json
{
  "type": "vless",
  "tag": "proxy",
  "server": "example.com",
  "server_port": 443,
  "uuid": "<your-uuid>",
  "tls": { "enabled": true, "server_name": "example.com" },
  "transport": { "type": "ws", "path": "/<path>" }
}
```

与 V2Ray 的 `vnext`、`streamSettings` 写法相比，字段名和层级都不同，因此 V2Ray JSON 需要重写，不能直接复用。

## 从 V2Ray 配置迁移的步骤

把一个 V2Ray 或 Xray 节点改写成 sing-box 出站时，可以按以下顺序操作：

1. **确定出站类型**：把 V2Ray 的 `protocol` 换成 sing-box 的 `type`，例如 vmess、vless、trojan；
2. **拆开 vnext 结构**：服务器地址、端口、用户 ID 在 sing-box 中是出站对象的顶层字段，不再嵌套在 vnext 或 users 数组里；
3. **改写传输**：V2Ray 的 `streamSettings.network` 对应 sing-box 的 `transport.type`，先确认该传输在 sing-box 文档的 5 种之内；
4. **改写安全层**：`tlsSettings` 或 `realitySettings` 改写到 `tls` 对象里，REALITY 放在 `tls.reality` 中；
5. **核对 UDP 编码**：服务端是 Xray 时可用 xudp，是 v2ray 5+ 时可用 packetaddr，与服务端不匹配会导致 UDP 异常；
6. **先确认配置能被正常加载**：保存后先检查 sing-box 是否报错，再接入路由规则。

## 常见误区

### “sing-box 能写出 V2Ray 的所有节点”

不能。文档没有覆盖 mKCP、DomainSocket 和 XHTTP，这些节点需要换用支持它们的核心。

### “QUIC 节点两边都叫 QUIC，就能互通”

sing-box 文档专门提醒 QUIC 传输在 Xray-core 与 v2ray-core 之间互不兼容，必须弄清服务端用的是哪个核心。

### “文档里有 REALITY 字段，就在所有平台都能用”

TLS 引擎为 apple 或 windows 时不支持 reality，跨平台使用同一份配置时要特别留意。

## 文档兼容与实际连接的距离

即使每个字段都能在 sing-box 文档中找到对应项，实际连接仍可能失败，常见原因包括：服务端启用了文档未覆盖的扩展参数；客户端内置的 sing-box 版本较旧，不认识新字段；构建时没有包含某项功能，例如文档提到标准 gRPC 需要构建标签；TLS 引擎与 REALITY 不匹配。因此本页的对照只能回答“能不能按文档写出来”，不能回答“一定能连上”。遇到问题时，先确认客户端内置的 sing-box 版本和构建说明，再逐项对照服务端参数。

## 使用建议

- 拿到节点后先核对传输：mKCP、XHTTP、DomainSocket 节点不在 sing-box 文档范围内；
- REALITY 节点注意客户端使用的 TLS 引擎；
- 订阅格式问题见 [订阅格式](/subscription/formats/)，Clash 系对照见 [V2Ray Clash兼容](/compatibility/clash/)。

## 品牌兼容资料

协议能在 sing-box 中写出，不代表某个服务商提供可用于 sing-box 的订阅。品牌兼容资料以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。目前唯一公开的品牌规则是 [灵动云](/brands/lingdongyun/)：破晓、凌霄套餐可联系客服领取第三方订阅配置，配置格式在领取时由客服说明；其他套餐使用官方客户端。

总结：V2Ray sing-box兼容的关键在传输层——协议大多有对应类型，但 sing-box 只覆盖 5 种 V2Ray 传输，并有若干与 Xray 的细节差异。
