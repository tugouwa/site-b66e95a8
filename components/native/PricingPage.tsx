// 价格页：买家在这里对比免费与进阶版。
// 骨架：页头（承诺）→ 方案卡 → 销售状态说明 → 对照表 → 计费与退款 → 问答 → 回到练习。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { DataTable, DocUpdated } from "@/components/site/PageBits";
import { uiStringsFor } from "@/lib/ui-strings";
import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = { content: PageContent; config: SiteConfig };

export default function PricingPage({ content, config }: NativeProps) {
  const ui = uiStringsFor(config.language);
  const primaryCta = content.ctas?.find((c) => c.primary);

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead"><InlineMd text={content.heroText} /></p>
            {primaryCta ? (
              <div className="hero-actions">
                <a className="btn btn-primary" href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              </div>
            ) : null}
            <DocUpdated config={config} path="/pricing/" />
          </div>
        </section>

        {content.sections.map((section, i) => (
          <section key={section.id} id={section.id} className={`band${i === 0 ? " band-surface" : i === 2 ? " band-deep" : ""}`}>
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
                <div className="plans-grid">
                  {section.items.map((item) => (
                    <article className="price-card" key={item.title}>
                      {item.title.includes("mensuel") ? (
                        <span className="pill pill-mimosa price-flag">Recommandé</span>
                      ) : null}
                      <h3>{item.title}</h3>
                      <p>
                        <InlineMd text={item.body} />
                      </p>
                    </article>
                  ))}
                </div>
              ) : null}
              {section.table ? <DataTable table={section.table} /> : null}
            </div>
          </section>
        ))}

        <section className="band" aria-label={ui.salesPausedHeading}>
          <div className="container-page">
            <div className="section-head">
              <h2>{ui.salesPausedHeading}</h2>
            </div>
            <div className="sales-note" role="note">
              <p>
                <InlineMd text={ui.salesPausedBody} />
              </p>
            </div>
          </div>
        </section>

        {content.faq?.length ? (
          <section className="band band-surface" id="faq-page">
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

        <section className="band band-deep" aria-label={primaryCta?.label ?? ""}>
          <div className="container-page">
  <div className="section-head">
    <h2>{ui.closingHeading}</h2>
  </div>
            {primaryCta ? (
              <a className="btn btn-primary" href={primaryCta.href}>
                {primaryCta.label}
              </a>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
