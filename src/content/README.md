# 内容文件规范（src/content）· 2026 优化版

所有正文为 Markdown，构建期渲染为静态 HTML。知识类页面统一放在 `src/content/docs/<分组>/<名称>.md`，URL 由 frontmatter 的 `path` 决定。

## 一、硬性约束（违反任何一条都要返工）

1. 简体中文，原创撰写。**禁止读取、引用或改写** `C:\Users\USERR\Desktop\博客\` 下其他博客项目的任何文件；禁止复制其他网站文章。
2. **年份口径为 2026**。不要写“2027”。需要年份时写“2026 年”，或者不写年份。
3. **前端禁用词**：正文、FAQ、description 中不得出现以下文字：未核实、未知、待核实、待确认、可能支持、疑似支持、暂无资料、历史待核证、未取得可核证资料、据说支持、理论上全部支持。没有证据的事不写，不要用这些词去“占位”。
4. **机场兼容性只能写已核实事实**。目前唯一可以公开的品牌兼容规则是：
   - **灵动云**：破晓（700GB/月）、凌霄（1.5TB/月）可联系客服领取第三方订阅配置；拂风、驭浪等其他套餐使用官方客户端（站长书面确认，2026-12-01）。配置格式在领取时由客服说明。
   - 其他 19 家的协议、第三方客户端、订阅格式**一律不写结论**：既不写“支持”，也不写“不支持”，也不写“不确定”。需要时只说“品牌兼容资料以 [兼容性查询中心](/compatibility/) 公布的核查结果为准”。
   - 不得根据品牌名称、其他博客、推广页或历史资料推断协议支持。
5. 禁止的推断：支持 Clash ≠ 支持 V2Ray；提供第三方订阅 ≠ v2rayN 可导入；出现 VLESS ≠ 所有 V2Ray 客户端可用；官方客户端能连接 ≠ 支持某第三方协议；**文档层面的兼容 ≠ 实际连接测试成功**。
6. 不写“亲测 / 本站实测 / 我们测试了 / 测试通过”。本站没有实际连接测试记录。引用第三方测试须写明来源、日期和局限。不得给出虚构的延迟、速度、在线率、成功率数字。
7. **软件版本与下载**：
   - 只指向官方 GitHub 仓库 / Releases 或官方应用商店页面；禁止网盘、第三方安装包、修改版、破解版。
   - 真实发布数据已抓取在 `src/data/v2ray/client-releases.json`（GitHub API / App Store API，2026-12-02）。正文引用版本号只能取自这个文件或你本次亲自从官方页面读到的内容，并注明“核查日期 2026-12-02”。
   - **下载页、客户端页的正文不要写版本表**：页面会自动显示从该文件读取的版本卡片。正文可以说“当前稳定版见页面顶部版本信息”。
   - 不得编造文件大小、下载量、发布日期、安装包文件名。提到安装包文件名时，只能用 JSON 里 `assets[].name` 中真实存在的名字。
8. 客户端/核心支持哪些协议、传输方式：必须来自该项目官方 README、Wiki、文档或 Release 说明，并在 `references` 里给出链接。读不到就不写。
9. 不出现真实 UUID、订阅链接、Token、IP、账号密码；示例用占位符（`<your-uuid>`、`example.com`），放在代码块里。
10. 正文不放推广链接；提到品牌就内链到 `/brands/<slug>/`。所有站内链接以 `/` 结尾，只能链接到下文“站内 URL”中列出的地址。
11. 正文从 `##` 开始（H1 由模板输出），层级 H2 → H3，不跳级。不堆砌关键词；主关键词自然出现在开头一段、一个 H2 和结尾即可。
12. 本站不是 V2Ray / V2Fly / Project X / 任何客户端的官方网站，不得暗示官方关系。
13. 搜索意图唯一：每个页面只承担自己的主关键词。不要在自己的页面里重写别的页面的主题，改为一两句概括并内链过去。

## 二、百科专题必备结构（v2ray / core / protocols 下的页面）

每篇百科专题必须包含这些 H2（标题措辞可以自然调整，顺序可微调）：
技术定义与所属层级 · 发展背景 · 工作原理 · 主要功能 · 实际应用场景 · 适用客户端与版本要求 · 技术限制 · 安全注意事项 · 与相关技术的比较 · 相关知识（内链列表）。
FAQ **至少 5 条**，`references` 至少 2 条原始技术文档（V2Fly 文档 https://www.v2fly.org/ 、Xray 文档 https://xtls.github.io/ 、项目 GitHub 等）。正文 1500–3000 字。

其他页面（下载、教程、故障排查、对比、指南）：正文 1000–2200 字，FAQ 3–6 条，references ≥ 2。

## 三、Frontmatter（docs）

```yaml
---
title: "页面 <title>，不含站名，24–40 字，含主关键词"
description: "70–150 字，独立撰写，含主关键词"
h1: "页面 H1（包含主关键词，不与其他页面重复）"
path: "/core/xray/"            # 页面 URL，必须与分配给你的完全一致
section: "v2ray"               # 分组：v2ray | protocols | compare | clients | download | compatibility | guides | troubleshooting | security | subscription | misc
order: 1                        # 分组内排序
navLabel: "Xray Core"          # 侧边导航短名（≤ 10 字）
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "Xray Core"
secondaryKeywords: ["Xray是什么", "Xray-core下载"]
intent: "informational"         # informational | navigational | commercial | transactional
references:
  - title: "Xray 官方文档"
    url: "https://xtls.github.io/"
    note: "可选：核查说明"
faq:
  - q: "问题？"
    a: "明确的回答，说明适用范围与依据。"
---
```

## 四、站内 URL（内链只能用这些）

- 首页与机场：`/` `/airports/` `/airports/budget/` `/airports/dedicated/` `/ranking/` `/brands/<slug>/`（slug：lingdongyun twilight breezenet flycat dalaoyun flyv wavenet invisible laddercloud worryfree firefly globalcloud civet flashleap kuajie sogo v2yun u1s1 lightspeed stardream）
- V2Ray 百科：`/v2ray/` `/v2ray/history/` `/v2ray/project-v/` `/v2ray/vpn/` `/core/v2ray/` `/core/v2fly/` `/core/xray/` `/nodes/` `/github/`
- 协议百科：`/protocols/` 及 `/protocols/<x>/`：vmess vless trojan shadowsocks reality xtls-vision tcp-udp websocket grpc xhttp tls dns geoip geosite system-proxy
- 对比：`/compare/`（品牌比较工具） `/compare/vmess-vless/` `/compare/v2ray-xray/` `/compare/v2ray-clash/`
- 客户端：`/clients/` `/clients/v2rayn/` `/clients/v2rayn/download/` `/clients/v2rayn/guide/` `/clients/v2rayng/` `/clients/v2rayng/download/` `/clients/v2rayng/guide/` `/clients/shadowrocket/`
- 下载中心：`/download/` `/download/windows/` `/download/android/` `/download/ios/` `/download/macos/` `/download/linux/` `/download/router/`
- 兼容性：`/compatibility/` `/compatibility/matrix/` `/compatibility/clash/` `/compatibility/sing-box/` `/compatibility/mihomo/`
- 订阅与安全：`/subscription/` `/subscription/formats/` `/security/` `/security/nodes/` `/security/subscription/`
- 指南：`/guides/` `/guides/beginner/` `/guides/network/` `/guides/budget/` `/guides/choose-airport/` `/guides/purchase/` `/guides/import/` `/guides/tun/`
- 故障排查：`/troubleshooting/` `/troubleshooting/connection/` `/troubleshooting/subscription/` `/troubleshooting/timeout/` `/troubleshooting/core/` `/troubleshooting/tls/` `/troubleshooting/dns/` `/troubleshooting/system-proxy/`
- 价格：`/pricing/` `/pricing/monthly/` `/pricing/annual/` `/pricing/pay-as-you-go/` `/pricing/value/` `/deals/`
- 工具：`/tools/` `/tools/client-matcher/` `/tools/protocol-identifier/` `/tools/format-checker/` `/tools/traffic-calculator/` `/tools/pricing-calculator/` `/tools/permission-lookup/` `/tools/client-versions/` `/tools/protocol-checker/`
- 其他：`/speedtest/` `/articles/` `/faq/` `/methodology/` `/disclosure/` `/about/` `/updates/`

## 五、文章（src/content/articles/<slug>.md → /articles/<slug>/）

frontmatter 同旧版：title、description、h1、slug、num、group、published、updated、relatedBrands、relatedLinks、keywords、sources、faq。同样适用第一节全部约束。
