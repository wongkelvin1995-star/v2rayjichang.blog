---
title: "V2Ray订阅链接格式详解：分享链接、YAML 与 JSON 逐字段说明"
description: "逐字段解释 V2Ray订阅链接格式：Base64 链接列表、vmess:// 的 Base64 JSON、vless:// 提案、ss:// 的 SIP002、trojan:// 约定，以及 mihomo YAML 与 sing-box JSON 结构，并标明哪些属于社区约定。"
h1: "V2Ray订阅链接格式：分享链接与配置文件逐字段说明"
path: "/subscription/formats/"
section: "subscription"
order: 1
navLabel: "订阅格式"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray订阅链接格式"
secondaryKeywords: ["vmess链接格式", "vless分享链接", "ss链接SIP002", "Clash订阅格式", "sing-box配置格式"]
intent: "informational"
references:
  - title: "v2rayN Wiki · VMess 分享链接说明"
    url: "https://github.com/2dust/v2rayN/wiki/Description-of-VMess-share-link"
    note: "vmess:// + Base64(JSON) 的字段定义。"
  - title: "XTLS/Xray-core Discussion #716 · VMessAEAD / VLESS 分享链接标准提案"
    url: "https://github.com/XTLS/Xray-core/discussions/716"
    note: "社区提案，维护者说明 VLESS 部分仍为草案，可能有不兼容变更。"
  - title: "Shadowsocks SIP002 · URI Scheme"
    url: "https://shadowsocks.org/doc/sip002.html"
  - title: "Trojan-Go 文档 · URL 方案（草案）"
    url: "https://p4gefau1t.github.io/trojan-go/developer/url/"
    note: "Trojan-Go 自身的草案；trojan:// 无统一官方规范。"
  - title: "mihomo 文档 · VLESS 出站"
    url: "https://wiki.metacubex.one/config/proxies/vless/"
  - title: "sing-box 文档 · VLESS 出站"
    url: "https://sing-box.sagernet.org/configuration/outbound/vless/"
  - title: "RFC 4648 · Base64 编码"
    url: "https://www.rfc-editor.org/rfc/rfc4648"
faq:
  - q: "vmess:// 和 vless:// 的链接结构为什么完全不同？"
    a: "v2rayN 常用的 vmess:// 是把一段 JSON 整体 Base64 编码；vless:// 采用 URI 形式，用户 ID 放在 @ 前，其他参数写在查询串里，依据是 Xray-core 讨论区的分享链接提案。"
  - q: "VLESS 分享链接有官方标准吗？"
    a: "目前是 Xray-core 讨论区 #716 中的社区提案，维护者说明 VLESS 部分仍属草案，可能出现不兼容变更。v2rayN Wiki 的 VLESS 分享链接页也指向这一提案。"
  - q: "ss:// 链接里的乱码部分是什么？"
    a: "按 SIP002，userinfo 部分是“加密方法:密码”。传统 AEAD 方法推荐用 Base64URL 编码；Shadowsocks 2022 方法不允许 Base64URL，必须用百分号编码。"
  - q: "Base64 订阅列表有官方规范吗？"
    a: "没有统一的官方规范，属于客户端之间形成的社区约定：多行分享链接合并后整体 Base64 编码。具体能否解析以客户端实现为准。"
  - q: "Clash YAML 能直接改成 sing-box JSON 用吗？"
    a: "不能直接互换。两者字段名和结构不同，例如端口在 mihomo 中是 port，在 sing-box 中是 server_port。转换需要专门工具，且要注意订阅安全。"
---

## V2Ray订阅链接格式概览

V2Ray订阅链接格式可以分成两大类：**分享链接**（一行描述一个节点）和**完整配置文件**（包含节点、分组和规则）。下表标出每种格式的依据。以下示例全部是占位符。

| 格式 | 依据 | 主要用于 |
| --- | --- | --- |
| Base64 链接列表 | 社区约定 | V2Ray 类客户端 |
| `vmess://` | v2rayN Wiki 定义 | V2Ray 类客户端 |
| `vless://` | Xray-core #716 社区提案 | Xray 类客户端 |
| `ss://` | SIP002 规范 | 大多数客户端 |
| `trojan://` | 社区约定 | 大多数客户端 |
| YAML | mihomo 文档 | Clash 类客户端 |
| JSON | sing-box 文档 | sing-box 类客户端 |

订阅的基本概念见 [V2Ray 订阅](/subscription/)。

## Base64 分享链接列表

V2Ray 类客户端常见的通用订阅，是把多行分享链接合并后整体做 Base64 编码（编码定义见 RFC 4648）。解码前后的结构如下：

```text
# 订阅返回（编码后）
<base64-of-all-lines>

# 解码后，每行一个节点
vmess://<base64-json>
vless://<your-uuid>@example.com:443?...#node-1
ss://<userinfo>@example.com:8388#node-2
```

这种格式没有统一的官方规范，属于客户端之间的社区约定。实践中要注意几点：

- 编码可能是标准 Base64，也可能是 URL 安全的 Base64URL，末尾的填充符 `=` 有时被省略，客户端的容错程度不同。
- 解码后的换行符可能是 `\n` 或 `\r\n`。
- 列表中可以混合多种协议，客户端会跳过自己无法识别的行，因此“导入的节点数少于订阅内节点数”并不罕见。
- 列表只携带节点，不携带分组和分流规则，路由需要在客户端本地设置。

## vmess:// 链接

v2rayN Wiki 的定义是 `vmess://` 后接一段 Base64 编码的 JSON：

```json
{
  "v": "2",
  "ps": "<node-name>",
  "add": "example.com",
  "port": "443",
  "id": "<your-uuid>",
  "aid": "0",
  "scy": "auto",
  "net": "ws",
  "type": "none",
  "host": "example.com",
  "path": "/<path>",
  "tls": "tls",
  "sni": "example.com",
  "alpn": "h2,http/1.1",
  "fp": "chrome"
}
```

- `ps`：备注名；`add` / `port`：服务器地址与端口。
- `id`：用户 UUID；`aid`：alterId；`scy`：加密方式，缺省为 auto。
- `net`：传输方式；`type`：伪装类型。
- `host` / `path`：随传输方式含义不同，如 ws 下为 Host 与路径，grpc 下 `path` 表示 serviceName。
- `tls`、`sni`、`alpn`、`fp`：传输层安全相关参数。

由于这种格式把所有参数装进 JSON，新出现的传输方式或安全参数需要客户端各自扩展字段，不同客户端生成的 vmess:// 链接并不总能互相识别。这也是后来社区提出 URI 形式分享链接提案的原因之一。协议说明见 [VMess](/protocols/vmess/)。

## vless:// 链接

依据是 Xray-core 讨论区 #716 的分享链接提案，结构为：

```text
vless://<your-uuid>@example.com:443?encryption=none&security=tls&sni=example.com&fp=chrome&type=ws&host=example.com&path=%2F<path>#<node-name>
```

- `@` 前为用户 ID，后为地址与端口；IPv6 地址需加方括号。
- `encryption`：VLESS 默认 none。`flow`：如 `xtls-rprx-vision`。
- `type`：传输方式，如 tcp、ws、grpc、httpupgrade、xhttp。
- `security`：none、tls 或 reality；使用 REALITY 时还有 `pbk`（公钥）、`sid`（short ID），且 `fp` 为必填。
- `#` 后为节点描述，需百分号编码。

提案要求参数值使用 `encodeURIComponent` 转义，参数名区分大小写、不得重复。维护者说明 VLESS 部分仍为草案，客户端实现可能有差异。参见 [VLESS](/protocols/vless/)、[REALITY](/protocols/reality/)。

## ss:// 链接（SIP002）

SIP002 规定的结构为：

```text
ss://<userinfo>@example.com:8388/?plugin=<plugin-options>#<node-name>
```

- `userinfo`：`加密方法:密码`。传统 AEAD 方法推荐 Base64URL 编码；Shadowsocks 2022 方法**不允许** Base64URL，须百分号编码。
- `plugin`：可选插件参数，出现时地址后要有 `/`。
- `#` 后标签中的空格需写成 `%20`。

参见 [Shadowsocks](/protocols/shadowsocks/)。

## trojan:// 链接

trojan-gfw 官方文档未给出分享链接规范，常见写法属于社区约定：

```text
trojan://<your-password>@example.com:443?security=tls&sni=example.com&type=tcp#<node-name>
```

Trojan-Go 曾发布自己的 `trojan-go://` URL 草案，但不同客户端对 `trojan://` 扩展参数的识别并不一致。参见 [Trojan](/protocols/trojan/)。

## Clash / mihomo YAML

完整配置文件，节点写在 `proxies` 下，另有 `proxy-groups`、`rules` 等段：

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
    client-fingerprint: chrome
    ws-opts:
      path: /<path>
      headers:
        Host: example.com
```

注意 YAML 对缩进敏感，同一字段在 mihomo 与 V2Ray 中的名称也不同，例如 SNI 在这里写作 `servername`，指纹写作 `client-fingerprint`。mihomo 还支持 `proxy-providers`，以 `type: http`、`url`、`interval` 定期拉取节点集合。兼容说明见 [mihomo 兼容性](/compatibility/mihomo/)。

## sing-box JSON

sing-box 配置以 `inbounds`、`outbounds`、`route` 等为顶层键，节点写在 `outbounds` 中：

```json
{
  "outbounds": [
    {
      "type": "vless",
      "tag": "<node-name>",
      "server": "example.com",
      "server_port": 443,
      "uuid": "<your-uuid>",
      "tls": { "enabled": true, "server_name": "example.com" },
      "transport": { "type": "ws", "path": "/<path>" }
    }
  ]
}
```

字段与 V2Ray 的 JSON 配置并不相同，不能直接互换：V2Ray 把节点写在 `outbounds[].settings` 的嵌套结构里，传输参数放在 `streamSettings`；sing-box 则把地址、端口、TLS 和传输写成同一层的扁平字段。见 [sing-box 兼容性](/compatibility/sing-box/)。

## 如何判断手里是哪种格式

1. 文本以 `vmess://`、`vless://`、`ss://`、`trojan://` 开头：单个分享链接。
2. 一整段只含字母、数字和 `+/=` 或 `-_` 的文本：大概率是 Base64 链接列表，解码后再看每行开头。
3. 以 `proxies:` 等键开头、靠缩进分层：Clash/mihomo YAML。
4. 以 `{` 开头并含 `outbounds`：JSON 配置，再看字段是 sing-box 风格还是 V2Ray 风格。

## 小结

V2Ray订阅链接格式中，只有 SIP002 是成文规范，vmess:// 依据 v2rayN Wiki，vless:// 依据社区提案，Base64 列表与 trojan:// 属于社区约定。可用 [格式检查工具](/tools/format-checker/) 或 [协议识别工具](/tools/protocol-identifier/) 辅助判断，检查前先把地址、UUID、密码替换为占位符，原因见 [V2Ray 订阅安全](/security/subscription/)。
