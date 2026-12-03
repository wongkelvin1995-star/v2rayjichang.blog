# CLIENT_COMPATIBILITY_AUDIT · 客户端兼容审计

> 由 `scripts/gen-docs.mjs` 根据站点数据自动生成（2026-12-03）。资料核查日期 2026-12-01；数据来源优先级：用户确认 > 最新 MD > 历史 MD > 公开资料。
> 客户端版本信息仅在 /clients/ 内容页给出，并注明核查日期与来源；本站不提供安装包下载或二次托管。

## 客户端 × 品牌矩阵

| # | 品牌 | v2rayN | v2rayNG | clash | shadowrocket | officialClient | thirdPartySub |
|---|---|---|---|---|---|---|---|
| 1 | 灵动云 | ⚪ | ⚪ | ⚪ | ⚪ | 🔵 | 🟡 |
| 2 | 暮光加速 | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ |
| 3 | 微风网络 | 🟡 | ⚪ | 🟡 | 🟡 | ⚪ | 🟡 |
| 4 | 飞猫云 | 🔵 | 🔵 | 🔵 | 🔵 | 🔵 | 🔵 |
| 5 | 大佬云 | ⚪ | ⚪ | ⚪ | ⚪ | 🔵 | ⚪ |
| 6 | 隐形人 | ⚪ | ⚪ | ⚪ | ⚪ | 🔵 | ⚪ |
| 7 | 梯子云 | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ |
| 8 | FLYV | ⚪ | ⚪ | ⚪ | ⚪ | 🔵 | ⚪ |
| 9 | 浪网 | ⚪ | 🟡 | ⚪ | ⚪ | 🟡 | ⚪ |
| 10 | 无忧连接 | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ |
| 11 | Firefly | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ |
| 12 | 唯兔云 | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ |
| 13 | 灵猫网络 | 🔵 | 🔵 | 🔵 | 🔵 | 🔵 | 🔵 |
| 14 | 全球云 | ⚪ | ⚪ | ⚪ | ⚪ | 🟡 | 🟡 |
| 15 | 跨界云 | 🟡 | ⚪ | 🟡 | 🟡 | ⚪ | 🟡 |
| 16 | 闪跃 | ⚪ | ⚪ | ⚪ | ⚪ | 🔵 | ⚪ |
| 17 | Sogo云 | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ | ⚪ |
| 18 | 星岛梦 | ⚪ | ⚪ | 🟡 | 🟡 | ⚪ | 🟡 |
| 19 | 光速云 | ⚪ | ⚪ | 🟡 | 🟡 | 🟡 | 🟡 |
| 20 | U1S1 | 🟡 | ⚪ | 🟡 | 🟡 | ⚪ | 🟡 |

## 统计

| 客户端 | ✅ | 🟡 | 🔵 | 🟠 | ⛔ | 🕰 | ⚪ |
|---|---:|---:|---:|---:|---:|---:|---:|
| v2rayN | 0 | 3 | 2 | 0 | 0 | 0 | 15 |
| v2rayNG | 0 | 1 | 2 | 0 | 0 | 0 | 17 |
| clash | 0 | 5 | 2 | 0 | 0 | 0 | 13 |
| shadowrocket | 0 | 5 | 2 | 0 | 0 | 0 | 13 |
| officialClient | 0 | 3 | 7 | 0 | 0 | 0 | 10 |
| thirdPartySub | 0 | 7 | 2 | 0 | 0 | 0 | 11 |

## 审计结论

- 20 家中没有任何一家被标为“资料明确支持 v2rayN”：现有资料最多说明“可申请第三方订阅”或“历史后台出现 VLESS 样本”，均不足以确认 v2rayN 可直接导入。
- 被标为 🟡 的品牌，其条件写在说明中（套餐、申请方式或订阅格式），页面同样展示条件，不会只显示“支持”。
- 🔵 官方客户端为主的品牌（飞猫云、FLYV、灵猫网络）在品牌页注明“不等于没有 V2Ray 协议”。
- 客户端事实（核查 2026-12-02，来源为各项目 GitHub Releases / 文档）：v2rayN 最新 7.25.6；v2rayNG 2.3.15；v2fly/v2ray-core v5.53.0；Xray-core v26.11.9。原 Clash 仓库返回 404，页面仅作历史说明；不提供下载镜像。

## 逐品牌客户端说明

- **灵动云**：officialClient 🔵（拂风、驭浪、穿云等非破晓/凌霄套餐以官方客户端为主要入口。）；thirdPartySub 🟡（用户已确认：符合条件的破晓、凌霄套餐可联系客服领取第三方订阅配置；其他套餐以官方客户端及当前政策为准。）
- **暮光加速**：全部待确认
- **微风网络**：v2rayN 🟡（公开教程列出v2rayN；需取得兼容订阅。）；clash 🟡（公开教程列出Clash Verge Rev；需取得兼容订阅。）；shadowrocket 🟡（公开教程列出Shadowrocket；需取得兼容订阅。）；thirdPartySub 🟡（公开教程涉及第三方客户端导入；开放状态以账户为准。）
- **飞猫云**：v2rayN 🔵（第三方订阅曾暂停，暂不按v2rayN兼容处理。）；v2rayNG 🔵（第三方订阅曾暂停。）；clash 🔵（第三方订阅曾暂停。）；shadowrocket 🔵（第三方订阅曾暂停。）；officialClient 🔵（Windows/macOS/Android/iOS按官方知识库安装。）；thirdPartySub 🔵（公开公告曾暂停第三方订阅。）
- **大佬云**：officialClient 🔵（Windows/macOS/Android专属客户端；iOS使用Nextin。）
- **隐形人**：officialClient 🔵（历史后台提供四平台客户端。）
- **梯子云**：全部待确认
- **FLYV**：officialClient 🔵（品牌资料列Windows/macOS/Android/iOS教程，主推官方客户端。）
- **浪网**：v2rayNG 🟡（Android资料提到v2rayNG；导入方式需在账户确认。）；officialClient 🟡（Windows/macOS有客户端；iOS资料提Nextin。）
- **无忧连接**：全部待确认
- **Firefly**：全部待确认
- **唯兔云**：全部待确认
- **灵猫网络**：v2rayN 🔵（通用订阅曾暂停。）；v2rayNG 🔵（通用订阅曾暂停。）；clash 🔵（通用订阅曾暂停。）；shadowrocket 🔵（通用订阅曾暂停。）；officialClient 🔵（Windows/macOS/Android/iOS统一客户端。）；thirdPartySub 🔵（历史公告曾暂停通用订阅。）
- **全球云**：officialClient 🟡（另有专属客户端说法，未核实。）；thirdPartySub 🟡（按套餐确认订阅。）
- **跨界云**：v2rayN 🟡（公开教程列出v2rayN；依账户开放订阅。）；clash 🟡（公开教程列出Clash Verge Rev。）；shadowrocket 🟡（公开教程列出Shadowrocket。）；thirdPartySub 🟡（依账户开放订阅。）
- **闪跃**：officialClient 🔵（四平台官方客户端。）
- **Sogo云**：全部待确认
- **星岛梦**：clash 🟡（公开记录支持Clash订阅。）；shadowrocket 🟡（公开记录支持Shadowrocket订阅。）；thirdPartySub 🟡（公开记录支持通用订阅，复制入口可能需向客服获取。）
- **光速云**：clash 🟡（公开记录支持Clash订阅导入。）；shadowrocket 🟡（公开记录支持Shadowrocket订阅导入。）；officialClient 🟡（公开记录有自研客户端。）；thirdPartySub 🟡（公开记录可订阅导入Clash、Shadowrocket；当前权限需确认。）
- **U1S1**：v2rayN 🟡（公开教程列出v2rayN。）；clash 🟡（公开教程列出Clash Verge Rev。）；shadowrocket 🟡（公开教程列出Shadowrocket。）；thirdPartySub 🟡（须取得兼容订阅。）
