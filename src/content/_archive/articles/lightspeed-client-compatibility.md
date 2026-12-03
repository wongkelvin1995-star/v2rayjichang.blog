---
title: "光速云机场客户端兼容性资料指南：Clash导入为何不等于V2Ray可用"
description: "基于历史公开档案说明光速云 LightSpeed 的客户端记录：自研客户端与 Clash、Shadowrocket 订阅导入，解释为什么支持 Clash 不能推出支持 v2rayN 等 V2Ray 客户端，并分开列出主参考档与其他历史价格版本、优惠码范围和退款限制。"
h1: "光速云机场客户端兼容性资料指南"
slug: "lightspeed-client-compatibility"
num: 29
group: "B"
published: "2026-12-02"
updated: "2026-12-02"
relatedBrands: ["lightspeed"]
relatedLinks: ["/brands/lightspeed/", "/clients/clash/", "/clients/v2rayn/", "/clients/shadowrocket/", "/subscriptions/", "/tools/client-match/"]
keywords: ["光速云机场", "LightSpeed客户端", "光速云Clash"]
sources:
  - title: "公开历史档案（1）"
    url: "https://aiwangluounk.my/brands/guangsuyun/"
  - title: "公开历史档案（2）"
    url: "https://jichangv.world/jichang/guangsuyun/"
  - title: "公开历史档案（3）"
    url: "https://jichangwenda.org/compare/guangsu-vs-xingdaomeng/"
faq:
  - q: "光速云能用 Clash，是不是也能用 v2rayN？"
    a: "不能这样推断。公开记录只显示可导入 Clash 与 Shadowrocket，v2rayN、v2rayNG 无资料；订阅格式和协议实现不同，需要单独确认。"
  - q: "光速云最低月付是 ¥17 吗？"
    a: "¥17/月（110GB）是另一份历史档案的记录，与主参考档不是同一时点的在售套餐，不能合并比较，也不能当作购买承诺。主参考档的月付起点是极速版 ¥25（168GB/月）。"
  - q: "光速云可以退款吗？"
    a: "部分档案称不支持退款，下单前请向客服或在结算页确认。"
---

## 品牌概况

[光速云 LightSpeed](/brands/lightspeed/)（光速云机场）在档案中的定位是轻量年付、多档月付及一次性流量包的综合网络代理服务。品牌资料称 2020 年开始运营，未独立核实；独立官方域名未确认。线路方面，公开资料宣称 IEPL/IPLC，也有隧道中转的说法，物理线路未验证。

以下内容来自多份历史公开档案（核实日期 2026-12-01），不是本站实测。

## 客户端记录：有哪些，缺哪些

本站状态语义：conditional_supported 为特定套餐或条件支持，unconfirmed 为尚无充分资料。

### 有记录的客户端

- 自研客户端：conditional_supported，公开记录可见，但覆盖哪些系统未确认；
- [Clash](/clients/clash/)：conditional_supported，公开记录支持 Clash 订阅导入；
- [Shadowrocket](/clients/shadowrocket/)：conditional_supported，公开记录支持订阅导入。

第三方订阅整体为 conditional_supported，当前权限仍需确认。

### 没有记录的客户端

[v2rayN](/clients/v2rayn/) 与 v2rayNG 均无资料，状态 unconfirmed。macOS、Android、Linux 的客户端情况也没有记录。

## 为什么支持 Clash 不代表支持 V2Ray 客户端

这是选购光速云时最容易出错的推断，原因有三层。

### 订阅格式不同

Clash 类客户端读取的是完整的配置文件，里面包含节点、分组和分流规则；V2Ray 类客户端通常读取节点分享链接的集合。服务商能输出 Clash 配置，不代表它也输出 V2Ray 类客户端能识别的格式。两类格式的区别见 [/subscriptions/](/subscriptions/)。

### 协议实现不同

历史样本中出现过 VLESS、Shadowsocks 和 AnyTLS。不同客户端所用的内核支持的协议并不相同，某个协议在 Clash 类内核中可用，不等于 V2Ray 类内核也实现了它，反之亦然。AnyTLS 这类较新的协议尤其需要查看客户端官方文档。

### 服务商政策不同

即便格式和协议都能对上，服务商也可能只为部分客户端开放订阅。光速云的当前订阅权限本身就需要确认。

想按自己的设备匹配客户端，可以用 [/tools/client-match/](/tools/client-match/)，但最终仍以服务商的订阅入口为准。

## 协议资料

VMess 无记录；VLESS 为 historical_sample，状态 unconfirmed；另有 Shadowsocks、AnyTLS 的历史样本。历史样本不代表当前全部节点。

## 历史公开档案标价（主参考档）

| 套餐 | 流量 | 月付 | 年付（一次付清） | 年付折月 | 一次性 |
| --- | --- | --- | --- | --- | --- |
| 轻量版 | 69GB/月（另有 59GB 记录） | — | ¥99 | 约 ¥8.25/月（一次付清，非月付） | — |
| 极速版 | 168GB/月 | ¥25 | — | — | — |
| 流光版 | 268GB/月 | ¥34 | — | — | — |
| 量子版 | 568GB/月 | ¥68 | — | — | — |
| 无界版 | 900GB/月 | ¥138 | — | — | — |
| 147流量包 | 247GB 总量 | — | — | — | ¥147 |
| 定制版 | 500GB/月 | ¥680 | — | — | — |

### 其他历史价格版本（不与上表合并）

其他档案另列 ¥17/月（110GB）、¥23/月（148GB）、¥90/年（59GB，折合约 ¥7.50/月，一次付清，非月付），以及 ¥680/1TB 一次性包；不同来源对流光、量子、无界的流量或价格也有差异。这些版本来自不同时点，不能拼成一张“同时在售”的价目表，也不能拿最低历史价格作为购买预期。

## 优惠码与适用范围

优惠码 AMM，折扣记录为 8 折，状态为用户确认。历史资料称部分年付及特价包不参与，以结算为准。长周期折扣能否与优惠码叠加，下单前核对，本文不推算折后价。

## 第三方历史测试记录

第三方报告（机场V报告）：2026-08-11 14:32，MAI-TEST-BOT / 联通 5Gbps，平均下载约 481Mbps、RTT 约 80ms。原始截图未导入，非本站实测；RTT 是延迟指标，不能换算成带宽，该记录也不代表当前速度或长期稳定性。

## 适合哪些用户

档案的场景建议是：低用量比较轻量年包，日常较大用量比较极速、流光档，低频备用比较按量包。若你主要使用 Clash 类客户端或 iOS 上的 Shadowrocket，现有记录与需求较为接近；若你习惯使用 v2rayN 或 v2rayNG，则应先向客服确认是否提供对应格式的订阅。无论哪种情况，都建议先用短周期验证自身网络表现。

## 局限

档案列出的局限：存在多个历史价格版本，不能合并；部分档案称不支持退款；V2Ray 客户端兼容性无资料。节点数量为历史档案分区记录，另有 69 个节点的口径，非实时数量。支付方式、设备限制以客服或结算页为准。
