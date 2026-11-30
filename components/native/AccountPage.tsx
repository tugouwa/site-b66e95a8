// 账户页：这一页回答「我的记录和状态在哪」。
// 骨架：页头 + 状态面板（本机记录、订阅状态、登录入口）→ 权益说明 → 数据归属 → 问答。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { uiStringsFor } from "@/lib/ui-strings";
import AccountLocal from "./tool/AccountLocal";
import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = { content: PageContent; config: SiteConfig };

export default function AccountPage({ content, config }: NativeProps) {
  const ui = uiStringsFor(config.language);
  const primaryCta = content.ctas?.find((c) => c.primary);
  const backCta = content.ctas?.find((c) => !c.primary);

  return (
    <>
      <SiteHeader config={config} activePath="/account/" />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead">{content.heroText}</p>
            {primaryCta ? (
              <div className="hero-actions">
                <a className="btn btn-primary" href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              </div>
            ) : null}
            <div className="account-panel">
              <AccountLocal ui={ui} />
              <div className="data-rows">
                <div className="data-row">
                  <span className="data-label">{ui.accountSubLabel}</span>
                  <span className="data-value">{ui.accountNoSubscription}</span>
                </div>
              </div>
              <div className="account-signin">
                <p className="signin-note">{ui.accountSignInPending}</p>
                <a className="btn btn-secondary" href="/api/auth/google/start" data-shipsite-google-login>
                  {ui.signIn}
                </a>
              </div>
            </div>
          </div>
        </section>

        {content.sections.map((section, i) => (
          <section key={section.id} id={section.id} className={`band${i === 0 || i === 2 ? " band-surface" : ""}`}>
            <div className="container-page">
              <div className="section-head">
                <h2>{section.title}</h2>
                {section.body ? (
                  <p>
                    <InlineMd text={section.body} />
                  </p>
                ) : null}
              </div>
              {section.items ? (
                <div className="cards-grid">
                  {section.items.map((item) => (
                    <article className="stub-card" key={item.title}>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ))}

        {content.faq?.length ? (
          <section className="band band-deep" id="faq-page">
            <div className="container-page">
              <div className="section-head">
                <h2>{ui.faqHeading}</h2>
              </div>
              <div className="faq-list">
                {content.faq.map((f) => (
                  <details className="faq-item" key={f.question}>
                    <summary>{f.question}</summary>
                    <div className="faq-answer">
                      <InlineMd text={f.answer} />
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="band" aria-label={backCta?.label ?? ""}>
          <div className="container-page">
            {backCta ? (
              <a className="btn btn-primary" href={backCta.href}>
                {backCta.label}
              </a>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
