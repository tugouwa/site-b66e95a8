// 页面共用的内容原语：不是布局。每个页面自己决定骨架，
// 这里只提供「一段冻结文案该长什么样」的渲染件。

import { InlineMd } from "./InlineMd";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

type TableLike = {
  caption?: string;
  columns: string[];
  rows: { cells: string[]; sourceUrl?: string }[];
  lastCheckedAt?: string;
};

type ItemLike = { title: string; body: string };
type StepLike = { title: string; body: string };

const EXAMPLE_BASE = "https://site.example";

function isOwnLink(u: string) {
  return u.startsWith(EXAMPLE_BASE);
}

function linkHref(u: string) {
  const rest = u.slice(EXAMPLE_BASE.length);
  return rest.length > 0 ? rest : "/";
}

/** 法务/文档页的「最近更新」行：日期来自 site-config 路由的 lastModified（与 sitemap lastmod 同源）。 */
export function DocUpdated({ config, path }: { config: SiteConfig; path: string }) {
  const norm = (p: string) => p.replace(/\/+$/, "") || "/";
  const iso = config.routes.find((route) => norm(route.path) === norm(path))?.lastModified;
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const ui = uiStringsFor(config.language);
  const mois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  return (
    <p className="doc-updated">
      {ui.lastUpdatedLabel} : <time dateTime={iso}>{`${d} ${mois[m - 1]} ${y}`}</time>
    </p>
  );
}

/** 票面式表格：深面板底、行线只属于表格。外部来源链接保留外链。 */
export function DataTable({ table }: { table: TableLike }) {
  const hasExternal = table.rows.some((r) => r.sourceUrl && !isOwnLink(r.sourceUrl));
  return (
    <div className="table-panel">
      <div className="table-wrap">
        <table>
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th scope="col" key={c}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, ri) => (
              <tr key={ri}>
                {row.cells.map((cell, ci) => (
                  <td key={ci}>
                    {ci === 0 && row.sourceUrl ? (
                      isOwnLink(row.sourceUrl) ? (
                        <a href={linkHref(row.sourceUrl)}>{cell}</a>
                      ) : (
                        <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                          {cell}
                        </a>
                      )
                    ) : (
                      <InlineMd text={cell} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* 核对日期只放在带外部来源的对照表旁；自家价格表不挂日期 */}
      {table.lastCheckedAt && hasExternal ? (
        <p className="table-checked">
          Vérifié le <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time>
        </p>
      ) : null}
    </div>
  );
}

export function SectionHead({ title, body }: { title: string; body?: string }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {body ? (
        <p>
          <InlineMd text={body} />
        </p>
      ) : null}
    </div>
  );
}

/** 票根卡：卡顶一条打孔边线（签名元素），标题一行、正文两三行。 */
export function StubCard({ item }: { item: ItemLike }) {
  return (
    <article className="stub-card">
      <h3>{item.title}</h3>
      <p>
        <InlineMd text={item.body} />
      </p>
    </article>
  );
}

export function CardsGrid({ items }: { items: ItemLike[] }) {
  return (
    <div className="cards-grid">
      {items.map((it) => (
        <StubCard item={it} key={it.title} />
      ))}
    </div>
  );
}

/** 步骤：票孔圆点作步进记号（编号已在文案标题里，不重复） */
export function StepsGrid({ steps }: { steps: StepLike[] }) {
  return (
    <div className="steps-grid">
      {steps.map((s) => (
        <div className="step-card" key={s.title}>
          <span className="step-dot" aria-hidden="true"></span>
          <h3>{s.title}</h3>
          <p>
            <InlineMd text={s.body} />
          </p>
        </div>
      ))}
    </div>
  );
}

/** 账本式定义行：条目少而内容成对时用（Cookie 政策等） */
export function ItemsDl({ items }: { items: ItemLike[] }) {
  return (
    <dl className="dl-rows">
      {items.map((it) => (
        <div key={it.title}>
          <dt>{it.title}</dt>
          <dd>
            <InlineMd text={it.body} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
