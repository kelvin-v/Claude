// FlClash / Mihomo script override (updated 2026-12-02).
// Apply to an EXISTING subscription (including pure-node subscriptions) using Script Override.
// Retains existing proxy nodes, groups, and TUN state. Requires FlClash DNS Override disabled.
function main(config) {
  if (!config || typeof config !== "object") return config;
  const groups = Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [];
  const proxies = Array.isArray(config.proxies) ? config.proxies : [];
  const providerNames = Object.keys(config["proxy-providers"] || {});
  const groupNames = groups.map(g => g && g.name).filter(Boolean);
  const preferred = ["PROXY", "Proxy", "proxy", "代理", "代理选择", "节点选择", "🚀 节点选择", "🚀 代理选择", "🚀 手动切换", "🚀 节点切换", "GLOBAL", "GLOBAL-SELECT", "🌐 全球加速", "国外流量", "国外代理"];
  let target = preferred.find(s => groupNames.includes(s));
  if (!target) {
    const ranked = groups.find(g => g && ["select", "url-test", "fallback", "load-balance"].includes(g.type) &&
      ((g.proxies && g.proxies.length) || (g.use && g.use.length)) &&
      !/直连|国内|广告|拦截|reject|direct|block/i.test(g.name));
    target = ranked && ranked.name;
  }
  if (!target && groups.length) {
    const first = groups.find(g => g && g.name && !/直连|国内|广告|拦截|reject|direct|block/i.test(g.name));
    target = first && first.name;
  }
  if (!target && (proxies.length || providerNames.length)) {
    target = "KELVIN-Proxy";
    config["proxy-groups"] = groups.concat([{
      name: target, type: "select", proxies: proxies.map(p => p.name).filter(Boolean),
      ...(providerNames.length ? { use: providerNames } : {})
    }]);
  }
  // Never replace an existing working configuration with an unusable proxy policy.
  if (!target) return config;

  // Split DNS without self-reference or plaintext overseas DNS bootstrap poisoning:
  // - Domestic/DIRECT queries use encrypted AliDNS/DNSPod DoH over DIRECT.
  // - Overseas/proxied queries use IP-based Google/Cloudflare DoH over the selected proxy.
  const cnDNS = ["https://dns.alidns.com/dns-query#DIRECT", "https://doh.pub/dns-query#DIRECT"];
  const proxyDNS = ["https://8.8.8.8/dns-query#" + target, "https://1.1.1.1/dns-query#" + target];
  const oldDNS = config.dns && typeof config.dns === "object" ? config.dns : {};
  const defaultFakeIpFilter = [
    "+.lan", "+.local", "localhost", "time.windows.com",
    "time.*.com", "ntp.*.com", "+.msftconnecttest.com", "+.msftncsi.com",
    "+.tailscale.com", "+.ts.net"
  ];
  const mergedFakeIpFilter = [...new Set([
    ...(Array.isArray(oldDNS["fake-ip-filter"]) ? oldDNS["fake-ip-filter"] : []),
    ...defaultFakeIpFilter
  ])];
  config.dns = {
    ...oldDNS,
    enable: true,
    listen: oldDNS.listen || "127.0.0.1:1053",
    ipv6: false,
    "enhanced-mode": oldDNS["enhanced-mode"] || "fake-ip",
    "fake-ip-range": oldDNS["fake-ip-range"] || "198.18.0.1/16",
    "fake-ip-filter": mergedFakeIpFilter,
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    "proxy-server-nameserver": cnDNS,
    "direct-nameserver": cnDNS,
    "direct-nameserver-follow-policy": true,
    nameserver: proxyDNS,
    fallback: [],
    "respect-rules": true,
    "nameserver-policy": {
      "+.images-amazon.com": proxyDNS,
      "+.browserleaks.com": proxyDNS,
      "+.bing.com": proxyDNS,
      "+.ssl-images-amazon.com": proxyDNS,
      "+.jstor.org": proxyDNS,
      "+.scopus.com": proxyDNS,
      "+.acm.org": proxyDNS,
      "+.acs.org": proxyDNS,
      "+.bmj.com": proxyDNS,
      "+.ieee.org": proxyDNS,
      "+.jamanetwork.com": proxyDNS,
      "+.nature.com": proxyDNS,
      "+.oup.com": proxyDNS,
      "+.pnas.org": proxyDNS,
      "+.rsc.org": proxyDNS,
      "+.sagepub.com": proxyDNS,
      "+.sciencedirect.com": proxyDNS,
      "+.springer.com": proxyDNS,
      "+.tandfonline.com": proxyDNS,
      "+.wiley.com": proxyDNS,
      "rule-set:KELVIN_CN_CUSTOM,KELVIN_CN_FULL": cnDNS,
      "+.cn": cnDNS,
      "+.lan": ["system"],
      "+.local": ["system"],
      "+.tailscale.com": cnDNS,
      "+.ts.net": ["system"]
    }
  };

  const oldProviders = config["rule-providers"] && typeof config["rule-providers"] === "object" ? config["rule-providers"] : {};
  config["rule-providers"] = {
    ...oldProviders,
    KELVIN_CLAUDE: {
      type: "http", behavior: "classical", format: "yaml", interval: 86400, proxy: target,
      url: "https://raw.githubusercontent.com/kelvin-v/Claude/main/FlClash_Claude_Existing_Rules_20261013.yaml",
      path: "./ruleset/kelvin-claude-20261013.yaml"
    },
    KELVIN_AD: {
      type: "http", behavior: "domain", format: "yaml", interval: 86400, proxy: target,
      url: "https://raw.githubusercontent.com/privacy-protection-tools/anti-AD/master/anti-ad-clash.yaml",
      path: "./ruleset/kelvin-anti-ad.yaml"
    },
    KELVIN_GFW: {
      type: "http", behavior: "domain", format: "mrs", interval: 86400, proxy: target,
      url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gfw.mrs",
      path: "./ruleset/kelvin-gfw.mrs"
    },
    KELVIN_CN_CUSTOM: {
      type: "http", behavior: "domain", format: "yaml", interval: 86400, proxy: target,
      url: "https://raw.githubusercontent.com/kelvin-v/Claude/main/FlClash_CN_Custom_Domains_20261013.yaml",
      path: "./ruleset/kelvin-cn-custom-20261013.yaml"
    },
    KELVIN_CN_FULL: {
      type: "http", behavior: "domain", format: "mrs", interval: 86400, proxy: target,
      url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs",
      path: "./ruleset/kelvin-cn-full.mrs"
    },
    KELVIN_CN_IP: {
      type: "http", behavior: "ipcidr", format: "mrs", interval: 86400, proxy: target,
      url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs",
      path: "./ruleset/kelvin-cn-ip.mrs"
    }
  };

  const oldRules = Array.isArray(config.rules) ? config.rules.filter(x => typeof x === "string") : [];
  // Drop MATCH/FINAL and bare GEOIP,CN,DIRECT (which triggers unnecessary proxy DNS lookups before MATCH,DIRECT).
  const keep = oldRules.filter(r => !/^(MATCH|FINAL),/i.test(r) && !/^GEOIP,CN,DIRECT$/i.test(r.trim()));
  const rejected = keep.filter(r => /,(REJECT|REJECT-DROP)(,|$)/i.test(r));
  const remain = keep.filter(r => !rejected.includes(r));

  // Parity with Shadowrocket CN Direct Fast: keep targeted Fanqie/Pangolin ad hosts blocked.
  const fanqieBlocked = [
    "DOMAIN-SUFFIX,pangolin-sdk-toutiao.com,REJECT",
    "DOMAIN-SUFFIX,pangolin-sdk-toutiao-b.com,REJECT",
    "DOMAIN-SUFFIX,pangolin-sdk-toutiao1.com,REJECT",
    "DOMAIN-SUFFIX,pangolin-dsp-toutiao.com,REJECT",
    "DOMAIN-SUFFIX,pangolin-dsp-toutiao-b.com,REJECT",
    "DOMAIN-SUFFIX,pglstatp-toutiao.com,REJECT",
    "DOMAIN,ad.zijieapi.com,REJECT",
    "DOMAIN,ad.toutiao.com,REJECT",
    "DOMAIN,pangolin.snssdk.com,REJECT",
    "DOMAIN,pangolin-lf.snssdk.com,REJECT",
    "DOMAIN,pangolin-hl.snssdk.com,REJECT",
    "DOMAIN,pangolin-lq.snssdk.com,REJECT",
    "DOMAIN,pangolin16.isnssdk.com,REJECT",
    "DOMAIN,pangolin16.sgsnssdk.com,REJECT",
    "DOMAIN,ads3-normal.zijieapi.com,REJECT",
    "DOMAIN,ads3-normal-lf.zijieapi.com,REJECT",
    "DOMAIN,ads3-normal-hl.zijieapi.com,REJECT",
    "DOMAIN,ads3-normal-lq.zijieapi.com,REJECT",
    "DOMAIN,ads4-normal.zijieapi.com,REJECT",
    "DOMAIN,ads4-normal-lf.zijieapi.com,REJECT",
    "DOMAIN,ads4-normal-hl.zijieapi.com,REJECT",
    "DOMAIN,ads4-normal-lq.zijieapi.com,REJECT",
    "DOMAIN,ads5-normal.zijieapi.com,REJECT",
    "DOMAIN,ads5-normal-lf.zijieapi.com,REJECT",
    "DOMAIN,ads5-normal-hl.zijieapi.com,REJECT",
    "DOMAIN,ads5-normal-lq.zijieapi.com,REJECT"
  ];

  // IP / DNS leak-test domains routed via proxy so exit & DNS verification works under MATCH,DIRECT.
  const leakTestProxy = [
    "DOMAIN-SUFFIX,dnsleaktest.com," + target,
    "DOMAIN-SUFFIX,browserleaks.com," + target,
    "DOMAIN-SUFFIX,ipleak.net," + target,
    "DOMAIN-SUFFIX,ipinfo.io," + target,
    "DOMAIN-SUFFIX,ipcheck.ing," + target,
    "DOMAIN-SUFFIX,ip.sb," + target,
    "DOMAIN-SUFFIX,ip-api.com," + target,
    "DOMAIN-SUFFIX,whoer.net," + target
  ];

  // Tailscale processes, control plane, and Tailnet CIDR always bypass proxy (highest priority).
  const tailscaleDirect = [
    "PROCESS-NAME,tailscaled.exe,DIRECT",
    "PROCESS-NAME,tailscale-ipn.exe,DIRECT",
    "PROCESS-NAME,tailscaled,DIRECT",
    "DOMAIN-SUFFIX,tailscale.com,DIRECT",
    "DOMAIN-SUFFIX,ts.net,DIRECT",
    "IP-CIDR,100.64.0.0/10,DIRECT,no-resolve"
  ];

  // Self-contained LAN & private IP direct rules (for pure-node subscriptions).
  const lanDirect = [
    "DOMAIN-SUFFIX,lan,DIRECT",
    "DOMAIN-SUFFIX,local,DIRECT",
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",
    "IP-CIDR6,fc00::/7,DIRECT,no-resolve",
    "IP-CIDR6,fe80::/10,DIRECT,no-resolve"
  ];

  // Overseas service IP ranges (Telegram, Google, Twitter, etc.) matching Shadowrocket; all no-resolve.
  const proxyIPs = [
    "IP-CIDR,91.108.56.0/22," + target + ",no-resolve",
    "IP-CIDR,91.108.4.0/22," + target + ",no-resolve",
    "IP-CIDR,91.108.8.0/22," + target + ",no-resolve",
    "IP-CIDR,91.108.16.0/22," + target + ",no-resolve",
    "IP-CIDR,91.108.12.0/22," + target + ",no-resolve",
    "IP-CIDR,149.154.160.0/20," + target + ",no-resolve",
    "IP-CIDR,91.105.192.0/23," + target + ",no-resolve",
    "IP-CIDR,91.108.20.0/22," + target + ",no-resolve",
    "IP-CIDR,185.76.151.0/24," + target + ",no-resolve",
    "IP-CIDR6,2001:b28:f23d::/48," + target + ",no-resolve",
    "IP-CIDR6,2001:b28:f23f::/48," + target + ",no-resolve",
    "IP-CIDR6,2001:67c:4e8::/48," + target + ",no-resolve",
    "IP-CIDR6,2001:b28:f23c::/48," + target + ",no-resolve",
    "IP-CIDR6,2a0a:f280::/32," + target + ",no-resolve",
    "IP-CIDR,18.194.0.0/15," + target + ",no-resolve",
    "IP-CIDR,34.224.0.0/12," + target + ",no-resolve",
    "IP-CIDR,74.125.0.0/16," + target + ",no-resolve",
    "IP-CIDR,85.17.73.31/32," + target + ",no-resolve",
    "IP-CIDR,50.7.31.230/32," + target + ",no-resolve",
    "IP-CIDR,67.198.55.0/24," + target + ",no-resolve",
    "IP-CIDR,109.239.140.0/24," + target + ",no-resolve"
  ];

  // Order rationale:
  // 1. User existing REJECT + Fanqie/Pangolin REJECT.
  // 2. Leak-test domains + KELVIN_CLAUDE (explicit AI/Google/YouTube/X/GitHub/TikTok/Amazon/AWS proxy)
  //    BEFORE KELVIN_AD so anti-AD never blocks statsigapi.net / featuregates.org / sentry / datadog
  //    needed by Claude & ChatGPT, and BEFORE CN sets so overseas services never leak DIRECT.
  // 3. KELVIN_AD (pure-domain anti-AD, zero IP-CIDR -> zero DNS trigger).
  // 4. LAN/private IP bypass + explicit CN direct (.cn, custom 4k domains, MetaCubeX geosite/cn).
  // 5. KELVIN_GFW (MetaCubeX geosite/gfw) + overseas IP ranges (all no-resolve).
  // 6. KELVIN_CN_IP (no-resolve) + remaining subscription rules.
  // 7. MATCH,DIRECT (no bare GEOIP,CN,DIRECT ahead of it, avoiding proxy DNS overhead on domestic traffic).
  const rules = [
    ...tailscaleDirect,
    ...rejected,
    ...fanqieBlocked,
    ...leakTestProxy,
    "RULE-SET,KELVIN_CLAUDE," + target,
    "RULE-SET,KELVIN_AD,REJECT",
    ...lanDirect,
    "DOMAIN-SUFFIX,cn,DIRECT",
    "RULE-SET,KELVIN_CN_CUSTOM,DIRECT",
    "RULE-SET,KELVIN_CN_FULL,DIRECT",
    "RULE-SET,KELVIN_GFW," + target,
    ...proxyIPs,
    "RULE-SET,KELVIN_CN_IP,DIRECT,no-resolve",
    ...remain,
    "MATCH,DIRECT"
  ];
  config.rules = [...new Set(rules)];
  // No changes to TUN, incoming port, original groups or node secrets.
  return config;
}
