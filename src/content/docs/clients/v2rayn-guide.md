---
title: "V2RayN使用教程：添加订阅、选择节点与系统代理设置"
description: "V2RayN使用教程：从首次运行、添加与更新订阅、选择节点，到系统代理四种选项、路由与 TUN 模式，再到“运行 core 失败”等常见错误的排查。界面名称依据官方 Wiki 整理，示例全部使用占位符。"
h1: "V2RayN使用教程：从导入订阅到开启代理"
path: "/clients/v2rayn/guide/"
section: "clients"
order: 3
navLabel: "V2RayN教程"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2RayN使用教程"
secondaryKeywords: ["v2rayN怎么用", "v2rayN添加订阅", "v2rayN系统代理", "v2rayN TUN模式"]
intent: "informational"
references:
  - title: "v2rayN Wiki · Description of some ui"
    url: "https://github.com/2dust/v2rayN/wiki/Description-of-some-ui"
    note: "剪贴板导入、订阅分组、TUN 设置等界面说明；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Description of system proxy routing"
    url: "https://github.com/2dust/v2rayN/wiki/Description-of-system-proxy-routing"
    note: "系统代理四个选项与路由关系；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Faq"
    url: "https://github.com/2dust/v2rayN/wiki/Faq"
    note: "运行 core 失败、Windows 系统代理只有 HTTP 等问题；核查日期 2026-12-02"
  - title: "v2rayN Wiki · Description of subscription"
    url: "https://github.com/2dust/v2rayN/wiki/Description-of-subscription"
    note: "订阅内容支持的格式"
faq:
  - q: "V2RayN 导入订阅后节点列表是空的，怎么办？"
    a: "先确认订阅地址在浏览器中能正常访问、套餐未到期且流量未用尽，再确认订阅格式是分享链接类而不是 Clash 专用 YAML。官方 Wiki 写明订阅内容不支持自定义配置。仍为空时可尝试切换“通过代理 / 不通过代理”更新。"
  - q: "节点延迟测试正常，浏览器却打不开网页？"
    a: "多半是系统代理没有生效。检查系统代理是否设为“自动配置系统代理”，以及是否有其他代理软件把系统代理改掉了。命令行工具、部分游戏通常不读系统代理，需要单独设置或使用 TUN。"
  - q: "为什么 Windows 系统代理里只有 HTTP，没有 SOCKS？"
    a: "官方 FAQ 解释这是 Windows 本身的限制：系统代理只支持 HTTP 代理，不支持 SOCKS5，并非 V2RayN 设置错误。"
  - q: "开启 TUN 模式需要什么条件？"
    a: "Windows 下 TUN 需要管理员权限，官方 Wiki 提到“开机启动”会以管理员权限运行以便启动 TUN。TUN 问题较复杂，官方 FAQ 建议参考其列出的 issue 与讨论。"
  - q: "可以把 V2RayN 当作游戏加速器吗？"
    a: "官方 FAQ 的回答是：能代理，但不能加速，而且可能需要调整路由，建议使用专业的游戏加速器。"
---

## 开始之前

这篇 V2RayN使用教程假设你已经从官方 Releases 下载并解压了与系统匹配的安装包（选择方法见 [V2RayN 下载](/clients/v2rayn/download/)），并且手里有一份服务商提供的订阅地址或分享链接。V2RayN 本身的定位与内核说明请看 [V2RayN 客户端介绍](/clients/v2rayn/)。

V2RayN 版本迭代快，不同版本、不同界面（WPF 与 Avalonia）的菜单位置可能略有差异。下文中带引号的名称来自官方 Wiki，其余操作以描述动作为主，找不到时可在主界面菜单里按关键词查找。

## 第一步：首次运行

- **Windows**：解压后运行目录里的 `v2rayN.exe`。官方 FAQ 建议放在纯英文、无空格、无需额外权限的目录，例如 `D:\Apps\v2rayN\`。
- **macOS**：从 dmg 安装后若提示“已损坏”，按官方 Wiki 在终端执行 `xattr -cr /Applications/v2rayN.app`。
- **Linux**：deb / rpm 安装后从应用菜单启动；zip 版执行 `chmod +x v2rayN` 后运行 `./v2rayN`，不要用 root 运行。

首次打开后主界面一般分为三块：上方菜单、中间“配置文件列表”（节点列表）、下方“信息”区（运行日志）。

## 第二步：添加订阅

V2RayN 用“订阅分组”管理订阅。在订阅相关菜单中新增一个分组，按官方 Wiki 的说明填写：

- **别名（备注）**：自己起一个便于识别的名字。
- **“可选地址”**：粘贴订阅地址，每个地址会生成一个独立分组。
- **“更多地址”**：如需合并多个同类型订阅，用英文逗号分隔。
- **“别名正则过滤”**：可选，只保留名称匹配的节点。
- **“User Agent”**：一般保持默认（`v2rayN/版本号`）。

订阅地址只在本机填写，下面仅为占位示例：

```text
https://example.com/api/subscribe?token=<your-token>
```

如果服务商给的是单条分享链接，可以复制后在主界面按 Ctrl+V，对应官方 Wiki 中的“从剪贴板导入分享链接 (Ctrl+V)”。分享链接的结构如下（占位符）：

```text
vless://<your-uuid>@example.com:443?security=tls&type=ws#<备注>
```

订阅里出现什么格式，取决于服务商。格式区别见 [订阅格式说明](/subscription/formats/)，导入流程的通用说明见 [订阅导入指南](/guides/import/)。

## 第三步：更新订阅

添加分组后，需要执行一次“更新订阅”才会拉取节点。官方 Wiki 提到更新可以“不通过代理或通过代理”进行：首次使用时尚无可用节点，选择不通过代理；如果订阅地址直连无法访问，可在已有可用节点后改为通过代理更新。更新完成后，旧的延迟和测速数据会被清空。

建议定期更新：服务商调整节点后，旧配置会逐渐失效。

## 第四步：选择节点

1. 在“配置文件列表”中全选节点，执行延迟测试（真连接测试更接近实际可用性）。
2. 选择延迟正常的节点，设为活动服务器（通常是双击或回车）。
3. 列表支持点击表头排序，也可在筛选框中模糊搜索地区名称。

延迟数字只代表本机此刻到节点的握手耗时，不代表速度或稳定性。

## 第五步：系统代理与路由

官方 Wiki 对系统代理给出四个选项：

| 选项 | 作用 |
| --- | --- |
| “清除系统代理” | 清空操作系统的代理设置 |
| “自动配置系统代理” | 把系统代理指向 V2RayN 内核，最常用 |
| “不改变系统代理” | 保留其他软件设定的代理 |
| “PAC 模式” | Windows 使用 PAC 脚本，匹配的流量直连，其余交给内核 |

系统代理只决定“哪些流量进入内核”，进入后走代理还是直连由路由规则决定。官方 Wiki 给出的常见组合是：系统代理选“自动配置系统代理”，路由选“绕过大陆”。原理可参考 [系统代理](/protocols/system-proxy/) 与 [GeoIP](/protocols/geoip/)。

## 第六步：需要全局接管时用 TUN

浏览器以外的程序（命令行、部分游戏、不读系统代理的软件）不会走系统代理，这时可以启用 TUN 模式。官方 Wiki 的 TUN 设置包含“协议栈”（system、gvisor、mixed，默认 gvisor，Xray 只支持 gvisor）、MTU 等。Windows 下需要管理员权限。TUN 的原理与注意事项见 [TUN 模式指南](/guides/tun/)。

## 常见错误速查

- **“运行 core 失败”**：官方 FAQ 归因于配置错误、内核已不再支持该配置或本地端口被占用。可把日志等级设为 Debug 查看原因，详见 [内核故障排查](/troubleshooting/core/)。
- **订阅更新失败或为空**：见 [订阅问题排查](/troubleshooting/subscription/)。
- **能测延迟但打不开网页**：见 [系统代理问题](/troubleshooting/system-proxy/)。
- **超时或 TLS 握手错误**：见 [连接超时](/troubleshooting/timeout/) 与 [TLS 错误](/troubleshooting/tls/)。
- **网页能开但部分网站解析异常**：见 [DNS 问题](/troubleshooting/dns/)。

向服务商或社区求助时，附上系统版本、V2RayN 版本和日志片段，但务必遮挡订阅地址、UUID 与服务器域名。按以上六步走完，V2RayN使用教程中的基础配置就完成了。
