---
title: "V2Ray和Xray的区别：项目来源、协议支持与客户端比较"
description: "V2Ray 和 Xray 是两个不同的代理核心项目。本页依据 v2fly/v2ray-core 与 XTLS/Xray-core 官方仓库和文档，从项目来源、协议功能、安全层、配置兼容和版本发布五个方面比较两者，并说明它们与 v2rayN 等客户端的关系。"
h1: "V2Ray与Xray的区别"
slug: "v2ray-vs-xray"
order: 9
navLabel: "V2Ray vs Xray"
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["V2Ray和Xray区别", "V2Ray和Xray比较", "Xray是什么", "Xray-core", "v2ray-core"]
references:
  - title: "GitHub · v2fly/v2ray-core Releases"
    url: "https://github.com/v2fly/v2ray-core/releases"
    note: "最新标签 v5.53.0，核查日期 2026-12-02"
  - title: "GitHub · XTLS/Xray-core"
    url: "https://github.com/XTLS/Xray-core"
    note: "README 说明 v1.0.0 分叉自 v2fly-core；许可证 MPL-2.0"
  - title: "GitHub · XTLS/Xray-core Releases"
    url: "https://github.com/XTLS/Xray-core/releases"
    note: "最新标签 v26.11.9，核查日期 2026-12-02"
  - title: "V2Fly 官方文档"
    url: "https://www.v2fly.org/"
  - title: "Project X 官方文档"
    url: "https://xtls.github.io/"
  - title: "Project X 官方文档 · 传输方式"
    url: "https://xtls.github.io/config/transport.html"
faq:
  - q: "Xray 是 V2Ray 的新版本吗？"
    a: "不是。按 Xray-core README，它的 v1.0.0 是从 v2fly-core 分叉出来的，之后作为 Project X 独立发展。两者是并行维护的两个项目，版本号体系也不同。"
  - q: "V2Ray 的配置文件能直接给 Xray 用吗？"
    a: "部分能用，因为两者结构同源，但不能保证完全兼容。比如 VLESS 的 flow、REALITY 只存在于 Xray，V2Fly 的 v5 配置格式 Xray 也不一定识别。请以各自文档为准。"
  - q: "v2rayN 用的是 V2Ray 还是 Xray？"
    a: "v2rayN 是第三方 GUI 客户端，可以调用多种核心。具体默认使用哪个核心、捆绑哪个版本，以 v2rayN 官方仓库的 Releases 说明为准。"
  - q: "选 V2Ray 还是 Xray 更好？"
    a: "本站不做优劣排名。更实际的判断标准是：服务方给的节点用到了哪些功能（如 REALITY、Vision），你的客户端核心是否支持。"
---

## 先说结论：两个独立的代理核心

V2Ray 和 Xray 都属于五个层次里的“代理核心”，作用相同：在本地或服务器上实现各种协议、传输和路由。它们是两个独立的开源项目：

- **V2Ray**：由 V2Fly 社区维护的 Project V 核心，仓库为 `v2fly/v2ray-core`，文档在 v2fly.org。
- **Xray**：Project X 的核心，仓库为 `XTLS/Xray-core`，文档在 xtls.github.io。

本站与这两个项目都没有官方关系。

## 项目来源

Xray-core 的 README 写明，Xray-core v1.0.0 分叉自 v2fly-core，此后加入了大量改进。README 还提到，Project X 起源于 XTLS 协议，提供包括 Xray-core 和 REALITY 在内的一系列网络工具。Xray-core 采用 MPL-2.0 许可证。

至于分叉的具体时间和原因，本页参考的官方页面没有详细说明，这里不展开。

## 协议与功能比较

| 对比项 | V2Ray（v2fly/v2ray-core） | Xray（XTLS/Xray-core） |
| --- | --- | --- |
| 项目归属 | Project V / V2Fly 社区 | Project X |
| VMess | 支持；文档有 alterId、AEAD 的版本说明 | 支持；出站文档列出 id、security 等字段，未列 alterId |
| VLESS | 文档标注“已被弃用并且可能被移除” | 主要协议之一，有 flow、VLESS Encryption |
| Trojan / Shadowsocks | 支持 | 支持 |
| 安全层 | TLS | TLS、REALITY |
| 流控 | 文档未提及 XTLS | XTLS Vision（`xtls-rprx-vision`） |
| 传输（文档列出） | tcp、kcp、ws、http、domainsocket、quic、grpc 等 | raw、xhttp、mkcp、grpc、websocket、httpupgrade 等 |
| 最新标签（核查日期 2026-12-02） | v5.53.0 | v26.11.9 |

表中内容均来自两个项目的官方文档和 GitHub 页面。文档会持续更新，以官方页面为准。

### 安全层差异

V2Fly 的 `security` 主要是 TLS。Xray 的传输文档列出 `none`、`tls`、`reality` 三种，并说明 REALITY 只能配合 RAW、XHTTP、gRPC 传输。一个节点只要用了 REALITY，客户端就必须使用支持它的 Xray 核心。

### 配置格式差异

两者都沿用了 inbounds、outbounds、routing 的整体结构。V2Fly 另外推出了 v5 配置格式，但它自己的文档也标注这部分仍在编写中。Xray 在字段命名上有所调整，例如传输层的 `raw`。同一份配置跨核心使用前，最好用对应核心的测试命令检查一遍。

## 和客户端的关系

v2rayN（Windows）、v2rayNG（Android）等是第三方 GUI 客户端，属于“客户端 GUI”层，本身不实现协议，而是调用核心。客户端名称里的 “v2ray” 不代表它只能用 V2Ray 核心，具体支持哪些核心、捆绑什么版本，以各客户端官方仓库的 Releases 为准。客户端介绍见 [v2rayN](/clients/v2rayn/) 和 [v2rayNG](/clients/v2rayng/)。

## 如何选择

1. 先看服务方提供的节点类型：用了 REALITY 或 Vision，就需要 Xray 核心；
2. 再看你的客户端支持哪些核心；
3. 只用 VMess、Trojan、Shadowsocks 等通用协议时，两种核心一般都能处理，但具体字段仍要核对。

本站不对两个核心做性能或安全排名，因为官方没有提供可以直接比较的统一基准。

还有一点容易忽略：服务端和客户端的核心不需要是同一个项目，只要双方都支持节点用到的协议和功能。比如服务端用 Xray 提供普通的 Trojan + TLS 节点，客户端用 V2Fly 核心一般也能连接；但一旦服务端启用了 REALITY，客户端就只能换成支持它的核心。判断时要看具体功能，而不是只看核心的名字。如果不确定节点用到了哪些功能，可以查看订阅中节点的安全层和流控字段，或者直接询问服务方需要使用哪类核心的客户端。

## 常见误区

### “Xray 版本号更大，所以更新”

两个项目的版本号体系完全不同：核查时 v2fly/v2ray-core 的最新标签是 v5.53.0，Xray-core 的最新标签是 v26.11.9（核查日期 2026-12-02）。数字大小不能用来比较新旧，更不能用来比较功能多少。判断是否需要更新，应该看各自 Releases 页面的更新说明。

### “Xray 能连的节点，V2Ray 一定能连”

反过来也不成立。Xray 独有的 REALITY、Vision 流控、VLESS Encryption 等功能，V2Fly 核心无法识别；V2Fly 的部分 v5 配置写法，Xray 也未必支持。通用部分大致相通，但扩展功能互不通用。

### “两个项目是竞争关系，只能二选一”

它们是平行维护的开源项目，用户在同一台电脑上安装哪个核心，取决于客户端和节点的需求。很多 GUI 客户端可以切换核心，用户不需要在概念上“站队”。

## 更新与下载注意

- **只从官方渠道获取**：核心程序请从 `v2fly/v2ray-core` 和 `XTLS/Xray-core` 的 GitHub Releases 页获取，或使用客户端自带的更新功能。本站不提供二次下载。
- **先看更新说明**：新版本可能调整默认值或移除旧字段，例如 V2Fly 文档中已标注 VLESS 可能被移除。
- **两端一起考虑**：客户端核心更新后，如果与服务端功能不匹配，也可能出现连接问题。遇到问题时，先对照服务方说明的支持范围。

## 与机场选购的关系

机场宣传中的 “V2Ray 节点” 和 “Xray 节点” 常被混用。按本站整理的 20 家品牌资料，目前没有任何品牌被确认支持 VMess，VLESS 只有历史样本或附条件记录。导入前请先看 [兼容性总览](/compatibility/)、[VLESS 兼容性](/compatibility/vless/)，入门概念见 [V2Ray 是什么](/protocols/v2ray/)。
