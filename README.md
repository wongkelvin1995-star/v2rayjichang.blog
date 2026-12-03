# V2RAY机场推荐 · v2rayjichang.blog

面向 Bing 与 Google 搜索的 V2Ray 协议知识与机场资料站（2026）。站点收录 20 家机场的价格档案与已核查的订阅规则，并提供 V2Ray 百科、协议与客户端知识页、下载中心、兼容性查询中心与分层兼容矩阵、价格页、8 个本地工具与专题文章。兼容性采用发布制：只有取得可核查来源的记录进入前台（见 `src/utils/v2ray.ts`）。技术栈为 Astro 静态站点（SSG）+ TypeScript strict，没有后端；收藏、对比和浏览记录只保存在访客本机的 localStorage 中。

## 快速开始

```powershell
npm install
npm run dev          # 本地开发
npm run build        # 导入数据 → V2Ray 数据中心 → 关键词归属 → astro build → sitemap、_redirects、SEO 报告
npm run preview      # 预览 dist（端口 4322）
```

## 常用命令

| 命令 | 作用 |
|---|---|
| `npm run import` | 解析 `sources/*.md` 与 `src/data/brand-curation.json`，生成品牌、价格、优惠码 JSON 与 `src/data/v2ray/` 数据中心，并生成关键词归属表 |
| `npm run fetch:releases` | 通过 GitHub Release API / App Store 接口刷新客户端版本（失败时沿用上次数据，不估算） |
| `npm run typecheck` | `astro check`（TypeScript strict） |
| `npm run lint` | ESLint（TS 与 Node 脚本） |
| `npm test` | Vitest 单元测试（品牌数据约束、计算器、搜索、FAQ/关键词数量） |
| `npm run seo:audit` | 对 dist 做 SEO 审查（Title/Description/H1/canonical/sitemap/死链/锚点/结构化数据/推广 rel/违禁表述/关键词映射） |
| `npm run test:e2e` | Playwright：8 个宽度 × 33 页横向溢出检查 + 交互测试，截图输出到 `reports/screenshots/` |
| `npm run verify` | typecheck + lint + test + build + seo:audit |
| `npm run indexnow` | IndexNow 预演（列出变化的 URL）；加 `-- --submit` 才会实际提交 |
| `node scripts/check-links.mjs` | 检测 20 个推广链接，结果写入 `reports/link-check.json` |
| `node scripts/gen-docs.mjs` | 根据数据重新生成审计文档，包括 `audits/*.md` 8 份内部审计 |
| `node scripts/perf.mjs` | 本地性能测量（产物体积、LCP、CLS） |
| `node scripts/og.mjs` | 重新生成社交分享图 `public/og/default.png` |

## 环境变量（可选）

| 变量 | 用途 |
|---|---|
| `BING_SITE_AUTH` | Bing 验证 meta 标签 `msvalidate.01` 的内容值；为空时不输出 |
| `BING_SITE_AUTH_XML` | 设置后在构建时生成 `BingSiteAuth.xml` |
| `GOOGLE_SITE_VERIFICATION` | Google 验证 meta 标签内容值；为空时不输出 |
| `PUBLIC_CONTACT_EMAIL` | 联系页显示的邮箱；为空时显示“联系邮箱尚未配置”的提示 |

## 部署

`dist/` 是纯静态文件，可以部署到 Cloudflare Pages、Netlify、Vercel 或任意 Nginx。`public/_headers` 提供了缓存与安全头（Cloudflare Pages / Netlify 格式）。HTTP→HTTPS 和 www→裸域的 301 跳转需要在托管平台或 DNS 层配置，详见 [BING_SUBMISSION_GUIDE.md](BING_SUBMISSION_GUIDE.md)。

## 文档索引

- 约束：[CLAUDE.md](CLAUDE.md)
- 架构：[PROJECT_ARCHITECTURE.md](PROJECT_ARCHITECTURE.md)
- 设计：[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- 数据：[BRAND_DATA_AUDIT.md](BRAND_DATA_AUDIT.md) · [BRAND_LINK_AUDIT.md](BRAND_LINK_AUDIT.md) · [PROTOCOL_COMPATIBILITY_MATRIX.md](PROTOCOL_COMPATIBILITY_MATRIX.md) · [CLIENT_COMPATIBILITY_AUDIT.md](CLIENT_COMPATIBILITY_AUDIT.md)
- SEO：[SEO_KEYWORD_MAP.md](SEO_KEYWORD_MAP.md) · [seo-keyword-map.csv](seo-keyword-map.csv) · [SEO_ARTICLE_PLAN.md](SEO_ARTICLE_PLAN.md) · [BING_SEO_AUDIT.md](BING_SEO_AUDIT.md) · [BING_SUBMISSION_GUIDE.md](BING_SUBMISSION_GUIDE.md) · [INDEXNOW_GUIDE.md](INDEXNOW_GUIDE.md)
- 质量：[CONTENT_AUDIT.md](CONTENT_AUDIT.md) · [UI_RESPONSIVE_AUDIT.md](UI_RESPONSIVE_AUDIT.md) · [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) · [FINAL_ACCEPTANCE_REPORT.md](FINAL_ACCEPTANCE_REPORT.md)
