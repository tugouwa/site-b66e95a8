# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-01 · 整站方向转型：面向母语法语的人学中文（中文口语练习），界面语言与全部文案用法语，示例语料从法语句子换成中文，发音与反馈讲解面向法语母语者写 — why: Owner 主动要求把整站需求从「中国人学法语」改成「母语法语的人学中文」，并确认界面语言用法语；原方向的受众假设不再保留 (from dijiang:turn_5f7a8ecdd82e496c9124)
- 2026-11-30 · Maker chose build: 开口练习工具补上三件已售出但未建的东西：(1) D14 示例——给 kaichang-lianxi 加一个真实、有授权的法语示例句/段（CC0 或 CC BY），用 data-shipsite-example 标记的示例控件填入场景+文本并跑出结果，配 data-shipsite-example-credit 元素写明 — why: 已建成页面的三处代码缺口，QA 在浏览器与 grep 里都复现了：D14 在 / 的 DOM 和全部代码里 0 个 data-shipsite-example，平台示例步骤因此失败；D10/D11 是 /api/feedback 端点与反馈 UI 从未实现页面上卖出的多轮追问与发音分项。修法在已建成页面补控件、渲染与请求参数，属前端 build，不是文案或设计问题——文案说的事实（另含更长对话和发音分项讲解）本身与定价契约一致，缺的是实现。 Backend: QA 证明 PO (from run_c70b53ed-5ef-infra-qa)
- 2026-11-30 · 进阶版卖出的三件事必须长在代码里，不是文案：/api/feedback 需支持多轮追问（请求带对话历史）与分级更长上限（非一刀切 500 字），提示词需额外要求并返回逐条发音分项讲解（{corrections, fluency, pronunciation}），开口练习工具需带 data-shipsite-example 授权法语示例控件（配 data-shipsite-example-credit）跑出真实结果。 — why: QA run_c70b53ed-5ef 阻塞：D10/D11 已售但端点是单次 500 字、只要 corrections+fluency；D14 全站 0 个示例标记。页面文案「另含更长对话和发音分项讲解」与定价契约一致，缺的是实现，别改文案来迁就。 (from run_c70b53ed-5ef-infra-qa)

## Open issues
- 2026-12-02 · Keyword keys (/:content-keyword-placement, /:content-h1-missing-keyword, /pricing/:content-keyword-placement) fire on every build because the frozen plan still declares the pre-pivot keyword 法语口语练习 — answer them in self_ — why: Owner decision 2026-12-01 pivoted the site to French UI teaching Chinese (中文口语练习); the frozen plan/copy-freeze predate it and the plan folder is read-only, and the owner declined re-planning — a title saying 法语口语练习 would name the old product (a wrong fact). (from run_d7eaec2f-410)

## Lessons
- 2026-12-02 · Overflow probes: element-rect scans miss glyph overflow — measure document.documentElement.scrollWidth and bisect by display:none; at 320px the dl-row grid (minmax(140px,220px) label column) squeezed definitions to 48px  — why: Cookie-policy 320px overflow had zero offending element rects; scrollWidth bisect found the dl-row grid. Fixed by stacking .dl-row to one column under 600px in globals.css. (from run_d7eaec2f-410)
- 2026-12-02 · Pricing contract check (content-pricing-off-contract) wants each tier's yearly price rendered beside its monthly price in one tier card — a separate annual card reads as "no annual billing" even when it says "facturés $6 — why: Check-23 failed /pricing/ with the annual card present as its own card; merging it into the 进阶版 card (monthly and yearly lines together) is the contract's canonical shape (same thing the earlier P21 finding named). (from run_d7eaec2f-410)
- 2026-12-01 · 新页要算「已有内链」，链接必须写在页面自己的 content/*.json 文案里（markdown 链接即可）；写在页面组件 TSX 里渲染出的 <a> 或导航里的链接都不算数。 — why: /a-propos/ 上线时链接已写在 ContactPage/PricingPage 组件里并渲染进 HTML，build check 仍报 add_page_link_missing；把同一句挪进 content/contact.json（heroText）与 content/pricing.json（计费与退款 body）后即通过。别再走组件文件的弯路。 (from run_811d3efc-102)
- 2026-11-30 · checks/verify-live.mjs 的 console error 监听必须豁免 /api/feedback 的 503（设计内「讲解通道待接入」状态）：资源状态豁免之外，脚本还用 consoleErrors.length 判失败，会把这条诚实状态记成坏请求导致检查自败。 — why: QA 发现该脚本在自己声明的 by-design 状态上 FAILED（chromium/webkit 只有 503 console error）；已加一条 console 消息豁免。别删这条豁免，也别把 503 改成静默——待接入语义是产品决定的。 (from run_9391b6b8-8a3)
