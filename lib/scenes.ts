// Situations de pratique (matériel intégré de l'outil, pas de la copie de page).
// Public : francophones apprenant le chinois — libellés et coaching en français,
// phrases chinoises en caractères avec pinyin tonal. Les `value` des scènes
// citées dans les échantillons d'acceptation restent stables (intro, cafe, hotel).

export type SceneId = "intro" | "cafe" | "market" | "taxi" | "wechat" | "hotel";

export type Scene = {
  id: SceneId;
  /** Libellé complet dans le menu déroulant */
  label: string;
  /** Nom court pour la fiche et les enregistrements */
  short: string;
  group: "Premiers pas" | "Vie quotidienne" | "Déplacements";
  /** La phrase chinoise modèle (lecture d'appui, pinyin et traduction à côté) */
  prompt: string;
  promptPinyin: string;
  promptFr: string;
  /** Réponse possible de l'interlocuteur (réécoute, mot à mot, traduction) */
  reply: string;
  replyPinyin: string;
  replyFr: string;
};

export const SCENES: Scene[] = [
  {
    id: "cafe",
    label: "Commander au restaurant (dire ce que l'on veut, demander l'addition)",
    short: "Au restaurant",
    group: "Vie quotidienne",
    prompt: "服务员，我要一杯咖啡。",
    promptPinyin: "Fúwùyuán, wǒ yào yì bēi kāfēi.",
    promptFr: "« Je voudrais un café, s'il vous plaît. »",
    reply: "好的，在这儿喝还是带走？",
    replyPinyin: "Hǎo de, zài zhèr hē háishi dài zǒu?",
    replyFr: "« Très bien : sur place ou à emporter ? »",
  },
  {
    id: "hotel",
    label: "Hôtel et réservation (arriver, demander le petit-déjeuner)",
    short: "À l'hôtel",
    group: "Déplacements",
    prompt: "我预订了一个房间。",
    promptPinyin: "Wǒ yùdìng le yí ge fángjiān.",
    promptFr: "« J'ai une chambre de réservée. »",
    reply: "好的，早餐是七点到十点。",
    replyPinyin: "Hǎo de, zǎocān shì qī diǎn dào shí diǎn.",
    replyFr: "« Très bien, le petit-déjeuner est de sept heures à dix heures. »",
  },
  {
    id: "market",
    label: "Faire les courses au marché (demander le prix, payer)",
    short: "Au marché",
    group: "Vie quotidienne",
    prompt: "这苹果怎么卖？",
    promptPinyin: "Zhè píngguǒ zěnme mài?",
    promptFr: "« Ces pommes, à combien ? »",
    reply: "五块一斤。",
    replyPinyin: "Wǔ kuài yì jīn.",
    replyFr: "« Cinq yuans les cinq cents grammes. »",
  },
  {
    id: "intro",
    label: "Se présenter (dire son nom et d'où l'on vient)",
    short: "Se présenter",
    group: "Premiers pas",
    prompt: "你好！我叫Léa，我是法国人。",
    promptPinyin: "Nǐ hǎo! Wǒ jiào Léa, wǒ shì Fǎguórén.",
    promptFr: "« Bonjour ! Je m'appelle Léa, je suis française. »",
    reply: "你好！很高兴认识你。",
    replyPinyin: "Nǐ hǎo! Hěn gāoxìng rènshi nǐ.",
    replyFr: "« Bonjour ! Ravi de vous rencontrer. »",
  },
  {
    id: "taxi",
    label: "Prendre le taxi (dire la destination et le temps)",
    short: "En taxi",
    group: "Déplacements",
    prompt: "请到火车站。",
    promptPinyin: "Qǐng dào huǒchēzhàn.",
    promptFr: "« À la gare, s'il vous plaît. »",
    reply: "好的，大概十五分钟。",
    replyPinyin: "Hǎo de, dàgài shíwǔ fēnzhōng.",
    replyFr: "« D'accord, environ quinze minutes. »",
  },
  {
    id: "wechat",
    label: "Messages et petites annonces (écrire puis lire à voix haute)",
    short: "Messages",
    group: "Premiers pas",
    prompt: "你明天有空吗？",
    promptPinyin: "Nǐ míngtiān yǒu kòng ma?",
    promptFr: "« Tu es libre demain ? »",
    reply: "有空，我们下午三点见吧。",
    replyPinyin: "Yǒu kòng, wǒmen xiàwǔ sān diǎn jiàn ba.",
    replyFr: "« Je suis libre ; on se voit à quinze heures ? »",
  },
];

export const SCENE_GROUPS: Scene["group"][] = ["Premiers pas", "Vie quotidienne", "Déplacements"];

export function sceneById(id: string): Scene {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}
