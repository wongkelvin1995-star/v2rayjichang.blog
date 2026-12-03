---
title: "Xray Core是什么：Project X 核心的功能、安装与运行"
description: "Xray Core 百科：介绍 Project X 维护的 Xray-core 的来源、VLESS/XTLS/REALITY/XHTTP 等自有设计、官方安装途径、xray run 命令与版本信息（核查日期 2026-12-02），并说明与 V2Ray 生态的关系。"
h1: "Xray Core：Project X 的代理核心"
path: "/core/xray/"
section: "v2ray"
order: 7
navLabel: "Xray Core"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "Xray Core"
secondaryKeywords: ["Xray是什么", "Xray-core下载", "Project X", "xray run"]
intent: "informational"
references:
  - title: "Project X 官方文档"
    url: "https://xtls.github.io/"
    note: "首页功能说明与来源说明，核查日期 2026-12-02"
  - title: "GitHub · XTLS/Xray-core"
    url: "https://github.com/XTLS/Xray-core"
    note: "README：v1.0.0 分叉自 v2fly-core 9a03cc5；MPL-2.0"
  - title: "GitHub · XTLS/Xray-core Releases"
    url: "https://github.com/XTLS/Xray-core/releases"
    note: "最新稳定版 v26.11.9，发布于 2026-11-09，核查日期 2026-12-02"
  - title: "Project X 官方文档 · 安装"
    url: "https://xtls.github.io/document/install.html"
  - title: "Project X 官方文档 · 命令参数"
    url: "https://xtls.github.io/document/command.html"
  - title: "Project X 官方文档 · 大事记"
    url: "https://xtls.github.io/about/news.html"
faq:
  - q: "Xray Core 和 V2Ray 是什么关系？"
    a: "Xray-core 的 README 说明其 v1.0.0 分叉自 v2fly-core 的 9a03cc5 提交，此后做了大量改进。官方文档也说明它最初源自 v2ray-core，但已长期独立演进，不应再视为 v2ray-core 的完全兼容替代品。"
  - q: "Xray Core 当前最新版本是多少？"
    a: "截至核查日期 2026-12-02，XTLS/Xray-core 最新稳定版为 v26.11.9，发布于 2026-11-09。后续版本以官方 Releases 页为准。"
  - q: "怎么运行 Xray？"
    a: "官方命令文档给出的用法是 xray run [-c config.json] [-confdir dir]，run 为默认命令；-format 用于指定配置格式，默认自动识别。"
  - q: "Xray 有哪些自有协议或技术？"
    a: "官方文档首页列出的自有设计包括 VLESS、XTLS、XUDP、XHTTP、REALITY。各项的说明见本站协议百科对应页面。"
  - q: "Xray 有官方图形客户端吗？"
    a: "官方安装文档列出的 v2rayN、v2rayNG 等图形界面属于第三方客户端。Xray-core 本身是命令行核心程序。"
  - q: "从哪里下载 Xray Core？"
    a: "官方渠道是 XTLS/Xray-core 的 Releases 页，另有官方 Linux 安装脚本 XTLS/Xray-install 和官方 Docker 镜像 ghcr.io/xtls/xray-core。本站不提供二次下载。"
---

## 技术定义与所属层级

Xray Core 指 XTLS/Xray-core 这个开源代理核心程序，由 Project X 维护，以 MPL-2.0 协议开源。在“核心—协议—传输—安全层—客户端”的分层中，它与 [V2Ray Core](/core/v2ray/) 处于同一层：没有图形界面，读取配置文件运行，负责实现协议、传输和路由。

它的 GitHub 简介写着“Xray, Penetrates Everything”，并自称“An open platform for various uses”。官方文档首页说明，Xray-core 最初源自 v2ray-core，但已经长期独立演进，部分配置结构和使用习惯仍与 v2ray-core 相似，不应再被当作完全兼容的直接替代品。

## 发展背景

按 [Project X 大事记](https://xtls.github.io/about/news.html)，Project X 于 2020-11-23 启动；2020-11-25 发布 Xray-core v1.0.0。README 说明 v1.0.0 分叉自 v2fly-core 的 9a03cc5 提交。之后的重要节点包括：2022-10-29 的 v1.6.2 首次包含 Vision 流控，2023-03-09 的 v1.8.0 发布 REALITY，2024-06-18 的 v1.8.16 引入 SplitHTTP，2024-10-31 SplitHTTP 演进为 XHTTP。版本号后来改为以年份开头的格式，截至核查日期 2026-12-02，最新稳定版为 v26.11.9（2026-11-09 发布）。更完整的生态时间线见 [V2Ray 发展历史](/v2ray/history/)。

## 工作原理

Xray-core 沿用了入站、出站、路由这一类架构：入站接收流量，路由按条件匹配，出站负责发往远端或直连。官方文档首页把其路由与 DNS 系统描述为可以按域名、IP、端口、协议、进程和用户等条件分流；代理协议、流控、传输方式和路由可以自由组合。

### 运行命令

按 [官方命令文档](https://xtls.github.io/document/command.html)：

```bash
# 指定单个配置文件
xray run -c config.json
# 指定包含多个 JSON 配置的目录
xray run -confdir <your-config-dir>
```

run 是默认命令；`-format` 可指定配置格式，默认自动识别。其他子命令包括 version、api、convert、tls，以及用于生成密钥材料的 uuid、x25519、wg、mldsa65、mlkem768、vlessenc 等。

## 主要功能

官方文档首页列出的特点：

- **自有协议与技术**：VLESS、XTLS、XUDP、XHTTP、REALITY，详见 [VLESS](/protocols/vless/)、[REALITY](/protocols/reality/)、[XTLS Vision](/protocols/xtls-vision/)、[XHTTP](/protocols/xhttp/)。
- **路由与 DNS**：多维度分流规则，见 [DNS](/protocols/dns/)、[GeoSite](/protocols/geosite/)。
- **流量伪装**：VLESS 回落（fallback）、REALITY、XTLS 流控等，用于降低流量特征、抵御探测。
- **模块化**：协议、流控、传输、路由可组合。
- **资源占用低**：官方称适合 OpenWRT、树莓派等低功耗设备。

## 实际应用场景

- **服务器部署**：使用官方安装脚本或 Docker 镜像在 Linux 上运行。
- **客户端核心**：作为第三方图形客户端调用的核心之一，客户端调用哪些核心以其官方仓库说明为准。
- **路由器与低功耗设备**：在 OpenWRT 等环境运行，见 [路由器下载](/download/router/)。
- **配置参考**：README 列出的示例包括 VLESS-XTLS-uTLS-REALITY、VLESS-TCP-XTLS-Vision、All-in-One-fallbacks-Nginx，以及 XTLS/Xray-examples 仓库。

## 适用客户端与版本要求

### 官方安装途径

[官方安装文档](https://xtls.github.io/document/install.html) 列出：

- **GitHub Releases**：下载对应平台 zip 压缩包解压使用；
- **Linux 脚本**：XTLS/Xray-install（官方）；
- **Docker**：ghcr.io/xtls/xray-core（官方）；
- **包管理器**：Homebrew（`brew install xray`）、AUR、Arch Linux CN、Gentoo-zh 等。

### 平台与安装包

v26.11.9 的 Releases 资产覆盖 Windows（Xray-windows-64.zip、Xray-windows-arm64-v8a.zip，另有 Xray-win7-64.zip 等）、macOS（Xray-macos-64.zip、Xray-macos-arm64-v8a.zip）、Linux（Xray-linux-64.zip、Xray-linux-arm64-v8a.zip，以及 mips、riscv64、loong64、ppc64、s390x 等）、FreeBSD、OpenBSD、Android（Xray-android-arm64-v8a.zip 等）。以官方 Releases 页为准（核查日期 2026-12-02）。

### 图形客户端

[v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/) 等是第三方客户端，对 Xray-core 版本的要求以各自仓库说明为准，可用 [客户端版本查询](/tools/client-versions/) 查看。

### 版本号怎么看

Xray-core 早期使用 v1.x 的版本号，例如首个版本 v1.0.0、引入 Vision 的 v1.6.2、发布 REALITY 的 v1.8.0。官方大事记中，2024-10-31 的版本已写作 24.10.31，此后版本号采用“年.月.日”风格，如当前稳定版 v26.11.9。因此，比较新旧时应看发布日期，不能拿 Xray 的版本号与 v2ray-core 的 v5.x 直接比大小。

### 首次运行的检查顺序

手动运行 Xray 时，可以先执行 `xray version` 确认程序可用；再用 `xray run -c` 指定配置文件，观察日志中入站端口是否正常监听；若使用 REALITY 等需要密钥的功能，确认两端使用的是同一对密钥材料中对应的部分，并且客户端与服务端核心都已升级到支持该功能的版本。多文件配置可以用 `-confdir` 按模块拆分，便于维护。

### 从 V2Ray 配置迁移时的注意点

官方文档提醒，Xray-core 不应再被视为 v2ray-core 的完全兼容替代品。因此，把已有的 V2Ray 配置拿到 Xray 上运行时，不能默认“直接可用”。比较稳妥的做法是：以 Xray 官方文档的配置指南为准，逐个核对入站、出站、传输和路由字段；先在测试环境用小配置验证，再逐步加入分流规则等复杂部分；运行时关注日志中关于未识别字段或已弃用参数的提示。两者具体的差异清单请看对比页，本页不展开。

## 技术限制

- 与 v2ray-core 配置不完全兼容，迁移时需逐项核对字段。
- REALITY、Vision、XHTTP 等功能需要客户端和服务端的核心都支持，一端版本过旧会导致无法连接。
- 新功能迭代较快，旧教程中的参数名可能已变化，应以官方文档当前版本为准。
- 文档层面的支持不等于在某个服务方那里能连通，品牌兼容资料以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。

## 安全注意事项

- 只从 XTLS/Xray-core 的 Releases、官方安装脚本或官方镜像获取程序；发布包附带 .dgst 摘要文件，可用于校验。
- `xray uuid`、`xray x25519` 等生成的 UUID 和密钥属于敏感凭据，不要公开；示例使用 `<your-uuid>` 之类的占位符。
- 本站与 Project X 无官方关系。更多建议见 [安全专题](/security/)。

## 与相关技术的比较

Xray Core 与 V2Ray Core 同源分叉，各自演进。两者在协议、功能和配置上的具体差异，请看专门的 [V2Ray 与 Xray 对比](/compare/v2ray-xray/)，本页不展开。VMess 与 VLESS 的差别见 [VMess 与 VLESS 对比](/compare/vmess-vless/)。

## 相关知识

- [V2Ray 基础百科](/v2ray/)
- [V2Ray Core](/core/v2ray/)
- [V2Fly 社区](/core/v2fly/)
- [Project V 生态](/v2ray/project-v/)
- [REALITY](/protocols/reality/)、[XTLS Vision](/protocols/xtls-vision/)、[XHTTP](/protocols/xhttp/)
- [核心故障排查](/troubleshooting/core/)

Xray Core 是从 V2Ray 生态分化出来、已独立发展的代理核心；使用时以 Project X 官方文档和 Releases 为准，留意两端版本一致即可。
