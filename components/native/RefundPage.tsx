// 退款与取消：先讲怎么办，再讲规则。
// 骨架：页头（承诺 + 申请入口）→ 三步取消 → 退款说明 → 年付特例 → 问答 → 申请退款。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { DocUpdated, StepsGrid } from "@/components/site/PageBits";
import { uiStringsFor } from "@/lib/ui-strings";
import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = { content: PageContent; config: SiteConfig };

export default function RefundPage({ content, config }: NativeProps) {
  const ui = uiStringsFor(config.language);
  const refundCta = content.ctas?.find((c) => c.primary);

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead"><InlineMd text={content.heroText} /></p>
            <DocUpdated config={config} path="/refund/" />
            {refundCta ? (
              <div className="hero-actions">
                <a className="btn btn-primary" href={refundCta.href}>
                  {refundCta.label}
                </a>
              </div>
            ) : null}
          </div>
        </section>

        <article>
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
              {section.steps ? <StepsGrid steps={section.steps} /> : null}
              {section.items ? (
                <div className="cards-grid">
                  {section.items.map((item) => (
                    <article className="stub-card" key={item.title}>
                      <h3>{item.title}</h3>
                      <p>
                        <InlineMd text={item.body} />
                      </p>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ))}
        </article>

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

        {refundCta ? (
          <section className="band band-deep" aria-label={refundCta.label}>
            <div className="container-page">
  <div className="section-head">
    <h2>{ui.closingHeading}</h2>
  </div>
              <a className="btn btn-primary" href={refundCta.href}>
                {refundCta.label}
              </a>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
