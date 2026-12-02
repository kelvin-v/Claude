# Shadowrocket 默认直连配置（2026-12-02）

## 使用方法
1. 保留原配置作为回滚。在小火箭「配置」中下载并选用新主配置：https://raw.githubusercontent.com/kelvin-v/Claude/main/Shadowrocket_Default_Direct.conf
2. 更新原有 Claude 专项模块与国内直连极速版模块（新名称为 AI / Google / X / GitHub 专项代理、专项分流补充）；订阅 URL 不变。
3. 保留 Claude DNS Overlay；IPv6 Leak Guard 按需启用，番茄高级净化默认关闭。首页使用「配置」路由模式，保留原节点及 TAILSCALE 策略。
4. 确认使用新主配置后再更新两个模块；若仍使用旧 Johnshall 黑名单配置，旧宽泛代理规则仍然存在。

## 分工
- 主配置：Johnshall 纯广告规则、5 条剩余 GFW 直连例外、MetaCubeX GFW 精简域名集、25 条去重的原主配置代理 IP 规则及唯一 FINAL,DIRECT。保留原 General、URL Rewrite 和 MITM 内容；不包含节点信息。
- AI 专项模块：126 条明确服务域名/IP 代理规则，保留 OpenAI、Anthropic、Google、X、GitHub 及既有国际版字节等服务；删除宽泛关键词及全站公共依赖代理，保留必要精确端点。独立使用这些公共服务时不再强制经过此模块。
- 专项分流补充：28 条规则，2 条 Tailscale、26 条番茄广告拦截；保留原 TUN 旁路参数，无 FINAL。
- 双 DNS 与可选 IPv6 模块不改。

## 更新及验证
- 广告来源：https://johnshall.github.io/Shadowrocket-ADBlock-Rules-Forever/sr_ad_only.conf（由上游维护）
- GFW 来源：https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gfw.list（2026-12-02 快照，排除既有国内覆盖冲突及 .cn；保留明确 AI 专项代理）
- OpenAI 官方网络说明：https://help.openai.com/en/articles/9247338-network-recommendations-for-chatgpt-errors-on-web-and-apps
- 静态模拟：两种自有模块顺序下，81 个指定域名均符合预期；未发现两模块间完全重复规则。未在 iPhone 实机测试，第三方额外模块及实际合并顺序尚未核实。
- GFW 由仓库维护，后续更新应保留默认直连、精确代理及必要的冲突例外；不要重新加入宽泛域名关键词或大型国内直连列表。
- 与旧黑名单相比，移除了大量旧代理匹配；部分原先代理的网站会改为直连。若确实需要代理但未命中，依据实际域名增加精确规则。广告源 RULE-SET 的实际加载及命中需在 iPhone 验证。
