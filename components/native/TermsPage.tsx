// 使用条款：短、清楚、一栏读完。
// 骨架：页头 → 单栏条款（无侧栏，与隐私页不同版式）→ 回到练习。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { uiStringsFor } from "@/lib/ui-strings";
import { DocUpdated } from "@/components/site/PageBits";
import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = { content: PageContent; config: SiteConfig };

export default function TermsPage({ content, config }: NativeProps) {
  const ui = uiStringsFor(config.language);
  const startCta = content.ctas?.find((c) => c.primary);

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead"><InlineMd text={content.heroText} /></p>
            <DocUpdated config={config} path="/terms/" />
          </div>
        </section>

        <section className="band">
          <article className="container-page doc-single">
            {content.sections.map((section) => (
              <section id={section.id} key={section.id} className="prose-block">
                <h2>{section.title}</h2>
                {section.body ? (
                  <p>
                    <InlineMd text={section.body} />
                  </p>
                ) : null}
              </section>
            ))}
          </article>
        </section>

        {startCta ? (
          <section className="band band-surface" aria-label={startCta.label}>
            <div className="container-page">
  <div className="section-head">
    <h2>{ui.closingHeading}</h2>
  </div>
              <a className="btn btn-primary" href={startCta.href}>
                {startCta.label}
              </a>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
