---
title: "V2Ray iOS 客户端：Shadowrocket 与 Stash 下载说明"
description: "V2Ray iOS 下载说明：iPhone 没有 v2rayN、v2rayNG，常用的是 App Store 付费应用 Shadowrocket 与 Stash。本文整理开发者、系统要求、协议说明、Apple 账户地区规则与常见问题，核查日期 2026-12-02。"
h1: "V2Ray iOS 客户端下载与 iPhone 兼容代理客户端选择"
path: "/download/ios/"
section: "download"
order: 3
navLabel: "iOS"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray iOS"
secondaryKeywords: ["iPhone兼容代理客户端选择", "Shadowrocket下载", "Stash iOS", "iPhone V2Ray"]
intent: "transactional"
references:
  - title: "Shadowrocket · App Store（美区）"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
    note: "开发者、价格、iOS 13.0+、插件说明；核查日期 2026-12-02"
  - title: "Stash - Rule Based Proxy · App Store（美区）"
    url: "https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349"
    note: "开发者、价格、iOS 16.0+、版本说明中的协议记录；核查日期 2026-12-02"
  - title: "Apple 支持 · 更改 Apple 账户的国家或地区"
    url: "https://support.apple.com/en-us/118283"
  - title: "XTLS/Xray-core · GitHub README"
    url: "https://github.com/XTLS/Xray-core"
    note: "README 的 iOS & macOS arm64 & tvOS 客户端列表"
faq:
  - q: "iPhone 上有 v2rayN 或 v2rayNG 吗？"
    a: "没有。v2rayN 面向 Windows、Linux、macOS，v2rayNG 只面向 Android。iOS 上需要使用 App Store 中的其他客户端或服务商指定的 iOS 应用。"
  - q: "Shadowrocket 和 Stash 是 V2Ray 官方客户端吗？"
    a: "都不是。它们是独立公司开发的 App Store 商业应用，与 V2Fly、Project X 没有隶属关系，也不是 GitHub 开源项目。"
  - q: "为什么我在 App Store 搜不到这些应用？"
    a: "App Store 的内容按 Apple 账户所在国家或地区提供，同一应用在不同地区的上架情况和价格可能不同。请以你账户所在地区商店的显示为准。"
  - q: "可以借用别人的 Apple ID 下载吗？"
    a: "不建议。共享账户存在被锁定、购买记录与隐私外泄等风险。若确有需要变更地区，应按 Apple 官方支持页面的要求，用自己的账户办理。"
  - q: "买了 Shadowrocket 却导入不了订阅怎么办？"
    a: "先确认服务商提供的订阅格式与应用匹配，再看订阅链接是否过期。付费应用购买前最好先向服务商确认 iOS 端推荐方式。"
---

## iOS 的分发方式与 GitHub 平台不同

在 iPhone 上找“V2Ray iOS”客户端，首先要知道：iOS 应用基本只能通过 App Store 安装，不存在像 Windows、Android 那样可以从 GitHub Releases 下载的安装包。v2rayN 与 v2rayNG 都没有 iOS 版本。Xray-core 的 README 在“iOS & macOS arm64 & tvOS”栏目下列出了 Happ、Streisand、OneXray、INCY 等项目，本页只整理本站版本数据中收录的两款 **App Store 付费应用**：Shadowrocket 与 Stash。它们都不是开源项目，也不是 V2Ray 项目的官方客户端。

## Shadowrocket

- **是什么、谁开发**：App Store 描述为面向 iPhone、iPad 的基于规则的代理工具，开发者显示为 Shadow Launch Technology Limited，开发者网站为 shadowlaunch.com。
- **协议说明**：商店描述写明支持 kcptun、cloak、gost、v2ray 插件，以及 DNS over HTTPS、DNS over TLS、DNS over QUIC。描述没有逐项列出 VMess、VLESS 等协议名称，本页不作扩展。
- **系统要求**：美区页面显示 iPhone 需 iOS 13.0 或更高版本，iPad 需 iPadOS 13.0 或更高版本。
- **价格**：美区页面核查时为 2.99 美元，其他地区以当地商店为准。
- **分发方式**：App Store 商业应用，没有可下载的安装包，也就没有 CPU 架构选择问题。

更多介绍见 [Shadowrocket 客户端页](/clients/shadowrocket/)。

## Stash

- **是什么、谁开发**：App Store 名称为 Stash - Rule Based Proxy，开发者显示为 STASH NETWORKS LIMITED。商店描述强调 Clash 规则，并称完整适配 Clash Premium 配置。
- **协议说明**：商店版本说明中记录过 Shadowsocks 2022、VMess（XUDP、packetaddr）、VLESS XTLS-Vision、Trojan 传输选项、Hysteria2 混淆模式等更新。它读取的是 Clash 系配置，与 V2Ray 分享链接是两回事，见 [Clash 兼容性](/compatibility/clash/)。
- **系统要求**：iPhone 需 iOS 16.0 或更高版本，iPad 需 iPadOS 16.0 或更高版本。
- **价格**：美区页面核查时为 5.99 美元。

两款应用当前的版本号与更新日期见页面顶部的版本卡片（核查日期 2026-12-02）。

## Apple 账户地区的事实说明

- App Store 按 Apple 账户的国家或地区提供内容，应用是否上架、价格多少，以你账户所在地区为准。
- Apple 支持页面说明，更改账户国家或地区前，通常需要用完账户余额、取消会阻止变更的订阅并等待到期、等待预购或退款等事项完成，并准备新地区有效的付款方式和账单地址；部分已购内容在新地区可能无法获取。
- 本站不提供共享账户，也不建议购买“代下账号”。这类账户的所有权不在你手里，可能随时被锁定，账户内的购买记录和设备信息也会暴露给他人。

## 购买前的准备

iOS 客户端都是付费应用，下载前的准备比其他平台更重要：

1. **系统版本**：在“设置 → 通用 → 关于本机”查看 iOS 版本。Stash 要求 iOS 16.0 以上，Shadowrocket 要求 iOS 13.0 以上，版本不够的设备无法从商店安装。
2. **订阅类型**：先在服务商后台看清给出的是哪种订阅，再决定买哪款应用。两款应用的定位不同，Stash 主打 Clash 规则配置，Shadowrocket 的商店描述则以规则代理和插件为主。
3. **付款方式**：用自己 Apple 账户绑定的付款方式购买。购买记录会跟随账户，换新手机后登录同一账户即可重新下载，不需要再次付费。

### 安装后的整理

首次添加配置时，系统会请求添加 VPN 配置，这是 iOS 对所有此类应用的统一要求。安装后建议开启 App Store 自动更新，或定期在商店页面查看版本历史；系统大版本升级前，可以先看应用的更新说明里是否提到适配情况。订阅地址只保存在应用里，截图分享设置页面前，记得遮挡订阅链接和二维码。

## 如何确认下载来源

iOS 上的“校验”主要是确认商店页面：在 App Store 中核对应用名称和开发者名称与上文一致，必要时用本页参考资料中的商店链接直接打开。不要通过企业证书、描述文件、第三方“应用市场”安装所谓的免费版或破解版，这些安装方式绕过了 App Store 审核，安全性无从保证。

## 常见问题与排查

- **搜不到应用**：多为账户地区差异，见上文；不要轻信网页上的“共享账号”。
- **系统版本过低**：Stash 要求 iOS 16.0 以上，旧机型可能只能考虑 Shadowrocket 或服务商指定的应用。
- **添加 VPN 配置时弹出系统提示**：这是 iOS 的正常授权流程，确认来自你刚安装的应用后再允许。
- **导入后无法连接**：按 [订阅排查](/troubleshooting/subscription/)、[TLS 排查](/troubleshooting/tls/) 和 [DNS 排查](/troubleshooting/dns/) 逐项检查。

## iPhone 兼容代理客户端怎么选

- 服务商只提供官方 iOS 方式：按服务商指引操作。例如 [灵动云](/brands/lingdongyun/) 只有破晓、凌霄套餐可联系客服领取第三方订阅配置，其他套餐使用官方客户端；其他品牌请以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。
- 服务商提供 Clash 系订阅：Stash 定位于 Clash 规则，系统版本满足时可以考虑。
- 服务商明确给出 Shadowrocket 的导入方式：再购买 Shadowrocket。

付费应用一旦购买，订阅不兼容时费用通常难以取回，所以“先确认格式、再买应用”比“先买再试”稳妥。订阅格式的区别见 [订阅格式说明](/subscription/formats/)。把这几步做完，V2Ray iOS 端的选择就不会踩到账户和来源上的坑。
