---
title: "V2Ray TUN模式详解：虚拟网卡原理、客户端支持与权限"
description: "V2Ray TUN模式通过虚拟网卡在网络层接管设备流量，可覆盖不读取系统代理的程序和 UDP。本文依据 Xray、sing-box、mihomo 官方文档和 Android VpnService 说明，讲解 TUN 原理、各平台客户端支持、权限要求、DNS 与回环等常见坑。"
h1: "V2Ray TUN模式：虚拟网卡原理、客户端与常见坑"
path: "/guides/tun/"
section: "guides"
order: 7
navLabel: "TUN 模式"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray TUN模式"
secondaryKeywords: ["TUN模式", "虚拟网卡", "Xray TUN", "sing-box tun", "strict_route", "TUN和系统代理区别"]
intent: "informational"
references:
  - title: "Project X 官方文档 · TUN 入站"
    url: "https://xtls.github.io/config/inbounds/tun.html"
    note: "平台、autoSystemRoutingTable、DNS 泄漏与回环说明，核查日期 2026-12-02"
  - title: "sing-box 文档 · TUN 入站"
    url: "https://sing-box.sagernet.org/configuration/inbound/tun/"
    note: "auto_route、strict_route、stack 弃用说明，核查日期 2026-12-02"
  - title: "虚空终端 mihomo 文档 · TUN"
    url: "https://wiki.metacubex.one/config/inbound/tun/"
  - title: "Android Developers · VpnService"
    url: "https://developer.android.com/reference/android/net/VpnService"
  - title: "GitHub · clash-verge-rev/clash-verge-rev"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
  - title: "Wintun 官方站点"
    url: "https://www.wintun.net/"
faq:
  - q: "TUN 模式和系统代理有什么区别？"
    a: "系统代理依赖应用主动读取代理设置，主要覆盖浏览器等 TCP 流量；TUN 创建虚拟网卡并修改系统路由，在网络层接管流量，不读代理设置的程序和 UDP 也会进入核心。代价是需要更高权限，配置也更复杂。"
  - q: "Android 上开启代理时为什么系统提示“连接请求”？"
    a: "Android 的 VpnService 要求应用先调用 prepare() 获得用户授权，系统随即弹出确认框。按官方文档，同一时间只能有一个 VPN 连接，启用新的会让原有的虚拟接口失效。"
  - q: "Xray 核心本身能开 TUN 吗？"
    a: "按 Xray 文档，Xray 提供 tun 入站，可在 Windows、Linux、macOS、FreeBSD 上直接创建接口；Android 和 iOS 上不能单独使用，需要由外部应用通过 XRAY_TUN_FD 环境变量传入文件描述符。"
  - q: "开启 TUN 后反而完全断网，是什么原因？"
    a: "常见原因是回环：核心自己发往服务器的连接又被路由回 TUN。Xray 用 autoOutboundsInterface、sing-box 用 auto_detect_interface 等选项把出站绑定到物理网卡来避免。具体排查步骤见连接故障排查页面。"
  - q: "strict_route 有什么用？"
    a: "sing-box 与 mihomo 文档都说明，它在启用自动路由时施加更严格的规则；在 Windows 上可阻止系统多网卡并行查询 DNS 引起的泄漏。副作用是可能让 VirtualBox 等少数软件工作异常。"
  - q: "TUN 模式下分流规则还有效吗？"
    a: "有效，而且更重要。所有流量都进入核心后，仍由路由规则决定直连或代理。不过很多连接只带 IP 没有域名，需要 FakeDNS 或流量嗅探还原域名，GeoSite 规则才能匹配。"
---

## 技术定义与所属层级

TUN 是操作系统提供的一种**虚拟网络接口**：它看起来像一块网卡，但发往它的 IP 数据包不会被送到物理网络，而是交给创建它的用户态程序读取；程序写回的数据包则像从网络收到的一样被系统接收。**V2Ray TUN模式**指让 V2Ray / Xray 类客户端创建这样一块虚拟网卡，并把系统默认路由指向它，从而在**网络层（IP 层）**接管整台设备的流量。

与 [系统代理](/protocols/system-proxy/) 相比，TUN 处于更低的层级：系统代理要求应用配合，TUN 则不需要应用知道代理的存在。

## 发展背景

系统代理覆盖不到命令行工具、游戏和 UDP 程序。移动平台先给出了答案：Android 的 VpnService 创建虚拟接口并把文件描述符交给应用读写数据包。桌面端随后也普及了类似做法，Windows 上常用的 Wintun 就是一个“非常简单、精简的 Windows 内核 TUN 驱动”（据 Wintun 官方站点的描述）。sing-box、mihomo 先后提供成熟的 TUN 入站，Xray 也加入了 `tun` 入站。

## 工作原理

1. **创建接口**：客户端创建 TUN 设备并分配地址（Xray 默认名称形如 `utunN`，macOS 上必须以 `utun` 开头）；
2. **修改路由**：把默认路由（如 `0.0.0.0/0`、`::/0`）指向 TUN。Xray 用 `autoSystemRoutingTable`，sing-box 用 `auto_route`，mihomo 用 `auto-route`；
3. **读取 IP 包**：应用照常联网，数据包被系统送进 TUN，核心读出后用用户态网络栈还原成 TCP/UDP 连接；
4. **路由分流**：还原出的连接进入核心路由，按 [GeoSite](/protocols/geosite/)、[GeoIP](/protocols/geoip/) 规则选出站；
5. **防止回环**：核心发往代理服务器的连接必须绑定物理网卡，否则会再次进入 TUN 形成死循环；
6. **处理 DNS**：系统 DNS 查询同样进入 TUN，需要被劫持到核心的 DNS 模块，原理见 [V2Ray DNS](/protocols/dns/)。

## 主要功能

- 接管不读取系统代理的程序；
- 覆盖 UDP 流量（如部分游戏、音视频通话）；
- 统一处理系统 DNS 查询，配合 FakeDNS 还原域名；
- 在移动端作为接管流量的标准方式；
- mihomo 等实现还提供按 UID、Android 应用包名等条件过滤（mihomo 文档说明这些选项仅限 Linux 或 Android）。

## 实际应用场景

命令行工具需要统一走代理、游戏或通话软件依赖 UDP、Android 上让所有应用按规则分流、需要拦截系统 DNS 时适合 TUN；只浏览网页时，系统代理往往已足够。

## 适用客户端与版本要求

以下只列出在官方文档或 README 中能读到的信息（核查日期 2026-12-02）：

| 实现 | 平台 | 文档要点 |
|---|---|---|
| Xray `tun` 入站 | Windows、Linux、macOS、FreeBSD | Android/iOS 需外部应用通过 `XRAY_TUN_FD` 传入 |
| sing-box `tun` 入站 | Linux、Windows、macOS | `stack` 自 1.15.0 起弃用，改用自带网络栈 |
| sing-box 官方图形客户端 | Android、Apple 平台、Windows/Linux 桌面 | 见 sing-box 客户端页面 |
| mihomo `tun` | 多平台，部分选项仅 Linux/Android | `stack` 可选 system、gvisor、mixed、mips |
| clash-verge-rev | Windows、Linux、macOS 11+ | README 功能列表含“TUN（虚拟网卡）模式” |
| Android VpnService | Android | 由应用调用，需用户授权 |

v2rayNG 是使用 Xray 与 v2fly 核心的 Android 客户端，其 README 提到在 WSA 上需要手动授予 VPN 权限，说明它通过系统 VPN 接口工作。各核心与客户端的当前版本见 [客户端版本查询](/tools/client-versions/)。Clash 系配置与 V2Ray 的兼容关系见 [mihomo 兼容性](/compatibility/mihomo/) 与 [sing-box 兼容性](/compatibility/sing-box/)。

## 权限要求

- **Windows**：创建网卡、改路由、添加防火墙（WFP）规则都属于系统级操作，通常需要以管理员身份运行，或由客户端安装的系统服务代为执行；
- **Linux**：一般需要 root 或 `CAP_NET_ADMIN` 能力；sing-box 文档提到非特权模式下地址和 MTU 不会自动配置；
- **macOS**：图形客户端通常通过系统扩展或辅助程序获得权限，首次启用时会有系统提示；
- **Android / iOS**：通过系统 VPN 接口工作，首次使用需用户确认，不需要 root。

## 技术限制

- 同一设备上多个 TUN 或 VPN 软件会争抢路由，Android 同时只能有一个 VPN；
- 用户态网络栈有额外开销，配置不当会影响吞吐；
- 只有 IP 没有域名的连接，需要嗅探或 FakeDNS 才能按域名分流；
- Xray 文档说明 TUN 回复的 ping 由 Xray 生成，不能证明目标可达；
- mihomo 文档提醒：开启防火墙时 `system`、`mixed` 栈可能无法工作，需放行内核；Android 开启“私人 DNS”时 DNS 劫持无效。

## 安全注意事项

- **DNS 泄漏**：Xray 文档明确指出即使设置了路由，DNS 仍可能绕过 TUN。Windows 可用 `autoSystemWfpBlockLeak` 或 sing-box / mihomo 的 strict route，Linux 可用 `autoSystemDnsToGateway`，macOS 需手动设置 DNS；
- **权限范围**：以管理员身份运行意味着客户端能修改系统网络设置，只从官方 Releases 获取客户端，见 [Windows 下载](/download/windows/)；
- **局域网访问**：TUN 接管全部流量后，记得让 `geoip:private` 直连，否则可能访问不到路由器和局域网设备；
- 断网、无法解析等问题的修复，请看 [DNS 故障排查](/troubleshooting/dns/) 与 [连接故障排查](/troubleshooting/connection/)。

## 与相关技术的比较

| 维度 | 系统代理 | TUN 模式 | 路由器透明代理 |
|---|---|---|---|
| 层级 | 应用层设置 | 本机网络层 | 网关网络层 |
| 覆盖 | 遵守设置的应用 | 本机几乎所有流量 | 局域网内所有设备 |
| UDP | 基本不覆盖 | 覆盖 | 视配置而定 |
| 权限 | 普通用户 | 管理员/root 或 VPN 授权 | 路由器管理权限 |

路由器方案见 [路由器下载](/download/router/)。

## 相关知识

- [系统代理](/protocols/system-proxy/)
- [V2Ray DNS](/protocols/dns/)
- [GeoIP 分流](/protocols/geoip/) · [GeoSite 分流](/protocols/geosite/)
- [Xray Core](/core/xray/)
- [网络基础指南](/guides/network/)

总结：V2Ray TUN模式用虚拟网卡在网络层接管流量，覆盖面最广，但需要更高权限，也要同时处理好回环和 DNS 两个问题。
