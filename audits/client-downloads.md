# 客户端下载核查（client-downloads）

> 内部审计文件，由 `scripts/gen-audits.mjs` 生成（2026-12-03），不发布到网站。
> 数据来自 GitHub REST API（repos + releases/latest）与 iTunes Lookup API，抓取时间 2026-12-02T14:59:35.838Z。

## 白名单来源

v2fly/v2ray-core、XTLS/Xray-core、2dust/v2rayN、2dust/v2rayNG、2dust/v2flyNG、v2rayA/v2rayA、MetaCubeX/mihomo、SagerNet/sing-box、clash-verge-rev/clash-verge-rev、vernesong/OpenClash；Shadowrocket、Stash 仅链接 App Store。

| 客户端 | 来源 | 版本 | 发布日期 | 预发布 | 安装包数 | 状态 |
|---|---|---|---|---|---:|---|
| v2ray-core | v2fly/v2ray-core | v5.53.0 | 2026-08-02 | 否 | 67 | 正常 |
| xray-core | XTLS/Xray-core | v26.11.9 | 2026-11-09 | 否 | 64 | 正常 |
| v2rayn | 2dust/v2rayN | 7.25.6 | 2026-10-11 | 否 | 41 | 正常 |
| v2rayng | 2dust/v2rayNG | 2.3.15 | 2026-11-01 | 否 | 21 | 正常 |
| v2flyng | 2dust/v2flyNG | 1.10.31 | 2025-12-12 | 否 | 4 | 正常 |
| v2raya | v2rayA/v2rayA | v2.5.16 | 2026-11-18 | 否 | 112 | 正常 |
| mihomo | MetaCubeX/mihomo | v1.19.34 | 2026-11-11 | 否 | 127 | 正常 |
| sing-box | SagerNet/sing-box | v1.14.7 | 2026-12-01 | 否 | 168 | 正常 |
| clash-verge-rev | clash-verge-rev/clash-verge-rev | v2.5.10 | 2026-11-03 | 否 | 23 | 正常 |
| openclash | vernesong/OpenClash | v0.48.002 | 2026-10-12 | 否 | 2 | 正常 |
| shadowrocket | App Store | 2.2.93 | 2026-10-29 | 否 | 0 | 正常 |
| stash | App Store | 5.0.0 | 2026-11-14 | 否 | 0 | 正常 |

## 规则执行

- 不托管安装包；下载按钮只指向官方 Releases / App Store。
- 不把预发布版当作稳定版；接口失败时沿用上次数据并标记，不使用估算数据。
- 文件大小、文件名、日期全部来自接口返回值，未手工填写。

## 官方说明与发布文件不一致（页面已如实说明）

- Clash Verge Rev：README 写支持 Windows x86，当前发布只有 x64 与 arm64；macOS 最低版本 README 写 11+，安装文档写 12+。
- v2rayN：README 列出 Linux x86 与 ppc64le，当前发布没有；README 要求 glibc 2.39，Wiki 写 Debian 12+。
- v2rayA：README 让 OpenWrt 用户手动安装 mips 二进制，当前发布没有 mips 文件；v2raya.org 证书错误，资料只取自 GitHub README。
- mihomo：GitHub 仓库描述（默认分支）与项目无关，前台不展示仓库描述，协议资料取自 wiki.metacubex.one。
- sing-box 许可证由 GitHub API 返回 "Other"。
