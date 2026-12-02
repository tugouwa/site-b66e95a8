// À propos：站点的实体页（这个关键词整站只留给这一页）。冻结文案在 content/a-propos.json，
// 原样渲染、不改写一句话；问答标题与结尾回到练习的动作是页面自身的两个界面元素，用页面语言（法语）补齐。
// 骨架与 /pricing/ 同族：页头（定位 + 主 CTA）→ 内容区块（卡片网格）→ 问答 → 回到练习。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { DocUpdated } from "@/components/site/PageBits";
import type { PageContent, PageSection } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

type NativeProps = {
  content: PageContent;
  config: SiteConfig;
};

function AboutSection({ section }: { section: PageSection }) {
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
      {section.items?.length ? (
        <div className="cards-grid">
          {section.items.map((item) => (
            <article className="stub-card" key={item.title}>
              <h3>{item.title}</h3>
              {item.body ? (
                <p>
                  <InlineMd text={item.body} />
                </p>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function AboutPage({ content, config }: NativeProps) {
  const primaryCta = content.ctas?.find((cta) => cta.primary);
  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="page-head">
          <div className="container-page">
            <h1>{content.h1}</h1>
            <p className="page-lead">
              <InlineMd text={content.heroText} />
            </p>
            {primaryCta ? (
              <div className="hero-actions">
                <a className="btn btn-primary" href={primaryCta.href}>
                  {primaryCta.label}
                </a>
              </div>
            ) : null}
            <DocUpdated config={config} path="/a-propos/" />
          </div>
        </section>

        {content.sections.map((section, i) => (
          <section
            key={section.id}
            id={section.id}
            className={`band${i === 0 ? " band-surface" : i === 2 ? " band-deep" : ""}`}
          >
            <div className="container-page">
              <AboutSection section={section} />
            </div>
          </section>
        ))}

        {content.faq?.length ? (
          <section className="band band-surface" id="faq-page">
            <div className="container-page">
              <div className="section-head">
                <h2>Questions fréquentes</h2>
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

        {primaryCta ? (
          <section className="band band-deep" aria-label={primaryCta.label}>
            <div className="container-page">
              <div className="section-head">
                <h2>Essayez maintenant</h2>
              </div>
              <a className="btn btn-primary" href={primaryCta.href}>
                {primaryCta.label}
              </a>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
