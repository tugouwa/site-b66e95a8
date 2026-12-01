// 字符串统一从 lib/ui-strings.ts 取键值，页面把 uiStringsFor(language) 传给客户端工具。
// The site is Chinese-first (primary language zh); the tool labels, states and
// errors all come from here so the copy stays in one place. A client component
// never imports lib/site-config — it only receives these strings as props.

export type UiStrings = typeof zh;

export const zh = {
  // 品牌
  brand: "法语口语练习",
  tagline: "免注册在线开口说法语",

  // 头部
  navHome: "首页",
  navPricing: "价格",
  navAccount: "我的账户",
  navContact: "联系我们",
  signIn: "登录",
  signOut: "退出登录",
  skipToContent: "跳到主要内容",
  mainNavLabel: "主导航",

  // 练习票（工具）
  ticketTitle: "练习票",
  ticketNo: "NO. 001",
  sceneLabel: "选择场景",
  typedLabel: "打字回退：直接输入你说的法语",
  typedPlaceholder: "Bonjour, un café s'il vous plaît",
  typedHint: "说完或打完，这句话会印在你的练习票上。",
  micIdle: "开口说一句",
  micStop: "停止",
  micAria: "开始或停止录音",
  primaryIdle: "开始录音并识别",
  primaryTyped: "记入练习票",
  primaryWorking: "处理中…",
  outputLabel: "识别文本",
  outputEmpty: "还没有对话。选一个场景，按「开口说一句」，或直接打一句法语。",
  noSignupBadge: "无需注册",
  freeBadge: "免费",

  // 录音状态
  stageListen: "聆听",
  stageTranscribe: "转写",
  stageDone: "完成",
  listeningHint: "正在聆听，说一句法语，说完点「停止」",
  listeningHeard: "听到：",
  transcribingHint: "正在转写你的发音…",
  micUnsupported: "当前浏览器不支持语音识别，可直接打字练习。",
  micDenied: "麦克风被拒绝。可在浏览器地址栏的权限设置里允许麦克风后重试，或直接打字。",
  micNoSpeech: "没有听到内容。再靠近一点说一次，或直接打字。",
  micError: "识别出错了，请重试，或直接打字。",
  privacyLocal: "语音在你的浏览器内识别，或经后端转写后即时丢弃，不留存音频；练习记录只存在本机。进阶版讲解会把识别文本发送到本站服务器处理。详见",
  lastUpdatedLabel: "最近更新",

  // 对话辅助（重听 / 逐词 / 翻译 / 语速）
  replyLabel: "对方可以这样接",
  speakPlay: "整句重听",
  speakPause: "暂停",
  speakResume: "继续",
  speakWords: "逐词重听",
  speakSlow: "慢速",
  translateShow: "看中文",
  translateHide: "看法语",
  speedLabel: "语速",
  speedNormal: "常速",
  speedSlow: "慢速",
  speedSlower: "更慢",
  ttsUnsupported: "当前浏览器不支持语音朗读。",
  copyLine: "复制这句",
  copied: "已复制",

  // 进阶版讲解
  feedbackOneLine: "进阶版：每月 180 次中文讲解纠错与流利度评分，新客首月 $1。",
  feedbackRun: "请求讲解",
  feedbackWorking: "讲解生成中…",
  feedbackEmpty: "先在票面上留下一句法语，再来请求讲解。",
  feedbackNeedsAuth: "逐条中文讲解是进阶版功能，登录并开通后可用。",
  feedbackNeedsPlan: "进阶版讲解需要有效订阅。",
  feedbackQuota: "本月 180 次讲解已用完，下月自动恢复；期间开口练习照常免费。",
  feedbackChannelPending: "讲解通道待接入：站点还没有配置讲解服务，暂无法生成讲解，本次不扣次数。你的开口练习不受影响。",
  feedbackFailed: "讲解请求失败，本次不扣除次数，请稍后重试。",
  feedbackPricingLink: "看进阶版价格",
  correctionsLabel: "逐条讲解",
  correctionIssue: "错处",
  correctionFix: "改法",
  correctionWhy: "为什么",
  fluencyLabel: "流利度评分",
  feedbackRefused: "这条讲解请求没有通过：",

  // D14 示例句（真实例句，Tatoeba CC BY 2.0 FR）与 D11 发音分项、D10 追问
  exampleRun: "试一句示例",
  exampleCredit: "例句来自 Tatoeba 第 7668724 句（作者 unetoilebrille），CC BY 2.0 FR 许可，",
  exampleCreditSource: "tatoeba.org",
  pronunciationLabel: "发音分项",
  pronHeard: "你的实际情况",
  pronTip: "怎么练",
  followupLabel: "追问",
  followupPlaceholder: "对这条讲解有疑问就追问，比如「为什么用 je voudrais？」",
  followupSend: "发送追问",
  followupTurns: "轮追问",

  // 本地练习记录
  recordListTitle: "本地练习记录",
  recordCount: "段",
  recordClear: "清空记录",
  recordClearConfirm: "再点一次确认清空",
  recordDelete: "删除这条",
  recordReplay: "重听",

  // 联系表单
  contactEmail: "你的邮箱",
  contactEmailPlaceholder: "you@example.com",
  contactMessage: "想说的话",
  contactMessagePlaceholder: "练习结果看起来不对、缺某个情景、付费问题…",
  contactSend: "发送留言",
  contactFormHeading: "留言给我们",
  contactSending: "发送中…",
  contactOk: "留言已收到，我们会尽快回复。",
  contactFail: "发送失败，请稍后再试，或减慢一下再点一次。",
  contactStatusInitial: "",

  // 账户
  accountLocalTitle: "本机练习记录",
  accountLocalEmpty: "这台浏览器还没有练习记录。",
  accountLocalIntro: "练习记录存在本机浏览器，不会上传；清空浏览器数据即删除。",
  accountSignedOut: "未登录",
  accountNoSubscription: "尚未开通进阶版",
  accountSignInPending: "免费练习不需要账户；购买进阶版后，账户与订阅状态会出现在这里。",
  recordsUnit: "段",
  sceneWord: "场景",

  // 页面级
  sceneSearchLabel: "搜索场景",
  sceneSearchPlaceholder: "搜场景，比如「机场」「面试」",
  sceneNoMatch: "没有匹配的场景——换个词试试，比如「问路」「闲聊」。",
  privacyPolicy: "隐私政策",
  faqHeading: "常见问题",
  salesPausedHeading: "购买入口暂未开放",
  salesPausedBody: "站点还没接入支付，价格先放在这里作参考，如有需要请[联系我们](/contact/)。",
  accountSubLabel: "订阅状态",
  goPractice: "回到首页练习",
  headerCta: "免费开始练习",
  closingHeading: "回到练习，再开口说一句",

  // 通用
  loading: "加载中…",
  errorGeneric: "出错了，请重试。",
  retry: "重试",
  backHome: "回到首页",
  backToTool: "回到练习票",
  tocLabel: "本页目录",
  footerNote:
    "本站为独立网站，由站长个人运营，与页面提到的任何其它语言学习产品或考试机构无隶属关系；纠错讲解由技术手段生成，仅供参考。",
} as const;

export const uiStringsFor = (_language: string): UiStrings => zh;

export default zh;
