---
title: "V2RayN下载：官方 GitHub 渠道与安装包选择指南"
description: "V2RayN下载只认 2dust/v2rayN 的 GitHub Releases。本文按 Windows、macOS、Linux 和 CPU 架构说明该选哪个安装包，并讲解 GPG 签名校验方法与识别仿冒下载站的要点。核查日期 2026-12-02。"
h1: "V2RayN下载：从官方 Releases 选对安装包"
path: "/clients/v2rayn/download/"
section: "clients"
order: 2
navLabel: "V2RayN下载"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2RayN下载"
secondaryKeywords: ["v2rayN官方下载", "v2rayN安装包选择", "v2rayN签名校验"]
intent: "navigational"
references:
  - title: "2dust/v2rayN · Releases"
    url: "https://github.com/2dust/v2rayN/releases"
    note: "唯一官方安装包来源；文件名取自 GitHub API 抓取数据，核查日期 2026-12-02"
  - title: "v2rayN Wiki · Release files introduction"
    url: "https://github.com/2dust/v2rayN/wiki/Release-files-introduction"
    note: "各安装包含义、系统要求、macOS 打开说明；核查日期 2026-12-02"
  - title: "2dust/v2rayN · README（GPG 签名说明）"
    url: "https://github.com/2dust/v2rayN"
    note: "发布文件 GPG 签名与公钥指纹"
  - title: "GnuPG 官方文档"
    url: "https://www.gnupg.org/documentation/"
    note: "gpg --verify 用法参考"
faq:
  - q: "V2RayN 有官方中文网站或网盘下载吗？"
    a: "官方 README 给出的下载入口只有 GitHub 仓库 2dust/v2rayN 的 Releases 页。网盘、论坛附件或搜索结果里的“中文官网”都不是官方渠道，本站也不提供任何安装包。"
  - q: "Windows 的 v2rayN-windows-64.zip 和 v2rayN-windows-64-desktop.zip 有什么区别？"
    a: "据官方 Wiki，前者使用 WPF 界面，后者使用 Avalonia 界面，功能定位相同，界面技术不同。普通 64 位 Windows 用户从前者开始即可。"
  - q: "macOS 打开 V2RayN 提示“已损坏”怎么办？"
    a: "官方 Wiki 说明 dmg 安装包未签名，系统可能这样提示，安装后可在终端执行 xattr -cr /Applications/v2rayN.app。执行前请确认文件确实来自官方 Releases。"
  - q: "下载下来的 .sig 文件有什么用？"
    a: "每个安装包都有同名的 .sig 签名文件，配合 Releases 中的 v2rayN-public-key.asc 公钥，可用 GPG 校验安装包是否由项目发布、是否被篡改。只用安装包本身的话可以不下载 .sig。"
  - q: "应该下载最新预发布版吗？"
    a: "一般用户选择标记为 Latest 的稳定版即可，预发布版适合愿意排查问题、反馈 Bug 的测试者。当前稳定版号见本页顶部的版本信息。"
---

## V2RayN下载只认一个官方入口

V2RayN下载的唯一官方来源是 GitHub 上 2dust/v2rayN 仓库的 Releases 页面：`https://github.com/2dust/v2rayN/releases`。README 中“下载”指向的就是这里。当前稳定版本号与发布日期见本页顶部的版本信息（数据核查日期 2026-12-02）。

本站不托管、不转存任何安装包。想先了解 V2RayN 是什么、支持哪些内核，请看 [V2RayN 客户端介绍](/clients/v2rayn/)；下载完成后的配置步骤见 [V2RayN 使用教程](/clients/v2rayn/guide/)。

## 按系统和 CPU 选择安装包

Releases 页一个版本下有几十个文件，大多是安装包与对应的 `.sig` 签名。下面只列出核查时真实存在的文件名，并结合官方 Wiki 的 Release files introduction 说明用途。

### Windows（官方要求 Windows 10 及以上）

| 你的电脑 | 建议文件 | 说明 |
| --- | --- | --- |
| 64 位 Intel / AMD | `v2rayN-windows-64.zip` | WPF 界面，多数用户首选 |
| 64 位，想用新界面 | `v2rayN-windows-64-desktop.zip` | Avalonia 界面 |
| ARM 处理器 | `v2rayN-windows-arm64.zip` 或 `v2rayN-windows-arm64-desktop.zip` | 官方 FAQ 称 arm64 理论可用但不作保证 |
| 32 位系统 | `v2rayN-windows-86.zip` 或 `v2rayN-windows-86-desktop.zip` | 官方 FAQ 称 32 位未经开发测试 |

不确定是哪种 CPU，可在“设置 → 系统 → 系统信息”中查看“系统类型”。Windows 版均为 zip 便携包：解压即可运行，数据保存在同一文件夹。官方 FAQ 建议把程序放在纯英文、无空格且不需要额外权限的路径中。

### macOS（官方要求 13.6 及以上）

- Apple 芯片（M 系列）：`v2rayN-macos-arm64.dmg`（安装版）或 `v2rayN-macos-arm64.zip`（便携版）
- Intel 芯片：`v2rayN-macos-64.dmg` 或 `v2rayN-macos-64.zip`

点击左上角苹果菜单“关于本机”即可看到芯片类型。Wiki 提示 dmg 未签名，打开时可能提示“已损坏”，官方给出的处理方式是在终端执行 `xattr -cr /Applications/v2rayN.app`。

### Linux（官方列出 Debian 12+、Ubuntu 24.04+、Fedora 36+、Redhat 9+）

| 发行版 / 架构 | x64 | arm64 |
| --- | --- | --- |
| Debian / Ubuntu | `v2rayN-linux-64.deb` | `v2rayN-linux-arm64.deb` |
| Fedora / RHEL 系 | `v2rayN-linux-rhel-64.rpm` | `v2rayN-linux-rhel-arm64.rpm` |
| 通用便携包 | `v2rayN-linux-64.zip` | `v2rayN-linux-arm64.zip` |

其他架构还有 `v2rayN-linux-loong64.deb`、`v2rayN-linux-rhel-loong64.rpm`、`v2rayN-linux-riscv64.deb`、`v2rayN-linux-rhel-riscv64.rpm`。在终端执行 `uname -m` 可查看架构：`x86_64` 对应 64，`aarch64` 对应 arm64。README 注明 x64、arm64、ppc64le 构建需要 glibc 2.39 或更高版本，可用 `ldd --version` 查看。

Wiki 给出的安装方式：deb 用 `sudo apt install -y ./文件名`，rpm 用 `sudo dnf install -y ./文件名`；zip 解压后执行 `chmod +x v2rayN` 再以普通用户运行 `./v2rayN`。

## 便携版与安装版怎么选

官方 Wiki 对两类文件的区分很清楚：

- **zip 便携包**：解压即可运行，所有数据保存在程序所在文件夹。复制几份到不同目录，就能得到几套相互独立的配置，适合需要多开或经常换电脑的人。
- **deb、rpm、dmg 安装包**：按系统惯例安装，数据保存在当前用户的系统目录中，适合希望从应用菜单启动、统一管理软件的人。

Wiki 还提到，安装包内已包含 Xray、sing-box、mihomo 等部分内核，其他内核需要单独下载放入程序目录。

## 升级与备份

- 升级前，用 V2RayN 设置中的“备份和还原”导出配置，或直接复制便携版整个文件夹。
- 官方 Wiki 提醒：6.10 至 7.23.2 版本的“检查更新”功能存在安全问题。如果你的版本落在这个区间，请直接到官方 Releases 下载新版，不要依赖旧版内置更新。
- 便携版升级时，可将新版本解压到新目录，再通过备份还原配置，确认无误后再删除旧目录。

## 校验下载文件

README 说明发布文件都经过 GPG 签名。每个安装包旁都有同名的 `.sig` 文件，Releases 中还提供公钥文件 `v2rayN-public-key.asc`。校验步骤示例：

```bash
gpg --import v2rayN-public-key.asc
gpg --verify v2rayN-windows-64.zip.sig v2rayN-windows-64.zip
```

输出 “Good signature” 后，再核对显示的公钥指纹与 README 公布的指纹是否一致；指纹不一致或提示签名无效时，删除文件并重新从官方 Releases 下载。如果 Releases 页面在文件旁显示了 SHA-256 摘要，也可以用 `certutil -hashfile 文件名 SHA256`（Windows）或 `shasum -a 256 文件名`（macOS / Linux）比对。

## 识别仿冒下载站

- **看域名**：安装包地址应以 `https://github.com/2dust/v2rayN/releases/download/` 开头。
- **看仓库所有者**：名字相似的 Fork 仓库不是官方仓库，所有者必须是 2dust。
- **警惕“增强版”**：汉化版、免配置版、内置节点版、绿色破解版都不是官方构建；V2RayN 本身免费开源，不存在付费激活。
- **不要相信“需要关闭杀毒软件才能安装”的说明**，官方 Wiki 中并无这一要求。

更多安全建议见 [安全中心](/security/)，其他平台的官方下载入口汇总在 [Windows 下载](/download/windows/) 与 [下载中心](/download/)。坚持从官方 Releases 获取并完成签名校验，是 V2RayN下载最稳妥的做法。
