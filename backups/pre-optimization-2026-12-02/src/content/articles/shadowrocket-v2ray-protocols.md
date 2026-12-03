---
title: "Shadowrocket与V2Ray相关协议兼容性知识：iOS付费应用与地区限制"
description: "Shadowrocket 是 iOS 平台的付费代理客户端，可处理多种 V2Ray 相关协议，但其上架地区、价格和协议支持以 App Store 页面为准。本文说明兼容性判断方法、地区限制注意事项，以及为什么不建议共享账号。"
h1: "Shadowrocket与V2Ray相关协议兼容性知识"
slug: "shadowrocket-v2ray-protocols"
num: 36
group: "C"
published: "2026-12-02"
updated: "2026-12-02"
relatedBrands: ["breezenet", "kuajie", "u1s1", "lightspeed", "flycat"]
relatedLinks: ["/clients/shadowrocket/", "/clients/ios/", "/protocols/vless/", "/compatibility/", "/guides/security/"]
keywords: ["Shadowrocket V2Ray", "小火箭协议", "iOS代理客户端"]
sources:
  - title: "Shadowrocket · App Store（美国区）"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
  - title: "XTLS/Xray-core 官方仓库 README（Others 客户端列表）"
    url: "https://github.com/XTLS/Xray-core"
  - title: "V2Fly 项目文档"
    url: "https://www.v2fly.org/"
  - title: "Apple 支持 · 更改 Apple 账户国家或地区"
    url: "https://support.apple.com/zh-cn/118283"
faq:
  - q: "Shadowrocket 是免费的吗？"
    a: "不是。核查日期 2026-12-02，美国区 App Store 页面标价 2.99 美元；其他地区价格以当地商店页面为准。"
  - q: "国内 App Store 能直接下载 Shadowrocket 吗？"
    a: "应用是否在某个地区上架由开发者和 Apple 决定，部分地区商店可能搜不到。请以你所在地区 App Store 的实际结果为准，并遵守当地法规与 Apple 条款。"
  - q: "可以借别人的 Apple 账户下载吗？"
    a: "不建议。共享账户可能暴露对方的付款信息与个人数据，账户被锁定或设备被远程管理的风险也难以控制。"
---

## Shadowrocket 是什么

Shadowrocket（常被称为“小火箭”）是 iOS / iPadOS 平台上的规则代理客户端，由 Shadow Launch Technology Limited 在 App Store 发布。核查日期 2026-12-02，美国区 App Store 页面显示：

- 价格为 2.99 美元（付费下载）；
- iPhone 需 iOS 13.0 或更高版本，iPad 需 iPadOS 13.0 或更高版本；
- 最新版本号为 2.2.93。

这些信息会变化，购买前以所在地区 App Store 页面为准。

## 与 V2Ray 相关协议的关系

Shadowrocket 不是 V2Fly 或 Project X 的官方客户端，而是独立开发的商业应用。Xray-core 的 README 在“Others”一栏中把 Shadowrocket 列为支持相关协议的 iOS 应用之一；App Store 描述提到支持 v2ray 插件等功能，近期版本更新说明也提到 VLESS、Hysteria、WireGuard 等协议的相关改动。

需要注意几点：

1. 协议名称相同，不代表所有传输参数都被支持。某些较新的传输方式或加密组合，要看当前版本是否已适配。
2. 应用的完整协议清单以 App Store 页面和应用内说明为准，本文不替开发者补写。
3. Shadowrocket 可以识别多种订阅形式，但服务商给出的订阅是否适配，仍需服务商确认。

## 机场订阅兼容性要逐家确认

本站资料中，Shadowrocket 的兼容状态同样没有“资料明确支持”的品牌：

- [微风网络](/brands/breezenet/)、[跨界云](/brands/kuajie/)、[U1S1](/brands/u1s1/)：公开教程列出 Shadowrocket，状态为“特定条件支持”，需取得兼容订阅。
- [光速云](/brands/lightspeed/)：公开记录支持 Shadowrocket 订阅导入，当前权限需确认。
- [飞猫云](/brands/flycat/)：公开公告曾暂停第三方订阅，iOS 端按官方知识库安装。

另外，有的服务商在 iOS 上推荐其他应用（如资料中提到的 Nextin），这说明 iOS 端的客户端选择也应先看服务商教程。

## 导入前后的检查要点

### 导入前

1. 确认服务商的 iOS 教程推荐哪款应用，以及是否需要单独申请订阅。
2. 确认订阅格式；不同格式在 Shadowrocket 中的识别效果可能不同。
3. 不要把订阅链接粘贴到网页转换器中，避免泄露。

### 导入后

1. 先选择单个节点测试连通性，再开启全局或规则模式。
2. iOS 系统同一时间只允许一个 VPN 配置处于连接状态，使用前关闭其他代理类应用。
3. 节点提示参数不支持时，检查 App 是否为最新版本，并核对节点的传输方式与安全层。

### 关于“协议支持”的正确理解

一款应用支持某个协议名称，只代表它能处理这类协议的基本形式。实际节点往往还叠加了特定的传输方式与安全层，任何一层不被支持都会导致连接失败。因此，判断能否使用，最终要以服务商给出的订阅在当前版本中的实际表现为准，而不是只看协议名称。

## 地区与账户注意事项

### 上架地区

App Store 应用是否在某地区上架，由开发者与 Apple 决定。部分地区商店可能搜索不到 Shadowrocket。更换 Apple 账户地区涉及余额、订阅和付款方式等限制，请阅读 Apple 官方说明后再决定，并遵守当地法律法规。

### 不建议共享账户

网上流传的“共享 Apple ID”存在明显风险：登录他人账户可能同步对方的照片、通讯录等数据，也可能被对方远程锁定设备；对方的付款方式和个人信息同样暴露给陌生人。本站不提供、也不建议使用任何共享账户。

### 只用官方渠道

Shadowrocket 只应通过 App Store 获取，不要安装来源不明的描述文件或企业签名版本，这类安装方式可能带来设备管理权限风险。

## 小结

Shadowrocket 是一次性付费下载的工具应用，它本身不提供任何节点或订阅，购买它并不等于获得了网络服务。把 Shadowrocket 当作“能处理多种协议的 iOS 客户端”即可，能否用于某个机场，取决于服务商的订阅政策与格式。更多 iOS 端信息见 [iOS 客户端页](/clients/ios/) 与 [Shadowrocket 页面](/clients/shadowrocket/)。
