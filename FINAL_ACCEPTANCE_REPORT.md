# FINAL_ACCEPTANCE_REPORT · 全站深度优化（2026-12-02）+ 资料更新（2026-12-03）

## 0. 2026-12-03 资料更新（追加）

**资料来源**（只读副本放在 `sources/`）：
- `推荐机场资料库_19家_2026-12-03.md`
- `全时段宽带节点实测与购买人群指南_2026-12-02.md`
- 6 张测速图，转成 webp 放在 `public/images/speedtests/`

**推广入口**
- 19 家机场按新资料更换了推广入口，链接原样保留。
- 梯子云、Sogo 云恢复，目前没有暂停的入口。

**品牌数据**
- `import-brands.mjs` 重写，用来解析新版资料。
- 新增字段：成立时间、简介、流量规则、协议/安全层、客户端政策、媒体解锁、售后、购买步骤、适合人群、测速记录。
- 共 20 家品牌、152 个套餐、22 条测试记录（含大佬云）。

**订阅与客户端规则**
- 新增一级来源 `owner-md-2026-12-03`。
- 已发布的订阅规则共 21 条：
  - allowed：飞猫云、梯子云。
  - official_client_only：8 家。
  - discouraged：8 家。
  - 灵动云：破晓、凌霄可领取第三方订阅（conditional），其余套餐用官方客户端。
- 大佬云没有已发布的规则。

**测速**
- 新增 `/speedtest/` 全时段总表、首页测速模块，以及品牌页 `#speedtest`。
- 标注“站长提供/品牌方提供”、测试日期、时段与局限，不作排名。
- 浪网的测试图在资料中待补，未发布。
- 灵动云 Cloudflare 四节点图没有日期，未发布。

**SEO**
- `/v2ray/` 改写为“V2Ray是什么”的定义、入门与“V2Ray 机场”内容。
- 首页增加机场协议总览与测速模块。
- 品牌页 Title 改为“机场怎么样：协议、价格、优惠码与节点测速”。
- 新增品牌专属 FAQ（协议/v2rayN、最低价、测速时段、退款试用）。

**审查脚本**
- 前台禁用词检查在表格单元格之间补空格。原因：测速表中“20｜20｜27.1”拼接后被误判为「2027」。

**E2E**
- 暮光改为校验“不推荐第三方导入”。
- “未发布品牌不给结论”改用大佬云。
- Sogo 云改为校验新入口和完整的 rel。

**验证结果**

| 项目 | 结果 |
|---|---|
| typecheck | 0 错误 |
| unit | 54/54 |
| build | 127 页、56 条 301，重复 Title/H1 均为 0 |
| SEO 审查 | 错误 0，警告 0 |
| E2E | 27/27 |

`gen-docs` 已重新生成。

**大佬云（站长补充资料，2026-12-03）**
- 资料：`sources/大佬云品牌资料_2026-12-03.md`。
- 按站长指示排第 5，其余 19 家保持 MD 的相对顺序。
- 推广入口换为 `…/#/?code=9xplPtHj`。2026-12-03 访问可打开，页面标题“大佬云线路检测”。
- 套餐共 7 个，最低常规月付 ¥19.99（初云·福利版），年付活动包 ¥96/年。
- 优惠码 `dly888`，7 折，一次性使用。
- 协议 VLESS，IEPL 专线。
- 订阅规则归为 `discouraged`；“可导入 Clash”只原样转述，不外推到 v2rayN。
- 发布品牌方测速（2026-09-23）。
- 旧资料的 ¥15 福云限时版已不再引用，相关文章和 FAQ 已同步修改。

**沿用旧折扣**
- 隐形人、梯子云、光速云在新资料中没有写折扣，沿用 12-01 确认的 8 折。

**未做**
- 没有在 Bing 或 Google 后台验证，也没有提交 IndexNow（没有账户权限）。
- 关键词排名无法保证。

---

> 上一版（V1.0 上线）报告已备份到 `backups/pre-optimization-2026-12-02/FINAL_ACCEPTANCE_REPORT.v1.md`。
> 优化前的 src、scripts、public、tests、sources 与配置完整备份在 `backups/pre-optimization-2026-12-02/`。

## 1. 修改文件

- **新增 38 个代码/数据文件**（另有 71 篇知识页 Markdown）：
  - 组件：`BrandClientSection`、`ClientCard`、`DocGrid`、`EvidenceTable`、`PermissionBadge`
  - 数据中心 `src/data/v2ray/` 11 个 JSON
  - 读取层 `src/utils/v2ray.ts`
  - 本地链接解析 `src/scripts/sharelink.ts`
  - 脚本：`build-v2ray-data.mjs`、`fetch-releases.mjs`、`gen-audits.mjs`
  - 新页面 17 个（见第 2 节）
- **修改 50 个文件**：
  - 首页、品牌页、价格页、排行、方法、FAQ、对比、各 hub 页
  - 布局、CSS、`faq.ts`、`content.ts`、`site.ts`、`clientData.ts`
  - 构建与审计脚本、单元测试、E2E、`brand-curation.json`（只改措辞，不改价格、链接、顺序）
- **移除 16 个旧路由或组件**，均已用 301 或新页面替代：
  - 组件：`StatusBadge`、`ProtocolCompatibilityMatrix`、`ProtocolCompatPage`
  - 旧路由：`coupons`、`subscriptions`、`brands/index`、`pricing/yearly`、4 个旧工具，以及 `protocols/clients/guides/[slug]` 和 `compatibility/vmess|vless`
- **旧内容只归档、不删除**：34 篇文章与旧的 protocols/clients/guides Markdown 移到 `src/content/_archive/`，不参与构建。
- **文档**：`CLAUDE.md` 更新为 2026 规则（发布模型、前台禁用词、关键词归属、301 登记、Google 验证变量），`README.md` 同步更新。

## 2. 新增页面（构建共 127 页，可索引 125 页）

| 类别 | 页面 |
|---|---|
| V2Ray 百科 | `/v2ray/`、`/v2ray/history/`、`/v2ray/project-v/`、`/v2ray/vpn/` |
| 核心 | `/core/xray/`、`/core/v2ray/`、`/core/v2fly/` |
| 协议 | `/protocols/{vmess,vless,trojan,shadowsocks,reality,xtls-vision}/` |
| 传输与网络 | `/protocols/{tcp-udp,websocket,grpc,xhttp,tls,dns,geoip,geosite,system-proxy}/` |
| 对比 | `/compare/{vmess-vless,v2ray-xray,v2ray-clash}/` |
| 客户端 | `/clients/v2rayn/{,download/,guide/}`、`/clients/v2rayng/{,download/,guide/}`、`/clients/shadowrocket/` |
| 下载中心 | `/download/` 及 `/download/{windows,android,ios,macos,linux,router}/` |
| 兼容性 | `/compatibility/`（查询中心）、`/compatibility/matrix/`、`/compatibility/{clash,sing-box,mihomo}/` |
| 教程与排障 | `/guides/{choose-airport,purchase,import,tun}/`、`/troubleshooting/` 及 7 个子页 |
| 安全与订阅 | `/security/`、`/security/{nodes,subscription}/`、`/subscription/`、`/subscription/formats/` |
| 机场与价格 | `/airports/`、`/airports/budget/`、`/airports/dedicated/`、`/deals/`、`/pricing/{annual,pay-as-you-go,value}/` |
| 杂项 | `/nodes/`、`/speedtest/`、`/github/` |
| 工具（8 个） | `/tools/{client-matcher,protocol-identifier,format-checker,traffic-calculator,pricing-calculator,permission-lookup,client-versions,protocol-checker}/` |

## 3. 保留与迁移的 URL

- **保留**：
  - `/`、`/brands/<20 家>/`、`/ranking/`、`/compare/`、`/pricing/`、`/pricing/monthly/`、`/faq/`
  - `/articles/` 与 6 篇已改写的文章
  - `/protocols/`、`/clients/`、`/guides/`、`/tools/`
  - `/methodology/`、`/about/`、`/contact/`、`/privacy/`、`/disclosure/`、`/updates/`、`/account/`（noindex）
- **301 迁移共 56 条**（`seo/redirect-map.json` → `dist/_redirects`，每条附原因），主要包括：
  - `/brands/` → `/airports/`
  - `/coupons/` → `/deals/`
  - `/subscriptions/` → `/subscription/`
  - `/pricing/yearly/` → `/pricing/annual/`
  - 旧协议对比页 → `/compare/*`
  - 5 个系统客户端页 → `/download/*`
  - 4 个工具改名
  - 14 篇意图重复的文章并入对应知识页
  - 20 篇品牌文章并入 `/brands/<slug>/`
- **构建检查**：每个 301 的来源都已没有页面，目标都存在，检出问题 0 条。

## 4. 关键词冲突修复

- 关键词归属表共 157 条（`seo/keyword-map.json`），已发布 148 条、规划未发布 9 条，冲突 0 条：
  - `V2Ray机场推荐` / `V2Ray机场推荐2026` → `/`
  - `V2Ray机场` → `/airports/`
  - `V2Ray` → `/v2ray/`
  - 其余按指令分级 SS / S / A+ / A / B 逐一归属
- 原来多个 URL 争夺同一意图的情况已合并：
  - 品牌文章与品牌页
  - VMess/VLESS 文章与对比页
  - 两篇测速文章与 `/speedtest/`
  - 年度清单与 `/guides/choose-airport/`
  - 客户端选择页与 `/clients/`
- **蚕食检测**（`seo/cannibalization-report.md`）：重复 Title 0、重复 H1 0、canonical 非自引用 0、参数 URL 0。
- 分级是站内内部分级，不是搜索引擎权重；Bing 与 Google 指标字段为空。

## 5. 20 家机场核查结果

- 顺序不变，灵动云第 1。价格、套餐、优惠码、推广链接与原始 MD 一致，由单元测试校验。星岛梦 nmw888 不标注折扣比例。
- **灵动云（已发布，第 1 级）**：破晓、凌霄可经客服领取第三方订阅配置；其他 7 个套餐使用官方客户端。来源为站长书面确认（2026-12-01）。
- **其余 19 家（不发布）**：没有取得品牌官方协议说明或客服书面答复。历史 MD 中的协议与客户端记录共 158 条，全部 `unpublished`，只写入 `audits/unpublished-records.md`。品牌页统一显示一条范围说明，不显示协议支持项。
- ~~**推广入口暂停**：梯子云、Sogo 云~~。2026-12-03 已按新资料更换入口并恢复，见第 0 节。
- **测速数据**：第三方历史测速 40 条全部不发布；本站没有自有测速。

## 6. 客户端兼容性核查

- **第 2 级证据**：12 个客户端与核心的官方文档证据，每项都附来源 URL（`client-evidence.json`）。前台统一标注“官方文档声明支持（文档层面，非连接测试）”。
- **第 3 级（实际连接测试）未进行**：没有机场账户。
- 已记录的注意事项（详见 `audits/protocol-compatibility.md`）：
  - V2Fly 已弃用 VLESS，且没有 REALITY / Vision。
  - sing-box 不支持 XHTTP；mihomo 的 XHTTP 只用于 VLESS。
  - Shadowrocket 的证据最弱。
  - 没有任何客户端文档明确写出“Base64 订阅”，前台按社区惯例说明。

## 7. 下载链接核查

- 12/12 个官方接口获取成功（10 个 GitHub、2 个 App Store），抓取时间为 2026-12-02。最新稳定版：

  | 客户端 | 版本 |
  |---|---|
  | v2rayN | 7.25.6 |
  | v2rayNG | 2.3.15 |
  | Xray | v26.11.9 |
  | v2ray-core | v5.53.0 |
  | sing-box | v1.14.7 |
  | mihomo | v1.19.34 |
  | Clash Verge Rev | v2.5.10 |
  | v2rayA | v2.5.16 |
  | OpenClash | v0.48.002 |
  | v2flyNG | 1.10.31 |
  | Shadowrocket | 2.2.93 |
  | Stash | 5.0.0 |

- 规则执行情况：
  - 没有把预发布版当作稳定版。
  - 文件名、大小、日期全部来自接口。
  - 不托管安装包，没有网盘或修改版。
- 官方说明与发布文件不一致的 4 处已在页面中如实说明，并记入 `audits/client-downloads.md`。

## 8. 未发布的内部记录

| 文件 | 内容 |
|---|---|
| `audits/unpublished-records.md` | 158 条机场协议、客户端、订阅历史记录，40 条第三方测速，9 个规划 URL |
| `audits/source-verification.md` | 已登记的来源与各品牌的核查层级 |
| `audits/airport-package-permissions.md` | 21 条套餐权限（2 条已发布） |
| `audits/content-quality.md` | 71 篇知识页与文章的字数、FAQ、参考来源与违禁词扫描（违禁词 0） |

规划但不生成的页面：`/reviews/`、`/airports/{stable,high-speed,multi-device,student,vmess,vless,trojan,reality}/`。原因是没有可核查的品牌协议或测试数据，不能制作有实质内容的页面。

## 9. 技术 SEO 结果

- **页面元信息**：Title、Description、H1 全部唯一；canonical 自引用；URL 统一带结尾斜杠。
- **Sitemap**：分 7 组（pages、airports、knowledge、clients、guides、tools、articles），共 125 个 URL，排除 noindex 与 404。
- **robots.txt**：未改动。
- **结构化数据**：
  - 已使用：WebSite、WebPage（默认补全）、Article / TechArticle、BreadcrumbList、SoftwareApplication（无评分）、ItemList、FAQPage。
  - 没有 Review 或 AggregateRating。
- **站长验证与 IndexNow**：Google 验证改为环境变量 `GOOGLE_SITE_VERIFICATION`，Bing 仍用原有变量。**没有站长后台权限，因此没有执行 Bing / Google 验证或 IndexNow 提交**；`npm run indexnow` 默认只预演。
- **前台用词与内容规则**：
  - 禁用的不确定表述已加入 SEO 审查，全站检出 0 处。
  - 不展示订阅链接、UUID 或 Token；协议识别工具会对敏感字段打码，且只在本地运行。
- **界面**：
  - 默认改为浅色企业阅读主题，可切换为暗色。
  - 字体栈与字号按指令设置，等宽字体加入 Cascadia Code。
  - 卡片等高、表格可横向滚动，页脚 6 列。

## 10. 构建与测试结果

| 检查 | 结果 |
|---|---|
| `astro check` | 0 errors，0 warnings |
| `eslint` | 0 问题 |
| `vitest` | 51/51 通过，含发布模型、60 条 FAQ、关键词归属、预发布检查 |
| `npm run build` | 127 页；`_redirects` 56 条，问题 0 |
| `npm run seo:audit` | 错误 0，警告 0 |
| `npm run test:e2e` | 26/26 通过：8 个宽度 × 33 页无横向溢出，默认浅色主题，搜索、复制、收藏、对比、兼容查询、矩阵来源、各工具，无控制台错误 |

已知限制（如实记录）：

- `/troubleshooting/` 总览页与 3 篇文章的汉字数在 900 左右，低于 1000。
- 5 篇核心百科页按纯汉字统计略低于 1500，按全部正文统计为 3000–3700 字。
- `_redirects` 采用 Cloudflare Pages / Netlify 格式；如部署到其他主机，需要按 `seo/redirect-map.json` 配置等价的 301 规则。
