# CLAUDE.md · v2rayjichang.blog 长期约束

本文件写给今后在本项目上工作的 AI 助手和开发者。以下规则**优先于**任何临时需求；与之冲突的需求要先向站长确认。

## 1. 项目边界
- 只在本目录 `v2rayjichang.blog/` 内工作。**不得修改同级的其他博客项目**，也不得复制它们的首页、文章、推荐文案、FAQ 或元数据。
- `sources/` 下的 MD 都是原始资料的只读副本，**不得覆盖或改写**：
  - `推荐机场资料库_19家_2026-12-03.md`：当前主资料，覆盖 19 家。
  - `全时段宽带节点实测与购买人群指南_2026-12-02.md`：测速解读。
  - `大佬云品牌资料_2026-12-03.md`：大佬云单独资料，格式相同；`brand-curation.json` 中用 `mdFile` 指定。
  - `20家机场核心资料_推广链接完整版.md`：历史资料，目前没有品牌使用。
  - 资料更新时新增文件，并修改 `scripts/import-brands.mjs` 中的路径。
- 不删除现有重要文件。为通过测试而删除真实内容或关闭真实功能是被禁止的。

## 2. 品牌与数据
- 固定 20 家，顺序由 `src/data/brand-curation.json` 的 `order` 决定，**灵动云永远第 1**。改动顺序或数量需要站长明确指示。`npm test` 会校验这一点。
- 数据优先级：**用户确认 > 最新 MD > 历史 MD > 公开资料**。不得编造价格、节点数、测试结果、版本号或下载链接。
- 当前年份为 2026。资料价格不能改写为“实时价”。唯兔云 ¥14.9 是**限时档**（资料标注“限时开放”），不计入最低价。大佬云旧资料中的 ¥15 福云限时版已不在 12-03 资料内，不再引用。
- 当前顺序（2026-12-03）：灵动云、暮光加速、微风网络、飞猫云、**大佬云（站长指定第 5）**、隐形人、梯子云、FLYV、浪网、无忧连接、Firefly、唯兔云、灵猫网络、全球云、跨界云、闪跃、Sogo云、星岛梦、光速云、U1S1。导入脚本校验其余 19 家的相对顺序与 19 家 MD 一致。
- 优惠码：
  - 大佬云 `dly888`，**7 折**，一次性使用，来自 2026-12-03 大佬云资料。
  - 微风网络、唯兔云、Sogo 云、星岛梦为 **9 折**，来自 2026-12-03 资料。
  - 隐形人、梯子云、光速云在新资料中没有写折扣，沿用 2026-12-01 站长确认的 8 折。
  - 其余品牌为 8 折。
  - 无忧连接的优惠码是 `wuyou666`。
  - `npm test` 会校验以上规则。
- 修改品牌数据只改 `brand-curation.json`（人工判断）或原始 MD 的新版本，然后运行 `npm run import`。`src/data/brands.json` 等是生成文件，不要手改。

## 3. 兼容性判断（核心原则）
- 七种状态：`confirmed_supported`、`conditional_supported`、`official_client_only`、`discouraged`、`confirmed_unsupported`、`legacy_only`、`unconfirmed`。
- 协议、客户端、订阅格式**分开判断**。下列推断一律禁止：
  - Clash 支持 → V2Ray 支持
  - 有第三方订阅 → v2rayN 可导入
  - 出现 VLESS → 所有 V2Ray 客户端可用
  - 官方客户端为主 → 没有 V2Ray 协议
  - 根据品牌名推断支持情况
- 历史后台 VLESS 样本只能作为 `evidence`，状态保持 `unconfirmed`，除非有明确资料。
- **发布模型**：统一数据中心在 `src/data/v2ray/`（由 `scripts/build-v2ray-data.mjs` 生成，前端只能经 `src/utils/v2ray.ts` 读取）。每条记录有 `publication_status`；只有 `published` 进入前台、统计与推荐。三级核查：1 服务商资料/站长书面确认，2 客户端官方文档，3 实际连接测试；文档层面支持不得写成“连接测试成功”。
- 前台禁止出现：未核实、未知、待核实、可能支持、疑似支持、暂无资料、历史待核证、未取得可核证资料、据说支持、理论上全部支持。未核查内容只写进 `audits/`。`npm run seo:audit` 会检查。
- 客户端版本、日期、安装包文件名只来自 `npm run fetch:releases`（GitHub Release API / App Store），失败时沿用上次数据，不得估算。
- 灵动云：只有**破晓、凌霄**可以经客服领取第三方订阅配置；其他套餐使用官方客户端。
- 一级来源有两个：
  - `owner-confirmation-2026-12-01`：站长书面确认。
  - `owner-md-2026-12-03`：站长提供的品牌资料。
- 订阅权限由 `scripts/build-v2ray-data.mjs` 的 `policyRule()` 按 `clientPolicy` 原文分类：
  - `allowed`：支持第三方客户端导入。
  - `official_client_only`：仅官方客户端。
  - `discouraged`：不推荐第三方导入。
- 品牌资料写的是节点协议，不等于客户端可导入。只有 `allowed` 才列出客户端名称。
- 大佬云：订阅链接“不推荐使用”，归为 `discouraged`。资料写“第三方客户端：可导入 Clash”，只原样转述，不外推到 v2rayN 等其他客户端。
- 测速图只发布有日期和时段的数据，标注“站长提供”或“品牌方提供”，并写明局限。不同时段的数据不作排名。灵动云 Cloudflare 四节点图没有日期，未发布。

## 4. 推广链接
- 链接按原样保留，不改大小写、参数、`#/?code=` 格式。
- 统一使用 `rel="sponsored nofollow noopener noreferrer"`（常量 `SPONSORED_REL`），并在按钮旁写推广披露。
- 链接失效或指向其他品牌时，把 `affiliate.status` 设为 `paused`，并在 `note` 中写明原因与日期。页面会自动显示“注册入口已暂停”。当前没有暂停的入口。2026-12-03 按站长新资料更换了入口，梯子云、Sogo 云因此恢复；它们此前暂停的原因见 `backups/pre-optimization-2026-12-02/`。

## 5. 内容与信任
- 作者署名“凯文”。不写“亲测”“本站实测”“官方认证”“保证收录”。引用第三方测试要注明来源、日期和局限。
- 不公开订阅链接、UUID、Token、账号密码、测试 IP。示例只用占位符，例如 `<UUID>`、`example.com`。
- 不托管客户端安装包，只链接到项目官方 Releases 或文档。引用版本号时必须写核查日期。
- 不使用 Review / AggregateRating 结构化数据，不伪造评分。
- 编辑推荐序号不是测速排名，页面必须保留这一说明。

## 6. SEO
- `public/robots.txt` 必须保持规格原文，不添加 Disallow。不想收录的页面使用 `noindex`（目前是 /account/ 和 404）。
- URL 一律带结尾斜杠；canonical 自引用；sitemap 由 `scripts/postbuild.mjs` 分组生成。
- 关键词归属表由 `scripts/build-keywords.mjs` 生成到 `seo/keyword-map.json`：**一个搜索意图只对应一个 URL**，SSS/SS/S/A+/A/B 是**站内分级，不是搜索引擎权重**。Bing / Google 指标字段保持为空，直到有真实站长后台数据。`status: planned` 的 URL 缺少可核查内容，不得生成可索引页面。
- 迁移 URL 时在 `seo/redirect-map.json` 登记 301（postbuild 生成 `dist/_redirects`），并更新内链。`seo/url-registry.json`、`canonical-map.json`、`cannibalization-report.md` 由构建自动生成。
- Google 验证码通过环境变量 `GOOGLE_SITE_VERIFICATION` 注入，Bing 通过 `BING_SITE_AUTH` / `BING_SITE_AUTH_XML`。
- **在没有站长账户权限时，不得声称“已在 Bing 验证”或“已提交 IndexNow”**。`npm run indexnow` 默认只做预演，实际提交需要加 `-- --submit`。

## 7. 改动后必须运行
```
npm run verify      # typecheck + lint + unit test + build + SEO 审查
npm run test:e2e    # Playwright：8 个宽度溢出检查与交互测试（需先 build）
node scripts/gen-docs.mjs   # 数据变化后重新生成审计文档（含 audits/*.md）
```
SEO 审查和 E2E 都必须为 0 错误，然后才能交付。如果做不到，要在 FINAL_ACCEPTANCE_REPORT.md 里如实记录。
