# Windows 11 FlClash — 国内外精准分流 + 防泄露双路径 DNS + 广告拦截

更新：2026-12-02（同步 iOS 核心代理规则、补齐 GFW 与 anti-AD 规则集、修复 DNS 自指与末尾 GEOIP 绕路；仍沿用原 JS URL）

## 结论

iOS Shadowrocket 的 `.sgmodule` **不能直接导入** FlClash；Mihomo 使用独立的 YAML/JS 配置。为避免重新录入现有节点，采用 **一份 FlClash 覆写脚本** + 自动引用的 6 个规则集，不上传或修改节点凭证。

## 可复制的唯一导入 URL

https://raw.githubusercontent.com/kelvin-v/Claude/main/FlClash_CN_SplitDNS_Override_20261013.js

此文件是 **覆写脚本，不是 Clash 配置文件，不能用「配置 → + → URL 新增订阅」方式导入**。

脚本自动拉取的规则集（无需手动添加）：

- **核心海外服务（与 iOS v3 1:1 同步，149 条，含 Amazon / AWS）**：https://raw.githubusercontent.com/kelvin-v/Claude/main/FlClash_Claude_Existing_Rules_20261013.yaml
- **纯域名广告拦截（anti-AD，约 10 万条，0 条 IP-CIDR）**：https://raw.githubusercontent.com/privacy-protection-tools/anti-AD/master/anti-ad-clash.yaml
- **GFW 海外代理库（MetaCubeX MRS）**：https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gfw.mrs
- **国内定制域名库（4,005 条，已修正 `origin-a.akamaihd.ne` 拼写）**：https://raw.githubusercontent.com/kelvin-v/Claude/main/FlClash_CN_Custom_Domains_20261013.yaml
- **广覆盖国内域名库（MetaCubeX MRS）**：https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs
- **中国大陆 IP CIDR 规则库（MetaCubeX MRS）**：https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs

## Windows 11 导入 / 更新步骤

1. 先在 FlClash 中**备份配置**，确认原订阅与节点可用。
2. 打开「工具 → 进阶配置 → 脚本」（或「脚本覆写」），使用上方原 `.js` URL 更新覆写脚本快照。
3. 在「配置」中对当前订阅开启**脚本覆写**并选中该脚本。
4. 在「工具 → 进阶配置 → DNS」中**关闭 FlClash 自带的 DNS 覆写**，防止覆盖脚本生成的分流 DNS（保持内核 `dns.enable: true`）。
5. 刷新订阅并在「资源/规则集」中更新 `KELVIN_CLAUDE`、`KELVIN_AD`、`KELVIN_GFW`、`KELVIN_CN_CUSTOM`、`KELVIN_CN_FULL`、`KELVIN_CN_IP`。
6. 验证：
   - 国内：`douyin.com`、`taobao.com`、`weixin.qq.com`、`bilibili.com` 命中 `DIRECT` 且走 AliDNS/DNSPod DoH；
   - 海外：`claude.ai`、`chatgpt.com`、`google.com`、`youtube.com`、`x.com`、`github.com`、`telegram.org`、`wikipedia.org` 命中代理且不向国内 DNS 泄露；
   - 广告：`pangolin-sdk-toutiao.com`、`doubleclick.net`、`eclick.baidu.com` 命中 `REJECT`。

## 2026-12-02 修复与设计要点

- **与 iOS 规则完全对齐**：`FlClash_Claude_Existing_Rules_20261013.yaml` 与 `Claude_All_Services_Shadowrocket_v3.sgmodule` 保持 1:1 同步，补齐 ChatGPT/OpenAI、YouTube、X/Grok、Cursor/Notion/HuggingFace、Anthropic 新域名与 IP，移除旧版 5 条宽泛 `DOMAIN-KEYWORD` 与国内 `bytedance.com/net/org` 误代理。
- **补齐 `KELVIN_GFW` 与 `KELVIN_AD`**：在 `MATCH,DIRECT` 默认直连模式下，海外受限服务由 `KELVIN_CLAUDE` + `KELVIN_GFW` + 21 条 `no-resolve` 海外 IP 段保障代理；广告由 `fanqieBlocked` + `KELVIN_AD`（纯域名）拦截。`KELVIN_CLAUDE` 排在 `KELVIN_AD` 前，避免 `anti-AD` 误伤 Claude/ChatGPT 依赖的 `statsigapi.net` / `featuregates.org`。
- **消除 DNS 泄露与国内绕路**：
  - `nameserver` 改为基于 IP 的代理 DoH（`https://8.8.8.8/dns-query#<代理组>`、`https://1.1.1.1/dns-query#<代理组>`），删除 `nameserver-policy` 中多余的 `dns.google`/`cloudflare-dns.com` 自指规则，避免国内 `default-nameserver` 解析海外 DoH 域名时被污染；
  - `direct-nameserver` 与国内 `nameserver-policy` 走 `dns.alidns.com#DIRECT` / `doh.pub#DIRECT`，`proxy-server-nameserver` 同走国内加密 DoH 做节点自举；
  - 移除末尾紧贴 `MATCH,DIRECT` 的无 `no-resolve` `GEOIP,CN,DIRECT`（并过滤原订阅中的裸 `GEOIP,CN,DIRECT`），消除对未匹配国内域名触发多余代理 DNS 查询的问题。
- **安全边界**：`dns.ipv6=false` 仅控制 Mihomo DNS 解析，Windows 全局 IPv6 与浏览器自带 DoH 需按需单独检查；如需接管全部非 HTTP 进程，请启用 FlClash TUN 模式。
