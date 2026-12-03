# PERFORMANCE_REPORT · 性能报告

> **Lighthouse 未运行**：本机没有安装 Lighthouse。替代方案是 `scripts/perf.mjs`：统计构建产物体积，并用 Playwright 在本机回环地址上读取 Navigation Timing、LCP、CLS。这些数值**不代表真实网络下的线上表现**；上线后建议用 PageSpeed Insights 或 Lighthouse 复测。结果文件：`reports/perf.json`。

## 构建产物
| 类型 | 体积 |
|---|---|
| HTML（115 页合计） | 3.69 MB（未压缩） |
| CSS（1 个文件，全站共用） | 19.9 KB / **5.0 KB gzip** |
| JS（全站共用 `BaseLayout` 脚本） | 4.9 KB / **2.2 KB gzip** |
| JS（工具页按页加载） | 0.4–2.6 KB / 0.3–1.5 KB gzip |
| 图片 | 61 KB（仅 OG 分享图，页面本身不加载位图） |
| 网络字体 | 0（使用系统中文字体栈） |

## 本地加载测量（390×844 视口）
| 页面 | DOMContentLoaded | LCP | CLS | HTML 大小 | 请求数 |
|---|---:|---:|---:|---:|---:|
| `/` | 132 ms | 564 ms | 0 | 148 KB | 4 |
| `/brands/` | 213 ms | 220 ms | 0 | 64 KB | 4 |
| `/brands/lingdongyun/` | 262 ms | 264 ms | 0 | 37 KB | 4 |
| `/compatibility/` | 190 ms | 208 ms | 0 | 55 KB | 4 |
| `/pricing/` | 234 ms | 240 ms | 0 | 33 KB | 4 |
| `/articles/v2ray-jichang-2027-checklist/` | 27 ms | 240 ms | 0 | 23 KB | 4 |
| `/tools/budget/` | 154 ms | 164 ms | 0 | 75 KB | 7 |

## 优化措施
- 纯静态 HTML，首屏内容不依赖 JS。
- 全站只有 1 个 CSS 文件和 1 个小型公共脚本；工具页脚本按页拆分。
- 不加载网络字体、第三方统计或广告脚本。
- 主题初始化脚本内联在 head，避免闪烁（CLS 为 0）。
- 搜索索引 `search-index.json` 只在第一次打开搜索时才加载。
- `public/_headers`：`/_astro/*` 带哈希的资源设置一年 immutable 缓存，sitemap 和搜索索引缓存 1 小时。

## 可继续改进
- 首页 HTML 148 KB（未压缩），因为包含 30 个模块和 20 张品牌卡；gzip 后约为其 1/6。如果线上 LCP 偏高，可以把首页下半部分改为摘要加链接。
- 线上部署时启用 Brotli 压缩（大多数静态托管平台默认开启）。
