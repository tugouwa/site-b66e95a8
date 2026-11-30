// 法语口语练习 — 站点自己的 /api 路由（由 worker.mjs 引入，资源守卫与传输规则在上面一层）。
//
// 路由（后端契约 .shipsite/plan/backend-contract.md）：
//   POST /api/feedback/            进阶版中文讲解纠错（LLM 通道）
//   GET  /api/pay/plan             当前访客的套餐与用量
//   GET  /api/pay/checkout         销售暂停 → 跳价格页（访客可点开：给跳转，不给裸 JSON）
//   GET  /api/pay/return           跳账户页
//   GET  /api/pay/portal           跳账户页
//   POST /api/pay/webhook          未接支付 → 503 sales_paused
//   POST /api/_site/contact        联系表单（写 D1，限流）
//   POST /api/_site/events         站点自己的统计事件入口（应答即可）
//   GET  /api/auth/google/start    Google 登录入口（未配置客户端时给诚实的人话页）
//   GET  /api/auth/google/callback OAuth 回调：换 token、建用户与会话、种 cookie

const FEEDBACK_MONTHLY_QUOTA = 180; // 进阶版每月讲解次数（与定价合同、价格页一致）
const PRO_MONTHLY_PRICE = 6.9; // 与价格页、/api/pay/plan 一致
const PRO_ANNUAL_PRICE = 69;
const INTRO_FIRST_MONTH_PRICE = 1;
const SCENE_LABELS = {
  cafe: "咖啡馆点单",
  hotel: "酒店入住",
  bakery: "面包店购物",
  intro: "自我介绍",
  directions: "问路与交通",
  chat: "闲聊寒暄",
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      ...extraHeaders,
    },
  });
}

function redirect(location) {
  return new Response(null, { status: 302, headers: { Location: location, "cache-control": "no-store" } });
}

function honestPage(title, bodyHtml) {
  const html = `<!doctype html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} - 法语口语练习</title><style>body{margin:0;background:#6e1119;color:#f8eddd;font-family:'Noto Sans SC',system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}main{max-width:34em;background:#7a1b24;border-radius:14px;padding:32px 28px}h1{font-weight:400;margin:0 0 12px;font-size:1.5rem;color:#f8eddd}p{line-height:1.7;color:#e5cfa8;margin:0 0 16px}a{color:#f2b544}</style></head><body><main><h1>${title}</h1>${bodyHtml}<p><a href="/">← 回到首页，先开口练一句</a></p></main></body></html>`;
  return new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });
}

function parseCookies(request) {
  const header = request.headers.get("cookie") ?? "";
  const out = {};
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function randomHex(n) {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------- 会话（D1） ----------

async function getSessionUser(request, env) {
  if (!env.DB) return null;
  const sid = parseCookies(request).fkj_session;
  if (!sid) return null;
  const rows = await env.DB
    .prepare(
      `SELECT u.id AS user_id, u.email, u.name, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.id = ?1 LIMIT 1`,
    )
    .bind(sid)
    .all();
  const row = rows.results?.[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return { userId: row.user_id, email: row.email, name: row.name, sessionId: sid };
}

async function currentMonthUsage(env, userId) {
  const month = new Date().toISOString().slice(0, 7);
  const rows = await env.DB
    .prepare(`SELECT feedback_used FROM usage_counters WHERE user_id = ?1 AND month = ?2 LIMIT 1`)
    .bind(userId, month)
    .all();
  return { month, used: rows.results?.[0]?.feedback_used ?? 0 };
}

async function bumpUsage(env, userId, month) {
  await env.DB
    .prepare(
      `INSERT INTO usage_counters (id, user_id, month, feedback_used) VALUES (?1, ?2, ?3, 1)
       ON CONFLICT (user_id, month) DO UPDATE SET feedback_used = feedback_used + 1`,
    )
    .bind(`usage_${userId}_${month}`, userId, month)
    .run();
}

// ---------- POST /api/feedback/ ----------

// 分级限制（D10，与定价合同「更长对话、多轮追问」一致）：
// 免费档单次 500 字 / 追问带 2 轮历史 / 追问 300 字；进阶版 2000 字 / 16 轮 / 600 字。
const FEEDBACK_LIMITS = {
  free: { text: 500, history: 2, followUp: 300 },
  advanced: { text: 2000, history: 16, followUp: 600 },
};

function limitsForTier(tier) {
  return tier === "jinjiebie" || tier === "advanced" ? FEEDBACK_LIMITS.advanced : FEEDBACK_LIMITS.free;
}

function buildFeedbackPrompt(sceneKey, text, turns, followUp) {
  const sceneZh = SCENE_LABELS[sceneKey] ?? "日常对话";
  const lines = [
    `你是一位耐心的法语口语老师，学生是中文母语者。`,
    `学生在场景「${sceneZh}」里说了这句法语：「${text}」`,
  ];
  if (turns.length > 0) {
    lines.push(`这是同一句话讲解的延续，前面已经说过：`);
    for (const turn of turns) {
      lines.push(turn.role === "assistant" ? `老师讲解：${turn.text}` : `学生：${turn.text}`);
    }
  }
  if (followUp) {
    lines.push(`学生就这句讲解追问：「${followUp}」。请先回答这个追问，再按下面的同一格式输出完整 JSON。`);
  }
  lines.push(
    `请检查语法、用词和搭配，只挑确实需要改的地方，并给出发音分项讲解（只讲这句话里真实出现的音），输出严格的 JSON（不要 Markdown 代码块）：`,
    `{"corrections":[{"original":"原句里需要改的片段","issue":"中文一句话说明错在哪","fix":"改成什么","explanation":"中文一两句讲解为什么"}],"fluency":{"score":0到100的整数,"note":"中文一句话点评整句的流利度与表达"},"pronunciation":[{"aspect":"发音要点（如联诵、r 的音、鼻化元音，中文短语）","heard":"学生这句话里的实际情况","tip":"中文一两句怎么练"}]}`,
    `没有需要改的地方时 corrections 给空数组；pronunciation 给 2 到 4 条；score 对初学者宽容一些。`,
  );
  return lines.join("\n");
}

function extractLlmJson(raw) {
  const text = String(raw ?? "").trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (fenced ? fenced[1] : text).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no_json");
  return JSON.parse(candidate.slice(start, end + 1));
}

async function feedbackHandler(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_request", detail: "请求体不是 JSON。" }, 400);
  }
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const scene = typeof body?.scene === "string" ? body.scene.trim().slice(0, 32) : "";
  const followUp = typeof body?.followUp === "string" ? body.followUp.trim() : "";
  // D10：多轮追问把已发生的对话线程随请求发送（history 数组 + followUp 字段）。
  const turns = [];
  if (body?.history !== undefined && body?.history !== null) {
    if (!Array.isArray(body.history)) {
      return json({ error: "invalid_request", detail: "history 需要是数组。" }, 400);
    }
    for (const item of body.history.slice(0, 40)) {
      const role = typeof item?.role === "string" ? item.role : "";
      const turnText = typeof item?.text === "string" ? item.text.trim() : "";
      if ((role !== "user" && role !== "assistant") || !turnText) {
        return json({ error: "invalid_request", detail: "history 每一项需要 role（user 或 assistant）与 text。" }, 400);
      }
      turns.push({ role, text: turnText.slice(0, 4000) });
    }
  }
  // 校验先行：格式不对永远是 400 的 JSON 应答（合同：验证拒绝绝不抛错）。
  if (!text || text.length > FEEDBACK_LIMITS.advanced.text) {
    return json({ error: "invalid_request", detail: `text 必填，1 到 ${FEEDBACK_LIMITS.advanced.text} 个字符。` }, 400);
  }
  if (followUp.length > FEEDBACK_LIMITS.advanced.followUp) {
    return json({ error: "invalid_request", detail: `追问最长 ${FEEDBACK_LIMITS.advanced.followUp} 字。` }, 400);
  }
  // 通道未接入：诚实 503，不扣次数（契约 be-2）。
  if (!env.LLM_API_KEY) {
    return json({ error: "llm_not_connected", detail: "站点未配置模型密钥，讲解待接入，不扣次数。" }, 503);
  }
  if (!env.DB) return json({ error: "storage_unavailable", detail: "数据库未绑定，无法核对讲解额度。" }, 503);
  let user;
  try {
    user = await getSessionUser(request, env);
  } catch {
    return json({ error: "storage_unavailable", detail: "登录状态暂时无法读取，请稍后再试。" }, 503);
  }
  if (!user) return json({ error: "auth_required", detail: "先登录，讲解是进阶版功能。" }, 401);
  let sub;
  let usage;
  try {
    const subRows = await env.DB
      .prepare(`SELECT status, tier FROM subscriptions WHERE user_id = ?1 AND status = 'active' LIMIT 1`)
      .bind(user.userId)
      .all();
    sub = subRows.results?.[0];
    usage = await currentMonthUsage(env, user.userId);
  } catch {
    return json({ error: "storage_unavailable", detail: "订阅与额度暂时无法读取，本次不扣次数，请稍后再试。" }, 503);
  }
  if (!sub) return json({ error: "subscription_required", detail: "开通进阶版后可用。" }, 403);
  // 分级上限（D10）：进阶版之外一律按免费档限制。
  const limits = limitsForTier(sub.tier);
  if (text.length > limits.text) {
    return json({ error: "text_too_long", detail: `当前套餐单次讲解最长 ${limits.text} 字（进阶版 ${FEEDBACK_LIMITS.advanced.text} 字）。` }, 400);
  }
  if (turns.length > limits.history) {
    return json({ error: "history_too_long", detail: `当前套餐追问最多带 ${limits.history} 轮历史（进阶版 ${FEEDBACK_LIMITS.advanced.history} 轮）。` }, 400);
  }
  const isFollowUp = turns.length > 0 || followUp.length > 0;
  // 追问轮次与同一句讲解同属一次 feedback_session，不单独计数、不扣次数（契约）。
  if (!isFollowUp && usage.used >= FEEDBACK_MONTHLY_QUOTA) {
    return json({ error: "quota_exceeded", detail: `本月 ${FEEDBACK_MONTHLY_QUOTA} 次讲解已用完，下月 1 日重置。` }, 429);
  }
  let raw;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.LLM_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildFeedbackPrompt(scene, text, turns, followUp) }] }],
          generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
        }),
      },
    );
    if (!res.ok) {
      return json(
        { error: "llm_unavailable", upstream_status: res.status, detail: `讲解通道返回 ${res.status}，本次不扣次数，请稍后再试。` },
        502,
      );
    }
    const data = await res.json();
    raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  } catch {
    return json({ error: "llm_unavailable", detail: "讲解通道暂时不可用，本次不扣次数，请稍后再试。" }, 502);
  }
  let parsed;
  try {
    parsed = extractLlmJson(raw);
  } catch {
    return json({ error: "llm_unavailable", detail: "讲解结果解析失败，本次不扣次数，请稍后再试。" }, 502);
  }
  const corrections = Array.isArray(parsed.corrections) ? parsed.corrections.slice(0, 10) : [];
  const fluency = typeof parsed.fluency === "object" && parsed.fluency !== null ? parsed.fluency : { score: null, note: "" };
  // D11：逐条发音分项讲解（模型没给时是空数组，前端不为它显示占位）。
  const pronunciation = Array.isArray(parsed.pronunciation)
    ? parsed.pronunciation.slice(0, 6).map((p) => ({
        aspect: typeof p?.aspect === "string" ? p.aspect : "",
        heard: typeof p?.heard === "string" ? p.heard : "",
        tip: typeof p?.tip === "string" ? p.tip : "",
      }))
    : [];
  if (!isFollowUp) await bumpUsage(env, user.userId, usage.month).catch(() => {});
  return json({
    corrections,
    fluency,
    pronunciation,
    quota: { used: isFollowUp ? usage.used : usage.used + 1, monthly: FEEDBACK_MONTHLY_QUOTA },
  });
}

// ---------- GET /api/pay/plan ----------

async function payPlanHandler(request, env) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const user = await getSessionUser(request, env);
  if (!user) {
    return json({ tier: "free", subscription_status: "none", monthly_feedback_quota: 0, monthly_feedback_used: 0 });
  }
  const subRows = await env.DB
    .prepare(`SELECT tier, status, current_period_end FROM subscriptions WHERE user_id = ?1 AND status = 'active' LIMIT 1`)
    .bind(user.userId)
    .all();
  const sub = subRows.results?.[0];
  const usage = await currentMonthUsage(env, user.userId);
  if (!sub) {
    return json({ tier: "free", subscription_status: "none", monthly_feedback_quota: 0, monthly_feedback_used: usage.used });
  }
  return json({
    tier: sub.tier || "jinjiebie",
    subscription_status: sub.status,
    monthly_feedback_quota: FEEDBACK_MONTHLY_QUOTA,
    monthly_feedback_used: usage.used,
    renews_at: sub.current_period_end ?? null,
  });
}

// ---------- POST /api/_site/contact ----------

const contactHits = new Map(); // key -> [timestamps]
const CONTACT_WINDOW_MS = 3600_000;
const CONTACT_MAX_PER_WINDOW = 5;

function rateLimited(key, max, windowMs) {
  const now = Date.now();
  const hits = (contactHits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    contactHits.set(key, hits);
    return true;
  }
  hits.push(now);
  contactHits.set(key, hits);
  return false;
}

async function contactHandler(request, env, url) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ error: "storage_unavailable", detail: "数据库未绑定。" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_request" }, 400);
  }
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 5000) {
    return json({ error: "invalid_request", detail: "需要有效的 email 和不超过 5000 字的 message。" }, 400);
  }
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const visit = request.headers.get("x-shipsite-qa-visit") ?? "";
  const key = visit ? `visit:${visit}` : `ip:${ip}`;
  if (rateLimited(key, CONTACT_MAX_PER_WINDOW, CONTACT_WINDOW_MS)) {
    return json({ error: "rate_limited", detail: "发送太频繁，一小时后再试。" }, 429);
  }
  const payload = JSON.stringify({ name: typeof body?.name === "string" ? body.name.trim().slice(0, 200) : undefined, email, message });
  const path = typeof body?.path === "string" ? body.path.slice(0, 200) : url.pathname;
  const id = `msg_${randomHex(8)}`;
  await env.DB
    .prepare(`INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?1, ?2, ?3, ?4)`)
    .bind(id, path, payload, new Date().toISOString())
    .run();
  return json({ ok: true });
}

// ---------- Google 登录 ----------

const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function sessionCookie(sid, maxAge = SESSION_COOKIE_MAX_AGE) {
  return `fkj_session=${encodeURIComponent(sid)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function base64UrlDecodeJson(part) {
  const padded = part.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
}

async function googleStartHandler(request, env) {
  if (!env.GOOGLE_CLIENT_ID) {
    return honestPage(
      "登录还没有接入",
      `<p>站长还没有配置 Google 登录，所以现在暂时无法登录账户。</p><p>不过练习不需要账户：语音识别在浏览器里完成，练习记录只存在你的设备上。开通进阶版后，这里会是登录与订阅的入口。</p>`,
    );
  }
  const origin = new URL(request.url).origin;
  const state = randomHex(16);
  const redirectUri = `${origin}/api/auth/google/callback`;
  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");
  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl.toString(),
      "Set-Cookie": `fkj_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      "cache-control": "no-store",
    },
  });
}

async function googleCallbackHandler(request, env) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return honestPage("登录还没有接入", `<p>站长还没有配置 Google 登录，回调无法完成。</p>`);
  }
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookies = parseCookies(request);
  if (!code || !state || !cookies.fkj_oauth_state || state !== cookies.fkj_oauth_state) {
    return honestPage("登录没有完成", `<p>登录请求已过期或被中断，请回到账户页重新点「登录」。</p>`);
  }
  const origin = url.origin;
  let idToken;
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return honestPage("登录没有完成", `<p>Google 换取登录凭证失败（${tokenRes.status}），请稍后再试。</p>`);
    const tokenData = await tokenRes.json();
    idToken = tokenData.id_token;
    if (!idToken) return honestPage("登录没有完成", `<p>Google 没有返回登录凭证，请稍后再试。</p>`);
  } catch {
    return honestPage("登录没有完成", `<p>网络问题导致登录中断，请稍后再试。</p>`);
  }
  let claims;
  try {
    claims = base64UrlDecodeJson(idToken.split(".")[1]);
  } catch {
    return honestPage("登录没有完成", `<p>登录凭证无法读取，请稍后再试。</p>`);
  }
  const googleSub = String(claims.sub ?? "");
  const email = typeof claims.email === "string" ? claims.email : "";
  const name = typeof claims.name === "string" ? claims.name.slice(0, 200) : null;
  if (!googleSub || !email) return honestPage("登录没有完成", `<p>Google 账号缺少邮箱信息，无法建立账户。</p>`);
  const userId = `user_${googleSub.slice(0, 24)}`;
  await env.DB
    .prepare(
      `INSERT INTO users (id, email, name, google_sub) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT (google_sub) DO UPDATE SET email = excluded.email, name = excluded.name`,
    )
    .bind(userId, email, name, googleSub)
    .run();
  const sessionId = `sess_${randomHex(16)}`;
  const expiresAt = new Date(Date.now() + SESSION_COOKIE_MAX_AGE * 1000).toISOString();
  await env.DB
    .prepare(`INSERT INTO sessions (id, user_id, expires_at) VALUES (?1, ?2, ?3)`)
    .bind(sessionId, userId, expiresAt)
    .run();
  const clearState = "fkj_oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
  return new Response(null, {
    status: 302,
    headers: {
      Location: "/account/",
      "Set-Cookie": `${sessionCookie(sessionId)}\n${clearState}`,
      "cache-control": "no-store",
    },
  });
}

// ---------- 路由 ----------

export async function handleApiRequest(request, env, ctx) {
  const url = new URL(request.url);
  // API 路由不参与尾斜杠重定向：/api/feedback/ 与 /api/feedback 都命中。
  const path = url.pathname.replace(/\/+$/, "") || "/";
  try {
    switch (path) {
      case "/api/feedback":
        return await feedbackHandler(request, env);
      case "/api/pay/plan":
        return await payPlanHandler(request, env);
      case "/api/pay/checkout":
        // 销售暂停（publicSalesAllowed = false）：购买入口给一个跳转，而不是裸错误。
        return redirect("/pricing/");
      case "/api/pay/return":
      case "/api/pay/portal":
        return redirect("/account/");
      case "/api/pay/webhook":
        if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
        return json({ error: "sales_paused", detail: "站点销售暂停，未接入支付平台回调。" }, 503);
      case "/api/_site/contact":
        return await contactHandler(request, env, url);
      case "/api/_site/events":
        return json({ ok: true });
      case "/api/auth/google/start":
        return await googleStartHandler(request, env);
      case "/api/auth/google/callback":
        return await googleCallbackHandler(request, env);
      default:
        return json({ error: "not_found" }, 404);
    }
  } catch (err) {
    console.error(`api-error:${path}: ${err?.stack ?? err}`);
    return json({ error: "internal_error" }, 500);
  }
}

// 供需要了解计划数字的调用方使用（例如将来的展示位）。
export const PLAN_FACTS = {
  proMonthlyPrice: PRO_MONTHLY_PRICE,
  proAnnualPrice: PRO_ANNUAL_PRICE,
  introFirstMonthPrice: INTRO_FIRST_MONTH_PRICE,
  feedbackMonthlyQuota: FEEDBACK_MONTHLY_QUOTA,
};
