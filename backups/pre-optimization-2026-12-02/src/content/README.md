# 内容文件规范（src/content）

所有正文为 Markdown，页面通过 `import.meta.glob` 在构建期渲染为静态 HTML。

## 通用写作约束（必须遵守）

1. 简体中文；正文 1000–1800 个中文字符（技术页面可更长）。原创撰写，**禁止读取或改写** `C:\Users\USERR\Desktop\博客\` 下其他博客项目的任何文件。
2. 品牌事实**只能**来自 `src/data/brands.json`、`src/data/pricing.json`、`src/data/compatibility.json`（来源 MD 核实日期 2026-12-01）。没有的数据写“资料未确认”，不得补编。
3. 兼容性状态语义：`confirmed_supported` 资料明确支持｜`conditional_supported` 特定套餐或条件支持｜`official_client_only` 以官方客户端为主｜`discouraged` 不推荐第三方导入｜`confirmed_unsupported` 明确不支持｜`legacy_only` 仅老用户｜`unconfirmed` 尚无充分资料。当前 20 家中**没有任何品牌**为 `confirmed_supported`。
4. 禁止的推断：支持 Clash ≠ 支持 V2Ray；提供第三方订阅 ≠ 支持 v2rayN；支持 VLESS ≠ 支持所有 V2Ray 客户端；使用官方客户端 ≠ 不使用 V2Ray 相关协议；不能凭品牌名（如“唯兔云/V2云”）判断协议。
5. 价格均为“历史公开档案记录价”，不是 2027 实时价。年付折月必须注明“一次付清，非月付”。大佬云 ¥15、唯兔云 ¥14.9 是历史限时价。星岛梦优惠码 nmw888 折扣比例未确认，不得写 8 折。
6. 不写“亲测/本站实测/我们测试了”。引用第三方测试须写明来源、日期和局限；延迟不能换算成带宽。
7. 不虚构软件版本号、下载链接、协议性能/安全结论。下载只指向官方 GitHub 仓库或官方应用商店页面。若写版本号，必须是你本次从官方 Releases 页实际核对到的，并注明“核查日期 2026-12-02”；无法核对就写“以官方 Releases 页为准”。
8. 不出现真实 UUID、订阅链接、Token、IP、账号密码；配置示例用占位符（如 `<your-uuid>`）并放在代码块内。
9. 不在正文放推广链接；品牌提及请内链到 `/brands/<slug>/`。所有内链以 `/` 结尾。
10. 正文从 `##` 开始（H1 由模板输出），层级 H2 → H3，不跳级。不要堆砌关键词。
11. 本站不是 V2Ray / V2Fly / Project X 官方网站，不得暗示官方关系。

## 站内 URL（可用于内链）

- 品牌：/brands/lingdongyun/ twilight breezenet flycat dalaoyun flyv wavenet invisible laddercloud worryfree firefly globalcloud civet flashleap kuajie sogo v2yun u1s1 lightspeed stardream
- 协议：/protocols/ v2ray vmess vless shadowsocks trojan websocket tls tcp-udp v2ray-vs-xray vmess-vs-vless
- 客户端：/clients/ v2rayn v2rayng windows macos android ios linux clash shadowrocket selection
- 其他：/compatibility/ /compatibility/vmess/ /compatibility/vless/ /subscriptions/ /pricing/ /pricing/monthly/ /pricing/yearly/ /coupons/ /compare/ /ranking/ /guides/beginner/ /guides/network/ /guides/budget/ /guides/security/ /guides/2027/ /tools/ /tools/budget/ /tools/traffic/ /tools/client-match/ /tools/protocol-check/ /articles/ /faq/ /methodology/ /disclosure/

## Frontmatter

### articles（src/content/articles/<slug>.md → /articles/<slug>/）
```yaml
---
title: "页面 <title>，不含站名，28–40 字"
description: "70–150 字 meta description，独立撰写"
h1: "页面 H1"
slug: "same-as-filename"
num: 1                  # 文章编号 1–40
group: "A"              # A V2Ray核心专题 | B 品牌专题 | C 客户端技术 | D 网络与消费研究
published: "2026-12-02"
updated: "2026-12-02"
relatedBrands: ["lingdongyun"]      # 可为空数组
relatedLinks: ["/protocols/vmess/"] # 2–6 个站内链接
keywords: ["主要关键词", "次要关键词"]
sources:
  - title: "来源名"
    url: "https://..."
faq:                    # 2–4 条
  - q: "问题？"
    a: "回答。"
---
```

### protocols / clients / guides（src/content/<type>/<slug>.md）
```yaml
---
title: "..."
description: "..."
h1: "..."
slug: "vmess"
order: 2
navLabel: "VMess 协议"      # 侧边导航短名
checkedDate: "2026-12-02"
updated: "2026-12-02"
keywords: ["..."]
references:
  - title: "V2Fly 文档 · VMess"
    url: "https://www.v2fly.org/..."
    note: "可选：版本或核查说明"
faq:
  - q: "..."
    a: "..."
---
```
