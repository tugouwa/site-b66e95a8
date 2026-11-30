// 隐私政策：逐条说清数据去向。
// 骨架：页头 → 阅读栏 + 右侧本页目录（随文案顺序生成）→ 联系入口。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { uiStringsFor } from "@/lib/ui-strings";
import { DocUpdated } from "@/components/site/PageBits";
import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = { content: PageContent; config: SiteConfig };

export default function PrivacyPage({ content, config }: NativeProps) {
  const ui = uiStringsFor(config.language);
  const contactCta = content.ctas?.find((c) => c.primary);

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead"><InlineMd text={content.heroText} /></p>
            <DocUpdated config={config} path="/privacy/" />
          </div>
        </section>

        <section className="band">
          <article className="container-page doc-grid">
            <div className="doc-main">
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
            </div>
            <aside className="doc-toc">
              <p className="toc-label">{ui.tocLabel}</p>
              <nav aria-label={ui.tocLabel}>
                <ul>
                  {content.sections.map((section) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`}>{section.title}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          </article>
        </section>

        {contactCta ? (
          <section className="band band-surface" aria-label={contactCta.label}>
            <div className="container-page">
              <a className="btn btn-primary" href={contactCta.href}>
                {contactCta.label}
              </a>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
