# BING_SUBMISSION_GUIDE · Bing 站长工具提交指南

> 状态：**尚未验证、尚未提交**。开发环境没有 Bing Webmaster Tools 的账户权限，因此以下步骤需要站长本人完成。本项目已经做好技术准备，但不声称“已验证”或“已提交”。

## 1. 上线前检查
- [ ] 域名 `v2rayjichang.blog` 已解析，HTTPS 证书有效。
- [ ] 在托管平台配置 301 跳转：`http://` → `https://`，`www.v2rayjichang.blog` → `v2rayjichang.blog`（静态文件本身无法实现，需要在平台或 DNS 层设置。Cloudflare 可以用 Redirect Rules，Netlify/Vercel 在域名设置里勾选主域名）。
- [ ] 打开 `https://v2rayjichang.blog/robots.txt` 和 `https://v2rayjichang.blog/sitemap.xml`，确认都能访问。
- [ ] 本地运行 `npm run verify`，确认 SEO 审查 0 错误。

## 2. 验证站点所有权（任选一种）
1. 登录 <https://www.bing.com/webmasters>，添加站点 `https://v2rayjichang.blog/`。
2. 也可以选择“从 Google Search Console 导入”（如果已经验证过 GSC），这是最快的方式。
3. **Meta 标签方式**：复制 Bing 提供的 `content` 值，部署时设置环境变量 `BING_SITE_AUTH=<该值>`，然后重新构建。所有页面会输出 `<meta name="msvalidate.01" content="…">`。
4. **XML 文件方式**：设置环境变量 `BING_SITE_AUTH_XML=<该值>` 后重新构建，`dist/BingSiteAuth.xml` 会自动生成。
5. **DNS 方式**：在域名 DNS 中添加 Bing 给出的 CNAME 记录。
6. 部署完成后，在 Bing 后台点击“验证”。

## 3. 提交 Sitemap
在 Bing Webmaster → Sitemaps 中提交：
```
https://v2rayjichang.blog/sitemap.xml
```
这是索引文件，包含 5 个分组：`sitemap-pages.xml`、`sitemap-brands.xml`、`sitemap-articles.xml`、`sitemap-protocols.xml`、`sitemap-clients.xml`，共 113 个 URL。每个 URL 的 `lastmod` 取自页面内容更新日期，而不是构建时间。

## 4. IndexNow
见 [INDEXNOW_GUIDE.md](INDEXNOW_GUIDE.md)。验证完成后可以提交一次全量 URL，之后只提交变化的 URL。

## 5. 首批建议检查的 URL（URL 检查工具）
`/`、`/brands/`、`/brands/lingdongyun/`、`/compatibility/`、`/protocols/vmess/`、`/protocols/vless/`、`/clients/v2rayn/`、`/clients/v2rayng/`、`/pricing/`、`/coupons/`

## 6. 上线后回填数据
- 4–8 周后，从 Bing Webmaster → 搜索效果导出查询数据，回填 `src/data/seo-keyword-map.json` 中的 `Bing Impressions / Bing Clicks / Bing Average Position` 字段，并把 `Index Status` 改为实际状态。目前这些字段**有意留空**。
- 关键词优先级 SSS/SS/S/A+/A 是站内规划分级，不是 Bing 的数据。

## 7. 常见问题
- **“已发现但未编入索引”**：新站常见，通常需要等待；可以增加站内链接，或用 IndexNow 重新通知。
- **重复页面**：所有页面都有自引用 canonical，URL 统一带结尾斜杠；如果发现不带斜杠的版本被收录，需要在托管平台加 301 跳转。
