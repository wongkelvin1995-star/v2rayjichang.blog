---
title: "V2Ray Clash兼容：V2Ray节点在Clash客户端中能否表达"
description: "V2Ray Clash兼容要分协议、传输、安全层和订阅格式四层判断。本页依据 mihomo 官方文档，整理 VMess、VLESS、Trojan 在 Clash 系 YAML 中可写的传输与字段，说明订阅转换的做法与风险，并区分文档层面兼容和实际连接成功。"
h1: "V2Ray Clash兼容：V2Ray 节点放进 Clash 客户端"
path: "/compatibility/clash/"
section: "compatibility"
order: 1
navLabel: "Clash 兼容"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray Clash兼容"
secondaryKeywords: ["V2Ray节点导入Clash", "Clash支持VLESS吗", "V2Ray订阅转Clash"]
intent: "informational"
references:
  - title: "mihomo 文档 · 出站代理"
    url: "https://wiki.metacubex.one/config/proxies/"
    note: "出站类型列表；核查日期 2026-12-02"
  - title: "mihomo 文档 · 传输层配置"
    url: "https://wiki.metacubex.one/config/proxies/transport/"
    note: "http、h2、grpc、ws、mkcp、mekya、xhttp；mKCP 与 Mekya 仅 VMess，xhttp 仅 VLESS"
  - title: "mihomo 文档 · VLESS"
    url: "https://wiki.metacubex.one/config/proxies/vless/"
    note: "flow 可用值 xtls-rprx-vision；network 支持 ws/http/h2/grpc/xhttp"
  - title: "mihomo 文档 · TLS"
    url: "https://wiki.metacubex.one/config/proxies/tls/"
    note: "reality-opts 字段及对 xray v26.7.11+ 的兼容性声明"
  - title: "clash-verge-rev/clash-verge-rev · GitHub"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    note: "内置 Clash.Meta（mihomo）内核；最新稳定版 v2.5.10，核查日期 2026-12-02"
faq:
  - q: "Clash 能用 V2Ray 节点吗？"
    a: "要看用的是哪个 Clash 系内核。以 mihomo 文档为准，VMess、VLESS、Trojan、Shadowsocks 都有对应的 YAML 写法，但节点用到的传输和安全层也必须在文档中有对应字段。这是文档层面的兼容，不等于实际一定能连上。"
  - q: "V2Ray 订阅能直接导入 Clash Verge Rev 吗？"
    a: "通常不能直接导入。V2Ray 系订阅多是分享链接列表，Clash 系需要 YAML 配置。需要服务方提供 Clash 格式配置，或经格式转换生成 YAML。"
  - q: "Clash 支持 REALITY 吗？"
    a: "mihomo 文档在 TLS 设置中提供 reality-opts 字段，但同一处声明不考虑 xray v26.7.11 及以后版本服务端的兼容性。服务端版本不同，结果也会不同。"
  - q: "用在线订阅转换安全吗？"
    a: "在线转换服务会拿到你的完整订阅地址，也能在生成的配置里加入额外规则或节点。优先向服务方索取 Clash 格式；确需转换时，用能在本地运行、可审查代码的工具，用完后重置订阅地址。"
  - q: "服务商支持 Clash，是否说明也支持 V2Ray 客户端？"
    a: "不能这样推断，反过来也一样。两类客户端要求的订阅格式不同，需分别确认。"
---

## V2Ray Clash兼容要分四层判断

V2Ray Clash兼容不是一个“能或不能”的问题。一个 V2Ray 节点能否放进 Clash 系客户端，要依次看四层：

1. **协议**：VMess、VLESS、Trojan、Shadowsocks 是否有对应的出站类型；
2. **传输**：节点用的 ws、grpc、xhttp 等是否在该协议下可写；
3. **安全层**：TLS、REALITY、Vision 流控等参数是否有对应字段；
4. **格式**：订阅是 YAML 配置，还是需要转换的分享链接。

这里说的 Clash 系，指当前仍在维护的 mihomo 内核及内置它的客户端。原 Clash 仓库地址在核查日期 2026-12-02 返回 404，已无法作为参考，两套体系的区别见 [V2Ray和Clash区别](/compare/v2ray-clash/)。

> 本页说的是**文档层面的兼容**：官方文档提供了相应字段。本站没有连接测试记录，文档兼容不等于实际连接成功。

## 协议与传输对照

以下依据 mihomo 官方文档（核查日期 2026-12-02）：

| V2Ray 系协议 | mihomo `type` | `network` 可写值 | 安全层相关字段 |
| --- | --- | --- | --- |
| VMess | `vmess` | ws、http、h2、grpc、mkcp、mekya；不写为 tcp | `tls`、`servername`、`cipher`、`alterId` |
| VLESS | `vless` | ws、http、h2、grpc、xhttp；不写为 tcp | `tls`、`flow`（xtls-rprx-vision）、`reality-opts`、`encryption` |
| Trojan | `trojan` | ws、grpc；不写为 tcp | `sni`、`reality-opts`（示例中出现） |
| Shadowsocks | `ss` | 本页未展开 | 详见 mihomo 文档 Shadowsocks 页 |

### 传输层限制

mihomo 传输文档写明：mKCP 与 Mekya 仅 VMess 支持，xhttp 仅 VLESS 支持，不要在其他协议上使用。WebSocket 的 `ws-opts` 中有 `v2ray-http-upgrade` 选项，用于表达 HTTPUpgrade 传输。Xray 的 `raw` 对应 mihomo 中“不写 network”即 tcp 的情况。

### REALITY 与 Vision

VLESS 的 `flow` 可用值为 `xtls-rprx-vision`；`reality-opts` 需要填写 `public-key` 与 `short-id`。mihomo TLS 文档同时声明：由于 xray-core 的不兼容改动，不考虑 xray v26.7.11 及以后版本的兼容性。也就是说，REALITY 节点能否在 Clash 系客户端中使用，还取决于服务端所用的核心版本。

## 一个 VLESS 节点的 YAML 写法（占位符）

```yaml
proxies:
  - name: "<node-name>"
    type: vless
    server: example.com
    port: 443
    uuid: <your-uuid>
    network: ws
    tls: true
    servername: example.com
    ws-opts:
      path: "/<path>"
      headers:
        Host: example.com
```

V2Ray 系分享链接里的 `type=ws`、`security=tls`、`sni` 等参数，都要逐项映射到这些 YAML 字段。

## 订阅转换

### 两种订阅格式

V2Ray 系订阅通常是分享链接列表（常见为 Base64 编码），Clash 系订阅是完整 YAML，包含 proxies、proxy-groups、rules。两者结构不同，不能直接互相导入，格式说明见 [订阅格式](/subscription/formats/)。

### 转换的风险与局限

- **参数丢失**：转换器不认识的字段会被丢弃，例如较新的传输参数，导致节点无法连接；
- **隐私风险**：在线转换服务能看到完整订阅地址，见 [订阅安全](/security/subscription/)；
- **规则覆盖**：转换生成的规则是转换器的默认模板，未必符合你的需要。

最稳妥的做法是直接向服务方索取 Clash 格式配置。

## 为什么不能反推

即使一个 V2Ray 节点能在 Clash 系客户端里写出来，也不能反过来说“Clash 能用的都能用 V2Ray 客户端”。mihomo 文档列出的出站类型还包括 Hysteria2、TUIC、AnyTLS 等，这些协议不在 V2Fly 文档的协议列表中。两边是部分重叠的关系，而不是包含关系。

## 客户端与版本

Clash Verge Rev 的 README 说明它内置 Clash.Meta（mihomo）内核，可在应用内切换到 Alpha 内核。核查日期 2026-12-02 时，mihomo 最新稳定版 v1.19.34，Clash Verge Rev 为 v2.5.10。mihomo 文档说明其内容面向最新 Alpha 分支，旧版本可能缺少部分功能，因此新字段要以客户端实际内置的内核版本为准。字段级细节见 [V2Ray Mihomo兼容](/compatibility/mihomo/)。

## 导入前的检查清单

把 V2Ray 节点放进 Clash 系客户端之前，可以按下面的顺序逐项核对，任何一步对不上都不必继续往下试：

1. **确认内核**：客户端内置的是 mihomo 还是其他 Clash 分支，版本是多少；
2. **确认协议类型**：节点是 VMess、VLESS、Trojan 还是 Shadowsocks，对应 YAML 的 `type`；
3. **确认传输**：分享链接里的传输方式能否在该协议下写出，例如 xhttp 只能用于 VLESS；
4. **确认安全层**：TLS 的服务器名称、是否带 `flow`、是否为 REALITY，以及服务端核心版本；
5. **确认格式来源**：YAML 是服务方直接提供，还是自己转换生成；
6. **确认系统代理只由一个客户端接管**：同时运行 V2Ray 系和 Clash 系客户端时，系统代理设置会互相覆盖，见 [系统代理排查](/troubleshooting/system-proxy/)。

### 常见报错场景

- **配置加载失败**：多半是字段名写错或内核版本过旧，不认识较新的字段；
- **节点超时**：参数能加载但连不上，常见于传输路径、Host 或 SNI 与服务端不一致；
- **REALITY 握手失败**：除参数外，还要考虑上文提到的服务端版本声明。

超时类问题可参考 [超时排查](/troubleshooting/timeout/)。

## 品牌兼容资料

协议能被 Clash 表达，不代表某个服务商提供 Clash 订阅。品牌兼容资料以 [兼容性查询中心](/compatibility/) 公布的核查结果为准，也可查看 [兼容性矩阵](/compatibility/matrix/)。目前唯一公开的品牌规则是 [灵动云](/brands/lingdongyun/)：破晓、凌霄套餐可联系客服领取第三方订阅配置，配置格式在领取时由客服说明；其他套餐使用官方客户端。

总结：V2Ray Clash兼容要先在文档中确认协议、传输和安全层都有对应字段，再解决订阅格式问题，最后以实际连接结果为准。
