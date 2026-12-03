# INDEXNOW_GUIDE · IndexNow 使用指南

> 状态：**尚未实际提交**。本项目只运行过预演（dry-run）。站点上线并能公开访问之前，不要提交。

## 已配置
- 密钥：`92624f3839b9201ad33a3e829397c0ec`
- 密钥文件：`public/92624f3839b9201ad33a3e829397c0ec.txt`（内容是密钥本身），构建后位于 `https://v2rayjichang.blog/92624f3839b9201ad33a3e829397c0ec.txt`
- 配置：`indexnow.config.json`（host、key、keyLocation、endpoint `https://api.indexnow.org/indexnow`）
- SEO 审查会检查密钥文件是否已发布、内容是否一致。

## 提交策略：只提交真正变化的 URL
`scripts/indexnow.mjs` 对每个可索引页面的 `<main>` 内容计算 SHA-256，并与 `reports/indexnow-state.json` 比较：
- 新增页面、内容变化的页面：提交
- 已删除的页面：提交（通知搜索引擎重新抓取，返回 404）
- 未变化的页面：不提交（不做“全站每日提交”）
- `noindex` 页面和 404 页面：从不提交

页头、页脚等全站共享部分的变化不计入（只比较 `<main>`），避免一次改版导致全站重新提交。

## 操作步骤
1. 部署上线后，先在浏览器打开密钥文件 URL，确认能访问且内容正确。
2. 预演，查看将要提交的 URL：
   ```powershell
   npm run build
   npm run indexnow
   ```
3. 确认无误后正式提交：
   ```powershell
   npm run indexnow -- --submit
   ```
4. 查看返回结果：`reports/indexnow-log.json` 会记录时间、HTTP 状态和 URL 数量。只有返回 200 或 202 时才会更新状态文件；失败时下次会重新提交同一批 URL。

## 返回码含义
| 状态 | 含义 | 处理 |
|---|---|---|
| 200 / 202 | 已接收 | 无需处理（“接收”不等于“收录”） |
| 400 | 请求格式错误 | 检查配置文件 |
| 403 | 密钥无效 | 确认密钥文件可访问且内容一致 |
| 422 | URL 与 host 不匹配 | 确认 host 是 `v2rayjichang.blog`，不带 www |
| 429 | 频率过高 | 降低提交频率 |

## 注意
- 首次提交会包含全部 113 个可索引 URL，这是正常的；之后只会提交变化的 URL。
- IndexNow 只是通知搜索引擎来抓取，不保证收录或排名。
- 不要把同一个密钥用在其他站点。
