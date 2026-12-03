---
title: "V2Ray iOS 客户端：App Store 地区限制与机场 iOS 接入方式"
description: "说明 iOS 上 V2Ray 相关客户端的获取方式与 App Store 地区差异，整理 Shadowrocket 官方商店信息与 Xray-core 列出的 iOS 客户端，并对照 20 家机场 iOS 端资料（含 Nextin 记录）。"
h1: "iOS 客户端：V2Ray 相关软件与机场资料对照"
slug: "ios"
order: 6
navLabel: "iOS"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["V2Ray iOS", "V2Ray iPhone客户端", "iOS机场客户端", "Shadowrocket iOS", "苹果V2Ray客户端"]
references:
  - title: "Shadowrocket · App Store（美区）"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
    note: "开发者、价格、iOS 13.0+ 兼容性；核查日期 2026-12-02"
  - title: "XTLS/Xray-core · GitHub"
    url: "https://github.com/XTLS/Xray-core"
    note: "README 中 iOS/macOS arm64/tvOS 客户端列表"
  - title: "2dust/v2rayNG · GitHub"
    url: "https://github.com/2dust/v2rayNG"
    note: "仅 Android，无 iOS 版本"
faq:
  - q: "iPhone 上有 v2rayNG 吗？"
    a: "没有。v2rayNG 只面向 Android，v2rayN 面向桌面系统。iOS 上需要使用其他客户端或机场提供的 iOS 接入方式。"
  - q: "为什么在 App Store 搜不到某个客户端？"
    a: "App Store 内容按账号所在地区提供，同一应用在不同地区可能上架、下架或价格不同。是否可以获取以你账号所在地区的商店显示为准，不建议使用他人共享的 Apple ID。"
  - q: "灵动云、大佬云、浪网在 iOS 上用什么？"
    a: "本站资料记录：灵动云 iOS 使用 Nextin，以客服指引为准；大佬云 iOS 使用 Nextin；浪网的 iOS 资料提到 Nextin。具体安装方式请以品牌客服或后台说明为准，本站未核实该应用的商店信息。"
  - q: "Shadowrocket 是 V2Ray 客户端吗？"
    a: "不是 V2Ray 项目的客户端。它是独立的商业应用，App Store 描述称其为基于规则的代理工具，并写明支持 v2ray 插件等。详见本站 Shadowrocket 兼容性页面。"
---

## 客户端介绍

iOS 的应用分发几乎完全依赖 App Store，因此 iOS 上的 V2Ray 相关客户端与桌面、Android 有明显不同：没有可直接下载安装的 GitHub 安装包，多为商店上架的商业或开源应用。

Xray-core 的 README 在 iOS（及 macOS arm64、tvOS）栏目下列出 Happ、Streisand、OneXray、INCY 等项目，Shadowrocket 则被放在“Others”栏目。本文只核对了 Shadowrocket 的 App Store 页面，其他应用请自行查阅官方信息。

需要强调：v2rayN 与 v2rayNG 都没有 iOS 版本。

## 支持平台

以 Shadowrocket 为例，核查日期 2026-12-02 的美区 App Store 页面显示：

- iPhone：需 iOS 13.0 或更高版本；
- iPad：需 iPadOS 13.0 或更高版本；
- 页面另列出 Mac、Apple Vision、Apple TV 的兼容要求。

### App Store 地区差异

App Store 按 Apple ID 所在地区提供内容。同一款应用可能在部分地区无法搜索到，价格也可能因地区而不同（美区页面核查时显示为 2.99 美元）。本站无法列出各地区的上架情况，请以你账号所在地区商店的实际显示为准。不建议使用网上流传的共享 Apple ID，这类账号存在被锁定和隐私泄露风险。

## 官方项目来源

- Shadowrocket：Apple App Store 应用页面，开发者显示为 Shadow Launch Technology Limited；
- Xray-core README 中列出的其他 iOS 客户端：以各自官方页面为准；
- 机场 iOS 接入方式：以品牌后台、知识库或客服指引为准。

## 项目维护及版本情况

App Store 应用没有 GitHub Releases 页，版本更新记录以 App Store 页面的“版本历史”为准。本文不记录具体版本号，建议保持系统自动更新，并在更新后检查配置是否正常。

## 已确认支持的协议

Shadowrocket 的 App Store 描述称其为面向 iPhone/iPad 的基于规则的代理工具，写明支持 kcptun、cloak、gost、v2ray 插件，以及 DNS over HTTPS、DNS over TLS、DNS over QUIC。商店描述没有逐项列出 VMess、VLESS 等协议名称，本文不作扩展推断。

其他 iOS 客户端的协议支持请查阅各自官方说明。

## 使用条件

- 先确认机场在 iOS 上提供的是品牌 App、指定第三方应用，还是第三方订阅；
- 若使用第三方应用，需确认订阅格式与应用兼容；
- 付费应用需使用自己的 Apple ID 购买；
- 订阅地址用 `<your-subscription-url>` 这类占位符记录，不截图外传。

### iOS 接入的三种常见路径

结合本站资料，机场在 iOS 上的接入方式大致可分为三种：

1. **品牌指定的 iOS 应用**：例如灵动云、大佬云、浪网资料中出现的 Nextin。这类方式通常需要按品牌客服或后台给出的步骤操作，本站未核实该应用的商店页面，具体名称、开发者和地区可用性请以品牌指引为准；
2. **品牌自有或统一客户端**：例如灵猫网络资料记录的四平台统一客户端、闪跃资料记录的四平台官方客户端；
3. **第三方应用加订阅**：例如公开教程或记录中提到的 Shadowrocket，前提是账户开放了兼容格式的订阅。

三种路径不能混用推断：品牌使用 Nextin，不代表它提供可导入 Shadowrocket 的订阅；品牌提供 Shadowrocket 记录，也不代表它支持 v2rayN 等桌面客户端。

### 购买前的检查

iOS 端的付费应用一旦购买，若发现机场订阅不兼容，费用通常难以取回。建议先向机场确认 iOS 端的推荐方式，再决定是否购买第三方应用，避免重复花费。

## 相关机场兼容性资料

根据本站 brands.json 与 compatibility.json（来源资料核实日期 2026-12-01）：

### iOS 端资料记录

- Nextin：[灵动云](/brands/lingdongyun/)（以客服指引为准）、[大佬云](/brands/dalaoyun/)、[浪网](/brands/wavenet/)（资料提及）。
- 品牌官方/统一客户端或知识库：[飞猫云](/brands/flycat/)（按官方知识库）、[FLYV](/brands/flyv/)（品牌教程）、[隐形人](/brands/invisible/)（历史后台）、[灵猫网络](/brands/civet/)、[闪跃](/brands/flashleap/)。
- Shadowrocket（公开教程或公开记录）：[微风网络](/brands/breezenet/)、[跨界云](/brands/kuajie/)、[U1S1](/brands/u1s1/)、[光速云](/brands/lightspeed/)、[星岛梦](/brands/stardream/)。
- 资料未确认 iOS 方式：暮光加速、梯子云、无忧连接、Firefly、全球云、Sogo云、唯兔云。

### 状态说明

上述 Shadowrocket 记录在兼容性数据中均为 conditional_supported，飞猫云、灵猫网络为 official_client_only，其余为 unconfirmed。Nextin 记录只代表品牌资料中的 iOS 接入方式，不代表该品牌支持通用 V2Ray 订阅。**没有品牌为 confirmed_supported。** 详见 [兼容性总表](/compatibility/)。

## 安全下载注意事项

- 只通过 App Store 获取应用，不安装企业证书分发、描述文件安装等来源不明的版本；
- 不使用共享 Apple ID 或代购账号；
- 不导入“免费节点”、公共测试账号，不使用来源不明的在线订阅转换工具；
- 详见 [安全使用指南](/guides/security/)。
