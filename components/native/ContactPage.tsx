// 联系页：表单是主角，眼睛落在哪，提交口就在哪。
// 骨架：页头（回复承诺）→ 表单 + 侧栏速览 → 可以写什么 → 边界说明 → 回到练习。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { uiStringsFor } from "@/lib/ui-strings";
import { DocUpdated } from "@/components/site/PageBits";
import ContactForm from "./tool/ContactForm";
import type { PageContent, PageSection } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = { content: PageContent; config: SiteConfig };

function ContactSection({ section }: { section: PageSection }) {
  return (
    <div>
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
              <p><InlineMd text={item.body} /></p>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function ContactPage({ content, config }: NativeProps) {
  const ui = uiStringsFor(config.language);
  const backCta = content.ctas?.find((c) => c.primary);
  const writeWhat = content.sections.find((s) => s.items);
  const otherSections = content.sections.filter((s) => s !== writeWhat);

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead"><InlineMd text={content.heroText} /></p>
            <DocUpdated config={config} path="/contact/" />
          </div>
        </section>

        <section className="band band-surface" id="contact-form">
          <div className="container-page">
            <div className="section-head">
              <h2>{ui.contactFormHeading}</h2>
            </div>
            <div className="contact-grid">
              <div className="contact-panel">
                <ContactForm ui={ui} />
              </div>
            {writeWhat ? (
              <aside className="contact-aside" aria-label={writeWhat.title}>
                <h2 className="aside-title">{writeWhat.title}</h2>
                {writeWhat.body ? <p className="aside-note"><InlineMd text={writeWhat.body} /></p> : null}
                <ul className="aside-list">
                  {writeWhat.items?.map((item) => (
                    <li key={item.title}>
                      <a href={`#${writeWhat.id}`}>{item.title}</a>
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}
            </div>
          </div>
        </section>

        {writeWhat ? (
          <section className="band" id={writeWhat.id}>
            <div className="container-page">
              <ContactSection section={writeWhat} />
            </div>
          </section>
        ) : null}

        {otherSections.map((section, i) => (
          <section key={section.id} id={section.id} className={`band${i === 0 ? " band-deep" : ""}`}>
            <div className="container-page">
              <ContactSection section={section} />
            </div>
          </section>
        ))}

        {backCta ? (
          <section className="band band-surface" aria-label={backCta.label}>
            <div className="container-page">
  <div className="section-head">
    <h2>{ui.closingHeading}</h2>
  </div>
              <a className="btn btn-primary" href={backCta.href}>
                {backCta.label}
              </a>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
