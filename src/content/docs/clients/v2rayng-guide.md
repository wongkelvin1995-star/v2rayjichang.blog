---
title: "V2RayNG使用教程：安卓导入订阅、测速选点与连接设置"
description: "V2RayNG使用教程：安装后如何添加订阅分组、更新订阅、测试并选择节点、开启 VPN 连接，如何使用 Proxy only 模式与路由规则，以及断线、无节点、连不上等常见问题的排查思路。示例均为占位符。"
h1: "V2RayNG使用教程：安卓端从订阅到连接"
path: "/clients/v2rayng/guide/"
section: "clients"
order: 6
navLabel: "V2RayNG教程"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2RayNG使用教程"
secondaryKeywords: ["v2rayNG怎么用", "v2rayNG添加订阅", "v2rayNG更新订阅", "v2rayNG断线"]
intent: "informational"
references:
  - title: "v2rayNG Wiki · Mode"
    url: "https://github.com/2dust/v2rayNG/wiki/Mode"
    note: "VPN 模式与 Proxy only 模式、本地端口 127.0.0.1:10808；核查日期 2026-12-02"
  - title: "2dust/v2rayNG · README"
    url: "https://github.com/2dust/v2rayNG"
    note: "geoip/geosite 文件位置与下载说明；核查日期 2026-12-02"
  - title: "2dust/v2rayNG · Releases"
    url: "https://github.com/2dust/v2rayNG/releases"
    note: "核查时稳定版更新说明提到订阅分组后台任务、TCP ping 测试、订阅自定义 HTTP 头等"
  - title: "Android Developers · VpnService"
    url: "https://developer.android.com/reference/android/net/VpnService"
    note: "系统 VPN 授权与同一时间仅一个 VPN 的机制"
faq:
  - q: "V2RayNG 更新订阅后一个节点都没有？"
    a: "先在浏览器中确认订阅地址能访问、套餐未过期且流量未用完；再确认订阅是分享链接类格式，而不是 Clash 专用 YAML。仍然为空时，把情况连同客户端版本告诉服务商客服，但不要公开订阅地址。"
  - q: "V2RayNG 锁屏一会儿就断开怎么办？"
    a: "通常是系统省电策略结束了后台服务。在系统设置里把 V2RayNG 设为不受电池优化限制、允许后台运行或自启动，并在多任务界面锁定。不同厂商的设置路径不同。"
  - q: "开着 V2RayNG 时，其他 VPN 应用为什么会把它挤掉？"
    a: "Android 同一时间只允许一个应用使用系统 VPN。如需同时使用其他 VPN 类应用，可以考虑官方 Wiki 介绍的 Proxy only 模式，但需要手动配置代理。"
  - q: "规则文件 geoip/geosite 下载失败？"
    a: "README 说明应用内下载获取的是 Loyalsoldier 增强版规则，需要可用的代理才能下载。可以先连上节点再下载，或者手动把 .dat 文件放入 README 指定的目录。"
  - q: "测速显示数字，但网页打不开？"
    a: "测速只说明握手成功或端口可达，不代表完整链路可用。检查是否已真正启动连接、路由规则是否把目标流量设为直连，以及 DNS 设置是否正常。"
---

## 准备工作

这篇 V2RayNG使用教程适用于已经从官方 Releases 安装好 APK 的 Android 用户（选包方法见 [V2RayNG 下载](/clients/v2rayng/download/)）。你还需要一份服务商提供的订阅地址或分享链接。V2RayNG 的内核与两种模式的原理，请看 [V2RayNG 客户端介绍](/clients/v2rayng/)。

V2RayNG 更新较快，核查时的稳定版更新说明提到界面迁移到了 Jetpack Compose，不同版本的按钮位置、图标可能变化。下文以描述操作为主，不同版本按相同思路在菜单中查找即可。

## 第一步：首次打开与授权

1. 打开应用，按系统提示处理权限请求，只授予与连接功能相关的权限。
2. 先不要急着连接，主界面此时没有任何节点。
3. 首次真正连接时，Android 会弹出系统级的 VPN 连接请求，确认请求来自 V2RayNG 后再允许。这是系统 VpnService 机制，每个 VPN 类应用都会经历。

## 第二步：添加订阅

V2RayNG 用“订阅分组”管理订阅。在设置菜单中找到订阅分组管理，新增一个分组：

- **备注**：给分组起个名字，例如服务商名称。
- **地址**：粘贴订阅地址。
- 其余选项保持默认即可。

订阅地址只在手机上填写，示例仅为占位：

```text
https://example.com/api/subscribe?token=<your-token>
```

如果服务商给的是单条分享链接或二维码，可以复制链接后在添加配置的菜单里选择从剪贴板导入，或使用二维码导入。链接结构示例（占位符）：

```text
vmess://<base64-encoded-config>
trojan://<password>@example.com:443#<备注>
```

订阅格式的区别见 [订阅格式说明](/subscription/formats/)，跨客户端的通用导入思路见 [订阅导入指南](/guides/import/)。

## 第三步：更新订阅

添加分组后，回到主界面，在菜单中执行“更新订阅”，节点才会出现。核查时的稳定版更新说明提到，订阅分组可以组合后台任务：更新后自动测试、自动删除无效节点、自动排序；订阅分组还会显示流量、到期时间等信息框。这些功能是否可用取决于你安装的版本。

服务商调整节点后旧配置会失效，建议定期更新。

## 第四步：测试并选择节点

1. 在菜单中对当前分组执行连接测试（真连接或 TCP ping，核查时的版本两种均有）。
2. 按测试结果排序，点选一个结果正常的节点，使其成为当前节点。
3. 点击主界面的连接按钮启动服务，通知栏会显示运行状态。

测试数值只说明此刻能否建立连接，不代表速度或稳定性。

## 第五步：VPN 模式与 Proxy only 模式

官方 Wiki 的 Mode 页面介绍了两种模式：

- **VPN 模式**：默认方式，通过系统 VPN 接管手机流量，开箱即用。
- **Proxy only 模式**：只在本机开启代理端口，Wiki 给出的地址为 `127.0.0.1:10808`，可作为 SOCKS 或 HTTP 代理手动填到支持的应用或 Wi-Fi 代理设置中。优点是不占用系统 VPN、更省电；缺点是需要手动配置，而且 V2RayNG 停止时必须关掉 Wi-Fi 代理，否则会断网。

大多数用户保持 VPN 模式即可。概念对比可参考 [TUN 模式指南](/guides/tun/) 与 [系统代理](/protocols/system-proxy/)。

## 第六步：路由规则

V2RayNG 的分流依赖 geoip、geosite 数据文件。README 说明这些文件位于 `Android/data/com.v2ray.ang/files/assets`（路径因设备而异）；应用内下载的是 Loyalsoldier 增强版规则，需要先能连上代理。常见做法是让国内网站直连、其他流量走代理，原理见 [GeoIP](/protocols/geoip/) 与 [GeoSite](/protocols/geosite/)。

## 常见问题排查

- **导入后没有节点**：见 [订阅问题排查](/troubleshooting/subscription/)。
- **连接后打不开网页**：先换节点测试，再看 [连接失败排查](/troubleshooting/connection/)。
- **超时或握手失败**：见 [连接超时](/troubleshooting/timeout/) 与 [TLS 错误](/troubleshooting/tls/)。
- **部分网站打不开或解析异常**：见 [DNS 问题](/troubleshooting/dns/)。
- **锁屏后断线**：检查电池优化与后台运行权限。

求助时请提供机型、Android 版本、V2RayNG 版本和错误提示，截图前遮挡订阅地址、UUID 与服务器域名。完成以上六步，V2RayNG使用教程的基础配置就全部完成了。
