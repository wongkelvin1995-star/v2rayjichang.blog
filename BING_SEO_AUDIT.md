# BING_SEO_AUDIT · 技术 SEO 审查

> 自动审查脚本：`scripts/seo-audit.mjs`，基于 `dist/` 构建产物，结果写入 `reports/seo-audit.json`。
> 最近一次结果：**115 个 HTML 页面，Sitemap 113 个 URL，错误 0，警告 0**（2026-12-02）。

## 25 项技术 SEO 清单

| # | 项目 | 实现 | 自动校验 |
|---:|---|---|---|
| 1 | 唯一 Title | 每页独立 Title，品牌/文章/协议页由数据生成 | ✅ 重复即报错，>70 字警告 |
| 2 | 唯一 Description | 每页独立描述，50–170 字 | ✅ 重复报错、长度警告 |
| 3 | 单一 H1 | 每页恰好 1 个 H1 | ✅ |
| 4 | 标题层级 | H2 → H3 顺序 | ✅ H3 出现在 H2 之前时警告 |
| 5 | Canonical | 绝对地址、自引用、带结尾斜杠 | ✅ |
| 6 | URL 规范 | 小写、连字符、结尾斜杠（`trailingSlash: 'always'`） | ✅ 内链缺斜杠时警告 |
| 7 | robots.txt | 与规格原文完全一致，声明 Sitemap | ✅ 不允许全站 Disallow |
| 8 | Meta robots | 默认 `index,follow,max-image-preview:large`；`/account/` 与 404 为 noindex | ✅ 意外 noindex 时警告 |
| 9 | Sitemap 索引 | `sitemap.xml` → 5 个分组（pages 31 / brands 20 / articles 40 / protocols 11 / clients 11） | ✅ 死链、noindex 页进入 sitemap 时报错 |
| 10 | lastmod | 取自页面 `<meta name="lastmod">`（内容更新日期），不使用构建时间 | 人工 |
| 11 | 内链 | 面包屑、相关品牌、相关文章、协议/客户端互链、页脚导航 | ✅ 死链、锚点不存在、孤立页面 |
| 12 | 面包屑 | 可见面包屑 + BreadcrumbList | ✅ JSON-LD 可解析 |
| 13 | 结构化数据 | WebSite、Organization、Person（凯文）、Blog、Article/TechArticle、Brand、ItemList、FAQPage、BreadcrumbList | ✅ 禁止 Review / AggregateRating |
| 14 | FAQ | 可见 FAQ 与 FAQPage 内容一致 | 人工抽查 |
| 15 | 图片 ALT | 所有 `<img>` 有 alt；装饰性 SVG 使用 `aria-hidden` | ✅ |
| 16 | OG / Twitter | og:title/description/url/image/type/locale；1200×630 分享图 | 人工 |
| 17 | 语言 | `<html lang="zh-CN">`、`og:locale=zh_CN` | 人工 |
| 18 | 移动适配 | viewport；8 个宽度无横向溢出 | ✅ E2E |
| 19 | 性能 | 静态 HTML，约 5KB gzip CSS，约 2KB gzip 全局 JS，CLS 0 | 见 PERFORMANCE_REPORT |
| 20 | 推广链接 | `rel="sponsored nofollow noopener noreferrer"`，按钮旁有披露 | ✅ rel 不完整或出现已暂停链接时报错 |
| 21 | 重定向 | 不使用 meta refresh；HTTP→HTTPS、www→裸域由托管平台 301 实现 | ✅ 检测 meta refresh |
| 22 | 404 | 自定义 404，noindex，提供搜索与主要入口 | ✅ |
| 23 | IndexNow | 密钥文件、配置、变化检测提交脚本 | ✅ 密钥文件存在且内容一致 |
| 24 | Bing 验证 | `msvalidate.01`（环境变量）与 BingSiteAuth.xml（环境变量） | 待站长操作 |
| 25 | 关键词映射 | 400 条；每条目标 URL/锚点必须存在；关键词不重复 | ✅ |

另外还会检查：不得出现 localhost 地址；不得出现“亲测”“本站实测数据显示”“官方认证”“V2Ray官方网站推荐”“保证收录”等表述（否定语境除外）。

## 关键页面结构化数据抽查

| 页面 | @type |
|---|---|
| `/` | WebSite, Blog, Person, Organization, ItemList, FAQPage |
| `/brands/lingdongyun/` | Article, Brand, Person, Organization, FAQPage, BreadcrumbList |
| `/articles/…/` | TechArticle, Blog, Person, Organization, FAQPage, BreadcrumbList |
| `/protocols/vmess/` | TechArticle, WebSite, FAQPage, BreadcrumbList |
| `/faq/` | FAQPage（40 条通用 FAQ；200 条品牌 FAQ 的结构化数据放在各自品牌页，避免重复）, BreadcrumbList |

## 尚未完成（需要站长权限或上线后才能做）
- Bing 站点验证、Sitemap 提交、URL 检查：见 [BING_SUBMISSION_GUIDE.md](BING_SUBMISSION_GUIDE.md)。
- IndexNow 实际提交：只做过预演。
- HTTP→HTTPS、www 跳转：需要在托管平台配置。
- Bing 指标回填：上线 4–8 周后再做。
- 使用 Bing 自家的 Site Scan / Markup Validator 复核：需要站点公开可访问后才能运行。
