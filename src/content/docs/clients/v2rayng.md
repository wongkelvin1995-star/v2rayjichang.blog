---
title: "V2RayNG 是什么：Android 客户端的内核、协议与工作模式"
description: "V2RayNG（v2rayNG）是 2dust 维护的开源 Android 客户端，支持 Xray core 与 v2fly core。本文依据官方 README 与 Wiki 介绍其系统要求、内核来源、VPN 与仅代理两种模式，以及相关项目 v2flyNG。"
h1: "V2RayNG 客户端是什么：Android 端内核与模式说明"
path: "/clients/v2rayng/"
section: "clients"
order: 4
navLabel: "V2RayNG"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2RayNG"
secondaryKeywords: ["v2rayNG是什么", "v2rayNG内核", "v2rayNG安卓版本", "v2flyNG"]
intent: "informational"
references:
  - title: "2dust/v2rayNG · GitHub 仓库 README"
    url: "https://github.com/2dust/v2rayNG"
    note: "项目描述、API 24+ 徽章、AAR 内核来源、geo 文件说明、GPG 签名、GPL-3.0；核查日期 2026-12-02"
  - title: "v2rayNG Wiki · Mode"
    url: "https://github.com/2dust/v2rayNG/wiki/Mode"
    note: "VPN 模式与 Proxy only 模式对比；核查日期 2026-12-02"
  - title: "2dust/v2flyNG · GitHub 仓库"
    url: "https://github.com/2dust/v2flyNG"
    note: "仅使用 v2fly core 的相关项目；核查日期 2026-12-02"
  - title: "XTLS/Xray-core · README（GUI Clients）"
    url: "https://github.com/XTLS/Xray-core"
    note: "将 v2rayNG 列入 Android 图形客户端"
  - title: "Android Developers · VpnService"
    url: "https://developer.android.com/reference/android/net/VpnService"
    note: "Android 系统 VPN 接口说明"
faq:
  - q: "V2RayNG 支持哪些 Android 版本？"
    a: "官方 README 的徽章显示 API 24+，按 Android 官方对照，API 24 对应 Android 7.0。README 正文没有另外展开，安装时以系统实际提示为准。"
  - q: "V2RayNG 用的是 Xray 还是 V2Ray 内核？"
    a: "README 写明支持 Xray core 和 v2fly core，内核以 AAR 库形式打包，分别来自 AndroidLibXrayLite 或 AndroidLibV2rayLite。README 也提醒 AAR 中的内核版本可能偏旧，具体版本以各 Release 说明为准。"
  - q: "v2flyNG 和 V2RayNG 是什么关系？"
    a: "v2flyNG 同样由 2dust 发布，README 说明其源码复制自 v2rayNG，更换了包名和部分资源，只使用 v2fly core。共用代码的问题，README 要求到 v2rayNG 的 issue 区反馈。"
  - q: "V2RayNG 能和其他 VPN 应用同时开吗？"
    a: "在 VPN 模式下不能，Android 同一时间只允许一个应用使用系统 VPN。官方 Wiki 提到 Proxy only 模式不占用系统 VPN，但需要手动配置代理。"
  - q: "V2RayNG 能在 iPhone 上用吗？"
    a: "不能。V2RayNG 只发布 Android 安装包。iOS 设备需要使用 App Store 上的应用，例如付费应用 Shadowrocket。"
---

## V2RayNG 的定位

V2RayNG（仓库名 v2rayNG）是 GitHub 用户 2dust 维护的开源 Android 客户端。核查日期 2026-12-02，官方 README 的描述是：一款 Android 上的 V2Ray 客户端，支持 Xray core 和 v2fly core。它与桌面端 [V2RayN](/clients/v2rayn/) 出自同一作者，但仓库、安装包、界面都相互独立。

和桌面版一样，V2RayNG 是“界面 + 内核”的组合：界面负责订阅、节点、路由与 VPN 服务管理，内核负责协议处理。名字里的 V2Ray 不代表它是 V2Fly 或 Project X 的官方应用，Xray-core 的 README 将其列入 Android 图形客户端，属于第三方项目。本站与这些项目均无官方关系。

## 开发者、许可证与系统要求

- **维护者**：2dust
- **许可证**：GPL-3.0，源代码公开
- **系统要求**：README 徽章显示 API 24+，即 Android 7.0 及以上
- **官方下载**：README 只给出 GitHub Releases 入口，未提及 Google Play 或 F-Droid 商店页面
- **签名**：README 说明发布文件带 GPG 签名，并公布了公钥指纹

如何按手机 CPU 选择 APK、如何校验，请看 [V2RayNG 下载](/clients/v2rayng/download/)；当前稳定版号见页面顶部的版本信息。

## V2RayNG 的内核

README 说明，V2RayNG 的内核以 Android 库（AAR）形式集成，来源是 AndroidLibXrayLite 或 AndroidLibV2rayLite 两个项目，对应 [Xray](/core/xray/) 与 [V2Fly](/core/v2fly/) 两条内核线。README 还特意提醒：AAR 里打包的内核可能不是最新版本。

这意味着，同一个协议特性在桌面版 V2RayN 上能用，不代表在 V2RayNG 当前版本上一定能用，反之亦然。遇到“配置无法解析”之类的问题，先看该版本 Release 说明中写的内核版本。

## 协议与路由数据

README 的仓库主题标签包含 vmess、vless、trojan、shadowsocks、socks5、xtls。主题标签是项目分类标记，不是逐版本的功能承诺；某个传输方式或安全层能否使用，取决于内置内核版本。协议原理可参考 [VMess](/protocols/vmess/)、[VLESS](/protocols/vless/)、[Trojan](/protocols/trojan/)、[Shadowsocks](/protocols/shadowsocks/) 专题。

路由所需的 geoip / geosite 数据文件，README 说明存放在 `Android/data/com.v2ray.ang/files/assets` 目录（不同设备路径可能不同）。应用内下载功能获取的是 Loyalsoldier 的增强版规则，需要可用的代理才能下载；也可以手动导入官方规则或第三方 `.dat` 文件。相关概念见 [GeoIP](/protocols/geoip/) 与 [GeoSite](/protocols/geosite/)。

## 两种工作模式

官方 Wiki 的 Mode 页面介绍了两种模式：

| 对比项 | VPN 模式 | Proxy only 模式 |
| --- | --- | --- |
| 接管方式 | 通过系统 VPN 接口接管流量 | 只在本机开 SOCKS/HTTP 代理端口 |
| 是否占用系统 VPN | 占用 | 不占用，其他应用可使用系统 VPN |
| 配置难度 | 开箱即用 | 需要在应用或 Wi-Fi 设置里手动填代理 |
| 资源消耗 | 较高 | Wiki 称少一次 DNS、处理更少，耗电和内存更低 |

普通用户使用 VPN 模式即可。Proxy only 模式下，Wiki 给出的本地代理地址为 `127.0.0.1:10808`，并提醒 V2RayNG 不运行时要关闭系统 HTTP 代理，否则会断网。

## 相关项目：v2flyNG

2dust 还发布了 [v2flyNG](https://github.com/2dust/v2flyNG)。其 README 描述为“支持 v2fly core 的 Android V2Ray 客户端”，源码复制自 v2rayNG，只更换了包名和部分资源，许可证同为 GPL-3.0，共用代码的问题由 v2rayNG 的 issue 区统一处理。对大多数用户而言，V2RayNG 已同时支持两种内核，选它即可；只想使用 v2fly core 的用户可以了解 v2flyNG。

## 近期版本的功能变化

核查日期 2026-12-02，官方 Releases 中稳定版的更新说明提到：界面迁移到 Jetpack Compose；订阅分组可组合后台任务（更新后自动测试、删除无效节点、自动排序），并显示流量、到期时间等信息；新增带并发上限的 TCP ping 测试；订阅更新支持 JSON 格式的自定义 HTTP 头；可以导入 V2RayN 的 `v2rayn://` 分享链接；同时紧急升级了内置 Xray-core。更新说明还提醒了关于移除 `allowInsecure`（跳过证书校验）参数的讨论，依赖该参数的旧配置需要留意。

## 使用时需要了解的系统机制

- **VPN 授权**：VPN 模式基于 Android 的 VpnService 接口，首次连接会弹出系统授权提示，这是系统机制而非异常。
- **同一时间一个 VPN**：Android 只允许一个应用占用系统 VPN，开启其他 VPN 类应用会让 V2RayNG 断开。
- **后台限制**：部分厂商系统的省电策略会结束后台服务，表现为锁屏后断线，需要在系统设置中放宽电池优化。

## 与服务商订阅的关系

V2RayNG 不提供节点。服务商的订阅能否导入，取决于对方是否开放第三方订阅以及订阅格式。目前本站唯一可公开的品牌规则是：[灵动云](/brands/lingdongyun/) 的破晓、凌霄套餐可联系客服领取第三方订阅配置，格式在领取时由客服说明，其他套餐使用官方客户端。其他品牌请以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。

具体操作步骤见 [V2RayNG 使用教程](/clients/v2rayng/guide/)。总之，V2RayNG 是一款免费开源、双内核的 Android 客户端，选对 APK、理解两种模式，就能避开大部分常见问题。
