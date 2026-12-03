---
title: "V2Ray Android 下载：v2rayNG 与 v2flyNG APK"
description: "V2Ray Android 下载指南：v2rayNG 与 v2flyNG 的维护者、内核、APK 架构、许可证、PGP 签名校验与常见安装问题，只使用官方 GitHub Releases，核查日期 2026-12-02。"
h1: "V2Ray Android 客户端下载与 APK 选择"
path: "/download/android/"
section: "download"
order: 2
navLabel: "Android"
checkedDate: "2026-12-02"
updated: "2026-12-02"
primaryKeyword: "V2Ray Android"
secondaryKeywords: ["v2rayNG下载", "v2flyNG", "安卓V2Ray APK", "v2rayNG arm64-v8a"]
intent: "transactional"
references:
  - title: "2dust/v2rayNG · GitHub README"
    url: "https://github.com/2dust/v2rayNG"
    note: "支持 Xray core 与 v2fly core、GPG 签名说明；核查日期 2026-12-02"
  - title: "v2rayNG Wiki · Release files introduction for Android"
    url: "https://github.com/2dust/v2rayNG/wiki/Release-files-introduction-for-Android"
    note: "各 APK 架构与 F-Droid 构建的区别"
  - title: "2dust/v2flyNG · GitHub"
    url: "https://github.com/2dust/v2flyNG"
    note: "v2fly core 的 Android 客户端，源码来自 v2rayNG"
  - title: "Android Developers · VpnService"
    url: "https://developer.android.com/reference/android/net/VpnService"
faq:
  - q: "v2rayNG 和 v2flyNG 是什么关系？"
    a: "两者都由 2dust 维护。v2flyNG 的 README 说明它的源码直接复制自 v2rayNG，只修改了包名和部分资源，内核限定为 v2fly core；v2rayNG 同时支持 Xray core 与 v2fly core。"
  - q: "不知道手机是什么架构，该下载哪个 APK？"
    a: "官方 Wiki 建议：多数现代手机选 arm64-v8a；装不上再试 armeabi-v7a；不确定就选 universal，体积约为单架构包的两倍。模拟器选 x86_64 或 universal。"
  - q: "带 fdroid 字样的 APK 有什么不同？"
    a: "Wiki 说明 fdroid 构建遵循 F-Droid 规则，区别只是包名不同，适用于部分特殊系统设备。因为包名不同，它会与普通版并存，而不是覆盖升级。"
  - q: "Google Play 上的同名应用是官方的吗？"
    a: "核查日期 2026-12-02，v2rayNG 的 README 只给出 GitHub Releases 下载入口，没有链接任何应用商店页面，本站因此只推荐 Releases。"
  - q: "安卓上能装 v2rayN 吗？"
    a: "不能。v2rayN 是桌面客户端，README 明确说明移动端请使用 v2rayNG。"
---

## Android 上的 V2Ray 客户端

“V2Ray Android”客户端在安卓上以 APK 形式分发。本页收录同一维护者 2dust 的两个 GitHub 开源项目：**v2rayNG** 和 **v2flyNG**。本页只推荐各自的 GitHub Releases 作为下载入口。v2rayNG 也被 Xray-core 的 README 列为 Android 图形客户端之一，但它与 V2Fly、Project X 没有隶属关系。

## v2rayNG

- **是什么、谁维护**：README 描述为“支持 Xray core 和 v2fly core 的 Android V2Ray 客户端”，维护者 2dust，官方主页为 GitHub 仓库 2dust/v2rayNG。
- **内核与协议**：支持 Xray core 与 v2fly core。README 没有逐项列出协议，仓库主题标签包含 vmess、vless、trojan、shadowsocks、socks5、xtls。
- **架构**：按当前资产文件名，有 `arm64-v8a`、`armeabi-v7a`、`x86`、`x86_64`、`universal` 五种，例如 `v2rayNG_<版本>_arm64-v8a.apk`；另有同样五种架构的 `-fdroid` 构建。
- **系统要求**：README 徽章标注 API 24+，正文没有用文字写出最低 Android 版本。
- **许可证**：GPL-3.0。
- **官方安装说明**：Wiki 的 Release files introduction for Android 页面。

当前稳定版本号与日期见页面顶部的版本卡片（核查日期 2026-12-02）。导入订阅等操作见 [v2rayNG 下载页](/clients/v2rayng/download/) 和 [v2rayNG 使用教程](/clients/v2rayng/guide/)。

## v2flyNG

- **是什么、谁维护**：同为 2dust 维护，仓库描述为“支持 v2fly core 的 Android V2Ray 客户端”。README 说明源码直接复制自 v2rayNG，修改了包名和部分资源。
- **内核与协议**：只使用 v2fly core（即 [V2Fly 内核](/core/v2fly/)），协议能力以 V2Fly 文档为准，例如 VMess、VLESS、Trojan、Shadowsocks、Socks 等出站协议。README 没有单独列出协议。
- **架构**：当前资产为 `v2flyNG_<版本>_arm64-v8a.apk`、`armeabi-v7a`、`x86`、`x86_64` 四种，没有 universal 包，也没有附带 .sig 签名文件。
- **许可证**：GPL-3.0。

v2flyNG 的发布日期明显早于 v2rayNG，选择前请对照版本卡片上的日期判断它是否符合你的需求。只需要 V2Fly 内核、或服务商明确要求 v2fly core 时才考虑它，一般情况选 v2rayNG 即可。

## 下载前的准备

安卓设备型号繁多，下载前先做三项检查：

1. **处理器架构**：近几年的主流手机基本都是 64 位 ARM，对应 arm64-v8a；老旧手机、部分电视盒子可能是 32 位 ARM，对应 armeabi-v7a；电脑上的安卓模拟器多为 x86_64。实在拿不准，就按官方 Wiki 的建议选 universal。
2. **系统版本**：v2rayNG 的 README 徽章标注 API 24+。系统太旧装不上时，不要去找所谓“兼容修改版”，那类文件来源无法追溯。
3. **订阅类型**：确认服务商给的是 V2Ray 系分享链接或订阅文本，而不是只给 Clash 配置，否则装好也无法导入。

### 升级时的注意点

从 GitHub 下载的新版 APK 可以直接覆盖安装，前提是签名一致。普通版与 fdroid 版包名不同，会在手机上并存成两个应用，各自保存一份配置，不要误以为升级失败。如果在升级前导出过配置或备份文件，要记住其中含有订阅信息，只保存在自己的设备上，不要上传到网盘或发到群里。

## 如何校验 APK

v2rayNG 每个 APK 都附带同名 `.sig` 文件，Releases 中还有 `v2rayN-public-key.asc` 公钥，README 公布了公钥指纹。在电脑上执行：

```bash
gpg --import v2rayN-public-key.asc
gpg --verify v2rayNG_<版本>_arm64-v8a.apk.sig v2rayNG_<版本>_arm64-v8a.apk
```

指纹一致且显示 Good signature 后再传到手机安装。Wiki 还建议对照 Release 页面上的 SHA-256 值。v2flyNG 没有签名文件，只能依靠“只从官方 Releases 下载”这一点保证来源。

## 常见安装问题

- **提示“应用未安装”或解析失败**：通常是架构不匹配，改用 armeabi-v7a 或 universal。
- **提示与已安装应用冲突**：签名不同的同名包不能覆盖安装。若之前装过来路不明的版本，先卸载再装官方版。
- **系统安全提示**：安装 GitHub 下载的 APK 需要临时允许浏览器或文件管理器安装外部应用，装完建议关闭该权限。
- **连接时弹出 VPN 授权**：这是 Android VpnService 的系统机制，确认来源是你安装的客户端后再允许；同一时间系统只允许一个 VPN 应用工作。
- **锁屏后断线**：在系统设置中关闭该应用的电池优化。连接、订阅问题分别见 [连接排查](/troubleshooting/connection/) 与 [订阅排查](/troubleshooting/subscription/)。

## Android 上怎么选

1. 先看服务商提供什么：只有官方 App 的，直接用官方 App。例如 [灵动云](/brands/lingdongyun/) 只有破晓、凌霄套餐可联系客服领取第三方订阅配置，其他套餐使用官方客户端；其他品牌请看 [兼容性查询中心](/compatibility/) 公布的核查结果。
2. 拿到 V2Ray 系订阅：选 v2rayNG 的 arm64-v8a 包。
3. 拿到 Clash YAML 订阅：v2rayNG 不是对应客户端，先了解 [Clash 兼容性](/compatibility/clash/)。

不要安装网盘、群聊里流传的“去广告版”“内置节点版”APK，也不要导入来源不明的免费节点，相关风险见 [订阅安全](/security/subscription/)。只要坚持官方 Releases 加签名校验，V2Ray Android 客户端的获取就不会成为安全短板。
