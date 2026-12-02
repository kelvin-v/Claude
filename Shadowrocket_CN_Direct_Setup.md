# Shadowrocket 默认直连配置（2026-12-02）

## 使用方法
1. 保留原配置作为回滚。在小火箭「配置」中下载或更新主配置：https://raw.githubusercontent.com/kelvin-v/Claude/main/Shadowrocket_Default_Direct.conf
2. 更新原有模块（订阅 URL 不变）：
   - AI / Google / X / GitHub 专项代理：`Claude_All_Services_Shadowrocket_v3.sgmodule`
   - 专项分流补充（Tailscale / 番茄去广告）：`Shadowrocket_CN_Direct_Fast_20261013.sgmodule`
3. 保留 `Claude_DNS_Overlay.sgmodule`（防 DNS 泄露与国内外分流 DNS）；`Claude_IPv6_Leak_Guard.sgmodule` 按需启用（注意其 `IP-CIDR6,::/0,REJECT` 无 `no-resolve`，启用后会触发提前 DNS 解析）；番茄高级净化默认关闭。
4. 首页使用「配置」路由模式，保留原节点及 `TAILSCALE` 策略。

## 分工与 2026-12-02 修复要点
- **主配置（`Shadowrocket_Default_Direct.conf`）**：
  - 广告拦截改用纯域名 `DOMAIN-SET`（`anti-ad-surge2.txt`，0 条 IP-CIDR），解决原 `sr_ad_only.conf` 内含 128 条无 `no-resolve` IP-CIDR 导致国内域名提前走代理 DNS 的问题，并避免 3 列 `.conf` 作为 `RULE-SET` 的格式兼容风险。
  - 保留 3 条与 GFW `akamaihd.net` 重叠的非广告直连下载例外（移除原 2 条新浪广告域名直连例外）。
  - 保留 MetaCubeX GFW 精简域名集（`Shadowrocket_GFW.list`，4,445 条）。
  - 修正 21 条去重后的海外服务 IP 规则：统一策略名为大写 `PROXY`、将 5 条 IPv6 段修正为 `IP-CIDR6`、全部补齐 `,no-resolve`，确保国内流量直达 `FINAL,DIRECT` 并由 `direct-dns-server`（国内加密 DoH）解析，不再绕代理查 DNS。
  - 从 `bypass-tun` 移除 `100.64.0.0/10` 避免与 Tailscale 冲突；从 `[MITM]` 移除无配套重写规则的 `*.googlevideo.com`。
- **AI / 海外核心专项模块（`Claude_All_Services_Shadowrocket_v3.sgmodule`）**：
  - 149 条精确海外核心规则（含 Amazon / AWS）（Anthropic/Claude、OpenAI/ChatGPT、Google/YouTube/Gemini、X/Twitter/Grok、GitHub/Copilot、Cursor/Perplexity/Poe/HuggingFace/Notion、国际版 TikTok/CapCut/BytePlus 等），移除 4 条被同文件后缀覆盖的冗余精确域名；全部 IP/ASN 规则带 `no-resolve`。
  - 因模块优先级高于主配置，Claude / ChatGPT 依赖的 `statsigapi.net`、`featuregates.org` 等端点不会被主配置的 `anti-AD` 误杀。
- **专项分流补充（`Shadowrocket_CN_Direct_Fast_20261013.sgmodule`）**：
  - 2 条 Tailscale 规则 + 26 条番茄/穿山甲定向广告拦截；无 `FINAL`。
- **双 DNS 模块（`Claude_DNS_Overlay.sgmodule`）**：
  - 代理流量与未知查询走代理加密 DoH（`dns.google#proxy`、`cloudflare-dns.com#proxy`），直连流量走国内加密 DoH（`dns.alidns.com`、`doh.pub`），节点自举走 `tls://223.5.5.5`，关闭系统回退与直连回退代理。

## 规则来源
- 广告拦截（纯域名）：https://raw.githubusercontent.com/privacy-protection-tools/anti-AD/master/anti-ad-surge2.txt
- GFW 列表快照：https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gfw.list（2026-12-02 精简快照，排除国内重叠及 `.cn`）
- OpenAI 官方网络说明：https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps
