---
title: "V2Ray GitHub项目地图：核心、客户端与规则库官方仓库"
description: "V2Ray GitHub 开源项目一览：v2ray-core、Xray-core、v2rayN、v2rayNG、v2rayA、mihomo、sing-box、Clash Verge Rev、OpenClash 等官方仓库，以及如何阅读 Releases、区分预发布版、校验哈希和识别仿冒仓库。"
h1: "V2Ray GitHub：开源项目地图与官方仓库识别"
path: "/github/"
section: "misc"
order: 4
navLabel: "GitHub 项目"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray GitHub"
secondaryKeywords: ["v2ray-core GitHub", "Xray-core GitHub", "v2rayN GitHub", "GitHub Releases 校验"]
intent: "navigational"
references:
  - title: "v2fly/v2ray-core"
    url: "https://github.com/v2fly/v2ray-core"
    note: "仓库简介与 MIT 许可证，GitHub API 核查日期 2026-12-02。"
  - title: "XTLS/Xray-core Releases"
    url: "https://github.com/XTLS/Xray-core/releases"
    note: "发布页每个压缩包附带同名 .dgst 摘要文件，并有标注 Pre-release 的版本，核查日期 2026-12-02。"
  - title: "2dust/v2rayN"
    url: "https://github.com/2dust/v2rayN"
    note: "README 说明发布文件附 GPG 签名，可用公布的密钥指纹校验。"
  - title: "v2fly/domain-list-community"
    url: "https://github.com/v2fly/domain-list-community"
    note: "生成 geosite 数据 dlc.dat，发布附 .sha256sum 文件，MIT 许可证。"
  - title: "v2fly/geoip"
    url: "https://github.com/v2fly/geoip"
    note: "生成 geoip.dat 等文件，发布附 .sha256sum 文件，CC-BY-SA-4.0 许可证。"
faq:
  - q: "V2Ray 的官方 GitHub 仓库是哪个？"
    a: "目前社区维护的 V2Ray 核心位于 v2fly/v2ray-core，仓库主页指向 v2fly.org。Xray-core 是 XTLS 组织维护的另一个核心项目，二者是不同的项目。"
  - q: "Pre-release 版本能用吗？"
    a: "预发布版本用于测试新功能，可能存在未修复的问题。日常使用建议选标记为 Latest 的稳定版，除非你明确需要某个新功能。"
  - q: "怎么校验下载的文件没有被篡改？"
    a: "以 Xray-core 为例，每个压缩包都有同名 .dgst 文件，内含 SHA-256 等哈希值。计算本地文件的哈希并与之比对，一致才说明文件完整。"
  - q: "搜索结果里有很多名字相似的仓库，怎么分辨？"
    a: "看组织名是否与官方一致、仓库是否为 fork、Star 和提交历史是否正常，并从官方文档或项目主页给出的链接进入，不点击来路不明的下载地址。"
  - q: "本站提供客户端安装包下载吗？"
    a: "不提供。本站只链接到项目官方 GitHub Releases 或官方应用商店，版本信息以页面顶部从 GitHub 读取的卡片为准。"
---

## V2Ray GitHub 项目概览

“V2Ray GitHub”通常指围绕 V2Ray 生态的一组开源仓库：代理核心、各平台客户端和路由规则数据。它们由不同的组织和个人维护，许可证也不相同。本站不是这些项目的官方网站，下文只做导航和阅读方法说明；各仓库的当前版本由页面顶部的版本卡片自动显示，数据来自 GitHub API，核查日期 2026-12-02。

## 核心项目

### v2fly/v2ray-core

仓库简介为 “A platform for building proxies to bypass network restrictions.”，主页为 v2fly.org，许可证 MIT。它是 V2Ray 核心的社区维护版本，背景见 [V2Fly](/core/v2fly/) 与 [V2Ray 核心](/core/v2ray/)。

### XTLS/Xray-core

由 XTLS 组织维护，许可证 MPL-2.0。Xray 在 V2Ray 基础上发展出 XTLS、REALITY 等特性，文档位于 xtls.github.io。两者关系见 [V2Ray 与 Xray 对比](/compare/v2ray-xray/) 和 [Xray Core](/core/xray/)。

## 客户端项目

| 仓库 | 平台与说明（据仓库简介） | 许可证 |
|---|---|---|
| 2dust/v2rayN | Windows、Linux、macOS 图形客户端，支持 Xray、sing-box 等内核 | GPL-3.0 |
| 2dust/v2rayNG | Android 客户端，支持 Xray 与 v2fly 内核 | GPL-3.0 |
| 2dust/v2flyNG | Android 客户端，支持 v2fly 内核 | GPL-3.0 |
| v2rayA/v2rayA | 网页界面客户端，Linux、Windows、macOS，支持全局透明代理 | AGPL-3.0 |
| clash-verge-rev/clash-verge-rev | 基于 Tauri 的图形客户端，Windows、macOS、Linux | GPL-3.0 |
| vernesong/OpenClash | OpenWrt 上的 Clash 客户端 | MIT |

客户端详情见 [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)，各平台入口见 [下载中心](/download/) 与 [路由器下载](/download/router/)。

## 其他代理内核

- **MetaCubeX/mihomo**：MetaCubeX 组织维护的代理内核，文档站为 wiki.metacubex.one，许可证 MIT。该文档站说明，与 MetaCubeX 无关的下游项目不得在名称中使用 “mihomo”。兼容说明见 [mihomo 兼容](/compatibility/mihomo/)。
- **SagerNet/sing-box**：仓库简介为 “The universal proxy platform”，文档位于 sing-box.sagernet.org；许可证类型以仓库 LICENSE 文件为准。见 [sing-box 兼容](/compatibility/sing-box/)。

注意：Clash 系或 sing-box 内核能使用的配置，不代表 V2Ray 客户端也能导入，反之亦然。

## 路由规则数据

- **v2fly/domain-list-community**：社区维护的域名列表，用于生成 geosite 数据，发布文件为 `dlc.dat`，附 `dlc.dat.sha256sum`，许可证 MIT。
- **v2fly/geoip**：按月发布的 GeoIP 数据，产出 `geoip.dat`、`geoip-only-cn-private.dat`、`cn.dat`、`private.dat`，每个文件附 `.sha256sum`，许可证 CC-BY-SA-4.0。

两者的作用见 [GeoSite](/protocols/geosite/) 与 [GeoIP](/protocols/geoip/)。

## 如何阅读 Releases 页面

### 稳定版与预发布版

GitHub 发布页中，标记为 **Latest** 的是当前最新稳定版；标记为 **Pre-release** 的是预发布版本，用于测试新功能。以 Xray-core 为例，2026-12-02 查看时，发布页同时存在多个标记为 Pre-release 的版本。日常使用选 Latest 即可。

### 资产文件

每个版本下方的 Assets 列出了各平台的文件。按操作系统和 CPU 架构选择对应文件，“Source code”是源码压缩包，不是可执行程序。不确定选哪个时，参考项目 README 或 Wiki 的说明，也可以使用 [客户端匹配工具](/tools/client-matcher/)。

### 更新说明

发布说明会写新增功能、修复内容和不兼容改动。升级核心前先读一遍，避免旧配置在新版本中失效；当前版本可在 [客户端版本查询](/tools/client-versions/) 查看。

## 校验文件完整性

- **哈希校验**：Xray-core 的每个压缩包都附带同名 `.dgst` 文件，geoip 与 domain-list-community 附带 `.sha256sum` 文件。下载后计算本地文件的 SHA-256，与发布页给出的值比对。

```text
Windows PowerShell：Get-FileHash .\<file-name>.zip -Algorithm SHA256
Linux / macOS：sha256sum <file-name>.zip
```

- **签名校验**：v2rayN 的 README 说明其发布文件使用 GPG 签名，可用项目公布的密钥指纹核对。

哈希只能证明文件与发布页一致，前提是你访问的确实是官方仓库。如果比对结果不一致，不要运行该文件，删除后重新从发布页下载；多次不一致时，检查下载过程是否经过了会修改内容的代理或下载工具。

## 许可证意味着什么

表中出现的几种许可证约束程度不同。MIT 属于宽松许可证，允许在保留版权声明的前提下自由使用和修改；MPL-2.0 要求修改过的文件继续以相同许可证开放；GPL-3.0 要求基于它发布的衍生作品整体以 GPL 开源；AGPL-3.0 在此基础上把通过网络提供服务的情形也纳入开源义务；geoip 使用的 CC-BY-SA-4.0 则是署名并以相同方式共享的知识共享协议。对普通用户来说，许可证主要说明了项目的开放程度；如果你打算二次分发或修改，请以仓库中的 LICENSE 原文为准。

## 如何关注项目动态

- 在仓库页面点击 Watch，选择只接收 Releases 通知，就能在新版本发布时收到提醒；
- 遇到问题先搜索 Issues，很多常见报错已有讨论，提交新 Issue 时附上版本号和不含敏感信息的日志；
- 不在 Issues 或 Discussions 中贴出真实的节点、订阅链接或 UUID；
- 项目改名、迁移或归档时，以原仓库的公告为准，不要轻信第三方转载。

## 识别仿冒仓库

1. 从官方文档或项目主页给出的链接进入 GitHub，不依赖搜索广告；
2. 核对组织名或用户名拼写，例如 `v2fly`、`XTLS`、`2dust`；
3. 查看是否为 fork（仓库名下方会注明 forked from）；
4. 警惕要求从网盘、短链接下载“加速版”“破解版”的仓库；
5. 不运行来源不明的安装脚本；
6. 留意最近一次提交时间和发布记录，长期无人维护或突然更换维护者的仓库要格外谨慎。

更多安全建议见 [安全中心](/security/)。掌握这些方法，在 V2Ray GitHub 生态里找项目、看版本、验文件就都有据可依。
