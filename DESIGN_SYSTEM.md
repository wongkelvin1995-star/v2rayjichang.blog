# DESIGN_SYSTEM · 设计系统

风格定位：Developer Bento Grid × Network Topology × Technical Docs × Dark Enterprise。不使用二次元元素，也不堆砌霓虹光效。全部样式在 `src/styles/global.css`，用 CSS 变量实现主题。

## 颜色

| 变量 | 暗色（默认） | 浅色 | 用途 |
|---|---|---|---|
| `--bg` | `#0B1423` | `#F5F8FC` | 页面背景（午夜蓝） |
| `--bg-2` | `#101D30` | `#EAF0F7` | 分区背景、代码底 |
| `--card` | `#142338` | `#FFFFFF` | 卡片 |
| `--blue` | `#2563EB` | `#1D4ED8` | 主按钮、链接 |
| `--teal` | `#44CCBD` | `#0F8F82` | 技术强调、数字、眉标 |
| `--violet` | `#8B7CF6` | `#6D5BD8` | 次强调 |
| `--text` / `--text-2` | `#F1F5F9` / `#A8B8CB` | `#0F1B2D` / `#475A70` | 正文 / 次要文字 |
| `--line` | `#263D54` | `#D3DEEA` | 边框 |
| `--ok` `--warn` `--no` `--unk` | 绿 / 琥珀 / 红 / 灰蓝 | 对应深色版 | 兼容状态 |

主题规则：默认暗色；系统偏好浅色时显示浅色；用户手动切换后写入 `v2j-theme`，优先级最高。主题初始化脚本内联在 `<head>`，避免闪烁。

## 兼容状态徽章
| 状态 | 色调 | 文案 |
|---|---|---|
| confirmed_supported | ok | 资料明确支持 |
| conditional_supported | warn | 特定套餐或条件支持 |
| official_client_only | blue | 以官方客户端为主 |
| discouraged | warn | 不建议 |
| confirmed_unsupported | no | 资料明确不支持 |
| legacy_only | unk | 仅旧版 |
| unconfirmed | unk | 尚无充分资料确认 |

徽章同时使用图形符号和文字，不只依赖颜色区分（照顾色觉障碍用户）。

## 字体
- 正文：`"Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Source Han Sans SC", "WenQuanYi Micro Hei", system-ui`。不加载网络字体。
- 等宽：`"JetBrains Mono", SFMono-Regular, Consolas`，用于优惠码、数字、眉标。
- 字号：正文 16–17px，行高 1.78；H1 `clamp(28px … 48px)`、H2 `clamp(22px … 30px)`、H3 `clamp(18px … 22px)`。
- 中文排版：`line-break: strict`、`overflow-wrap: anywhere`，防止长 URL 和长英文撑破布局。

## 布局
- 容器：`--maxw: 1240px`，两侧至少 16px。
- Bento 网格：12 列；`.b-3/.b-4/.b-6/.b-8`，在 720px 和 1024px 两个断点切换跨度。
- 品牌卡网格：≥1180px 4 列 → 900–1180px 3 列 → 560–900px 2 列 → <560px 1 列（对应规格中的“4 / 2–3 / 1–2 列”）。
- 文档页：左侧目录 + 正文 + 右侧 TOC；≤1180px 隐藏右侧 TOC；≤860px 单列，左侧目录折叠。
- 表格：外包 `.table-wrap` 横向滚动，首列 sticky，不撑破页面。
- 页头：≤1100px 显示汉堡菜单；≤380px 缩小 Logo 和图标按钮（修复 320px 宽度下溢出 6px 的问题）。

## 组件清单
品牌情报卡 `V2RayBrandIntelligenceCard`、灵动云旗舰卡 `LingdongyunFlagship`、兼容矩阵 `ProtocolCompatibilityMatrix`（可按字段/状态/关键字筛选，筛选结果可通过 URL 分享）、价格表 `PriceTable`、可排序表 `SortableTable`、FAQ `FaqList`（`<details>`）、拓扑示意图 `TopologyFigure`（标注“概念示意图”）、推广按钮 `RegisterButton`（暂停时显示禁用态）、面包屑、状态徽章、对比栏、全站搜索对话框（快捷键 `/`）、提示条 toast。

## 无障碍
- 跳转链接 `.skip`；`:focus-visible` 2px 描边。
- 菜单按钮有 `aria-expanded`/`aria-controls`；收藏和对比按钮有 `aria-pressed`。
- 支持 `prefers-reduced-motion`；打印样式会隐藏页头、页脚和工具栏。
- Logo 使用品牌首字母单字徽标：没有获得授权的品牌 Logo，因此不使用官方 Logo。
