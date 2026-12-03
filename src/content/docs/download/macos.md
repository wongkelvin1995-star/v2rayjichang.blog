---
title: "V2Ray macOS 下载：v2rayN 与 Clash Verge Rev"
description: "V2Ray macOS 下载与安装说明：v2rayN、Clash Verge Rev 的 Apple 芯片与 Intel 安装包、系统要求、许可证、GPG 校验、“已损坏”提示等常见问题，只指向官方 GitHub Releases，核查日期 2026-12-02。"
h1: "V2Ray macOS 客户端下载与安装说明"
path: "/download/macos/"
section: "download"
order: 4
navLabel: "macOS"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray macOS"
secondaryKeywords: ["v2rayN macOS", "Clash Verge Rev Mac", "macOS V2Ray客户端安装说明", "Apple芯片代理客户端"]
intent: "transactional"
references:
  - title: "2dust/v2rayN · GitHub README"
    url: "https://github.com/2dust/v2rayN"
    note: "平台表列出 macOS x64、arm64；GPG 签名说明；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Release files introduction"
    url: "https://github.com/2dust/v2rayN/wiki/Release-files-introduction"
    note: "macOS 13.6+、dmg 未签名的说明"
  - title: "clash-verge-rev/clash-verge-rev · GitHub README"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
  - title: "Clash Verge Rev 文档 · 下载与安装"
    url: "https://www.clashverge.dev/install.html"
  - title: "Clash Verge Rev 文档 · macOS 常见问题"
    url: "https://www.clashverge.dev/faq/macos.html"
faq:
  - q: "Apple 芯片的 Mac 应该下载哪个文件？"
    a: "v2rayN 选文件名含 macos-arm64 的 dmg 或 zip；Clash Verge Rev 选文件名含 aarch64 的 dmg。Intel Mac 分别选 macos-64 与 x64。"
  - q: "v2rayN 在 macOS 上提示“已损坏，无法打开”是怎么回事？"
    a: "v2rayN 官方 Wiki 说明其 dmg 安装包未经签名，macOS 可能显示该提示，并给出了清除隔离属性的命令。执行前务必先用 GPG 确认文件来自官方。"
  - q: "Clash Verge Rev 最低需要哪个 macOS 版本？"
    a: "README 写的是 macOS 11+，官方安装文档写的是 macOS 12 及以上，并说明 macOS 11 需要替换特定内核构建、建议升级系统。按较新的文档口径准备更稳妥。"
  - q: "Mac 上能用 iPhone 买过的 Shadowrocket 吗？"
    a: "美区 App Store 页面列出 Mac 需 macOS 10.15 或更高版本。能否在你的 Mac 上安装以你账户所在地区的商店显示为准，详见 iOS 下载页。"
  - q: "v2rayN 的 dmg 和 zip 该选哪个？"
    a: "官方 Wiki 说明 dmg 是安装包，数据存放在系统规定的用户目录；zip 是便携版，数据与程序在同一文件夹，需要先 chmod +x 再运行。长期在一台 Mac 上使用选 dmg 即可。"
---

## macOS 上的客户端分类

在 Mac 上找“V2Ray macOS”客户端，同样要先区分内核与图形界面：v2ray-core、Xray-core 是命令行内核，日常使用依靠图形客户端。本页收录两个 GitHub 开源项目：**v2rayN** 与 **Clash Verge Rev**。Shadowrocket、Stash 属于 App Store 应用，放在 [iOS 下载页](/download/ios/) 说明。Xray-core 的 README 在 macOS 栏目还列出了 V2rayU、V2RayXS、OneXray 等项目，本页不展开。

## v2rayN（macOS 版）

- **是什么、谁维护**：2dust 维护的跨平台图形客户端，仓库描述写明面向 Windows、Linux 和 macOS，README 平台表中 macOS 有 x64 与 arm64 两种。
- **内核与协议**：README 写明支持 Xray、sing-box 等内核，Wiki 的内核清单另列出 v2fly、mihomo 等。README 未逐项列出协议，仓库标签包含 vmess、vless、trojan、shadowsocks。
- **架构**：当前资产为 `v2rayN-macos-64.dmg`、`v2rayN-macos-64.zip`（Intel）和 `v2rayN-macos-arm64.dmg`、`v2rayN-macos-arm64.zip`（Apple 芯片）。dmg 是安装包，zip 是便携版。
- **系统要求**：Wiki 写明 macOS 13.6 及以上。
- **许可证**：GPL-3.0。
- **官方安装说明**：Wiki 的 Release files introduction。zip 便携版需要先执行 `chmod +x v2rayN` 再以普通用户运行 `./v2rayN`。

更多说明见 [v2rayN 下载页](/clients/v2rayn/download/)。

## Clash Verge Rev（macOS 版）

- **是什么、谁维护**：GitHub 组织 clash-verge-rev 维护的 Tauri 图形客户端，项目主页 clashverge.dev。
- **内核与协议**：内置 Clash.Meta（mihomo）内核，使用 Clash 系 YAML 配置；mihomo 文档列出 VMess、VLESS、Trojan、Shadowsocks、Hysteria2、TUIC 等出站协议。
- **架构**：当前资产为 `Clash.Verge_<版本>_aarch64.dmg`（Apple 芯片）与 `Clash.Verge_<版本>_x64.dmg`（Intel），另有 `.app.tar.gz` 更新包。
- **系统要求**：README 写 macOS 11+，安装文档写 macOS 12 及以上。
- **许可证**：GPL-3.0。

两者当前的稳定版本号与发布日期见页面顶部版本卡片（核查日期 2026-12-02）。

## 下载前的准备

Mac 用户在下载前先确认以下几点：

1. **芯片类型**：点击屏幕左上角苹果菜单中的“关于本机”，芯片一栏显示 Apple M 系列的，选 arm64 或 aarch64 文件；显示 Intel 的，选 64 或 x64 文件。选错架构的应用可能无法启动，或只能依靠转译运行。
2. **系统版本**：v2rayN 的 Wiki 要求 macOS 13.6 以上，Clash Verge Rev 的安装文档要求 macOS 12 以上。系统较旧时先升级系统，而不是寻找旧版或修改版。
3. **订阅类型**：分清手里是 V2Ray 系订阅还是 Clash 配置，再决定安装哪一款。

### dmg 与 zip 的取舍

v2rayN 同时提供 dmg 和 zip。按官方 Wiki 的说明，dmg 是安装包，安装后数据放在系统规定的用户目录；zip 是便携版，数据与程序放在同一文件夹。只在一台 Mac 上长期使用，选 dmg 更省心；需要把程序和配置一起移动、备份时，可以选 zip。不论哪种，都要在第一次打开前完成签名校验。

## 如何校验下载文件

v2rayN 的 dmg 与 zip 都附带 `.sig` 文件。用 Homebrew 等方式装好 GnuPG 后执行：

```bash
gpg --import v2rayN-public-key.asc
gpg --verify v2rayN-macos-arm64.dmg.sig v2rayN-macos-arm64.dmg
shasum -a 256 v2rayN-macos-arm64.dmg
```

公钥指纹要与 README 公布的指纹一致。Clash Verge Rev 的官方文档没有给出手动校验方法，只强调安装包只通过 GitHub Releases 发布，因此要确认下载链接属于 `github.com/clash-verge-rev/clash-verge-rev/releases`。

## 常见安装问题

- **v2rayN 提示“已损坏”**：官方 Wiki 说明 dmg 未签名，并给出 `xattr -cr /Applications/v2rayN.app` 命令清除隔离属性。只对已通过 GPG 校验的官方文件这样做，不要对来源不明的应用执行，也不要因此全局关闭 Gatekeeper。
- **Clash Verge Rev 提示安装包损坏**：官方 FAQ 指出，在旧版本运行时安装新版本可能导致两者损坏，需要卸载、清理相关文件后重新安装。
- **系统代理开关无效**：官方 FAQ 说明更改系统代理可能需要管理员密码，相关设置见 [系统代理排查](/troubleshooting/system-proxy/)。
- **开启 TUN 后 DNS 变化**：Clash Verge Rev FAQ 说明 TUN 启动时会修改系统 DNS，关闭后恢复，异常时看 [DNS 排查](/troubleshooting/dns/)。
- **企业安全软件拦截服务安装**：按 FAQ 建议联系管理员加入白名单，而不是自行卸载公司管控软件。

## macOS 上怎么选

- 拿到 V2Ray 系分享链接或 Base64 订阅，系统为 macOS 13.6 以上：选 v2rayN；
- 拿到 Clash YAML 订阅：选 Clash Verge Rev，两者的配置差异见 [V2Ray 与 Clash 对比](/compare/v2ray-clash/)；
- 服务商只开放官方客户端：使用官方客户端。例如 [灵动云](/brands/lingdongyun/) 只有破晓、凌霄套餐可联系客服领取第三方订阅配置，其他套餐使用官方客户端；其他品牌以 [兼容性查询中心](/compatibility/) 的核查结果为准。

无论选哪款，都请先确认芯片类型（“关于本机”中查看），再下载对应文件。连接失败时从 [故障排查](/troubleshooting/) 入手。按这些步骤准备，V2Ray macOS 客户端的安装会顺利很多。
