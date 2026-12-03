---
title: "星岛梦机场协议与客户端资料如何确认：VLESS、AnyTLS与订阅入口"
description: "说明如何核对星岛梦 StarDream 机场的协议与客户端资料：VLESS + AnyTLS 仅为第三方客服记录，AnyTLS 需客户端内核支持；整理 Clash/Shadowrocket 订阅记录、历史公开档案标价，以及折扣比例未确认的优惠码 nmw888。"
h1: "星岛梦机场协议与客户端资料如何确认"
slug: "stardream-protocol-client"
num: 30
group: "B"
published: "2026-12-02"
updated: "2026-12-02"
relatedBrands: ["stardream"]
relatedLinks: ["/brands/stardream/", "/protocols/vless/", "/clients/clash/", "/clients/shadowrocket/", "/tools/protocol-check/", "/coupons/"]
keywords: ["星岛梦机场", "StarDream", "星岛梦AnyTLS"]
sources:
  - title: "公开历史档案（1）"
    url: "https://jichangv.world/jichang/xingdaomeng/"
  - title: "公开历史档案（2）"
    url: "https://jichangtan.com/airports/xingdaomeng/"
  - title: "公开历史档案（3）"
    url: "https://jichangfangyuan.co/liang/xingdaomeng/"
  - title: "公开历史档案（4）"
    url: "https://jichangy.pro/scenes/budget/"
  - title: "公开历史档案（5）"
    url: "https://www.jichangtuijian.rest/airport/stardream/"
faq:
  - q: "星岛梦使用什么协议？"
    a: "第三方客服记录为 VLESS + AnyTLS，旧资料另列 Trojan、SS，状态均为 unconfirmed，实际以你拿到的订阅内容为准。"
  - q: "优惠码 nmw888 打几折？"
    a: "折扣比例未确认。公开资料称新人 9 折，但未验券；周期优惠与优惠码也不能默认叠加，请以结算页金额为准。"
  - q: "星岛梦能用 v2rayN 吗？"
    a: "资料未确认。公开记录支持 Clash 与 Shadowrocket 订阅，v2rayN、v2rayNG 无资料；若节点为 AnyTLS，还取决于客户端内核是否支持。"
---

## 品牌概况

[星岛梦 StarDream](/brands/stardream/)（别名 XingDaoMeng、XDM）在档案中的定位是以专线为卖点，提供轻量年付、大流量月付及一次性流量包。公开资料称 2020 年开始运营，未独立验证；独立官方域名未确认。线路宣称企业级 IPLC/IEPL 内网专线，未独立验证，“双专线”的名称也不能证明具备独立容灾能力。

以下内容来自多份历史公开档案（核实日期 2026-12-01），不是本站实测。

## 协议资料：来源层级要分清

### 现有记录

- VLESS + AnyTLS：来自第三方客服记录（evidence 为 third_party_record），状态 unconfirmed；
- Trojan、Shadowsocks：旧资料记录；
- VMess：无记录。

第三方客服记录是别人转述的答复，不是服务商的公开说明，更不是独立验证。旧资料可能已经过时。所以这些记录只能作为“去问什么”的线索。VLESS 背景可参考 [/protocols/vless/](/protocols/vless/)。

### AnyTLS 需要客户端内核支持

如果节点确实使用 AnyTLS，那么客户端能否连接，取决于它所用的内核是否实现了该协议。并不是所有客户端都支持，同一款客户端在不同内核版本下的情况也可能不同，应以客户端官方文档或官方 Releases 页的说明为准。不能因为某客户端支持 VLESS，就推定它也能使用 AnyTLS 节点。

## 客户端与订阅格式

本站状态语义：conditional_supported 为特定条件支持，unconfirmed 为尚无充分资料。

### 客户端

- [Clash](/clients/clash/)：conditional_supported，公开记录支持 Clash 订阅；
- [Shadowrocket](/clients/shadowrocket/)：conditional_supported，公开记录支持订阅；
- v2rayN、v2rayNG：无资料，unconfirmed；
- 官方客户端：资料未明确，unconfirmed。

### 订阅入口

第三方订阅为 conditional_supported：公开记录支持通用订阅，但复制入口可能需要向客服获取。

## 自己确认的四个步骤

1. 登录账户中心，查看是否有订阅复制按钮；没有就联系客服获取；
2. 问清订阅分别适用于哪些客户端，提供哪种格式；
3. 导入后查看节点类型，确认实际协议是 VLESS、AnyTLS 还是其他；
4. 若是 AnyTLS，核对所用客户端的官方文档是否支持。也可以用 [/tools/protocol-check/](/tools/protocol-check/) 辅助梳理。

## 历史公开档案标价

| 套餐 | 流量 | 月付 | 年付（一次付清） | 年付折月 | 一次性 |
| --- | --- | --- | --- | --- | --- |
| 贴心小包 | 60GB/月 | — | ¥96 | 约 ¥8/月（一次付清，非月付） | — |
| 超量150G | 150GB/月 | ¥25 | — | — | — |
| 进阶/澎湃300G | 300GB/月 | ¥50 | — | — | — |
| 闪光500G | 500GB/月 | ¥70 | — | — | — |
| 旗舰1T | 1TB/月 | ¥130 | — | — | — |
| 不限时100 | 100GB 总量 | — | — | — | ¥100 |
| 不限时300 | 300GB 总量 | — | — | — | ¥300 |
| 不限时1TB档 | 1TB 总量（另有 500GB 记录） | — | — | — | ¥600 |
| 定制套餐 | 500GB/月 | ¥680 | — | — | — |

### 按用量对照

档案给出的场景建议是：低频用户比较 60GB 年付档，日常用户比较 150GB 月付，较高流量需求比较 300GB 至 1TB 档，备用需求比较一次性包。这只是依据套餐规格提出的选购思路，不是实测评价。贴心小包需要一次付清 ¥96，在协议与客户端尚未确认之前，先用超量150G 这类月付档验证订阅能否导入、节点能否连通，再决定是否转为年付，风险更低。一次性包按总量计费，没有月度清零压力，但有效期等规则资料未写明。

### 其他历史价格记录

其他公开资料另列双专线 ¥16/月（100GB）、¥32/月（240GB），未确认是否与上表同时在售。不限时1TB档的实际额度存在冲突，以购买页为准。

## 优惠码与适用范围

优惠码 nmw888 为用户指定优惠码，**折扣比例未确认**。公开资料称新人 9 折，但未验券；周期优惠与优惠码不能默认叠加。请以结算页显示的实际金额为准，更多说明见 [/coupons/](/coupons/)。

## 第三方历史测试记录

第三方报告（机场V报告）：2026-08-11 01:48，MAI-TEST-BOT / 联通 5Gbps，平均下载约 345Mbps、RTT 约 113ms。无自有原图，非本站实测；RTT 不能换算成带宽，也不保证当前网络性能。

## 局限

档案列出的局限：优惠码折扣比例未确认；不限时1TB档额度存在冲突；双专线低价档是否在售未确认。节点数量为历史资料（另有 70 个订阅样本口径），非实时；“设备不限”为公开宣传，支付、试用、退款请核对购买页面。
