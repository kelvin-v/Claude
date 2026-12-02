# Claude — 统一代理规则仓库（Windows / Linux FlClash + iOS Shadowrocket）

架构原则：**节点与规则完全解耦**。私有服务器仅托管纯节点订阅；本公开仓库仅存放纯规则，不含任何节点凭据或私密订阅地址。

## 仓库文件清单（共 8 个在用规则文件）

| 端 | 文件 | 用途 |
|---|---|---|
| **唯一规则源（改这个即可）** | `Claude_All_Services_Shadowrocket_v3.sgmodule` | iOS 小火箭核心代理模块（AI / 开发 / 云 / 科研出版商 / 测 IP）；每次更新会由 GitHub Actions 自动 1:1 就地同步到 FlClash |
| **FlClash（自动同步）** | `FlClash_Claude_Existing_Rules_20261013.yaml` | 与上方 `.sgmodule` 1:1 自动同步，请勿手工编辑 |
| **FlClash** | `FlClash_CN_SplitDNS_Override_20261013.js` | Windows / Linux FlClash 脚本覆写（分流 DNS、防泄露、6 个规则集、默认 `MATCH,DIRECT`、Tailscale 保护） |
| **FlClash** | `FlClash_CN_Custom_Domains_20261013.yaml` | 国内定制直连域名集（与代理规则冲突项会由 Action 自动剔除） |
| **Shadowrocket** | `Shadowrocket_Default_Direct.conf` | iOS 小火箭主配置（纯域名 anti-AD、GFW 代理、21 条 `no-resolve` 海外 IP、`FINAL,DIRECT`） |
| **Shadowrocket** | `Shadowrocket_GFW.list` | 主配置引用的 GFW 代理域名集 |
| **Shadowrocket** | `Claude_DNS_Overlay.sgmodule` | iOS 防泄露分流 DNS 模块 |
| **Shadowrocket** | `Shadowrocket_CN_Direct_Fast_20261013.sgmodule` | iOS Tailscale 专线与 26 条番茄/穿山甲定向拦截 |

## 如何新增代理域名

- **方式 1（手机 / 网页）**：直接编辑 `Claude_All_Services_Shadowrocket_v3.sgmodule`，在末尾加一行域名（写 `example.com` 或 `DOMAIN-SUFFIX,example.com,PROXY` 均可）并提交。GitHub Actions 会自动规范化、去重、1:1 就地覆盖 `FlClash_Claude_Existing_Rules_20261013.yaml`，并自动处理国内直连库与 DNS 冲突。
- **方式 2（Windows 本地一键）**：在 PowerShell 运行 `d:\Codex\Proxy\proxy-add.ps1 example.com`，一步完成推送 GitHub + 刷新 Windows/Linux FlClash 本地缓存。
