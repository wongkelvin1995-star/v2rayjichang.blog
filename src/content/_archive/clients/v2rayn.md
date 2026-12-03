---
title: "v2rayN 是什么：支持平台、内核与机场订阅兼容资料"
description: "按 2dust/v2rayN 官方 README 整理 v2rayN 的支持平台、内核与版本状态，汇总 20 家机场 v2rayN 兼容记录，说明订阅格式确认方法与安全下载注意事项。核查日期 2026-12-02。"
h1: "v2rayN 客户端：官方资料与机场兼容性整理"
slug: "v2rayn"
order: 1
navLabel: "v2rayN"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["v2rayN", "v2rayN客户端", "v2rayN是什么", "v2rayN支持协议", "v2rayN订阅", "v2rayN兼容机场", "v2rayN官方下载入口", "v2rayN安全下载", "v2rayN订阅格式"]
references:
  - title: "2dust/v2rayN · GitHub 仓库 README"
    url: "https://github.com/2dust/v2rayN"
    note: "支持平台、内核说明、GPL-3.0 许可证；核查日期 2026-12-02"
  - title: "2dust/v2rayN · Releases"
    url: "https://github.com/2dust/v2rayN/releases"
    note: "核查时标记 Latest 的为 7.25.6，另有 8.0.x 预发布版"
  - title: "2dust/v2rayN · Wiki"
    url: "https://github.com/2dust/v2rayN/wiki"
    note: "官方使用说明与最低系统要求入口"
  - title: "XTLS/Xray-core · GitHub"
    url: "https://github.com/XTLS/Xray-core"
    note: "Xray-core README 将 v2rayN 列入 Windows/macOS/Linux 图形客户端"
faq:
  - q: "v2rayN 是 V2Ray 官方客户端吗？"
    a: "不是。v2rayN 由 GitHub 用户 2dust 维护，是独立的开源图形客户端。其 README 写明支持 Xray 与 sing-box 等内核，与 V2Fly 的 v2ray-core 属于不同项目。本站也不是任何相关项目的官方网站。"
  - q: "v2rayN 支持哪些协议？"
    a: "README 正文没有逐项列出协议，仓库主题标签包含 vmess、vless、trojan、shadowsocks、socks5 等。实际可用的协议取决于所选内核及版本，请以官方 Wiki 和 Releases 说明为准。"
  - q: "机场提供第三方订阅，就一定能导入 v2rayN 吗？"
    a: "不一定。提供第三方订阅不等于支持 v2rayN，订阅格式、协议和开放条件都要在账户后台或向客服确认。本站 20 家品牌中没有任何一家对 v2rayN 为资料明确支持。"
  - q: "v2rayN 应该从哪里下载？"
    a: "只建议从 GitHub 上 2dust/v2rayN 仓库的 Releases 页获取。README 说明发布文件带有 GPG 签名，可用于校验真实性；网盘、论坛转发或打包好的“免配置版”都不建议使用。"
---

## 客户端介绍

v2rayN 是一款开源的桌面图形客户端，项目由 GitHub 用户 2dust 维护。官方 README 对它的定位是面向 Windows、Linux 和 macOS 的 GUI 客户端，支持 Xray、sing-box 以及其他内核。也就是说，v2rayN 本身只是界面与配置管理工具，真正负责连接的是它调用的内核程序。

很多人把 v2rayN 当作“V2Ray 官方客户端”，这是常见误解。V2Fly 维护的 v2ray-core 与 Project X 维护的 Xray-core 是两个不同的内核项目，v2rayN 是第三方开发者的独立作品。两者的关系可参考 [V2Ray 与 Xray 的区别](/protocols/v2ray-vs-xray/)。本站同样与上述项目没有任何官方关系。

README 还特别说明：v2rayN 是桌面版，移动端请使用同一作者的 [v2rayNG](/clients/v2rayng/)。

## 支持平台

以下内容按官方 README 的平台表整理（核查日期 2026-12-02）：

| 系统 | README 列出的架构 |
| --- | --- |
| Windows | x64、x86、arm64 |
| Linux | x64、x86、arm64、riscv64、loong64、ppc64le |
| macOS | x64、arm64 |

README 另注明：Linux 的 x64、ARM64、PPC64LE 构建因内置 SQLite 库需要 glibc 2.39 或更高版本。各系统的最低版本要求，README 指向官方 Wiki，本文不作补充推断。

## 官方项目来源

- 源代码与说明：GitHub 仓库 2dust/v2rayN
- 安装包：同一仓库的 Releases 页
- 使用文档：仓库 Wiki

项目采用 GPL-3.0 许可证。README 说明发布文件经过 GPG 签名，并给出了公钥指纹，下载后可以按 Wiki 指引校验。

## 项目维护及版本情况

核查日期 2026-12-02，在官方 Releases 页上看到：标记为 Latest 的稳定版是 7.25.6；在它之后还有 8.0.0、8.0.1、8.0.2 三个标记为 Pre-release 的预发布版。仓库处于公开状态，页面没有归档提示。

版本更新频繁，本文提到的版本号只反映核查当天的页面情况，下载时请以官方 Releases 页为准。一般用户建议选标记为 Latest 的版本，预发布版更适合愿意排查问题的测试者。

## 已确认支持的协议

README 正文**没有**逐项列出支持的协议。可确认的只有两点：

1. README 写明支持 Xray、sing-box 等内核；
2. 仓库的主题标签（Topics）包含 vmess、vless、trojan、shadowsocks、socks5、xtls 等。

主题标签不能等同于功能承诺。具体某个协议或传输方式能否使用，取决于所选内核及其版本，请查阅官方 Wiki 和 Releases 更新说明。协议本身的原理可参考 [VMess](/protocols/vmess/)、[VLESS](/protocols/vless/) 和 [Trojan](/protocols/trojan/) 专题。

## 使用条件

想在 v2rayN 中使用机场服务，通常需要同时满足以下条件：

- 机场为你的账户开放了**第三方订阅**，而不是只能使用品牌自己的客户端；
- 订阅内容的格式能被 v2rayN 识别。Clash 专用的 YAML 配置与常见的分享链接订阅不是一回事，详见 [订阅格式说明](/subscriptions/)；
- 节点使用的协议与传输方式在当前内核中可用；
- 系统满足 README 和 Wiki 中的平台要求。

配置示例只应使用占位符，例如：

```text
订阅地址：<your-subscription-url>
用户 ID：<your-uuid>
```

### 导入后无法使用时的排查顺序

如果订阅导入后没有节点，或节点全部无法连接，可以按下面的顺序排查，而不是反复更换客户端：

1. **订阅是否为空**：在账户后台确认订阅仍在有效期内、流量未用尽，套餐本身允许第三方订阅；
2. **格式是否匹配**：如果后台只提供 Clash 专用配置，v2rayN 未必能直接识别，应询问客服是否另有通用格式；
3. **内核是否匹配**：v2rayN 可切换不同内核，某些协议或传输组合只在特定内核或较新版本中可用，可查阅 Wiki 和 Releases 更新说明；
4. **本机环境**：检查系统时间是否准确，是否有其他代理软件同时接管了系统代理；
5. **联系客服**：提供客户端名称与版本，但不要把完整订阅地址发到公开群组。

排查时不要把订阅交给来源不明的“在线检测”网站，这等于把账户凭据交给陌生人。

## 相关机场兼容性资料

根据本站 compatibility.json（来源资料核实日期 2026-12-01），20 家品牌的 v2rayN 字段情况如下：

### 条件支持（conditional_supported）

- [微风网络](/brands/breezenet/)：公开教程列出 v2rayN，需取得兼容订阅。
- [跨界云](/brands/kuajie/)：公开教程列出 v2rayN，订阅依账户开放。
- [U1S1](/brands/u1s1/)：公开教程列出 v2rayN。

### 以官方客户端为主（official_client_only）

- [飞猫云](/brands/flycat/)：公开公告曾暂停第三方订阅，暂不按 v2rayN 兼容处理。
- [灵猫网络](/brands/civet/)：通用订阅曾暂停。

### 尚无充分资料（unconfirmed）

其余 15 家均为 unconfirmed。其中 [灵动云](/brands/lingdongyun/) 的破晓、凌霄套餐可向客服申请第三方订阅配置，但格式需领取时确认；[无忧连接](/brands/worryfree/) 的公开教程列出 v2rayN，但订阅开放状态存在冲突。

**目前没有任何品牌的 v2rayN 状态为 confirmed_supported。** 完整对照请看 [兼容性总表](/compatibility/)，也可以用 [客户端匹配工具](/tools/client-match/) 初筛。

## 安全下载注意事项

- 只从 GitHub 上 2dust/v2rayN 的 Releases 页下载，本站不提供任何安装包或镜像。
- 不要使用网盘、论坛或聊天群转发的“汉化版”“免配置版”“破解版”，这类文件可能被篡改。
- 不要导入来路不明的“免费节点”或公开测试账号，也不要把订阅地址粘贴到来源不明的在线订阅转换网站，以免订阅泄露。
- 有条件时按 README 提供的 GPG 指纹校验签名。
- 更多建议见 [安全使用指南](/guides/security/)。
