---
title: "v2rayNG 是什么：Android 客户端内核、版本与机场兼容资料"
description: "依据 2dust/v2rayNG 官方 README 与 Releases 页，整理 v2rayNG 的 Android 平台、Xray 与 v2fly 内核、版本状态，并汇总 20 家机场的 v2rayNG 兼容记录与安全下载提示。"
h1: "v2rayNG 客户端：Android 端官方资料与机场兼容性"
slug: "v2rayng"
order: 2
navLabel: "v2rayNG"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["v2rayNG", "v2rayNG客户端", "v2rayNG是什么", "v2rayNG支持协议", "v2rayNG订阅", "v2rayNG兼容机场", "v2rayNG官方下载入口", "v2rayNG安全下载", "v2rayNG订阅格式"]
references:
  - title: "2dust/v2rayNG · GitHub 仓库 README"
    url: "https://github.com/2dust/v2rayNG"
    note: "内核说明、GPL-3.0 许可证、API 24+ 徽章；核查日期 2026-12-02"
  - title: "2dust/v2rayNG · Releases"
    url: "https://github.com/2dust/v2rayNG/releases"
    note: "核查时标记 Latest 的为 2.3.15，另有 2.4.x 预发布版"
  - title: "XTLS/Xray-core · GitHub"
    url: "https://github.com/XTLS/Xray-core"
    note: "README 将 v2rayNG 列入 Android 图形客户端"
  - title: "v2fly/v2ray-core · GitHub"
    url: "https://github.com/v2fly/v2ray-core"
faq:
  - q: "v2rayNG 和 v2rayN 是什么关系？"
    a: "两者由同一位作者 2dust 维护。v2rayN 是桌面版，v2rayNG 是 Android 版，各自有独立的 GitHub 仓库和 Releases 页，安装包不能混用。"
  - q: "v2rayNG 用的是什么内核？"
    a: "官方 README 写明它是 Android 上的 V2Ray 客户端，支持 Xray core 和 v2fly core。具体打包的内核版本请看对应 Releases 的更新说明。"
  - q: "v2rayNG 可以在 Google Play 下载吗？"
    a: "核查日期 2026-12-02 时，v2rayNG 的 README 只给出了 GitHub Releases 下载链接，没有链接 Google Play 页面。本站无法确认应用商店中同名应用是否由原作者发布，建议以 README 指向的入口为准。"
  - q: "哪些机场资料提到了 v2rayNG？"
    a: "本站 20 家品牌中，只有浪网的品牌资料提到 Android 端使用 v2rayNG，状态为条件支持，导入方式需在账户中确认；没有品牌为资料明确支持。"
---

## 客户端介绍

v2rayNG 是一款开源的 Android 客户端，由 GitHub 用户 2dust 维护。官方 README 的描述是：一款 Android 上的 V2Ray 客户端，支持 Xray core 和 v2fly core。它与桌面端的 [v2rayN](/clients/v2rayn/) 出自同一作者，但属于不同仓库、不同安装包。

需要说明的是，v2rayNG 并非 V2Fly 或 Project X 团队发布的“官方 App”，而是调用这些内核的第三方图形界面。名字里带 V2Ray，不代表它与 V2Ray 项目存在隶属关系，也不代表任何机场服务都能直接导入。

## 支持平台

v2rayNG 只面向 Android。核查日期 2026-12-02，README 正文没有用文字写出最低系统版本，只在徽章中显示 API 24+。API 级别与 Android 版本的对应关系可在 Android 开发者文档中查到；本文不据此替官方作出更多承诺，实际安装要求以 Releases 页说明为准。

如果需要 iOS 或桌面系统的客户端，请分别参考 [iOS 客户端](/clients/ios/) 与 [Windows 客户端](/clients/windows/) 页面。

## 官方项目来源

- 源代码与 README：GitHub 仓库 2dust/v2rayNG
- 安装包：同一仓库的 Releases 页
- 许可证：GPL-3.0

核查时 README 中给出的下载链接只有 GitHub Releases，未见 Google Play 链接。应用商店里若出现同名或相似名称的应用，本站无法确认其发布者，请自行核对开发者信息，不要仅凭图标或名称判断。

## 项目维护及版本情况

核查日期 2026-12-02，官方 Releases 页显示：标记为 Latest 的稳定版是 2.3.15；此后还有 2.4.0、2.4.1 两个标记为 Pre-release 的预发布版。仓库为公开状态，页面没有归档提示。

同一版本下可能有多个安装文件，下载前请先阅读该版本的说明，确认与自己设备匹配的文件。普通用户建议选择标记为 Latest 的版本。版本号会持续变化，请以官方 Releases 页为准。

## 已确认支持的协议

README 正文**没有**逐项列出协议，能确认的是：

1. 支持 Xray core 和 v2fly core 两类内核；
2. 仓库主题标签包含 vmess、vless、trojan、shadowsocks、socks5、xtls。

主题标签只是项目的分类标记，不等于每个版本都完整支持对应特性。某种传输组合能否使用，要看内核版本及节点配置。协议知识可参考 [VMess 与 VLESS 的区别](/protocols/vmess-vs-vless/)。

## 使用条件

- 机场账户开放了第三方订阅，且订阅格式可被 v2rayNG 识别；
- 节点协议与传输方式在当前内核中可用；
- 手机系统满足安装要求，并允许安装来自 GitHub 的 APK；
- 订阅地址只保存在自己的设备上，示例写法如 `<your-subscription-url>`，不要截图外传。

“支持 VLESS”不等于“支持所有 V2Ray 客户端”，机场后台写着 VLESS 也需要再确认订阅格式是否面向 v2rayNG。

### 移动端的额外注意点

手机与电脑的使用环境不同，有几项需要单独留意：

- **系统权限**：Android 在首次建立连接时会弹出系统提示，请确认提示来自你刚安装的应用，再决定是否允许；
- **后台与省电策略**：部分手机的省电管理可能结束后台应用，导致连接意外断开，可在系统设置中查看相关选项；
- **多设备与流量**：机场套餐可能限制同时在线设备数，一次性流量包尤其常见，手机与电脑同时使用前先在账户说明里确认；
- **订阅更新**：订阅内容可能随机场维护而变化，长时间未更新时，先在客户端中手动更新订阅再判断问题。

如果品牌只提供 Android 官方 App，而你更想用 v2rayNG，应先询问客服账户是否可以申请第三方订阅，而不是寻找网上流传的“共享订阅”。

## 相关机场兼容性资料

根据本站 compatibility.json（来源资料核实日期 2026-12-01），v2rayNG 字段汇总如下：

### 条件支持（conditional_supported）

- [浪网](/brands/wavenet/)：品牌资料提到 Android 端使用 v2rayNG，导入方式需在账户中确认，通用订阅格式未确认。

### 以官方客户端为主（official_client_only）

- [飞猫云](/brands/flycat/)：公开公告曾暂停第三方订阅。
- [灵猫网络](/brands/civet/)：通用订阅曾暂停，四平台使用统一客户端。

### 尚无充分资料（unconfirmed）

其余 17 家均为 unconfirmed。[灵动云](/brands/lingdongyun/) 的破晓、凌霄套餐可申请第三方配置，但格式需领取时确认；[微风网络](/brands/breezenet/)、[跨界云](/brands/kuajie/)、[U1S1](/brands/u1s1/) 的公开教程提到 v2rayN，但资料未提及 v2rayNG——桌面端有记录不能推出移动端可用。

**没有任何品牌为 confirmed_supported。** 全部品牌对照见 [兼容性总表](/compatibility/)。

## 安全下载注意事项

- 安装包只从 2dust/v2rayNG 的 GitHub Releases 页获取；
- 不安装来源不明的“去广告版”“内置节点版”APK，这类文件可能被植入恶意代码；
- 不使用公开分享的“免费节点”、公共测试账号或来历不明的在线订阅转换服务；
- 不要给客户端授予与其功能无关的额外权限。

更多注意事项见 [安全使用指南](/guides/security/)。
