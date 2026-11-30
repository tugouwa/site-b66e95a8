// 练习场景数据（工具的内置素材，非页面文案）。
// 前三个场景的 value/label 是工具验收契约的一部分（tool-specs.json），不可改动；
// 后三个是同库的真实生活场景，让免费路径一上线就有六个可练的场景。

export type SceneId = "cafe" | "hotel" | "bakery" | "intro" | "directions" | "chat";

export type Scene = {
  id: SceneId;
  /** 下拉框里显示的完整标签（前三个与 tool-spec 完全一致） */
  label: string;
  /** 票面/记录里用的短名 */
  short: string;
  group: "每日生活" | "旅行出行" | "开口准备";
  /** 建议开口的第一句（工具用它做提示与朗读示例） */
  prompt: string;
  promptZh: string;
  /** 对方可能的接话（对话辅助层：重听、逐词、慢速、翻译） */
  reply: string;
  replyZh: string;
};

export const SCENES: Scene[] = [
  {
    id: "cafe",
    label: "咖啡馆点单（在巴黎点一杯咖啡并问价钱）",
    short: "咖啡馆点单",
    group: "每日生活",
    prompt: "Bonjour, un café s'il vous plaît.",
    promptZh: "你好，请给我一杯咖啡。",
    reply: "Bien sûr. Sur place ou à emporter ?",
    replyZh: "好的，在店里喝还是带走？",
  },
  {
    id: "hotel",
    label: "酒店入住（办理入住并询问早餐时间）",
    short: "酒店入住",
    group: "旅行出行",
    prompt: "Bonjour, j'ai une réservation au nom de Wang.",
    promptZh: "你好，我有一个用王姓订的预订。",
    reply: "Bienvenue ! Le petit-déjeuner est de sept heures à dix heures.",
    replyZh: "欢迎！早餐时间是七点到十点。",
  },
  {
    id: "bakery",
    label: "面包店购物（买一根法棍并道别）",
    short: "面包店购物",
    group: "每日生活",
    prompt: "Une baguette, s'il vous plaît. Merci, au revoir !",
    promptZh: "请给我一根法棍。谢谢，再见！",
    reply: "Merci, bonne journée !",
    replyZh: "谢谢，祝您一天愉快！",
  },
  {
    id: "intro",
    label: "自我介绍（名字、来处、为什么学法语）",
    short: "自我介绍",
    group: "开口准备",
    prompt: "Bonjour, je m'appelle Li Ming et j'apprends le français.",
    promptZh: "你好，我叫李明，我正在学法语。",
    reply: "Enchanté ! Vous vous débrouillez déjà très bien !",
    replyZh: "很高兴认识你！你已经说得很不错了！",
  },
  {
    id: "directions",
    label: "问路与交通（问清方向并道谢）",
    short: "问路与交通",
    group: "旅行出行",
    prompt: "Pardon, où est la gare, s'il vous plaît ?",
    promptZh: "抱歉打扰，请问火车站在哪里？",
    reply: "Continuez tout droit, puis c'est la deuxième à gauche.",
    replyZh: "直走，然后在第二个路口左转。",
  },
  {
    id: "chat",
    label: "闲聊寒暄（天气与周末计划）",
    short: "闲聊寒暄",
    group: "每日生活",
    prompt: "Il fait beau aujourd'hui, on peut manger dehors.",
    promptZh: "今天天气很好，可以在外面吃饭。",
    reply: "Bonne idée ! Profitons du soleil !",
    replyZh: "好主意！咱们好好享受太阳吧！",
  },
];

export const SCENE_GROUPS: Scene["group"][] = ["每日生活", "旅行出行", "开口准备"];

export function sceneById(id: string): Scene {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}
