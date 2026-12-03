---
title: "V2Ray小火箭是什么：Shadowrocket 开发者、价格与协议说明"
description: "V2Ray小火箭通常指 iOS 付费应用 Shadowrocket，由 Shadow Launch Technology Limited 在 App Store 发布。本文依据商店页面整理价格、系统要求、地区差异与官方描述中的功能，并说明它和 V2Ray 的真实关系。"
h1: "V2Ray小火箭：Shadowrocket 的商店信息与功能边界"
path: "/clients/shadowrocket/"
section: "clients"
order: 7
navLabel: "小火箭"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray小火箭"
secondaryKeywords: ["Shadowrocket", "小火箭是什么", "Shadowrocket价格", "Shadowrocket支持协议"]
intent: "informational"
references:
  - title: "Shadowrocket · App Store（美国区）"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
    note: "开发者、价格、系统要求、应用描述、版本说明、隐私标签；核查日期 2026-12-02"
  - title: "XTLS/Xray-core · README"
    url: "https://github.com/XTLS/Xray-core"
    note: "在 Others that support VLESS, XTLS, REALITY, XUDP, PLUX 一栏列出 Shadowrocket，属第三方项目列表"
  - title: "Apple 支持 · 更改 Apple 账户的国家或地区"
    url: "https://support.apple.com/zh-cn/118283"
    note: "App Store 内容按账户地区提供"
faq:
  - q: "V2Ray小火箭是 V2Ray 官方的 iOS 客户端吗？"
    a: "不是。Shadowrocket 是 Shadow Launch Technology Limited 在 App Store 发布的独立商业应用，与 V2Fly、Project X 均无隶属关系。“V2Ray小火箭”只是中文用户的习惯叫法。"
  - q: "Shadowrocket 多少钱？"
    a: "核查日期 2026-12-02，美国区 App Store 标价 2.99 美元，为一次性付费下载，页面未列出 App 内购买项目。其他地区的价格以当地商店显示为准。"
  - q: "Shadowrocket 支持 VLESS、Trojan 吗？"
    a: "App Store 描述没有逐项列出这些协议名称。Xray-core 的 README 把 Shadowrocket 列入支持 VLESS、XTLS、REALITY 等特性的其他客户端，但这是第三方项目列表，不是开发者声明。具体以应用内说明和版本更新说明为准。"
  - q: "为什么在我的 App Store 搜不到 Shadowrocket？"
    a: "App Store 内容按 Apple 账户所在地区提供，应用是否在某地区上架由开发者和 Apple 决定。更换账户地区涉及余额、订阅和付款方式等限制，请先阅读 Apple 官方说明，并遵守当地法规。"
  - q: "买了 Shadowrocket 就能直接上网吗？"
    a: "不能。最新版本说明写明它是独立的网络工具，不包含任何代理服务或服务器资源。你仍需要自己的节点或订阅，并确认服务商允许在该应用中使用。"
---

## V2Ray小火箭指的是什么

“V2Ray小火箭”是中文用户对 iOS 应用 Shadowrocket 的俗称，因为图标是一枚火箭，又常被用来连接 V2Ray 相关协议的节点。需要先澄清：Shadowrocket 不是 V2Ray 项目的产物，也不是开源软件，而是 App Store 上的商业付费应用。本站与该应用及其开发者没有任何关系。

V2Ray 生态本身的介绍见 [V2Ray 是什么](/v2ray/)，桌面与安卓端的开源客户端可参考 [V2RayN](/clients/v2rayn/) 和 [V2RayNG](/clients/v2rayng/)。

## 开发者与商店信息

以下来自美国区 App Store 页面（核查日期 2026-12-02）：

| 项目 | 商店显示 |
| --- | --- |
| 开发者 | Shadow Launch Technology Limited |
| 价格 | 2.99 美元，付费下载，未列出 App 内购买 |
| 类别 | 工具（Utilities） |
| 年龄分级 | 4+ |
| 隐私标签 | 开发者声明“不收集数据”（Apple 未对该声明进行验证） |

当前版本号见本页顶部的版本信息。开发者网站为 shadowlaunch.com。

### 系统要求

- iPhone / iPad / iPod touch：iOS 或 iPadOS 13.0 及以上
- Mac：macOS 10.15 及以上
- Apple Vision：visionOS 1.0 及以上
- Apple TV：tvOS 17.0 及以上

## 地区与账户

App Store 的内容按 Apple 账户所在国家或地区提供。Shadowrocket 是否在某个地区上架、售价多少，取决于开发者与 Apple 的安排，因此不同地区的用户看到的结果会不一样。本文只记录美国区页面信息，其他地区请以自己账户中商店的显示为准。

需要特别提醒：

- **不要使用网上流传的“共享 Apple ID”**。登录他人账户可能同步对方的数据，也可能被对方远程锁定设备，自己的信息同样会暴露。
- **只通过 App Store 安装**。企业签名、描述文件、第三方“破解商店”分发的版本都不是官方渠道，可能带来设备管理权限风险。
- 更换账户地区前，请阅读 Apple 官方说明，了解余额与订阅的处理方式，并遵守当地法律法规。

本站不提供安装文件、代购或账户服务。iOS 端其他官方入口汇总见 [iOS 下载](/download/ios/)。

## 官方描述中的功能

App Store 描述把 Shadowrocket 定位为基于规则的代理工具，可捕获设备上应用的 HTTP、HTTPS、TCP 流量并转发到代理服务器。描述列出的功能包括：

- 按域名、域名后缀或关键字、CIDR IP 段、GeoIP 匹配规则；
- 记录 HTTP、HTTPS 与 DNS 请求，监控流量与速度；
- 从 URL 或 iCloud Drive 导入规则；
- 广告拦截、本地 DNS 映射、HTTPS 解密、URL 重写；
- IPv6、脚本过滤、多级前置代理；
- DNS over HTTPS、DNS over TLS、DNS over QUIC；
- 插件：kcptun、Cloak、gost、v2ray。

核查时的版本更新说明还提到新增 Sudoku 协议支持、DNS 路由与 DNS over TCP 选项等，并明确写着：它是独立的网络工具，不包含任何代理服务或服务器资源。

## 与 V2Ray 协议的关系

商店描述**没有**逐项列出 [VMess](/protocols/vmess/)、[VLESS](/protocols/vless/)、[Trojan](/protocols/trojan/) 等协议名称，只提到 v2ray 插件。Xray-core 的 README 在 “Others that support VLESS, XTLS, REALITY, XUDP, PLUX...” 一栏中列出了 Shadowrocket，但这是 Xray 项目整理的第三方列表，不等于开发者对每个特性、每个版本的承诺。

所以，判断一条节点能否在小火箭中使用，要同时看三层：代理协议、传输方式（如 [WebSocket](/protocols/websocket/)、[gRPC](/protocols/grpc/)）和安全层（如 [TLS](/protocols/tls/)、[REALITY](/protocols/reality/)），并以当前版本的应用内说明为准。协议总览见 [协议百科](/protocols/)。

## 与服务商订阅的关系

Shadowrocket 本身不提供节点。服务商的订阅能否在其中使用，取决于对方是否开放第三方订阅以及订阅格式。目前本站唯一可公开的品牌规则是：[灵动云](/brands/lingdongyun/) 的破晓、凌霄套餐可联系客服领取第三方订阅配置，格式在领取时由客服说明，其他套餐使用官方客户端。其他品牌的兼容资料以 [兼容性查询中心](/compatibility/) 公布的核查结果为准。

Shadowrocket 是付费应用，建议先向服务商确认可用的 iOS 客户端，再决定是否购买。订阅导入时只在本机填写，例如 `https://example.com/sub?token=<your-token>`，不要发给他人或粘贴到在线转换网站，详见 [订阅安全](/security/subscription/)。

一句话总结：V2Ray小火箭是一款独立开发、付费下载的 iOS 规则代理工具，它能处理多种代理协议，但与 V2Ray 项目没有官方关系，能否使用某个订阅仍要看服务商。
