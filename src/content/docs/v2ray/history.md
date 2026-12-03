---
title: "V2Ray发展历史：从 Project V 到 V2Fly 与 Xray 的时间线"
description: "V2Ray发展历史时间线：从 2015 年 v2ray/v2ray-core 仓库创建，到 V2Fly 社区接手维护、v5 版本发布，再到 Xray-core 分叉独立演进。每个节点均注明可核查的官方来源。"
h1: "V2Ray 发展历史：可核查的关键时间节点"
path: "/v2ray/history/"
section: "v2ray"
order: 2
navLabel: "发展历史"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray发展历史"
secondaryKeywords: ["V2Ray历史", "V2Fly由来", "Xray分叉", "V2Ray时间线"]
intent: "informational"
references:
  - title: "GitHub API · v2ray/v2ray-core 仓库信息"
    url: "https://api.github.com/repos/v2ray/v2ray-core"
    note: "created_at 2015-09-04，核查日期 2026-12-02"
  - title: "GitHub · v2ray/v2ray-core（README 显示 Move To v2fly）"
    url: "https://github.com/v2ray/v2ray-core"
  - title: "GitHub API · v2fly/v2ray-core 仓库信息"
    url: "https://api.github.com/repos/v2fly/v2ray-core"
    note: "created_at 2019-04-15，核查日期 2026-12-02"
  - title: "GitHub · v2fly/v2ray-core Release v5.0.2"
    url: "https://github.com/v2fly/v2ray-core/releases/tag/v5.0.2"
    note: "发布于 2022-01-04，标记为预发布（开发者预览）"
  - title: "Project X 官方文档 · 大事记"
    url: "https://xtls.github.io/about/news.html"
  - title: "GitHub · XTLS/Xray-core Release v1.0.0"
    url: "https://github.com/XTLS/Xray-core/releases/tag/v1.0.0"
    note: "发布于 2020-11-25"
faq:
  - q: "V2Ray 最早是什么时候出现的？"
    a: "能从官方仓库核查到的最早时间点是 v2ray/v2ray-core 仓库的创建时间 2015-09-04（GitHub API）。V2Fly 官网页脚也写着 2015 至今。"
  - q: "V2Fly 和原来的 V2Ray 是什么关系？"
    a: "原仓库 v2ray/v2ray-core 的 README 写有“Move To https://github.com/v2fly/v2ray-core”，说明开发已迁到 V2Fly 社区维护的 v2fly/v2ray-core。V2Fly 社区目前负责核心与文档的维护。"
  - q: "Xray 是什么时候从 V2Ray 分出来的？"
    a: "Project X 大事记记录 2020-11-23 项目启动，Xray-core v1.0.0 于 2020-11-25 发布。其 README 说明 v1.0.0 分叉自 v2fly-core 的 9a03cc5 提交。"
  - q: "V2Ray v5 是什么时候开始的？"
    a: "v2fly/v2ray-core 的 v5.0.2 发布于 2022-01-04，发布说明称这是面向开发者预览的预发布版本。截至 2026-12-02，最新稳定版为 v5.53.0（2026-08-02 发布）。"
  - q: "为什么本页没有写原作者的个人经历？"
    a: "本页只收录能在官方仓库、发布页或官方文档中核查到的事件。缺乏官方页面支持的个人经历和传闻不写入时间线。"
---

## 技术定义与所属层级

“V2Ray发展历史”讨论的是 V2Ray 这个代理核心及其所属 Project V 项目的演变过程，包括代码仓库的迁移、维护方的变化、大版本的更替，以及衍生项目 Xray-core 的出现。它属于软件项目史，而不是某种协议的标准化历史。

本页的写法有一条规则：**只写能在官方页面核查到的时间点**。日期来自 GitHub 仓库的创建时间（GitHub API 的 created_at 字段）、Releases 页的发布时间以及项目官方文档中的大事记。无法从官方来源核查日期的事件，只描述事件本身，不标日期。核查日期统一为 2026-12-02。

## 发展背景

V2Ray 所属的 Project V，在 v2fly/v2ray-core 的 README 中被描述为“一套帮助你构建自己计算机网络的网络工具”。它最初的目标是提供一个可以同时承载多种协议、带路由能力的代理平台，而不是只实现某一个协议。这种“平台化”的定位，后来也影响了它的衍生项目。

## 工作原理

从项目演进角度看，V2Ray 的历史可以理解为“同一套架构，在不同维护方手中继续发展”：

1. 入站、出站、路由的基本架构在 v2ray/v2ray-core 时期确立；
2. 维护迁移到 v2fly/v2ray-core 后，架构延续，新版本持续发布；
3. Xray-core 从 v2fly-core 分叉，在同类架构上加入自己的协议与流控设计。

架构本身的讲解见 [V2Ray 基础百科](/v2ray/)。

## 主要功能

下面按时间顺序列出可核查的关键节点。

### 时间线

| 日期 | 事件 | 来源 |
| --- | --- | --- |
| 2015-09-04 | v2ray/v2ray-core 仓库创建 | GitHub API created_at |
| 2019-04-15 | v2fly/v2ray-core 仓库创建 | GitHub API created_at |
| 2020-11-23 | Project X 启动 | Xray 官方大事记 |
| 2020-11-25 | Xray-core v1.0.0 发布，发布说明将性能与 v2ray-core v4.32.1、v4.33.0 对比 | Xray-core Releases |
| 2022-01-04 | v2fly/v2ray-core v5.0.2 发布，标为开发者预览的预发布版 | v2ray-core Releases |
| 2022-10-29 | Xray-core v1.6.2 发布，首个包含 Vision 流控的版本 | Xray 官方大事记 |
| 2023-03-09 | Xray-core v1.8.0 发布 REALITY | Xray 官方大事记 |
| 2024-06-18 | Xray-core v1.8.16 引入 SplitHTTP 传输 | Xray 官方大事记 |
| 2024-10-31 | SplitHTTP 演进为 XHTTP | Xray 官方大事记 |
| 2026-08-02 | v2fly/v2ray-core v5.53.0 发布（截至核查日的最新稳定版） | v2ray-core Releases |
| 2026-11-09 | Xray-core v26.11.9 发布（截至核查日的最新稳定版） | Xray-core Releases |

### 关键节点解读

**2015 年的起点。** v2ray/v2ray-core 仓库创建于 2015-09-04，这与 V2Fly 官网页脚“2015-Present”的说法一致。这一时期确立了“一个进程、多个入站和出站、按规则路由”的平台化设计，也是后来所有衍生项目共同的起点。

**维护迁移到 V2Fly。** v2fly/v2ray-core 仓库创建于 2019-04-15。原仓库 README 留下了迁移说明，说明开发重心转到了社区组织。迁移之后，核心、文档、规则数据和安装脚本都集中在 v2fly 组织下维护，社区分工见 [V2Fly 社区](/core/v2fly/)。

**Xray 分叉。** Xray-core v1.0.0 的发布说明写明它分叉自 v2ray-core 并做了大量改动，例如：以单一可执行文件提供控制功能、run 作为默认命令、环境变量与 API 名称改用 XRAY 前缀，以及为 VLESS 和 Trojan 加入完整的 XTLS 支持。发布说明中的性能对比以 v2ray-core v4.32.1 和 v4.33.0 为参照，由此也可以看出分叉时 v2ray-core 处于 v4 系列。

**v5 时代。** v5.0.2 以开发者预览的预发布版本出现，发布说明明确提醒普通用户暂不要使用。之后 v5 系列持续发布，直到核查日的 v5.53.0。同一时期，Xray-core 沿着 Vision、REALITY、XHTTP 的路线发展，版本号格式也改为以年份开头。

### 不标日期的事件

- **开发迁移到 V2Fly**：原仓库 v2ray/v2ray-core 的 README 写有“Move To https://github.com/v2fly/v2ray-core”。仓库创建时间可以核查，但迁移声明发布的具体日期没有在官方页面中找到，因此不标日期。
- **配置格式的演进**：V2Fly 文档中同时保留 V4 配置文档和 V5 配置文档，V5 页面说明新格式旨在替换过去版本的格式，目前仍处于草案阶段。命令行方面，入门文档提到 5.x 之前使用 `--config=` 参数，5.x 起改为 `v2ray run -c`。
- **VLESS 在 V2Fly 中的状态变化**：V2Fly 文档目前把 VLESS 标为“已被弃用并且可能被移除”，具体何时加注没有找到官方日期。

## 实际应用场景

了解发展历史，主要用于：

- 判断一份教程或配置是否过时，例如是否仍在使用 5.x 之前的命令行写法；
- 理解为什么市面上同时存在 V2Ray 与 Xray 两个核心，以及为什么不少配置在两者之间不能直接通用；
- 读懂客户端说明中提到的“核心版本要求”。

## 适用客户端与版本要求

历史版本的二进制包仍可在官方 Releases 页找到，但日常使用建议跟随当前稳定版。截至核查日期 2026-12-02，v2fly/v2ray-core 最新稳定版为 v5.53.0，XTLS/Xray-core 最新稳定版为 v26.11.9。核心软件的详细说明见 [V2Ray Core](/core/v2ray/) 与 [Xray Core](/core/xray/)。

## 技术限制

- 仓库创建时间不等于第一次公开发布时间，时间线中的“仓库创建”只代表代码托管的起点。
- 早期的个人经历、社区事件很多只存在于论坛或社交媒体，没有官方页面支持，因此本页没有收录。如果日后官方仓库或文档公开了相关记录，本页会再补充并注明来源与核查日期。
- 版本号命名方式在项目之间不同：v2ray-core 使用 v5.x，Xray-core 从 v1.x 发展到目前以年份开头的版本号（如 v26.11.9），不能按数字大小比较两者新旧。

## 安全注意事项

历史版本可能包含后续已修复的问题。不要因为某篇旧教程推荐就刻意安装旧版核心；下载时只使用官方 Releases，并用发布包附带的 .dgst 摘要校验。相关建议见 [安全专题](/security/)。

## 与相关技术的比较

V2Ray 与 Xray 共享早期代码，但分叉后的路线各不相同：V2Fly 推进 v5 配置格式，Project X 推进 Vision、REALITY、XHTTP 等设计。两者在功能和配置上的具体差异，请看 [V2Ray 与 Xray 对比](/compare/v2ray-xray/)，本页不展开。

## 相关知识

- [V2Ray 基础百科](/v2ray/)
- [Project V 生态](/v2ray/project-v/)
- [V2Fly 社区](/core/v2fly/)
- [V2Ray Core](/core/v2ray/)
- [Xray Core](/core/xray/)
- [REALITY](/protocols/reality/)、[XTLS Vision](/protocols/xtls-vision/)、[XHTTP](/protocols/xhttp/)

回顾V2Ray发展历史，可以看到它从单一仓库成长为由 V2Fly 维护、并衍生出 Xray 的生态；读教程时留意年代与版本，能少走很多弯路。
