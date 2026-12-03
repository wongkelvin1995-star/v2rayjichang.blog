---
title: "V2Ray节点是什么：节点命名、配置字段与倍率读法详解"
description: "V2Ray节点是一组可被客户端识别的服务器连接参数。本文逐项说明 address、port、id、加密、传输方式、path、host、sni、alpn、fingerprint、flow 与 REALITY 公钥、shortId，并介绍倍率和节点列表的读法。"
h1: "V2Ray节点详解：从节点名称到每一个配置字段"
path: "/nodes/"
section: "misc"
order: 1
navLabel: "节点详解"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray节点"
secondaryKeywords: ["V2Ray节点参数", "节点倍率", "节点配置字段"]
intent: "informational"
references:
  - title: "V2Fly 文档 · VMess 协议配置"
    url: "https://www.v2fly.org/config/protocols/vmess.html"
    note: "id、alterId、security 字段含义，核查日期 2026-12-02。"
  - title: "V2Fly 文档 · 传输配置 StreamSettingsObject"
    url: "https://www.v2fly.org/config/transport.html"
    note: "network、security、tlsSettings 字段，核查日期 2026-12-02。"
  - title: "Xray 文档 · VLESS 出站"
    url: "https://xtls.github.io/config/outbounds/vless.html"
    note: "encryption、flow 字段，核查日期 2026-12-02。"
  - title: "Xray 文档 · TLS 与 REALITY 传输安全"
    url: "https://xtls.github.io/config/transports/reality.html"
    note: "REALITY 客户端字段；文档说明 publicKey 已改名为 password。核查日期 2026-12-02。"
  - title: "Xray-core 讨论 #716 · VMessAEAD / VLESS 分享链接格式提案"
    url: "https://github.com/XTLS/Xray-core/discussions/716"
    note: "分享链接参数名 type、sni、fp、pbk、sid 等；该页自述为提案，字段可能调整。"
faq:
  - q: "V2Ray节点和机场是什么关系？"
    a: "机场是提供服务的商家，节点是它分配给你的一台台服务器及其连接参数。一份订阅通常包含多个节点，客户端把它们解析成列表供你选择。"
  - q: "alterId 应该填多少？"
    a: "V2Fly 文档建议 VMess 的 alterId 设为 0，此时启用 VMessAEAD；客户端的值不能大于服务端设置。以服务商下发的配置为准，不要自行改动。"
  - q: "VLESS 的 encryption 能不能留空？"
    a: "按 Xray 文档，VLESS 的 encryption 不能为空，不加密时需要显式写 none；启用 VLESS Encryption 时客户端与服务端的值必须匹配。"
  - q: "REALITY 节点里的公钥是不是可以公开分享？"
    a: "Xray 文档已把客户端的 publicKey 改名为 password，原因正是它由客户端持有，不应随意公开。连同 UUID、shortId 一起，都不要发到公开场合。"
  - q: "节点名称里写的地区和倍率可信吗？"
    a: "节点名称由服务商自行填写，只是标签。地区可以自己在使用中观察，倍率以服务商的计费说明为准，名称本身不构成任何保证。"
  - q: "节点延迟显示超时就是节点坏了吗？"
    a: "不一定。客户端内核版本过旧、不支持该传输方式、系统时间偏差过大或本地网络问题都可能导致超时，先按故障排查步骤逐项检查。"
---

## V2Ray节点是什么

V2Ray节点，指的是一台代理服务器连同客户端连接它所需的全部参数：服务器地址、端口、用户 ID、协议、传输方式和传输安全设置等。客户端拿到这些参数，就能生成一条出站（outbound）配置并建立连接。机场给出的订阅，本质上就是一组节点参数的集合，客户端更新订阅后把它们解析为节点列表。

节点参数大多是敏感信息。下文所有示例都使用占位符，请不要在公开场合粘贴自己的真实节点。

## 节点名称怎么看

节点名称（分享链接中 `#` 后面的备注）由服务商自行填写，常见写法会包含几类信息：

- **地区或城市**：如“香港”“日本”“新加坡”，或用国旗符号表示；
- **序号**：同一地区的多个节点用 01、02 区分；
- **线路说明**：如“中转”“专线”“IPLC”，这是服务商的自我描述，含义见 [V2Ray专线机场](/airports/dedicated/)；
- **倍率**：如“×1.5”“0.5x”，表示计费系数；
- **用途标签**：如“流媒体”“游戏”。

名称只是标签，并不由协议约束。判断节点真实表现，需要按 [测速方法](/speedtest/) 自己测量。

## 节点配置字段百科

下面按 V2Fly 与 Xray 官方文档整理常见字段。不同客户端界面上的中文名称可能不同，但含义一致。

### 地址与端口

- **address**：服务器地址，可以是域名、IPv4 或 IPv6。
- **port**：服务器端口，通常与服务端监听端口相同。

### 用户 ID 与 alterId

- **id / UUID**：用户 ID。VMess 要求为合法 UUID；Xray 文档说明 VLESS 的 id 也可以是 30 字节以内的任意字符串，会映射为对应 UUID。
- **alterId**：仅 VMess 使用。V2Fly 文档建议设为 0 以启用 VMessAEAD，客户端取值不能超过服务端。

### 加密方式

- **VMess security**：可选 `aes-128-gcm`、`chacha20-poly1305`、`auto`、`none`、`zero`。文档推荐 `auto`，并提醒 `none` 与 `zero` 只应在启用 TLS 且校验证书时使用。
- **VLESS encryption**：不能为空，不加密时写 `none`；启用 VLESS Encryption 时两端必须一致。协议差异见 [VMess](/protocols/vmess/) 与 [VLESS](/protocols/vless/)。

### 传输方式（network / type）

V2Fly 配置中用 `network` 指定传输方式，例如 `tcp`、`ws`、`grpc`；分享链接中对应参数为 `type`。Xray 新版文档已扩展出 XHTTP 等方式。客户端内核必须支持该传输方式，否则节点无法连接，详见 [WebSocket](/protocols/websocket/)、[gRPC](/protocols/grpc/)、[XHTTP](/protocols/xhttp/)。

### path 与 host

用于 WebSocket、HTTPUpgrade、XHTTP 等基于 HTTP 的传输。`path` 是请求路径，默认 `/`；`host` 是请求中的 Host 值。Xray 文档说明客户端按 `host`、`headers`、`address` 的顺序确定 Host。

### security、sni、alpn 与 fingerprint

- **security**：传输层安全，取值 `none`、`tls`，Xray 另有 `reality`。
- **sni（serverName）**：TLS 握手时声明的服务器名称，证书须覆盖该名称；为空时通常回落到 address 中的域名。
- **alpn**：握手时协商的应用层协议列表，文档默认值为 `h2` 与 `http/1.1`。
- **fingerprint（fp）**：Xray 用于模拟浏览器 TLS 指纹，默认 `chrome`，REALITY 节点必须填写。

更多原理见 [TLS](/protocols/tls/)。

### flow

VLESS 的流控字段，用于选择 XTLS 算法。常见值为 `xtls-rprx-vision`；留空表示普通 TLS 代理。Xray 文档说明 XTLS 只能与 TCP+TLS/REALITY 或启用的 VLESS Encryption 搭配，见 [XTLS Vision](/protocols/xtls-vision/)。

### REALITY 专用字段

- **公钥（pbk）**：Xray 文档已将客户端字段 `publicKey` 改名为 `password`，是与服务端私钥配对的值；
- **shortId（sid）**：须是服务端 shortIds 之一，偶数位十六进制，最长 16 位，服务端允许时可为空；
- **spiderX（spx）**：初始爬虫路径参数。

详见 [REALITY](/protocols/reality/)。

### 一个占位符示例

```text
vless://<your-uuid>@example.com:443?type=tcp&security=reality&sni=example.com&fp=chrome&pbk=<public-key>&sid=<short-id>&flow=xtls-rprx-vision#Example-01
```

## 字段之间的依赖关系

这些字段并不是各自独立的，填错一个往往导致整条节点失效。理解它们的层级，有助于排查问题：

- **协议层**：address、port、id、alterId、encryption、flow 决定客户端如何与服务端完成身份认证。任何一项与服务端不一致，连接都会被拒绝。
- **传输层**：network、path、host 决定数据以什么形式承载。服务端使用 WebSocket 而客户端选了 TCP，连接同样无法建立。
- **安全层**：security、sni、alpn、fingerprint 以及 REALITY 的公钥和 shortId 决定 TLS 握手能否成功。证书域名与 sni 不匹配，是最常见的握手失败原因之一。

另外，VMess 对客户端与服务端的时间差比较敏感，系统时间偏差过大也会导致认证失败。手动修改节点参数前，最好先备份原始配置；更稳妥的做法是只通过订阅更新，不要逐项手改。

## 倍率是什么

倍率是服务商的计费系数：在“×2”的节点上使用 1GB，账户可能按 2GB 扣除；“×0.5”则相反。倍率不是协议字段，也不代表速度，具体扣费规则以服务商说明为准。估算用量可以用 [流量计算器](/tools/traffic-calculator/)。

## 如何读一份节点列表

1. 先看订阅里有哪些协议与传输方式，确认客户端内核能否识别，可借助 [协议识别工具](/tools/protocol-identifier/)；
2. 再看地区与倍率，按用途分组；
3. 用延迟测试筛掉超时节点，再用实际使用验证；
4. 订阅更新后名称和参数可能变化，不要依赖手动保存的旧节点。

节点和订阅的安全事项见 [节点安全](/security/nodes/)。理解了这些字段，再看任何一个V2Ray节点的配置，就能判断问题出在哪一层。
