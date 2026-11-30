// 首页：左题右票的夜行车票首屏 + 全宽安静色带区块（按冻结文案顺序渲染）。
// 区块的骨架按数据形状（步骤/条目/表格/正文）与序号决定，不按 id 摆放。

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { InlineMd } from "@/components/site/InlineMd";
import { CardsGrid, DataTable, SectionHead, StepsGrid } from "@/components/site/PageBits";
import PracticeTicket from "./tool/PracticeTicket";
import ScenarioGallery from "./tool/ScenarioGallery";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import type { PageContent, PageSection } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";

/** 色带节奏：平 → 面板色 → 深色 → 平 → 面板色 …（随顺序变化，不是每条缝一样） */
function bandClass(i: number): string {
  if (i % 4 === 2) return "band-deep";
  if (i % 2 === 1) return "band-surface";
  return "";
}

/** 场景实拍条：两张本站自有图片，证明练习场景取自真实场合，不是题库里的假对话。 */
function SceneShots() {
  return (
    <div className="scene-shots">
      <figure>
        <img
          src="/images/cafe-terrace.png"
          alt="巴黎街角咖啡馆的露座：条纹遮阳篷下摆着藤椅，黑板菜单写着 MENU MIDI 17€50"
          loading="lazy"
          width={729}
          height={1300}
        />
        <figcaption>「咖啡馆点单」的场景原型：bistro 露座与当日菜单板，开口点单就发生在这样的桌子上。</figcaption>
      </figure>
      <figure>
        <img
          src="/images/metro-direction.png"
          alt="巴黎地铁站台：法文站名与出口（Sortie）指示牌"
          loading="lazy"
          width={1880}
          height={1253}
        />
        <figcaption>「问路与交通」的场景原型：地铁里的法文指示牌，听懂一句指路的话就能上车。</figcaption>
      </figure>
    </div>
  );
}

function HomeSection({
  section,
  index,
  ui,
}: {
  section: PageSection;
  index: number;
  ui: UiStrings;
}) {
  const useGallery = (section.items?.length ?? 0) >= 5;
  return (
    <section id={section.id} className={`band ${bandClass(index)}`.trim()}>
      <div className="container-page">
        <SectionHead title={section.title} body={section.body} />
        {section.steps ? <StepsGrid steps={section.steps} /> : null}
        {useGallery ? <SceneShots /> : null}
        {section.items ? useGallery ? <ScenarioGallery items={section.items} ui={ui} /> : <CardsGrid items={section.items} /> : null}
        {section.table ? <DataTable table={section.table} /> : null}
      </div>
    </section>
  );
}

export default function HomePage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const ui = uiStringsFor(config.language);
  const primaryCta = content.ctas?.find((c) => c.primary);
  const quietCta = content.ctas?.find((c) => !c.primary);

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        {/* 首屏：题 → 票 → 导语。票占满整条容器，是这一屏唯一的主角。 */}
        <section className="hero-night">
          <div className="container-page hero-grid">
            <div className="hero-head">
              <h1 className="hero-title">{content.h1}</h1>
            </div>
            <div className="hero-ticket">
              <PracticeTicket ui={ui} />
            </div>
            <div className="hero-follow">
              <p className="hero-lead"><InlineMd text={content.heroText} /></p>
              <div className="hero-actions">
                {quietCta ? (
                  <a className="link-quiet" href={quietCta.href}>
                    {quietCta.label}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {content.sections.map((section, i) => (
          <HomeSection key={section.id} section={section} index={i} ui={ui} />
        ))}

        {content.faq?.length ? (
          <section className="band">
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

        {/* 收尾：回到本页工具，动词是工具自己的 */}
        <section className="band band-deep">
          <div className="container-page">
  <div className="section-head">
    <h2>{ui.closingHeading}</h2>
  </div>
            <a className="btn btn-primary" href="#tool">
              {primaryCta?.label ?? ui.backToTool}
            </a>
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
