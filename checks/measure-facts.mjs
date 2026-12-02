// 对应 QA 的事实一致性检查（法语界面版）：三个事实必须落在渲染后的页面上——
// 1) 语音在浏览器内识别，或经本站后端转写；2) 音频转写完即弃、无保存；
// 3) 练习记录只存本机；且不得出现与事实表相抵的一刀切说法（reCategorical 不得命中）。
const BASE = (process.env.SHIPSITE_URL || "http://localhost:4173").replace(/\/$/, "");
const strip = (h) =>
  h.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
const reLanes =
  /reconnaissance(?: vocale)?(?: du parcours gratuit)? se fait(?: directement)? dans votre navigateur|reconnaissance(?: vocale)?(?: du parcours gratuit)? se fait dans le navigateur du visiteur|dans votre navigateur,? ou (?:transcription par le|passe par (?:le|notre)) backend/;
const reDiscard = /supprime l'audio aussitôt|audio est supprimé aussitôt|rien n'est conservé|l'audio n'est pas conservé/;
const reRecords =
  /fiches[^.]{0,30}restent(?: stockées)? sur votre seul appareil|restent stockées uniquement sur votre appareil|stockage local de votre (?:propre )?navigateur|s'écrivent seulement dans le stockage local/;
const reCategorical =
  /(audio|voix|son|enregistrement|transcription)[^.]{0,60}(jamais (?:envoyé|transmis|stocké|conservé|collecté)|n'est pas envoyé|ne quitte (?:jamais )?(?:votre|le|ce) (?:navigateur|appareil))|uniquement dans votre navigateur/i;
const pages = [
  { route: "/", need: ["lanes", "discard", "records"] },
  { route: "/privacy/", need: ["lanes", "discard", "records"] },
  { route: "/cookie-policy/", need: ["records", "discard"] },
];
let bad = 0;
for (const { route, need } of pages) {
  const res = await fetch(BASE + route);
  const text = strip(await res.text());
  const check = (re, key) => {
    if (!re.test(text)) {
      console.log(`FACT-FAIL ${route} ${key}`);
      bad++;
    } else console.log(`fact-ok ${route} ${key}`);
  };
  if (need.includes("lanes")) check(reLanes, "lanes");
  if (need.includes("discard")) check(reDiscard, "discard");
  if (need.includes("records")) check(reRecords, "records");
  if (reCategorical.test(text)) {
    console.log(`FACT-CATEGORICAL ${route}`);
    bad++;
  }
}
process.exit(bad ? 1 : 0);
