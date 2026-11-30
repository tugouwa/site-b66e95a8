"use client";

// 场景库：分组卡片 + 搜索框（T1：真实场景分组、可搜索）。
// 服务端把冻结文案的条目当 props 传进来，这里只做过滤；
// 自己写的提示文字全部来自 lib/ui-strings.ts（ui prop），不写字面量。

import { useMemo, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Item = { title: string; body: string };

export default function ScenarioGallery({ items, ui }: { items: Item[]; ui: UiStrings }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((it) => `${it.title}\n${it.body}`.toLowerCase().includes(t));
  }, [q, items]);

  return (
    <div>
      <div className="scene-search">
        <input
          id="scene-search-input"
          className="field"
          type="search"
          placeholder={ui.sceneSearchPlaceholder}
          aria-label={ui.sceneSearchLabel}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {shown.length === 0 ? (
        <p className="scene-nomatch">{ui.sceneNoMatch}</p>
      ) : (
        <div className="cards-grid">
          {shown.map((it) => (
            <article className="stub-card" key={it.title}>
              <h3>{it.title}</h3>
              <p>{it.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
