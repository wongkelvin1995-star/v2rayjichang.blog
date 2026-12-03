---
title: "V2Ray Core是什么：v2ray-core 版本、平台、配置与运行"
description: "V2Ray Core 核心软件说明：v2fly/v2ray-core 的发布方式、支持平台与安装包命名、官方安装途径、V4 与 V5 配置格式、v2ray run 运行命令以及 .dgst 校验方法，版本数据核查日期 2026-12-02。"
h1: "V2Ray Core：v2ray-core 核心软件详解"
path: "/core/v2ray/"
section: "v2ray"
order: 5
navLabel: "V2Ray Core"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray Core"
secondaryKeywords: ["v2ray-core", "v2ray-core下载", "V2Ray核心", "v2ray run"]
intent: "informational"
references:
  - title: "GitHub · v2fly/v2ray-core"
    url: "https://github.com/v2fly/v2ray-core"
  - title: "GitHub · v2fly/v2ray-core Releases"
    url: "https://github.com/v2fly/v2ray-core/releases"
    note: "最新稳定版 v5.53.0，发布于 2026-08-02，核查日期 2026-12-02"
  - title: "V2Fly 官方文档 · 安装"
    url: "https://www.v2fly.org/guide/install.html"
  - title: "V2Fly 官方文档 · 快速开始"
    url: "https://www.v2fly.org/guide/start.html"
  - title: "V2Fly 官方文档 · V5 配置概述"
    url: "https://www.v2fly.org/v5/config/overview.html"
faq:
  - q: "V2Ray Core 从哪里下载？"
    a: "官方渠道是 GitHub 上 v2fly/v2ray-core 的 Releases 页，按平台下载对应的 zip 压缩包。V2Fly 安装文档还列出了 Scoop、Homebrew、Linux 安装脚本 fhs-install-v2ray、发行版软件包和 ghcr.io 上的 Docker 镜像。本站不提供二次下载。"
  - q: "当前最新版本是多少？"
    a: "截至核查日期 2026-12-02，v2fly/v2ray-core 最新稳定版为 v5.53.0，发布于 2026-08-02。之后的更新以官方 Releases 页为准。"
  - q: "怎么运行 V2Ray Core？"
    a: "按 V2Fly 快速开始文档，Linux 下可执行 v2ray run -c /etc/v2ray/config.json，也可交给 systemd 作为服务运行；5.x 之前使用 --config= 参数。运行 v2ray help 可查看全部命令。"
  - q: "V4 配置和 V5 配置有什么区别？"
    a: "V5 文档说明新格式旨在替换过去版本的格式，目前仍处于草案阶段，运行时可用 -format jsonv5 指定。V4 配置文档仍单独保留。两者字段结构不同，不能混写。"
  - q: "如何校验下载的压缩包？"
    a: "每个发布包都有同名 .dgst 文件，内含 SHA1 与 SHA256 摘要。官方文档给出的校验命令是 v2ray verify --sig=Release 加文件名，也可参考 v2fly/reproducible-builds 做独立验证。"
  - q: "普通用户需要单独安装 V2Ray Core 吗？"
    a: "多数图形客户端会自带或下载所需核心，普通用户通常不必单独安装。需要在服务器、路由器上运行，或想手动管理核心版本时，才需要直接使用 v2ray-core。"
---

## 技术定义与所属层级

V2Ray Core 指的是 v2fly/v2ray-core 这个开源程序本身，也就是 V2Ray 的核心可执行文件。它用 Go 语言编写，以 MIT 协议开源，在 GitHub 上的简介是“构建代理以绕过网络限制的平台”。在“核心—协议—传输—安全层—客户端”的分层中，它属于最底下的核心层：没有图形界面，读取配置文件运行，负责真正收发和转发数据。

本页只讲软件本身：版本、平台、安装、配置格式和运行方式。V2Ray 的概念与架构见 [V2Ray 基础百科](/v2ray/)，维护它的社区见 [V2Fly 社区](/core/v2fly/)。

## 发展背景

v2ray-core 最早位于 v2ray/v2ray-core 仓库，后迁到 V2Fly 社区的 v2fly/v2ray-core（GitHub 显示该仓库创建于 2019-04-15）。v5 大版本从 2022-01-04 发布的 v5.0.2 开发者预览版开始，此后持续迭代。截至核查日期 2026-12-02，最新稳定版为 v5.53.0，发布于 2026-08-02。完整时间线见 [V2Ray 发展历史](/v2ray/history/)。

## 工作原理

启动时，核心读取配置文件，初始化 log、dns、routing、policy、inbounds、outbounds 等模块（V2Fly 配置文档列出的顶层对象）。随后入站开始监听，每条新连接经过路由匹配，交给对应出站处理；没有规则命中时，走 outbounds 中的第一个出站。

### 配置格式：V4 与 V5

- **V4 配置**：V2Fly 文档中的“配置文档”栏目，是目前多数教程与客户端使用的 JSON 结构。
- **V5 配置**：文档说明新格式旨在替换旧格式，但仍处于草案阶段，可能随时更改。运行命令为 `v2ray run -c <配置文件> -format jsonv5`。

### 运行命令

按 [V2Fly 快速开始](https://www.v2fly.org/guide/start.html)：

```bash
# Linux 示例，路径为官方文档中的默认位置
v2ray run -c /etc/v2ray/config.json
# 查看全部命令
v2ray help
```

Windows 与 macOS 上，默认读取与可执行文件同目录的 config.json；Linux 默认位置为 /etc/v2ray/ 或 /usr/local/etc/v2ray/。5.x 之前的版本使用 `--config=` 参数，阅读旧教程时要注意。

## 主要功能

- **多协议**：官方首页列出 Socks、HTTP、Shadowsocks、Trojan、VMess、VLESS；其中 VLESS 在 V2Fly 文档中已标为弃用。
- **多传输**：TCP、mKCP、QUIC、gRPC、WebSocket。
- **路由与 DNS**：内置路由模块与 DNS 模块，配合 geoip.dat、geosite.dat 分流。
- **辅助模块**：stats 统计、api 远程控制、reverse 反向代理、observatory 连接观测等。
- **内置校验**：`v2ray verify` 可校验发布包签名。

## 实际应用场景

- **服务器端**：在 Linux 服务器上用官方安装脚本或软件包部署，作为服务长期运行。
- **路由器与网关**：在支持的架构上运行核心，为局域网提供代理，见 [路由器下载](/download/router/)。
- **桌面手动管理**：为客户端替换或指定核心版本，或直接用配置文件运行。
- **容器部署**：使用官方文档推荐的 `ghcr.io/v2fly/v2ray` 镜像。

## 适用客户端与版本要求

### 官方安装途径

V2Fly 安装文档列出的方式：

- **GitHub Releases**：下载对应平台的 zip 压缩包解压即可使用；
- **Windows**：`scoop install v2ray`；
- **macOS / Linuxbrew**：`brew install v2ray`；
- **Linux 脚本**：fhs-install-v2ray（适用于使用 systemd 的发行版）；
- **发行版软件包**：Debian 的 golang-v2ray-core、Arch Linux 的 v2ray；
- **Docker**：`ghcr.io/v2fly/v2ray:latest-extra`，文档说明 Docker Hub 上的 v2fly/v2fly-core 镜像已不推荐。

### 平台与安装包

v5.53.0 的 Releases 资产覆盖 Windows（如 v2ray-windows-64.zip、v2ray-windows-arm64-v8a.zip）、macOS（v2ray-macos-64.zip、v2ray-macos-arm64-v8a.zip）、Linux（v2ray-linux-64.zip、v2ray-linux-arm64-v8a.zip，以及 mips、riscv64、loong64 等）、FreeBSD、OpenBSD、Android（v2ray-android-arm64-v8a.zip）等平台。具体以官方 Releases 页为准（核查日期 2026-12-02）。下载渠道汇总见 [下载中心](/download/)。

### 如何选对安装包

安装包名称由“平台 + 架构”组成。普通 64 位 Windows 电脑选 windows-64，搭载 ARM 处理器的 Windows 设备选 windows-arm64-v8a；Apple 芯片的 Mac 选 macos-arm64-v8a，Intel 芯片的 Mac 选 macos-64；Linux 服务器先用 `uname -m` 查看架构，x86_64 对应 linux-64，aarch64 对应 linux-arm64-v8a。路由器等嵌入式设备的架构差异较大，应先查清设备处理器类型再选择 mips、arm32 等对应版本。

### 首次运行的检查顺序

第一次手动运行核心时，可以按这样的顺序排查：先执行 `v2ray version` 确认程序能正常启动；再确认配置文件路径与格式参数是否正确（V5 格式要加 `-format jsonv5`）；然后查看日志中入站端口是否成功监听、是否与其他程序冲突；最后检查 geoip.dat、geosite.dat 是否放在官方文档说明的位置。服务器上长期运行时，建议交给 systemd 管理，便于开机自启和查看日志。

### 与图形客户端的关系

[v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/) 等第三方客户端调用哪些核心、对核心版本有何要求，以各自官方仓库说明为准，可用 [客户端版本查询](/tools/client-versions/) 查看。

### 升级与回退建议

升级核心前，先阅读目标版本的发布说明，留意是否有配置字段变更或功能弃用；服务器上可以保留旧版本的可执行文件，以便新版本出现问题时快速回退。客户端内置核心时，升级通常跟随客户端版本进行，手动替换核心前应确认客户端说明允许这样做。客户端与服务端的核心不必版本完全一致，但双方都必须支持所用的协议与传输功能，否则会出现握手失败等问题。

## 技术限制

- V5 配置格式仍是草案，字段可能变化，生产环境使用前要核对文档。
- VLESS 已被 V2Fly 文档标为“已被弃用并且可能被移除”，文档建议考虑 Trojan 作为替代，详见 [VLESS](/protocols/vless/)。
- 核心本身没有图形界面，配置错误只能从日志排查，见 [核心故障排查](/troubleshooting/core/)。
- 与 Xray-core 的配置并不完全通用。

## 安全注意事项

- 只从官方 Releases、官方镜像或发行版仓库获取，不使用网盘、修改版。
- 下载后用 .dgst 摘要或 `v2ray verify` 校验。
- 服务器上运行时，配置文件中的 UUID、密码不要提交到公开仓库；示例使用 `<your-uuid>` 等占位符。
- 及时跟进安全更新，见 [安全专题](/security/)。

## 与相关技术的比较

V2Ray Core 与 Xray Core 同源但已各自演进，差异见 [V2Ray 与 Xray 对比](/compare/v2ray-xray/)。Xray 自身的介绍见 [Xray Core](/core/xray/)。

## 相关知识

- [V2Ray 基础百科](/v2ray/)
- [V2Fly 社区](/core/v2fly/)
- [Project V 生态](/v2ray/project-v/)
- [Linux 下载](/download/linux/)
- [GitHub 资源导航](/github/)
- [核心故障排查](/troubleshooting/core/)

V2Ray Core 是整个生态的执行引擎；记住“官方 Releases 下载、.dgst 校验、注意 V4/V5 格式与命令差异”这三点，就能正确装好并运行它。
