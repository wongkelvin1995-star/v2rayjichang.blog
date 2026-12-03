---
title: "V2Ray 与 Shadowrocket 的区别：小火箭商店信息与机场兼容记录"
description: "说明 Shadowrocket 与 V2Ray 的区别：它是 App Store 上的独立付费规则代理应用，不是 V2Ray 项目客户端。整理官方商店页信息、地区差异，并汇总 20 家机场 Shadowrocket 兼容记录。"
h1: "Shadowrocket 兼容性：与 V2Ray 的区别及机场资料"
slug: "shadowrocket"
order: 9
navLabel: "Shadowrocket"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["V2Ray与Shadowrocket区别", "Shadowrocket兼容性", "Shadowrocket订阅", "小火箭", "Shadowrocket机场"]
references:
  - title: "Shadowrocket · App Store（美区）"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
    note: "开发者、价格、兼容性与功能描述；核查日期 2026-12-02"
  - title: "XTLS/Xray-core · GitHub"
    url: "https://github.com/XTLS/Xray-core"
    note: "README 将 Shadowrocket 列于 Others 栏目"
faq:
  - q: "Shadowrocket 是 V2Ray 官方 iOS 客户端吗？"
    a: "不是。Shadowrocket 是 App Store 上由 Shadow Launch Technology Limited 发布的独立付费应用，与 V2Fly 或 Project X 没有隶属关系。Xray-core 的 README 只是把它列在 Others 栏目中。"
  - q: "Shadowrocket 多少钱，在哪里下载？"
    a: "核查日期 2026-12-02，美区 App Store 页面显示价格为 2.99 美元。不同地区价格和上架情况可能不同，请以你账号所在地区的 App Store 为准，只通过 App Store 获取。"
  - q: "机场支持 Shadowrocket，是否就支持 v2rayNG？"
    a: "不能推断。本站资料中光速云、星岛梦有 Shadowrocket 订阅记录，却没有 v2rayN/v2rayNG 资料。每个客户端的兼容性都需要单独确认。"
---

## 客户端介绍

Shadowrocket（常被称作“小火箭”）是一款在 Apple App Store 上架的付费应用。核查日期 2026-12-02 的美区商店页面显示，开发者为 Shadow Launch Technology Limited，类别为“工具”，应用描述称其为面向 iPhone/iPad 的基于规则的代理工具客户端。

### V2Ray 与 Shadowrocket 的区别

| 对比项 | V2Ray 系 | Shadowrocket |
| --- | --- | --- |
| 性质 | 开源内核（v2ray-core、Xray-core）及第三方客户端 | App Store 付费应用 |
| 获取方式 | GitHub 官方仓库 Releases | App Store |
| 平台 | 桌面、Android 等，视客户端而定 | 以 Apple 设备为主 |
| 与 V2Ray 关系 | 本身即 V2Ray/Xray 生态 | 商店描述提到支持 v2ray 插件 |

商店描述提到支持 v2ray 插件，并不代表它就是 V2Ray 项目的客户端，也不代表任何 V2Ray 订阅都能直接导入。本站与该应用及其开发者没有任何关系。

## 支持平台

美区 App Store 页面列出的兼容要求（核查日期 2026-12-02）：

- iPhone：iOS 13.0 或更高版本；
- iPad：iPadOS 13.0 或更高版本；
- Mac：macOS 10.15 或更高版本；
- Apple Vision：visionOS 1.0 或更高版本；
- Apple TV：tvOS 17.0 或更高版本。

### 地区与账号

App Store 内容按 Apple ID 所在地区提供，Shadowrocket 在部分地区可能无法搜索到，价格也可能不同。请以自己账号所在地区的商店显示为准，不要使用网上流传的共享 Apple ID。

## 官方项目来源

Shadowrocket 的官方获取渠道是 App Store 应用页面，本站未发现其官方 GitHub Releases 下载渠道。本站不提供任何安装文件，也不提供代购或账号服务。

## 项目维护及版本情况

应用更新通过 App Store 推送，版本号与更新说明以 App Store 页面的“版本历史”为准，本文不记录具体版本号。建议开启自动更新，并在大版本更新后检查订阅和规则是否正常。

## 已确认支持的协议

App Store 描述中可确认的内容包括：

- 基于规则的代理，可按域名、CIDR IP 段、GeoIP 匹配，并支持脚本过滤与 HTTPS 解密；
- 支持 HTTP/HTTPS/TCP 流量的捕获与转发；
- 支持 DNS over HTTPS、DNS over TLS、DNS over QUIC；
- 支持 kcptun、cloak、gost、v2ray 插件。

商店描述**没有**逐项列出 VMess、VLESS、Trojan 等协议名称，本文不作扩展推断。协议说明见 [协议总览](/protocols/)。

## 使用条件

- 使用自己的 Apple ID 在可上架的地区购买；
- 机场账户开放了第三方订阅，且订阅格式可被 Shadowrocket 识别；
- 订阅地址仅在本机导入，记录时用 `<your-subscription-url>` 占位；
- 若机场只提供品牌 App 或指定 iOS 应用，应按品牌指引操作，见 [iOS 客户端](/clients/ios/)。

### 购买前先确认的问题

Shadowrocket 是付费应用，购买前建议先向机场确认以下几点，避免付费后才发现无法使用：

1. **账户是否开放第三方订阅**：部分品牌只允许官方客户端，例如飞猫云、灵猫网络的资料显示第三方订阅曾暂停；
2. **是否有面向 Shadowrocket 的订阅入口**：有些品牌后台会单独提供，有些需要向客服申请；
3. **订阅中使用的协议**：例如星岛梦资料提到 AnyTLS 需要客户端内核支持，应用能否识别需要以实际导入结果和机场说明为准；
4. **设备数限制**：同一订阅在 iPhone、iPad、Mac 上同时使用，可能触发套餐的设备数限制。

### 与 Clash、V2Ray 的关系

在本站数据中，Shadowrocket 与 Clash 字段的条件支持品牌完全相同，但这只是资料来源恰好同时列出了两者，并不意味着两种客户端可以使用同一份订阅。每个客户端的兼容性都应单独核对，Clash 的情况见 [Clash 兼容性](/clients/clash/)。

## 相关机场兼容性资料

根据本站 compatibility.json（来源资料核实日期 2026-12-01），Shadowrocket 字段汇总如下：

### 条件支持（conditional_supported）

- [微风网络](/brands/breezenet/)、[跨界云](/brands/kuajie/)、[U1S1](/brands/u1s1/)：公开教程列出 Shadowrocket，需取得兼容订阅；
- [光速云](/brands/lightspeed/)：公开记录支持 Shadowrocket 订阅导入，当前权限需确认；
- [星岛梦](/brands/stardream/)：公开记录支持 Shadowrocket 订阅，复制入口可能需向客服获取。

### 以官方客户端为主（official_client_only）

- [飞猫云](/brands/flycat/)、[灵猫网络](/brands/civet/)：第三方/通用订阅曾暂停。

### 尚无充分资料（unconfirmed）

其余 13 家为 unconfirmed。其中 [灵动云](/brands/lingdongyun/) 的破晓、凌霄套餐可申请第三方配置，但格式需领取时确认；[无忧连接](/brands/worryfree/) 的公开教程列出 Shadowrocket，但订阅开放状态存在冲突。

**没有品牌为 confirmed_supported。** 完整数据见 [兼容性总表](/compatibility/)。

## 安全下载注意事项

- 只通过 App Store 获取，不安装通过描述文件、企业签名或第三方“破解商店”分发的版本；
- 不购买或借用共享 Apple ID，这类账号可能被锁定，也可能泄露隐私；
- 不导入“免费节点”、公共测试账号，不使用来源不明的在线订阅转换工具；
- 详见 [安全使用指南](/guides/security/)。
