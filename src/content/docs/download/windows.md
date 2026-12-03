---
title: "V2Ray Windows下载：v2rayN 与 Clash Verge Rev"
description: "V2Ray Windows 下载指南：v2rayN 与 Clash Verge Rev 的开发者、内核、安装包架构、许可证、GPG 校验方法和常见安装问题，只指向官方 GitHub Releases，核查日期 2026-12-02。"
h1: "V2Ray Windows 客户端下载与安装核对"
path: "/download/windows/"
section: "download"
order: 1
navLabel: "Windows"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray Windows"
secondaryKeywords: ["v2rayN下载", "Windows代理客户端", "Clash Verge Rev Windows", "v2rayN GPG校验"]
intent: "transactional"
references:
  - title: "2dust/v2rayN · GitHub README"
    url: "https://github.com/2dust/v2rayN"
    note: "平台表、支持 Xray 与 sing-box 等内核、GPG 签名说明；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Release files introduction"
    url: "https://github.com/2dust/v2rayN/wiki/Release-files-introduction"
    note: "各发布文件含义与 Windows 10+ 要求"
  - title: "v2rayN Wiki · List of supported cores"
    url: "https://github.com/2dust/v2rayN/wiki/List-of-supported-cores"
  - title: "clash-verge-rev/clash-verge-rev · GitHub README"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    note: "内置 Clash.Meta（mihomo）内核、发布渠道说明"
  - title: "Clash Verge Rev 文档 · Windows 常见问题"
    url: "https://www.clashverge.dev/faq/windows.html"
  - title: "XTLS/Xray-core · GitHub README"
    url: "https://github.com/XTLS/Xray-core"
    note: "README 的 Windows 图形客户端列表"
faq:
  - q: "v2rayN 是 V2Ray 官方出品的 Windows 客户端吗？"
    a: "不是。v2rayN 由开发者 2dust 维护，Xray-core 的 README 把它列在 Windows 图形客户端中，但它与 V2Fly、Project X 都没有隶属关系。"
  - q: "v2rayN 的 windows-64.zip 和 windows-64-desktop.zip 有什么区别？"
    a: "官方 Wiki 说明：不带 desktop 的 zip 是 WPF 界面的便携版，带 desktop 的是 Avalonia 界面的便携版。两者都是 64 位 x86 构建，按个人习惯任选其一即可。"
  - q: "Clash Verge Rev 安装后没有界面或托盘无反应怎么办？"
    a: "官方 FAQ 指出这通常与 WebView2 缺失或被禁用有关，可以重新启用或安装 WebView2，或者改用文件名中带 fixed_webview2 的安装包。"
  - q: "Windows 7 还能用这两个客户端吗？"
    a: "v2rayN 的 Wiki 写明需要 Windows 10 及以上；Clash Verge Rev 的 FAQ 写明不再支持 Windows 7。旧系统请不要寻找修改版安装包。"
  - q: "下载到的压缩包怎么确认没有被篡改？"
    a: "v2rayN 的每个安装包都附带同名 .sig 签名文件和 v2rayN-public-key.asc 公钥，可以用 GPG 校验，并把公钥指纹与 README 公布的指纹比对。"
---

## 先认清 Windows 上的两类客户端

在 Windows 上搜索“V2Ray Windows”时，找到的通常不是 V2Ray 本身，而是调用内核的图形客户端。v2ray-core（V2Fly）和 Xray-core（Project X）都是命令行内核，日常导入订阅、切换节点要靠图形界面。本页只收录两个在官方仓库公开发布、持续维护的项目：**v2rayN** 与 **Clash Verge Rev**，两者都是 GitHub 开源软件，不是应用商店应用。

两者读取的配置不同：v2rayN 面向 V2Ray 系分享链接与订阅，Clash Verge Rev 使用 Clash 系 YAML 配置。“能用 Clash”不等于“能用 V2Ray”，区别见 [V2Ray 与 Clash 对比](/compare/v2ray-clash/)。

## v2rayN

- **是什么、谁维护**：面向 Windows、Linux、macOS 的图形客户端，由开发者 2dust 维护，官方主页为 GitHub 仓库 2dust/v2rayN，下载入口只有其 Releases 页。
- **内核与协议**：README 写明支持 Xray、sing-box 等内核；Wiki 的内核清单还列出 v2fly、mihomo、hysteria2、naiveproxy、tuic 等。README 没有逐项列出协议，仓库主题标签包含 vmess、vless、trojan、shadowsocks、socks5。协议能力最终取决于所选内核版本。
- **架构**：按当前发布资产的文件名，Windows 提供 `v2rayN-windows-64.zip`、`v2rayN-windows-86.zip`、`v2rayN-windows-arm64.zip`，以及对应的 `-desktop.zip` 版本，即 x64、x86 与 ARM64 三种。
- **许可证**：GPL-3.0。
- **官方安装说明**：Wiki 的 Release files introduction 页面说明各文件用途，Windows 版为解压即用的便携包，系统要求 Windows 10 及以上。

当前稳定版本号与发布日期见页面顶部的版本卡片（核查日期 2026-12-02），更完整的说明见 [v2rayN 下载页](/clients/v2rayn/download/) 和 [v2rayN 使用教程](/clients/v2rayn/guide/)。

## Clash Verge Rev

- **是什么、谁维护**：基于 Tauri 的跨平台图形客户端，由 GitHub 组织 clash-verge-rev 维护，项目主页为 clashverge.dev。
- **内核与协议**：README 写明内置 Clash.Meta（mihomo）内核；mihomo 文档的出站协议列表包括 VMess、VLESS、Trojan、Shadowsocks、Hysteria2、TUIC 等。
- **架构**：当前资产为 `Clash.Verge_<版本>_x64-setup.exe` 与 `_arm64-setup.exe`，另有内置 WebView2 的 `fixed_webview2` 安装包。README 文字仍写着 x86，但本次核查的发布资产中没有 x86 安装包。
- **许可证**：GPL-3.0。
- **官方安装说明**：clashverge.dev 的“下载与安装”页，另列出 `winget install ClashVergeRev.ClashVergeRev` 作为安装方式。

## 下载前的准备

动手下载之前，花几分钟确认三件事，可以省掉大部分返工：

1. **系统类型**：在“设置 → 系统 → 系统信息”中查看“系统类型”。显示基于 x64 的处理器就选 64 位包；搭载 ARM 处理器的轻薄本选 arm64 包。只有确实在用 32 位系统时才选 v2rayN 的 86 包。
2. **订阅类型**：登录服务商后台，看清给出的是分享链接、Base64 订阅文本还是 Clash YAML，这一步直接决定装哪个客户端。
3. **现有软件**：如果电脑里已经装有其他代理工具或加速器，先退出并关闭其系统代理，避免安装后两个程序抢同一项设置。

### 安装后的整理

v2rayN 官方 Wiki 说明，zip 便携版会把数据放在程序所在文件夹，因此建议解压到自己有写入权限的固定目录，升级时保留该目录中的配置文件，不要每次换一个新位置。Clash Verge Rev 是安装程序，官方 FAQ 在服务模式问题中建议使用默认安装位置，并提醒不要为了修复问题去重置整个系统盘的权限。首次运行后，先用系统代理模式确认节点能用，再按需开启 TUN 等高级功能。

## 如何校验下载文件

1. 确认下载地址属于 `github.com/2dust/v2rayN/releases` 或 `github.com/clash-verge-rev/clash-verge-rev/releases`。
2. v2rayN 用 GPG 校验（需先安装 Gpg4win 等 GPG 工具）：

```powershell
gpg --import v2rayN-public-key.asc
gpg --fingerprint
gpg --verify v2rayN-windows-64.zip.sig v2rayN-windows-64.zip
```

把输出的指纹与 README 公布的指纹逐位比对，显示 Good signature 才算通过。
3. Clash Verge Rev 的官方文档没有给出手动校验步骤，只提醒“请注意辨别”非官方渠道，因此重点是只从 Releases 或 winget 获取。也可以用 `Get-FileHash` 记录哈希，便于日后比对。

## 常见安装问题

- **双击没反应、提示无法在此电脑运行**：多半是架构选错，普通电脑选 x64，ARM 笔记本选 arm64。
- **Clash Verge Rev 界面空白**：按官方 FAQ 修复 WebView2 或改用 `fixed_webview2` 安装包；部分安全软件会拦截服务模式安装。
- **v2rayN 缺少某个内核**：Wiki 说明部分内核需要从 v2rayN-core-bin 仓库另行下载放入 bin 目录。
- **开启后无法上网**：多个客户端同时接管系统代理会互相覆盖，见 [系统代理排查](/troubleshooting/system-proxy/)；节点超时见 [超时排查](/troubleshooting/timeout/)，内核报错见 [内核问题](/troubleshooting/core/)。

## Windows 上怎么选

- 服务商提供 V2Ray 系分享链接或 Base64 订阅：选 v2rayN；
- 服务商只提供 Clash YAML 订阅：选 Clash Verge Rev；
- 服务商只开放官方客户端：直接用官方客户端。例如 [灵动云](/brands/lingdongyun/) 只有破晓、凌霄套餐可联系客服领取第三方订阅配置，其他套餐使用官方客户端。其他品牌的兼容资料以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。

不确定订阅类型时，先用 [订阅格式检查工具](/tools/format-checker/) 或 [客户端匹配工具](/tools/client-matcher/)。不要使用“绿色版”“汉化增强版”或网盘转存包，安全建议见 [安全中心](/security/)。按以上步骤，就能为 V2Ray Windows 环境选到来源清楚、可校验的客户端。
