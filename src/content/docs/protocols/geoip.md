---
title: "GeoIP分流原理：geoip.dat数据来源、规则写法与局限"
description: "GeoIP分流是按目标 IP 所属国家或地区决定走代理还是直连的路由方式。本文依据 V2Fly、Xray 官方文档和 v2fly/geoip 项目，讲解 geoip.dat 的数据来源、geoip:cn 等规则写法、domainStrategy 的影响与常见局限。"
h1: "GeoIP分流：按IP归属地决定直连或代理"
path: "/protocols/geoip/"
section: "protocols"
order: 13
navLabel: "GeoIP 分流"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "GeoIP分流"
secondaryKeywords: ["geoip.dat", "geoip:cn", "geoip:private", "IP分流规则", "V2Ray路由规则"]
intent: "informational"
references:
  - title: "V2Fly 官方文档 · 路由（RuleObject 的 ip 字段）"
    url: "https://www.v2fly.org/config/routing.html"
    note: "geoip:cn、geoip:!cn、geoip:private、ext: 写法，核查日期 2026-12-02"
  - title: "Project X 官方文档 · 路由"
    url: "https://xtls.github.io/config/routing.html"
    note: "domainStrategy 三种取值与 ! 取反语法"
  - title: "GitHub · v2fly/geoip"
    url: "https://github.com/v2fly/geoip"
    note: "数据来源与每月发布说明"
  - title: "V2Fly 官方文档 · 环境变量（资源目录）"
    url: "https://www.v2fly.org/config/env.html"
faq:
  - q: "geoip:cn 和 geoip:private 分别匹配什么？"
    a: "按 V2Fly 文档，geoip:cn 匹配中国大陆的 IP 段，geoip:private 匹配所有私有地址（如局域网网段），通常把后者设为直连，避免访问路由器、NAS 时绕到代理。"
  - q: "访问一个域名，为什么 GeoIP 规则没有生效？"
    a: "路由默认的 domainStrategy 是 AsIs，不会把域名解析成 IP，所以只写了 ip 规则时，以域名形式到达的请求不会被匹配。需要改为 IPIfNonMatch 或 IPOnDemand，或同时写 GeoSite 域名规则。"
  - q: "geoip.dat 多久更新一次？"
    a: "v2fly/geoip 项目说明其文件每月自动生成并发布。客户端内置的文件版本取决于客户端发布时间，也可以手动替换为官方发布的新文件。"
  - q: "geoip.dat 应该放在哪里？"
    a: "V2Fly 文档说明，资源目录默认与 v2ray 程序同路径，可以通过 V2RAY_LOCATION_ASSET 环境变量修改。图形客户端一般有自己的资源目录，以客户端说明为准。"
  - q: "GeoIP 判断地区百分之百准确吗？"
    a: "不是。IP 地理位置数据库本身有误差，跨国 CDN 和任播地址也很难对应到单一地区。GeoIP 适合做大方向分流，个别站点需要用域名规则单独指定。"
  - q: "能不能写反向规则，比如“非中国 IP 走代理”？"
    a: "可以。V2Fly 文档给出 geoip:!cn 写法，Xray 文档使用在条目前加 ! 的写法（如 !geoip:cn）。两者语法细节不同，迁移配置时要按所用核心的文档调整。"
---

## 技术定义与所属层级

**GeoIP分流**是一种路由策略：核心拿到连接的目标 IP 后，查询它属于哪个国家或地区，再根据规则决定把连接交给哪个出站（代理、直连或阻断）。在 V2Ray / Xray 中，它体现为路由规则 `rules` 里的 `ip` 字段，例如 `"ip": ["geoip:cn"]`。它属于**路由层**，与 VMess、VLESS 等传输协议无关，同一套 GeoIP 规则可以配合任何出站使用。

## 发展背景

“国内网站直连、国外网站走代理”是最常见的需求。最初人们手工维护中国大陆 IP 段列表，后来 V2Ray 把这类数据打包为二进制文件 `geoip.dat`，在路由中用 `geoip:` 前缀直接引用。V2Fly 社区维护的 [v2fly/geoip](https://github.com/v2fly/geoip) 项目负责生成这份文件，项目说明称其每月自动发布，除 `geoip.dat` 外还提供只含中国与私有地址的 `geoip-only-cn-private.dat`，以及单独的 `cn.dat`、`private.dat`。

## 工作原理

### 数据从哪里来

按 v2fly/geoip 项目说明，它的输入可以是 MaxMind GeoLite2 国家数据、DB-IP Lite 国家数据、私有地址段列表以及纯文本 IP/CIDR 列表，生成后按国家/地区代码分成多个标签（如 `cn`、`us`、`jp`），再加上 `private` 等特殊标签。

### 规则如何匹配

1. 连接到达路由模块，核心依次检查每条规则；
2. 如果目标本身就是 IP，直接在 `geoip.dat` 对应标签中查找所属网段；
3. 如果目标是域名，是否解析取决于 `domainStrategy`：
   - `AsIs`（默认）：不解析，`ip` 规则对域名不生效；
   - `IPIfNonMatch`：先用域名规则匹配一遍，都没匹配上时再用 [内置 DNS](/protocols/dns/) 解析成 IP 匹配 `ip` 规则；
   - `IPOnDemand`：遇到 `ip` 规则时立即解析。
4. 第一条命中的规则决定出站；都不命中则走第一个出站。

### 规则写法

- `geoip:cn`、`geoip:private`：引用内置文件中的标签；
- `10.0.0.0/8` 等 CIDR：直接写网段；
- `ext:文件名:标签`：引用资源目录中的其他 dat 文件，例如 `ext:cn.dat:cn`；
- 取反：V2Fly 文档写作 `geoip:!cn`，Xray 文档写作 `!geoip:cn`。

```json
{
  "domainStrategy": "IPIfNonMatch",
  "rules": [
    { "type": "field", "ip": ["geoip:private"], "outboundTag": "direct" },
    { "type": "field", "ip": ["geoip:cn"], "outboundTag": "direct" }
  ]
}
```

## 主要功能

- 按国家/地区把流量分到不同出站；
- 让局域网、私有地址始终直连；
- 为 DNS 的 `expectIPs` 提供校验依据，判断国内 DNS 返回的结果是否落在国内网段；
- 通过 `ext:` 加载自定义 IP 列表，实现更细的分流。

## 实际应用场景

- **绕过大陆**：私有地址和 `geoip:cn` 直连，其余走代理，v2rayN Wiki 中把这类常用设置称为“绕过大陆”；
- **只代理特定地区**：例如只有某国 IP 走某个出站；
- **作为兜底**：域名规则覆盖不到的连接（如应用直接用 IP 通信）由 GeoIP 兜底判断；
- **TUN 模式下**：系统所有流量都进入核心，很多连接只有 IP，没有域名，GeoIP 的作用更明显，参见 [TUN 模式](/guides/tun/)。

## 适用客户端与版本要求

`geoip:` 语法属于 V2Ray / Xray 核心路由功能，使用这两个核心的客户端都可以使用；`geoip:private` 在 V2Fly 文档中注明需要 V2Ray 3.5 以上。资源目录默认与核心程序同路径，可通过 `V2RAY_LOCATION_ASSET` 环境变量指定（V2Fly 文档）。v2rayNG 的 README 说明其 dat 文件位于应用的 `files/assets` 目录。Clash 系内核（如 mihomo）使用 `GEOIP,CN,DIRECT` 形式的规则，数据文件和写法都不同，不能直接套用。

## 技术限制

- **数据有误差**：IP 归属地数据库依赖注册信息与测量，不同数据源结论可能不同；
- **CDN 与任播**：同一服务在不同地区可能返回不同 IP，按 IP 判断地区不总能代表网站所在地；
- **需要解析**：对域名使用 GeoIP 依赖本地 DNS 解析，解析结果被污染时判断也会出错；
- **文件时效**：客户端内置的 `geoip.dat` 可能落后于最新发布。

## 安全注意事项

只从官方 Releases 获取 `geoip.dat`，下载后可对照项目提供的 `.sha256sum` 校验。为了 GeoIP 匹配而在本地解析域名，会让这些查询先经过本地 DNS，有暴露访问记录的可能，相关原理见 [V2Ray DNS](/protocols/dns/)，修复步骤见 [DNS 故障排查](/troubleshooting/dns/)。

## 与相关技术的比较

| 维度 | GeoIP 分流 | GeoSite 分流 |
|---|---|---|
| 判断依据 | 目标 IP 所属地区 | 目标域名所属类别 |
| 是否需要解析 | 域名目标需要 | 不需要 |
| 优势 | 能处理纯 IP 连接 | 精确到站点，不受 CDN 影响 |
| 劣势 | 依赖解析与数据库准确性 | 列表覆盖不到的域名无法匹配 |

两者通常组合使用：先用 [GeoSite 分流](/protocols/geosite/) 处理已知站点，再用 GeoIP 兜底。

## 相关知识

- [GeoSite 分流](/protocols/geosite/)
- [V2Ray DNS](/protocols/dns/)
- [系统代理](/protocols/system-proxy/)
- [TUN 模式](/guides/tun/)
- [V2Fly 核心](/core/v2fly/) · [Xray Core](/core/xray/)
- [V2Ray 与 Clash 对比](/compare/v2ray-clash/)

总结：GeoIP分流解决的是“这个 IP 在哪里”的问题，用好它的前提是理解 `domainStrategy` 和本地 DNS 的配合。
