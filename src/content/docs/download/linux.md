---
title: "V2Ray Linux 下载：v2rayN、v2rayA 与内核安装"
description: "V2Ray Linux 安装说明：v2rayN、v2rayA 两款图形客户端与 v2ray-core、Xray-core 内核的官方安装方式、架构、许可证、签名与 SHA-256 校验和常见问题，只采用官方文档记载的方法，核查日期 2026-12-02。"
h1: "V2Ray Linux 客户端与内核下载安装说明"
path: "/download/linux/"
section: "download"
order: 5
navLabel: "Linux"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray Linux"
secondaryKeywords: ["Linux V2Ray客户端安装说明", "v2rayA安装", "v2rayN Linux", "Xray-core安装脚本"]
intent: "transactional"
references:
  - title: "2dust/v2rayN · GitHub README"
    url: "https://github.com/2dust/v2rayN"
    note: "Linux 平台表与 glibc 2.39 要求；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Release files introduction"
    url: "https://github.com/2dust/v2rayN/wiki/Release-files-introduction"
  - title: "v2rayA/v2rayA · GitHub README"
    url: "https://github.com/v2rayA/v2rayA"
    note: "安装方式、要求表、协议列表、端口 2017 说明"
  - title: "V2Fly 文档 · 安装"
    url: "https://www.v2fly.org/guide/install.html"
  - title: "XTLS/Xray-install · GitHub"
    url: "https://github.com/XTLS/Xray-install"
  - title: "v2fly/fhs-install-v2ray · GitHub"
    url: "https://github.com/v2fly/fhs-install-v2ray"
faq:
  - q: "Linux 桌面用 v2rayN 还是 v2rayA？"
    a: "v2rayN 是传统桌面窗口程序；v2rayA 以服务方式运行，通过浏览器访问管理界面，并提供 redirect、tproxy、tun 等透明代理模式。需要图形窗口选 v2rayN，需要整机透明代理或无桌面环境选 v2rayA。"
  - q: "v2rayN 在旧发行版上打不开怎么办？"
    a: "README 说明 x64、ARM64、PPC64LE 构建需要 glibc 2.39 或更高版本，可用 ldd --version 查看。不满足时应升级发行版，不要替换系统 glibc。"
  - q: "v2rayA 还需要另外安装 v2ray 或 xray 吗？"
    a: "按当前 README，v2rayA 使用自带的、基于 Xray-core 分支的 v2raya_core，官方安装包会同时安装两者；手动安装时 v2raya_core 必须与 v2raya 版本一致。"
  - q: "官方安装脚本会帮我生成配置吗？"
    a: "不会。fhs-install-v2ray 的说明写明不会自动生成配置文件，需要按官方文档自行编写；Xray-install 同样只负责安装、升级与移除。"
  - q: "安装脚本会校验下载文件吗？"
    a: "两个脚本的说明页都没有提到校验步骤。如果在意，可以先手动下载 Release 压缩包并对照 .dgst 文件中的 SHA-256 值，再用脚本的本地安装模式。"
---

## Linux 上的两种用法

“V2Ray Linux”有两种常见用法：一是安装图形客户端，在界面里导入订阅；二是直接运行内核，用配置文件管理。本页收录的四个项目全部是 GitHub 开源软件：图形客户端 **v2rayN**、**v2rayA**，内核 **v2ray-core**、**Xray-core**。内核概念见 [V2Fly 内核](/core/v2fly/) 与 [Xray 内核](/core/xray/)。

## v2rayN（Linux 版）

- **维护与主页**：2dust 维护，GitHub 仓库 2dust/v2rayN。
- **内核**：README 写明支持 Xray、sing-box 等。
- **架构**：当前资产中，deb 包有 `v2rayN-linux-64.deb`、`-arm64.deb`、`-loong64.deb`、`-riscv64.deb`；rpm 包有 `v2rayN-linux-rhel-64.rpm`、`-rhel-arm64.rpm`、`-rhel-loong64.rpm`、`-rhel-riscv64.rpm`；便携版有 `v2rayN-linux-64.zip` 与 `-arm64.zip`。README 平台表还写有 x86、ppc64le，但本次核查的发布资产中没有这两种文件。
- **系统要求**：README 要求 x64、ARM64、PPC64LE 构建使用 glibc 2.39 或以上；Wiki 列出 Debian 12+、Ubuntu 24.04+、Fedora 36+、RHEL 9+。两处口径不同，先用 `ldd --version` 自查。
- **许可证**：GPL-3.0。安装命令按 Wiki：`sudo apt install -y ./<file>.deb` 或 `sudo dnf install -y ./<file>.rpm`。

## v2rayA

- **维护与主页**：GitHub 组织 v2rayA，仓库 v2rayA/v2rayA。README 描述为基于自有 Xray 分支内核的 Web 客户端，在 Linux、Windows、macOS 上提供透明代理。
- **协议**：README 列出 VMess、VLESS、Shadowsocks、Trojan、Hysteria2、TUIC、Juicity、AnyTLS、WireGuard、SOCKS5、HTTP(S)，并注明不支持 ShadowsocksR。
- **架构**：当前资产覆盖 x64、x86、arm64、armv7、loongarch64、riscv64，包格式有 Debian 的 deb、Red Hat 的 rpm、Arch 的 pkg.tar.zst、Alpine 的 apk，以及独立二进制。
- **安装方式**：README 记载了 Debian/Ubuntu 的软件源安装、各发行版安装包、Docker 镜像 `ghcr.io/v2raya/v2raya` 等。透明代理需要 root 权限以及 iptables 或 nftables。
- **许可证**：AGPL-3.0。

注意：服务默认监听所有网卡的 2017 端口，**第一个注册的账户就是管理员**。在共享网络中，先限制访问或用 `--address 127.0.0.1:2017` 启动，再注册。

## v2ray-core 与 Xray-core

- **v2ray-core**：V2Fly 社区维护，MIT 许可证。V2Fly 文档列出的安装方式包括 fhs-install-v2ray 脚本（面向支持 systemd 的发行版）、Debian 软件包、Arch 软件包、Homebrew 与 Docker 镜像。Linux 资产覆盖 32 位、64 位（含 pie）、arm32-v5/v6/v7a、arm64-v8a、loong64、mips32/mips32le/mips64/mips64le、riscv64。
- **Xray-core**：Project X（XTLS）维护，MPL-2.0 许可证。README 标为官方的安装方式是 XTLS/Xray-install 脚本与 Docker 镜像 `ghcr.io/xtls/xray-core`。Linux 资产在上述架构之外还有 ppc64、ppc64le、s390x。

两份脚本都只安装程序和 geo 数据，不生成配置。配置中的敏感字段请使用占位符，例如：

```json
{ "address": "example.com", "id": "<your-uuid>" }
```

各项目当前版本见页面顶部版本卡片（核查日期 2026-12-02）。

## 下载前的准备

Linux 发行版之间差别很大，下载前先确认三件事：

1. **架构**：执行 `uname -m`，输出 x86_64 对应 64 或 x64 文件，aarch64 对应 arm64 文件，riscv64、loongarch64 分别对应同名文件。
2. **包格式**：Debian、Ubuntu 系用 deb；Fedora、RHEL 系用 rpm；Arch 系可以用 v2rayA 提供的 pkg.tar.zst；不确定时选便携版或独立二进制。
3. **服务管理**：两个内核安装脚本面向 systemd 发行版；使用 OpenRC 的 Alpine、Gentoo 用户，Xray-install 的说明页另有指引。

### 软件源与手动安装的取舍

发行版软件源里的同名软件包由各发行版维护者打包，版本可能落后于上游，比如 V2Fly 文档提到 Debian 的软件包位于 Unstable 仓库。追求最新版本时，以项目 Releases 页或官方脚本为准；追求系统一致性时，可以使用官方文档明确列出的软件源。无论哪种方式，都不要从来源不明的第三方仓库安装，也不要用替换系统库的方式强行运行新版本。

## 如何校验下载文件

- **v2rayN**：每个包附 `.sig`，用 `gpg --verify v2rayN-linux-64.deb.sig v2rayN-linux-64.deb` 校验，公钥指纹与 README 比对。
- **v2rayA**：每个文件附 `.sha256.txt`，README 要求下载后逐一比对，例如 `sha256sum installer_debian_x64_<版本>.deb`。
- **内核**：每个压缩包附 `.dgst`，V2Fly 文档说明其中含 SHA1 与 SHA256 值，可用 `sha256sum v2ray-linux-64.zip` 对照。

## 常见安装问题

- **v2rayN 启动报 GLIBC 版本错误**：系统过旧，升级发行版。
- **v2rayA 页面打不开**：确认服务已启动、端口 2017 未被防火墙拦截。
- **透明代理无效**：检查 root 权限、iptables/nftables 与 `/dev/net/tun`，详见 [TUN 模式指南](/guides/tun/)。
- **内核启动失败**：多为配置语法或 geo 数据缺失，见 [内核问题排查](/troubleshooting/core/)。
- **Xray-install 升级后权限变化**：其说明页列出近期的破坏性变更，升级前先阅读。

## Linux 上怎么选

- 有桌面、想要窗口界面：v2rayN（先确认 glibc）；
- 需要整机透明代理、无桌面或想通过浏览器管理：v2rayA；
- 服务器或熟悉配置文件：直接用 v2ray-core 或 Xray-core，二者差异见 [V2Ray 与 Xray 对比](/compare/v2ray-xray/)；
- 拿到的是 Clash 订阅：上述 V2Ray 系工具不是对应选择，先看 [mihomo 兼容说明](/compatibility/mihomo/)。

服务商是否开放第三方订阅需要先确认：[灵动云](/brands/lingdongyun/) 只有破晓、凌霄套餐可联系客服领取第三方订阅配置，其他套餐使用官方客户端；其他品牌以 [兼容性查询中心](/compatibility/) 的核查结果为准。不要运行来路不明、要求 root 权限的“一键脚本”。只用官方文档记载的方式，V2Ray Linux 环境才便于长期维护。
