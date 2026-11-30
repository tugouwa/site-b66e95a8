// Cookie 政策：一本小账——浏览器里存了哪两项，一_rows 一行列清。
// 骨架：页头 → 存储账本（定义行）→ 第三方与语音 → 清除办法 → 问答 → 回到练习的安静链接。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { uiStringsFor } from "@/lib/ui-strings";
import { DocUpdated } from "@/components/site/PageBits";
import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = { content: PageContent; config: SiteConfig };

export default function CookiePolicyPage({ content, config }: NativeProps) {
  const ui = uiStringsFor(config.language);

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead"><InlineMd text={content.heroText} /></p>
            <DocUpdated config={config} path="/cookie-policy/" />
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
              {section.items ? (
                <dl className="dl-rows">
                  {section.items.map((item) => (
                    <div className="dl-row" key={item.title}>
                      <dt>{item.title}</dt>
                      <dd>
                        <InlineMd text={item.body} />
                      </dd>
                    </div>
                  ))}
                </dl>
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

        <section className="band" aria-label={ui.goPractice}>
          <div className="container-page">
  <div className="section-head">
    <h2>{ui.closingHeading}</h2>
  </div>
            <a className="link-quiet" href="/">
              {ui.goPractice}
            </a>
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
