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
- 2026-11-30 · Maker chose build: 开口练习工具补上三件已售出但未建的东西：(1) D14 示例——给 kaichang-lianxi 加一个真实、有授权的法语示例句/段（CC0 或 CC BY），用 data-shipsite-example 标记的示例控件填入场景+文本并跑出结果，配 data-shipsite-example-credit 元素写明 — why: 已建成页面的三处代码缺口，QA 在浏览器与 grep 里都复现了：D14 在 / 的 DOM 和全部代码里 0 个 data-shipsite-example，平台示例步骤因此失败；D10/D11 是 /api/feedback 端点与反馈 UI 从未实现页面上卖出的多轮追问与发音分项。修法在已建成页面补控件、渲染与请求参数，属前端 build，不是文案或设计问题——文案说的事实（另含更长对话和发音分项讲解）本身与定价契约一致，缺的是实现。 Backend: QA 证明 PO (from run_c70b53ed-5ef-infra-qa)
- 2026-11-30 · 进阶版卖出的三件事必须长在代码里，不是文案：/api/feedback 需支持多轮追问（请求带对话历史）与分级更长上限（非一刀切 500 字），提示词需额外要求并返回逐条发音分项讲解（{corrections, fluency, pronunciation}），开口练习工具需带 data-shipsite-example 授权法语示例控件（配 data-shipsite-example-credit）跑出真实结果。 — why: QA run_c70b53ed-5ef 阻塞：D10/D11 已售但端点是单次 500 字、只要 corrections+fluency；D14 全站 0 个示例标记。页面文案「另含更长对话和发音分项讲解」与定价契约一致，缺的是实现，别改文案来迁就。 (from run_c70b53ed-5ef-infra-qa)

## Open issues
_(none yet)_

## Lessons
_(none yet)_
