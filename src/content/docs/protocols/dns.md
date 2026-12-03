---
title: "V2Ray DNS解析机制：内置DNS、FakeDNS与DNS泄漏原理"
description: "V2Ray DNS 是 V2Ray / Xray 核心内置的域名解析模块，用来为路由匹配和出站连接提供 IP。本文依据 V2Fly 与 Xray 官方文档，讲解 servers、hosts、queryStrategy、回退查询、FakeDNS 的工作方式，以及 DNS 泄漏是怎么产生的。"
h1: "V2Ray DNS：内置DNS模块、FakeDNS与DNS泄漏"
path: "/protocols/dns/"
section: "protocols"
order: 12
navLabel: "DNS 机制"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray DNS"
secondaryKeywords: ["V2Ray内置DNS", "Xray DNS配置", "FakeDNS", "DNS泄漏", "queryStrategy"]
intent: "informational"
references:
  - title: "V2Fly 官方文档 · DNS 服务器（DnsObject）"
    url: "https://www.v2fly.org/config/dns.html"
    note: "字段、服务器地址格式与回退规则，核查日期 2026-12-02"
  - title: "Project X 官方文档 · 内置 DNS 服务器"
    url: "https://xtls.github.io/config/dns.html"
    note: "Xray 的 queryStrategy、TCPL/DOHL/DOQL 等形式，核查日期 2026-12-02"
  - title: "Project X 官方文档 · FakeDNS"
    url: "https://xtls.github.io/config/fakedns.html"
  - title: "Project X 官方文档 · 路由（domainStrategy）"
    url: "https://xtls.github.io/config/routing.html"
  - title: "虚空终端 mihomo 文档 · DNS 配置"
    url: "https://wiki.metacubex.one/config/dns/"
faq:
  - q: "系统里的浏览器查询域名，会自动经过 V2Ray 内置 DNS 吗？"
    a: "不会自动经过。内置 DNS 主要服务于核心自身：路由按 IP 匹配时解析域名，或出站被设置为 UseIP 时解析目标。应用程序自己发起的 DNS 查询，要通过 TUN、透明代理加 DNS 出站，或让应用把域名交给代理（例如 SOCKS5 远程解析）才会进入核心。"
  - q: "servers 里写 localhost 是什么意思？"
    a: "按 V2Fly 与 Xray 文档，localhost 表示使用操作系统本身的 DNS 设置，这部分查询不受核心控制，也无法通过 DNS 的 tag 被路由规则匹配。"
  - q: "https:// 与 https+local:// 有什么区别？"
    a: "两者都是 DNS over HTTPS。https:// 形式的查询会经过核心的路由，可以被分配到代理出站；带 +local 的形式按文档会绕过路由、直接由 freedom 发出，通常用于服务器端或明确需要直连的场景。"
  - q: "FakeDNS 会不会影响停止代理后的上网？"
    a: "Xray 文档提醒，FakeDNS 可能污染本地 DNS 缓存，导致核心停止后系统一段时间无法正常解析。停止后若出现解析异常，清空系统 DNS 缓存或重连网络通常可以恢复，具体排查见故障排查页面。"
  - q: "设置了 expectIPs 有什么作用？"
    a: "expectIPs（Xray 中写作 expectedIPs）用于过滤某台 DNS 服务器返回的结果：只有落在指定 IP 范围内的地址才被采用，不匹配时查询会转向下一台服务器。它常和 geoip:cn 搭配，用来判断国内 DNS 的结果是否可信。"
  - q: "DNS 泄漏一定意味着代理失效吗？"
    a: "不一定。DNS 泄漏指域名查询没有按预期走代理或指定的服务器，流量本身仍可能经过代理。但它会暴露你访问了哪些域名，也可能拿到被污染的解析结果，因此仍值得处理。"
---

## 技术定义与所属层级

**V2Ray DNS** 指 V2Ray（V2Fly）和 Xray 核心中内置的域名解析模块，配置写在顶层的 `dns` 对象里。V2Fly 文档对它的定位很明确：内置 DNS 用来解析目标域名，并为路由匹配提供 IP 数据；它只处理基础的 A、AAAA 查询，不是一个功能完整的 DNS 服务器，完整功能建议交给 CoreDNS 等专门软件。

在代理的分层里，它不属于传输协议，也不属于加密层，而是位于**路由层的辅助位置**：路由要按 IP 判断时向它要结果，出站需要把域名换成 IP 时也找它。

## 发展背景

早期代理工具多把域名原样转发给服务器解析。分流需求出现后，客户端需要在本地判断域名对应的 IP 属于哪个地区，于是 V2Ray 在核心中加入了 DNS 模块，之后陆续增加了 DoH（v4.22.0 起的 `https+local://`）、DoQ（v4.34.0 起的 `quic+local://`）、FakeDNS（v4.35.0 起）以及 `disableFallback`、`skipFallback` 等回退控制选项（版本号取自 V2Fly 文档，核查日期 2026-12-02）。Xray 在此基础上继续扩展，例如 `queryStrategy` 增加了 `UseSystem`。

## 工作原理

一次解析请求进入内置 DNS 后，大致按以下顺序处理：

1. **hosts 静态表**：命中则直接返回；如果映射到的是另一个域名，就用新域名重新开始解析。
2. **按 domains 优先匹配**：某台服务器的 `domains` 列表包含该域名时，优先向它查询；查询失败，或结果不符合 `expectIPs`，就换下一台。
3. **回退查询**：优先服务器全部失败后，默认会向其余未设置 `skipFallback` 的服务器继续查询；设置 `disableFallback: true` 可关闭这一行为。
4. **缓存**：结果默认缓存，`disableCache` 可关闭。

查询本身怎么发出去取决于地址写法。按 Xray 文档：`IP:端口`（UDP）、`tcp://`、`https://` 会经过核心路由，可以被规则分配到代理出站；`tcp+local://`、`https+local://`、`quic+local://` 绕过路由直接发出；`localhost` 则交给操作系统，核心无法控制。

### 谁会调用内置 DNS

- 路由 `domainStrategy` 为 `IPIfNonMatch` 或 `IPOnDemand` 时，用于把域名换成 IP 再匹配 `ip` 规则；默认的 `AsIs` 不解析。
- freedom 出站的 `domainStrategy` 设为 `UseIP` 等值时；默认 `AsIs` 不使用内置 DNS。
- 在 TUN 或透明代理里，配合 DNS 出站把系统的 53 端口查询劫持进来。

### FakeDNS

FakeDNS 不做真实解析，而是从一段保留地址池里给每个域名分配一个“假 IP”并记录映射。应用拿着假 IP 发起连接后，入站的 sniffing 在 `destOverride` 中启用 `fakedns`，就能把假 IP 还原成域名再交给代理。Xray 文档说明，若只在 `servers` 里写了 `fakedns` 而没有单独配置，会按 `queryStrategy` 自动使用 `198.18.0.0/15` 和/或 `2001:2::/48`。

## 主要功能

- 为基于 IP 的路由规则提供解析结果；
- 按域名把查询分配给不同的上游（例如国内域名交给国内 DNS）；
- 通过 `expectIPs` 校验结果，过滤不符合预期的地址；
- 通过 `clientIp` 携带 EDNS Client Subnet，让上游返回更合适的 CDN 地址（上游需支持）；
- 用 `tag` 标记 DNS 自身发出的流量，让路由用 `inboundTag` 单独处理；
- 通过 FakeDNS 缩短首次连接前的等待，并帮助透明代理识别域名。

## 实际应用场景

最常见的是分流场景：国内域名交给国内 DNS 并用 `expectIPs: ["geoip:cn"]` 校验，其余域名交给经代理的 DoH。其次是 TUN 模式：系统所有 DNS 查询被路由到 DNS 出站，再进入内置 DNS 或 FakeDNS 处理，相关机制见 [TUN 模式](/guides/tun/)。分流规则本身的写法见 [GeoIP 分流](/protocols/geoip/) 与 [GeoSite 分流](/protocols/geosite/)。

## 适用客户端与版本要求

`dns` 对象是核心配置，因此只要客户端使用 V2Ray 或 Xray 核心，原理都相同，差别在于图形界面开放了多少选项。上文提到的字段各有最低版本，例如 `queryStrategy` 需要 V2Ray v4.37.0 以上，`disableFallbackIfMatch` 需要 v4.40.2 以上。当前核心版本见 [客户端版本查询](/tools/client-versions/)。mihomo 内核的 DNS 配置（如 `enhanced-mode: fake-ip`）字段名与 V2Ray 不通用。

## 技术限制

- 只处理 A / AAAA 记录，其他类型的查询按出站设置丢弃或放行；
- `localhost` 与 `+local` 形式不受路由控制，`tag` 对它们无效；
- FakeDNS 返回的假 IP 若无法还原为域名，连接会失败；
- FakeDNS 可能在核心停止后残留在系统缓存里；
- V2Fly 文档提醒：DNS 的 `queryStrategy` 与 freedom 的 `domainStrategy` 设成不同 IP 版本时，Go 运行时可能接管解析，造成泄漏。

## 安全注意事项

**DNS 泄漏**是本主题最需要理解的风险：域名查询没有按你设计的路径发出，而是被系统直接发给了本地网络的 DNS。常见原因有三类：只开系统代理，应用自己在本机先做了解析；Windows 多网卡时会向多个接口并行发送查询（sing-box 与 mihomo 文档都提到用 strict route 处理这一问题）；配置里使用了 `localhost` 或 `+local` 上游。泄漏会暴露访问的域名，也可能得到被污染的结果。具体的排查与修复步骤请看 [DNS 故障排查](/troubleshooting/dns/)，本页不重复。此外，不要在公开截图里展示含有真实服务器地址的配置。

## 与相关技术的比较

| 方式 | 是否真实解析 | 首次连接等待 | 主要风险 |
|---|---|---|---|
| 系统 DNS（localhost） | 是 | 取决于本地网络 | 不受核心控制，易泄漏 |
| 内置 DNS + DoH | 是 | 需等待查询 | 配置较复杂 |
| FakeDNS | 否，返回假 IP | 几乎无等待 | 停止后缓存残留、映射失效 |
| 远程解析（交给服务器） | 由服务器解析 | 无本地等待 | 本地无法按 IP 分流 |

## 相关知识

- [GeoIP 分流](/protocols/geoip/)：`expectIPs` 与 IP 规则常用的数据来源
- [GeoSite 分流](/protocols/geosite/)：按域名分配 DNS 上游的列表来源
- [系统代理](/protocols/system-proxy/)：为什么只开系统代理时 DNS 仍在本机解析
- [TUN 模式](/guides/tun/)：在系统层面接管 DNS 查询
- [DNS 故障排查](/troubleshooting/dns/)：解析失败、泄漏的修复步骤
- [Xray Core](/core/xray/) 与 [V2Fly 核心](/core/v2fly/)

理解 V2Ray DNS 的关键只有一点：它服务于核心的路由和出站，而不是自动接管整台设备的解析，需要接管时要配合 TUN 或透明代理。
