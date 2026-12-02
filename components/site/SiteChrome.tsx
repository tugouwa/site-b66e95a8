// 站点骨架：SiteHeader / SiteFooter。
// 导航、品牌、页脚分组全部读 config（lib/site-config.json 的投影）；
// 文案走 lib/ui-strings.ts。登录入口指向站点自己的 /api/auth/google/start，
// 由 Worker 在站长未配置 Google 客户端时如实说明。

"use client";

import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { fr } from "@/lib/ui-strings";

const ui = fr;

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const pathname = usePathname();
  const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") || "/" : path);
  const active = normalize(currentPath ?? pathname ?? "/");
  return (
    <header className="site-header">
      <a className="skip-link" href="#main">
        {ui.skipToContent}
      </a>
      <div className="container-page site-header-inner">
        <a className="brand-mark" href="/" aria-label={config.brandName}>
          {config.brandLogo ? (
            <img className="brand-logo" src={config.brandLogo} alt="" width={30} height={30} />
          ) : (
            <span className="brand-stub" aria-hidden="true">
              中
            </span>
          )}
          <span className="brand-name">{config.brandName}</span>
        </a>
        <nav className="site-nav" aria-label={ui.mainNavLabel}>
          {config.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={active === normalize(item.href) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-cta">
          <a className="btn btn-primary" href="/#tool">
            {ui.headerCta}
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container-page">
        <div className="footer-top">
          <div className="footer-brand">
            <a className="brand-mark" href="/" aria-label={config.brandName}>
              {config.brandLogo ? (
                <img className="brand-logo" src={config.brandLogo} alt="" width={30} height={30} />
              ) : (
                <span className="brand-stub" aria-hidden="true">
                  中
                </span>
              )}
              <span className="brand-name">{config.brandName}</span>
            </a>
            <p>{ui.tagline}</p>
          </div>
          <div className="footer-groups">
            {(config.footerGroups ?? []).map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="footer-small">
          <p style={{ margin: "0 0 6px" }}>{config.footerNote || ui.footerNote}</p>
          <p style={{ margin: 0 }}>
            © {year} {config.brandName}
            {" · "}
            <a href="https://shipsite.ai" rel="noopener noreferrer">
              Site réalisé avec ShipSite
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/** 内页共用的打孔分隔（放在深色带之间的一枚票根边，不是装饰线） */

export default SiteHeader;
