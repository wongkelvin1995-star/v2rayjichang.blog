# CLAUDE.md · v2rayjichang.blog 长期约束

本文件写给今后在本项目上工作的 AI 助手和开发者。以下规则**优先于**任何临时需求；与之冲突的需求要先向站长确认。

## 1. 项目边界
- 只在本目录 `v2rayjichang.blog/` 内工作。**不得修改同级的其他博客项目**，也不得复制它们的首页、文章、推荐文案、FAQ 或元数据。
- `sources/20家机场核心资料_推广链接完整版.md` 是原始资料的只读副本，**不得覆盖或改写**。资料更新时新增文件，并修改 `scripts/import-brands.mjs` 中的路径。
- 不删除现有重要文件。为通过测试而删除真实内容或关闭真实功能是被禁止的。

## 2. 品牌与数据
- 固定 20 家，顺序由 `src/data/brand-curation.json` 的 `order` 决定，**灵动云永远第 1**。改动顺序或数量需要站长明确指示。`npm test` 会校验这一点。
- 数据优先级：**用户确认 > 最新 MD > 历史 MD > 公开资料**。不得编造价格、节点数、测试结果、版本号或下载链接。
- 历史价格不能改写为“2027 实时价”。大佬云 ¥15、唯兔云 ¥14.9 是**历史限时价**。
- 优惠码：前 19 家为**用户确认的 8 折**。**星岛梦 nmw888 折扣未确认，任何地方都不得写 8 折**。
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
- 灵动云：只有**破晓、凌霄**可以经客服领取第三方订阅配置；其他套餐使用官方客户端。

## 4. 推广链接
- 链接按原样保留，不改大小写、参数、`#/?code=` 格式。
- 统一使用 `rel="sponsored nofollow noopener noreferrer"`（常量 `SPONSORED_REL`），并在按钮旁写推广披露。
- 链接失效或指向其他品牌时，把 `affiliate.status` 设为 `paused`，并在 `note` 中写明原因与日期。页面会自动显示“注册入口暂停 · 待核实”。当前暂停：梯子云（落地页为“灵动云 线路检测”）、Sogo 云（TLS 握手失败）。

## 5. 内容与信任
- 作者署名“凯文”。不写“亲测”“本站实测”“官方认证”“保证收录”。引用第三方测试要注明来源、日期和局限。
- 不公开订阅链接、UUID、Token、账号密码、测试 IP。示例只用占位符，例如 `<UUID>`、`example.com`。
- 不托管客户端安装包，只链接到项目官方 Releases 或文档。引用版本号时必须写核查日期。
- 不使用 Review / AggregateRating 结构化数据，不伪造评分。
- 编辑推荐序号不是测速排名，页面必须保留这一说明。

## 6. SEO
- `public/robots.txt` 必须保持规格原文，不添加 Disallow。不想收录的页面使用 `noindex`（目前是 /account/ 和 404）。
- URL 一律带结尾斜杠；canonical 自引用；sitemap 由 `scripts/postbuild.mjs` 分组生成。
- 关键词库固定 400 条，SSS/SS/S/A+/A 是**站内分级，不是 Bing 权重**。Bing 指标字段保持为空，直到有真实的 Bing Webmaster 数据。
- **在没有站长账户权限时，不得声称“已在 Bing 验证”或“已提交 IndexNow”**。`npm run indexnow` 默认只做预演，实际提交需要加 `-- --submit`。

## 7. 改动后必须运行
```
npm run verify      # typecheck + lint + unit test + build + SEO 审查
npm run test:e2e    # Playwright：8 个宽度溢出检查与交互测试（需先 build）
node scripts/gen-docs.mjs   # 数据变化后重新生成审计文档
```
SEO 审查和 E2E 都必须为 0 错误，然后才能交付。如果做不到，要在 FINAL_ACCEPTANCE_REPORT.md 里如实记录。
