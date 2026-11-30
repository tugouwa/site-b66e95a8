// 事实对齐测量（对应 QA 的事实一致性检查）：
// 页面必须说事实表的值 —— 语音在你的浏览器内识别，或经后端转写后即时丢弃，不留存音频；练习记录只存在本机。
// 不得出现与事实表相抵的一刀切说法（「录音/语音…不上传」「只在浏览器里」）。
// 只读渲染后的可见文本：先剥掉 <script>/<style>（RSC payload 里的字符串不算页面文字）。
const BASE = (process.env.SHIPSITE_URL || "http://localhost:4173").replace(/\/$/, "");
const strip = (h) =>
  h
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
const reLanes = /浏览器内(识别|完成)，?或经(本站)?后端转写/;
const reDiscard = /即时丢弃|不留存音频|转写完即弃/;
const reRecords = /练习记录只(存在本机|写入)|浏览器本地存储|你自己浏览器的本地存储/;
const reCategorical = /(录音|语音|说的?话|声音|音频|转写)[^。！？]{0,42}(不上传|不会上传|不发送|不收集)|(只在浏览器里|仅在你的浏览器)/;
const pages = [
  { route: "/", need: ["lanes", "discard", "records"] },
  { route: "/privacy/", need: ["lanes", "discard"] },
  { route: "/cookie-policy/", need: [] },
];
let ok = true;
for (const p of pages) {
  let html;
  try {
    html = await (await fetch(BASE + p.route)).text();
  } catch (e) {
    console.log(`MEASURE {"name":"fetch ${p.route}","ok":false,"detail":"${String(e).slice(0, 60)}"}`);
    ok = false;
    continue;
  }
  const t = strip(html);
  const lanes = reLanes.test(t);
  const discard = reDiscard.test(t);
  const records = reRecords.test(t);
  const noCat = !reCategorical.test(t);
  let good = noCat;
  if (p.need.includes("lanes")) good = good && lanes;
  if (p.need.includes("discard")) good = good && discard;
  if (p.need.includes("records")) good = good && records;
  const bad = t.match(reCategorical);
  console.log(`MEASURE {"name":"fact alignment ${p.route}","ok":${good},"value":"lanes=${lanes} discard=${discard} records=${records} no-categorical=${noCat}","detail":"${bad ? bad[0].slice(0, 40) : ""}"}`);
  if (!good) ok = false;
}
process.exit(ok ? 0 : 1);
