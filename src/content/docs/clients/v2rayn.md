---
title: "v2rayN：下载、安装与使用教程，支持平台、内核与协议说明（2026）"
description: "v2rayN 是 2dust 维护的开源桌面客户端，支持 Windows、Linux、macOS 与 Xray、sing-box 等内核。本页说明官方下载渠道、安装与使用三步入门，以及支持的平台、内核与协议，核查日期 2026-12-02。"
h1: "v2rayN：下载、安装与使用入门，平台、内核与协议全览"
path: "/clients/v2rayn/"
section: "clients"
order: 1
navLabel: "V2RayN"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "v2rayN"
secondaryKeywords: ["v2rayN是什么", "v2rayN怎么用", "v2rayN支持协议", "v2rayN内核", "v2rayN支持平台"]
intent: "informational"
references:
  - title: "2dust/v2rayN · GitHub 仓库 README"
    url: "https://github.com/2dust/v2rayN"
    note: "项目描述、平台架构表、glibc 要求、GPG 签名说明、GPL-3.0；核查日期 2026-12-02"
  - title: "v2rayN Wiki · List of supported cores"
    url: "https://github.com/2dust/v2rayN/wiki/List-of-supported-cores"
    note: "官方列出的可用内核清单；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Description of subscription"
    url: "https://github.com/2dust/v2rayN/wiki/Description-of-subscription"
    note: "订阅内容可包含的协议类型；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Release files introduction"
    url: "https://github.com/2dust/v2rayN/wiki/Release-files-introduction"
    note: "各系统最低版本与安装包类型；核查日期 2026-12-02"
  - title: "XTLS/Xray-core · README（GUI Clients）"
    url: "https://github.com/XTLS/Xray-core"
    note: "将 v2rayN 列入 Windows、macOS、Linux 图形客户端"
faq:
  - q: "V2RayN 是 V2Ray 官方出品的客户端吗？"
    a: "不是。V2RayN 由 GitHub 用户 2dust 独立维护，是调用内核的图形界面。v2ray-core 由 V2Fly 社区维护，Xray-core 由 Project X 维护，三者是不同项目。本站也不是其中任何一个项目的官方网站。"
  - q: "V2RayN 默认用的是哪个内核？"
    a: "官方 Release files introduction 页面说明安装包内已包含部分内核（Xray、sing-box、mihomo），其他内核需要另行下载。具体某个节点调用哪个内核，可在客户端的 Core 类型设置中查看。"
  - q: "V2RayN 能用哪些协议？"
    a: "官方 Wiki 的订阅说明列出订阅内容可包含 VMess、Shadowsocks、SOCKS、VLESS、Trojan、Hy2、TUIC、WireGuard、AnyTLS。某个协议能否连通，还要看所选内核是否支持，例如 Wiki 提到 Xray-core 不支持 TUIC 和 AnyTLS。"
  - q: "V2RayN 和 v2rayNG 有什么区别？"
    a: "同一作者维护。V2RayN 是桌面版（Windows、Linux、macOS），v2rayNG 是 Android 版，两者仓库、安装包和界面都不同，不能互换使用。"
  - q: "V2RayN 收费吗？"
    a: "不收费。项目以 GPL-3.0 许可证开源，源代码公开在 GitHub。网上售卖“V2RayN 激活码”或“付费版”的都与官方项目无关。"
  - q: "V2RayN 自带节点吗？"
    a: "不带。它只是客户端，节点或订阅需要由你自己的服务提供。能否把某个服务商的订阅导入 V2RayN，要看对方是否开放第三方订阅以及订阅格式。"
---

## V2RayN 的定位：一个“管内核”的图形界面

V2RayN（仓库名 v2rayN）是 GitHub 用户 2dust 维护的开源桌面客户端。核查日期 2026-12-02，官方 README 对它的描述是：面向 Windows、Linux 和 macOS 的 GUI 客户端，支持 Xray、sing-box 及其他内核。

理解 V2RayN 的关键在于“分层”：V2RayN 负责界面、订阅管理、路由规则、系统代理和 DNS 设置，而真正完成协议握手、加密和转发的是它调用的内核程序。所以讨论“V2RayN 支持什么”，其实要分成两问——界面能识别什么配置，内核能跑通什么协议。

名称里带 V2Ray，并不表示它隶属于 V2Ray 项目。V2Ray 的发展脉络可阅读 [V2Ray 是什么](/v2ray/)，两个主要内核的区别见 [V2Ray 与 Xray 对比](/compare/v2ray-xray/)。本站与 2dust、V2Fly、Project X 均无任何官方关系。

## v2rayN 快速上手：下载、安装与使用

| 步骤 | 做什么 | 详细说明 |
| --- | --- | --- |
| 1. 下载 | 只从官方 GitHub 仓库 2dust/v2rayN 的 Releases 页面下载，按系统（Windows 10+、macOS 13.6+、Linux）和 CPU 架构选择安装包；本站不托管安装包 | [v2rayN下载](/clients/v2rayn/download/) |
| 2. 安装 | 解压或安装后运行；建议先用 GPG 签名校验文件，再首次启动 | [v2rayN下载 · 校验与便携版](/clients/v2rayn/download/) |
| 3. 使用 | 添加并更新订阅 → 选择节点 → 开启系统代理；需要全局接管时再考虑 TUN 模式 | [v2rayN使用教程](/clients/v2rayn/guide/) |

v2rayN 本身不带节点。导入前先确认服务商是否开放第三方订阅、订阅是不是分享链接格式，否则即使安装成功也无法连接。下面几节说明它支持的平台、内核和协议，帮你判断手上的节点能不能用。

## 开发者与许可证

- **维护者**：2dust（同时维护 Android 端 [v2rayNG](/clients/v2rayng/)）。
- **许可证**：GPL-3.0，源代码全部公开。
- **官方渠道**：GitHub 仓库、Releases 页和仓库 Wiki；README 还列出了项目主页 v2rayn.2dust.link 与 Telegram 群组、频道。
- **签名**：README 说明发布文件带 GPG 签名，用于校验真实性与完整性，防止镜像、运营商或 CDN 环节被篡改。

## 支持的平台与系统要求

README 的平台表（核查日期 2026-12-02）：

| 系统 | 支持的架构 |
| --- | --- |
| Windows | x64、x86、arm64 |
| Linux | x64、x86、arm64、riscv64、loong64、ppc64le |
| macOS | x64、arm64 |

官方 Wiki 的 Release files introduction 页面给出的系统要求为：Windows 10 及以上；Linux 支持 Debian 12+、Ubuntu 24.04+、Fedora 36+、Redhat 9+；macOS 13.6 及以上。README 另注明 Linux 的 x64、arm64、ppc64le 构建因内置 SQLite 需要 glibc 2.39 或更高版本。官方 FAQ 对 Windows arm64 与 32 位系统的态度是“理论上可以”，但不作保证。

怎样按系统挑选安装包，请看 [V2RayN 下载](/clients/v2rayn/download/)；当前稳定版号见页面顶部的版本信息。

## V2RayN 支持的内核

官方 Wiki 的 List of supported cores 页面按类别列出了可搭配的内核：

- **V2Ray 类**：Xray core、v2fly core
- **Clash 类**：mihomo core
- **sing-box 类**：sing-box core
- **其他**：hysteria2、naiveproxy、tuic、juicity、brook、overtls、shadowquic

Wiki 说明安装包内已带有部分内核（Xray、sing-box、mihomo），其余需自行从各项目官方 Releases 下载放入程序目录。内核与客户端是两个独立的更新节奏，升级客户端后遇到“运行 core 失败”，往往与内核版本或配置不兼容有关，可参考 [内核故障排查](/troubleshooting/core/)。

## V2RayN 支持的协议

官方 Wiki 的订阅说明列出，订阅内容可以包含以下协议的节点：VMess、Shadowsocks、SOCKS、VLESS、Trojan、Hy2（Hysteria2）、TUIC、WireGuard、AnyTLS。格式上支持各协议的标准分享链接（如 `vmess://`、`vless://`），以及 v2rayN 自有的 `v2rayn://` 内部链接；Wiki 明确写着“不支持自定义配置”作为订阅内容。

需要注意三点：

1. **协议能用与否取决于内核**。Wiki 的代理链说明提到，Xray-core 不支持 TUIC、AnyTLS 等协议，这类节点需要 sing-box 等内核。
2. **协议之外还有传输层与安全层**。一条 [VLESS](/protocols/vless/) 节点还可能叠加 [WebSocket](/protocols/websocket/)、[gRPC](/protocols/grpc/)、[REALITY](/protocols/reality/) 等，任何一层不被内核支持都会失败。
3. **订阅格式要匹配**。Clash 专用的 YAML 配置与分享链接订阅不同，格式区别见 [订阅格式说明](/subscription/formats/)。

## 主要功能一览

根据官方 Wiki 的界面说明，V2RayN 除了导入节点，还提供这些常用能力：

- **订阅分组**：多个订阅分组管理，可按别名正则过滤节点，可设置订阅转换与自定义 User Agent。
- **路由与 DNS**：一键导入规则集、自定义规则列表（按顺序匹配，先匹配先生效），以及直连 DNS、远程 DNS、FakeIP 等选项。
- **系统代理与 TUN**：四种系统代理选项，以及可选协议栈的 TUN 模式。
- **策略组与链式代理**：基于 Xray 可选最稳定、最低延迟、负载均衡、随机等策略；前置代理与落地代理组合。
- **备份和还原**：备份配置目录，便于换机或重装。

## 版本更新与安全提示

官方 Wiki 在“检查更新”说明中提醒：6.10 至 7.23.2 之间的版本存在更新检查相关的安全问题。仍在使用旧版本的用户，建议直接从官方 Releases 获取新版，而不是依赖旧版内置的更新功能。核查时稳定版的更新说明还提到内置 Xray-core 已升级、新增通过代理检查更新的选项等，具体以 Releases 页面为准。

## V2RayN 与其他桌面客户端

Xray-core 的 README 在 Windows、macOS、Linux 图形客户端栏目里都列出了 V2RayN，同栏还有其他项目。与 Clash 系客户端相比，V2RayN 主要围绕分享链接类订阅设计，而 Clash 系使用 YAML 配置，两类订阅不能直接互换，区别见 [V2Ray 与 Clash 对比](/compare/v2ray-clash/)。

## 与服务商订阅的关系

V2RayN 不提供任何节点。能否把某家服务商的订阅导入 V2RayN，取决于对方是否开放第三方订阅、给出的是哪种格式。按本站收录的品牌资料（2026-12-03）：

- [灵动云](/brands/lingdongyun/) 的破晓、凌霄套餐可联系客服领取第三方订阅配置，格式在领取时由客服说明；其他套餐使用官方客户端。
- [飞猫云](/brands/flycat/)、[梯子云](/brands/laddercloud/) 的资料写明支持第三方客户端导入，但列出的客户端里没有 v2rayN，导入前请先确认订阅格式。
- 其余品牌的资料写明使用官方客户端或不推荐第三方导入。

逐家规则以 [兼容性查询中心](/compatibility/) 为准。

## 延伸阅读

- 下载与校验：[V2RayN 下载](/clients/v2rayn/download/)
- 从安装到连接：[V2RayN 使用教程](/clients/v2rayn/guide/)
- 全平台客户端一览：[客户端总览](/clients/)

总结一下：V2RayN 是一个开源、免费、多内核的桌面图形客户端，协议能力由内核决定，订阅能否使用由服务商决定。弄清这两层关系，再去下载和配置，会少走很多弯路。
