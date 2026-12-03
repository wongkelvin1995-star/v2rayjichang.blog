---
title: "GeoSite分流原理：geosite.dat域名列表、分类与属性写法"
description: "GeoSite分流是按目标域名所属类别决定直连或代理的路由方式。本文依据 v2fly/domain-list-community 与 V2Fly、Xray 路由文档，讲解 geosite.dat 的生成方式、geosite:cn 等分类、@属性过滤、规则前缀与常见局限。"
h1: "GeoSite分流：按域名类别决定直连或代理"
path: "/protocols/geosite/"
section: "protocols"
order: 14
navLabel: "GeoSite 分流"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "GeoSite分流"
secondaryKeywords: ["geosite.dat", "geosite:cn", "domain-list-community", "域名分流规则", "geolocation-!cn"]
intent: "informational"
references:
  - title: "GitHub · v2fly/domain-list-community"
    url: "https://github.com/v2fly/domain-list-community"
    note: "data 目录格式、属性与构建方式，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · 路由（RuleObject 的 domain 字段）"
    url: "https://www.v2fly.org/config/routing.html"
    note: "geosite:cn 等于 geolocation-cn 与 tld-cn 的合集"
  - title: "Project X 官方文档 · 路由"
    url: "https://xtls.github.io/config/routing.html"
    note: "domain、full、keyword、regexp、dotless 与 geosite:xxx@attr 写法"
faq:
  - q: "geosite:cn 包含哪些域名？"
    a: "V2Fly 路由文档说明，geosite:cn 相当于 geolocation-cn 与 tld-cn 的合集，即在中国大陆提供服务的站点域名，加上由中国管理的顶级域名。"
  - q: "geosite:google@cn 是什么意思？"
    a: "@ 后面是属性过滤。它表示只取 google 分类中带有 cn 属性的那部分域名。属性写在 domain-list-community 的数据文件里，会保留到最终生成的文件中。"
  - q: "为什么旧教程里的 geolocation-cn@!cn 不能用了？"
    a: "domain-list-community 说明已从中国列表中移除 @!cn 规则，geosite:geolocation-cn@!cn 不再可用，项目建议改用 geosite:category-cn-expat。"
  - q: "GeoSite 分流需要先解析域名吗？"
    a: "不需要。GeoSite 直接拿目标域名与列表比对，不依赖 DNS 结果，因此也不会因为解析被污染而误判。前提是请求以域名形式到达核心。"
  - q: "列表里没有我要的网站怎么办？"
    a: "可以在路由规则里直接写 domain:example.com 之类的自定义条目，放在 GeoSite 规则之前；也可以向 domain-list-community 提交 PR，项目要求经其他成员审核并通过自动校验后才会合并。"
  - q: "GeoSite 列表决定了哪些网站应该被代理吗？"
    a: "不是。项目明确说明它是中立的，只负责按类别整理域名，并不主张某个域名应被阻断或代理。走哪个出站完全由你的路由规则决定。"
---

## 技术定义与所属层级

**GeoSite分流**是按目标**域名**所属类别来选择出站的路由策略。V2Ray / Xray 在路由规则的 `domain` 字段中用 `geosite:类别名` 引用预置的域名列表，例如 `geosite:cn`、`geosite:category-ads-all`。这些列表打包在 `geosite.dat` 中。它和 [GeoIP 分流](/protocols/geoip/) 一样属于**路由层**，与使用哪种代理协议无关。

## 发展背景

按 IP 分流需要先解析域名，而且 CDN 会让同一网站在不同地区对应不同 IP，判断容易出错。于是社区开始直接按域名整理列表。[v2fly/domain-list-community](https://github.com/v2fly/domain-list-community) 就是 V2Fly 社区维护的域名列表项目。它的 README 强调项目是中立的，不主张任何域名应该被阻断或代理，只提供分类数据，具体怎么用由使用者的路由规则决定。项目的发布文件名为 `dlc.dat`，客户端和核心通常以 `geosite.dat` 的名字使用它。

## 工作原理

### 列表如何生成

项目的 `data/` 目录里，**每个文件就是一个分类**，文件名即 `geosite:` 后面的名字。文件中每行一条规则：

- `domain:`：匹配该域名及其子域名，前缀可省略；
- `full:`：只匹配完整域名；
- `keyword:`、`regexp:`：子串和正则匹配，项目不鼓励添加，因为容易误用且匹配开销大；
- `include:文件名`：引入另一个分类，可带属性只引入部分规则；
- `@属性`：给规则打标签，例如 `@ads`、`@cn`。

构建程序会展开引用、去重排序，最终生成二进制文件，并在 Releases 中发布 `dlc.dat` 及其校验文件。

### 规则如何匹配

请求以域名形式到达路由模块后，核心把域名与规则中引用的分类逐一比对，第一条命中的规则决定出站。与 GeoIP 不同，这一步**不需要 DNS 解析**。Xray 文档列出的域名写法包括纯字符串（子串匹配）、`regexp:`、`domain:`、`keyword:`、`full:`、`dotless:`、`geosite:` 与 `ext:文件:标签`。

```json
{
  "rules": [
    { "type": "field", "domain": ["geosite:category-ads-all"], "outboundTag": "block" },
    { "type": "field", "domain": ["geosite:cn"], "outboundTag": "direct" },
    { "type": "field", "domain": ["geosite:geolocation-!cn"], "outboundTag": "proxy" }
  ]
}
```

上面的写法与 domain-list-community README 中的示例思路一致：广告类阻断、中国站点直连、非中国站点走代理。

### 属性过滤

`geosite:分类@属性` 只取分类中带该属性的规则，例如 `geosite:google@cn`。项目说明，以往的 `xxx-ads` 独立广告列表已移除，应改用 `geosite:xxx@ads`；`category-ads` 系列不受影响。

## 主要功能

- 按站点类别分流，不受 CDN 地址变化影响；
- 屏蔽广告或跟踪域名（交给 blackhole 等阻断出站）；
- 为 [内置 DNS](/protocols/dns/) 的 `domains` 字段提供列表，把不同类别的域名交给不同上游解析；
- 通过 `ext:` 加载自制的域名列表。

## 实际应用场景

- **绕过大陆**：`geosite:cn` 直连，其余走代理；
- **DNS 分流**：国内站点交给国内 DNS，其余交给经代理的 DoH，减少解析污染与泄漏；
- **广告过滤**：`geosite:category-ads-all` 指向阻断出站；
- **特定服务单独出站**：例如把某个流媒体分类交给指定节点。

## 适用客户端与版本要求

`geosite:` 语法属于 V2Ray / Xray 核心路由功能，使用这两个核心的客户端都能用，图形界面通常提供预置的路由模板。文件放在资源目录中，V2Fly 默认与程序同路径，可用 `V2RAY_LOCATION_ASSET` 修改。v2rayNG 的 README 提到它的下载功能会获取 Loyalsoldier/v2ray-rules-dat 增强版文件，也可手动导入官方列表。Clash 系内核（mihomo）使用 `GEOSITE,cn,DIRECT` 形式，分类名可能相同，但规则语法不同。当前核心版本见 [客户端版本查询](/tools/client-versions/)。

## 技术限制

- **覆盖有限**：列表之外的域名不会命中，需要自定义规则或 GeoIP 兜底；
- **只对域名有效**：应用直接用 IP 连接时，GeoSite 无从判断，常见于 TUN 模式下；
- **分类会调整**：社区会合并、拆分或移除分类和属性，旧配置可能失效（如 `@!cn`）；
- **不同来源不兼容**：第三方增强版文件的分类名与官方版不一定一致，替换前要核对。

## 安全注意事项

只从项目官方 Releases 获取列表文件，并用发布的校验文件核对。替换为第三方增强版时，要清楚它由谁维护、包含哪些额外分类。规则顺序很重要：如果把宽泛的直连规则放在前面，原本想走代理的域名可能被直连发出。

## 与相关技术的比较

| 维度 | GeoSite 分流 | GeoIP 分流 | 自定义 domain 规则 |
|---|---|---|---|
| 判断依据 | 域名分类 | IP 归属地 | 手写域名 |
| 需要 DNS | 否 | 域名目标需要 | 否 |
| 维护成本 | 社区维护 | 社区维护 | 自己维护 |
| 适合 | 常见站点批量分流 | 纯 IP 连接兜底 | 个别站点例外 |

## 相关知识

- [GeoIP 分流](/protocols/geoip/)
- [V2Ray DNS](/protocols/dns/)
- [系统代理](/protocols/system-proxy/)
- [TUN 模式](/guides/tun/)
- [V2Fly 核心](/core/v2fly/) · [Xray Core](/core/xray/)
- [V2Ray 与 Clash 对比](/compare/v2ray-clash/)

总结：GeoSite分流按“域名属于哪一类”做判断，不依赖解析，适合承担大部分分流工作，再由 GeoIP 处理列表覆盖不到的连接。
