# PROJECT_ARCHITECTURE · 项目架构

## 技术选型
- **Astro 7（SSG）+ TypeScript strict**：所有页面在构建时生成纯 HTML，首屏不依赖 JS，适合 Bing 抓取。
- `trailingSlash: 'always'`、`build.format: 'directory'`：所有 URL 统一为 `/path/` 形式。
- 内容使用 Markdown + frontmatter，通过 `import.meta.glob` 读取，没有使用 content collections，目的是减少运行时依赖。
- 交互是少量原生 TS（全局约 2KB gzip），不使用前端框架。

## 数据流水线

```
sources/20家机场核心资料_推广链接完整版.md   （只读原始资料）
        │  scripts/import-brands.mjs  解析索引表与套餐表（9 列 / 5 列两种格式）
        ▼
src/data/brand-curation.json            （人工判断：顺序、slug、兼容性七状态、优惠码口径、链接状态）
        │  合并 + 校验（20 家、灵动云第 1、链接/优惠码与 MD 逐字一致）
        ▼
src/data/{brands,pricing,coupons,compatibility,brand-links,sources}.json   （生成文件，不要手改）
        │
        ├─ src/utils/site.ts / plans.ts / faq.ts   → 页面与组件
        ├─ src/utils/clientData.ts                 → 工具页内嵌 <script type="application/json" id="tool-data">
        └─ scripts/build-keywords.mjs              → 400 条关键词 JSON / CSV / MD
```

构建后，`scripts/postbuild.mjs` 读取每个页面的 `<meta name="lastmod">`，生成 sitemap 索引和 5 个分组 sitemap，以及 `reports/pages.json`；然后回填关键词表中的页面标题。

## 目录
```
src/
  components/   品牌卡、兼容矩阵、灵动云旗舰组件、价格表、FAQ、拓扑示意图、推广按钮…
  layouts/      BaseLayout（head/SEO/JSON-LD/主题/搜索/对比栏）→ PageLayout / DocLayout
  pages/        115 个页面（见下）
  content/      articles(40) protocols(10) clients(10) guides(6)
  data/         品牌与内容数据（JSON）
  scripts/      app.ts（全局交互）store.ts search.ts calc.ts tooldata.ts
  styles/       global.css（设计系统）
scripts/        导入、关键词、postbuild、SEO 审查、E2E、性能、链接检测、IndexNow、OG 图、文档生成
tests/          Vitest 单元测试
reports/        构建/审查/测试产物（seo-audit.json、e2e.json、perf.json、link-check.json、screenshots/）
public/         robots.txt、favicon、OG 图、IndexNow 密钥、_headers
```

## 页面与 URL
| 区块 | URL |
|---|---|
| 首页 | `/` |
| 品牌 | `/brands/`、`/brands/{20 个 slug}/`、`/ranking/` |
| 协议 | `/protocols/`、`/protocols/{v2ray,vmess,vless,trojan,shadowsocks,websocket,tls,tcp-udp,v2ray-vs-xray,vmess-vs-vless}/` |
| 客户端 | `/clients/`、`/clients/{v2rayn,v2rayng,clash,shadowrocket,windows,macos,android,ios,linux,selection}/` |
| 兼容性 | `/compatibility/`、`/compatibility/vmess/`、`/compatibility/vless/` |
| 价格 | `/pricing/`、`/pricing/monthly/`、`/pricing/yearly/`、`/coupons/`、`/compare/` |
| 指南 | `/guides/`、`/guides/{beginner,network,budget,security,2027}/`、`/subscriptions/` |
| 文章 | `/articles/`、`/articles/{40 个 slug}/` |
| 工具 | `/tools/`、`/tools/{budget,traffic,client-match,protocol-check}/` |
| 其他 | `/faq/` `/updates/` `/methodology/` `/about/` `/disclosure/` `/contact/` `/privacy/` `/account/`(noindex) `/404` |
| 机器 | `/sitemap.xml` + 5 个分组、`/robots.txt`、`/rss.xml`、`/search-index.json`、IndexNow 密钥 |

## 客户端状态（仅本机）
`localStorage` 键：`v2j-theme`、`v2j-favs`、`v2j-compare`、`v2j-history`、`v2j-compare-history`。没有账号系统，也不上传任何数据；`/account/` 只是本机数据面板，并提供清除按钮。

## 质量门禁
`npm run verify`（typecheck → lint → vitest → build → seo:audit）+ `npm run test:e2e`。
