"use client";

// 票面开口练习（kaichang-lianxi）——整站的工具本体。
// 受众：母语法语的人学中文（界面法语、语料中文）。
// 契约：root data-capability="kaichang-lianxi" data-operation="tool-spec"，
// data-state = idle | working | success | error；
// data-tool-input="scene"（选择）、data-tool-input="fallback-text"（文本）；
// [data-tool-output] = 识别文本收据；[data-record] = 麦克风开关（录音中标签含「Arrêter」）；
// [data-record-list] = 本地练习记录（第一条前隐藏）；
// [data-shipsite-example] = 真实例句示例控件（D14：填入场景+文本并落票），
//   配 [data-shipsite-example-credit] 署名（Tatoeba，CC BY 2.0 FR）；
// [data-feedback-followup] = 多轮追问输入（D10：请求带 history/followUp）；
// [data-shipsite-upgrade] = 进阶版讲解入口（503 时 root 出现 data-tool-blocker）。
// 文案全部来自 ui（lib/ui-strings.ts 经 props 传入）；场景素材来自 lib/scenes.ts。
// 识别与朗读语言：zh-CN（普通话）。

import { useCallback, useEffect, useRef, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";
import { SCENE_GROUPS, SCENES, sceneById, type SceneId } from "@/lib/scenes";


/* ---- 浏览器语音识别（Web Speech API）的最小类型 ---- */
type SRAlt = { transcript: string };
type SRResult = { isFinal: boolean; length: number; [index: number]: SRAlt };
type SRList = { length: number; isFinal?: boolean; [index: number]: SRResult };
type SREvent = { resultIndex: number; results: SRList };
type SRError = { error: string };
type SRInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: SRError) => void) | null;
  onend: (() => void) | null;
};
type SRCtor = new () => SRInstance;

function getSR(): SRCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/* ---- 数据 ---- */
type Line = { id: number; text: string; scene: SceneId; time: string; source: "typed" | "voice" };
type Rec = { scene: SceneId; text: string; time: string };
type PronunciationItem = { aspect: string; heard: string; tip: string };
type FeedbackResult = {
  corrections: { original: string; issue: string; fix: string; explanation: string }[];
  fluency: { score: number; note: string };
  pronunciation?: PronunciationItem[];
};
/* D10 多轮追问：请求随对话历史一起发送（与 backend/api.mjs 的 history/followUp 对应） */
type FbTurn = { role: "user" | "assistant"; text: string };
type FeedbackRequest = { scene: SceneId; text: string; history?: FbTurn[]; followUp?: string };
type FbState =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "empty" }
  | { kind: "auth" }
  | { kind: "plan" }
  | { kind: "quota" }
  | { kind: "pending"; code: string }
  | { kind: "refused"; detail: string }
  | { kind: "fail" }
  | { kind: "done" };

const RECORDS_KEY = "fkj-records-v1";

/* D14 示例：真实中文例句（Tatoeba 句库 #1850476，作者 egg0073，CC BY 2.0 FR），配「Se présenter」场景。 */
const EXAMPLE_SCENE: SceneId = "intro";
const EXAMPLE_TEXT = "我叫Tom。";


export default function PracticeTicket({ ui }: { ui: UiStrings }) {
  /* 输入按验收样例的「打开即填」规则取初值 */
  const [scene, setScene] = useState<SceneId>("cafe");
  const [text, setText] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [records, setRecords] = useState<Rec[]>([]);
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState<string | null>(null);
  const [phase, setPhase] = useState<"listen" | "transcribe" | "done" | null>(null);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [fb, setFb] = useState<FbState>({ kind: "idle" });
  const [fbResult, setFbResult] = useState<FeedbackResult | null>(null);
  const [blocker, setBlocker] = useState<string | null>(null);
  const [llmState, setLlmState] = useState<"idle" | "ready">("idle");
  const [showFr, setShowFr] = useState(false);
  const [rate, setRate] = useState("0.95");
  const [copied, setCopied] = useState(false);
  const [speak, setSpeak] = useState<{ id: string; paused: boolean } | null>(null);
  const [armClear, setArmClear] = useState(false);
  /* D10：讲解对话线程（user/assistant 轮次）与已追问的问题 */
  const [fbThread, setFbThread] = useState<FbTurn[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [followUpText, setFollowUpText] = useState("");
  /* 套餐档位：免费单次讲解 500 字、进阶版 2000 字（数字与 backend/api.mjs、定价合同一致） */
  const [plan, setPlan] = useState<"free" | "advanced">("free");
  const followUpRef = useRef<HTMLInputElement | null>(null);

  const idRef = useRef(1);
  const recRef = useRef<SRInstance | null>(null);
  const finalRef = useRef("");
  const errorRef = useRef<string | null>(null);
  const phaseTimer = useRef<number | null>(null);
  const clearTimer = useRef<number | null>(null);
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  /* 本地记录：挂载后读取，变更即持久化 */
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECORDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Rec[];
        if (Array.isArray(parsed)) setRecords(parsed.slice(0, 50));
      }
    } catch {
      /* 本地存储不可用：练习照常，只是不留记录 */
    }
  }, []);
  const persist = (next: Rec[]) => {
    try {
      window.localStorage.setItem(RECORDS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  /* 档位：讲解的长度上限跟套餐走（未登录一律免费档） */
  useEffect(() => {
    let alive = true;
    fetch("/api/pay/plan/")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { tier?: string } | null) => {
        if (alive && d && (d.tier === "jinjiebie" || d.tier === "advanced")) setPlan("advanced");
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  /* ---- 朗读（TTS，fr-FR）---- */
  const stopSpeak = useCallback(() => {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* ignore */
    }
    setSpeak(null);
  }, []);

  const playSpeech = useCallback(
    (id: string, words: string[], speed: number) => {
      const synth = window.speechSynthesis;
      if (!synth) {
        setMicNote(null);
        return;
      }
      synth.cancel();
      const utterances = words.map((word, i) => {
        const u = new SpeechSynthesisUtterance(word);
        u.lang = "zh-CN";
        u.rate = speed;
        if (i === words.length - 1) {
          u.onend = () => setSpeak(null);
        }
        return u;
      });
      utterances.forEach((u) => synth.speak(u));
      setSpeak({ id, paused: false });
    },
    [],
  );

  const togglePlay = (id: string, content: string, slow: boolean) => {
    if (speak?.id === id && !speak.paused) {
      window.speechSynthesis?.pause();
      setSpeak({ id, paused: true });
      return;
    }
    if (speak?.id === id && speak.paused) {
      window.speechSynthesis?.resume();
      setSpeak({ id, paused: false });
      return;
    }
    const speed = slow ? 0.6 : Number(rate) || 0.95;
    playSpeech(id, [content], speed);
  };

  const playWords = (id: string, content: string) => {
    /* 中文没有空格：逐字朗读当「mot à mot」；带空格的拉丁文本仍按词切。 */
    const words = /\s/.test(content.trim())
      ? content.split(/\s+/).filter(Boolean)
      : Array.from(content.replace(/[。，！？、,.!?；;：:]/g, "")).filter(Boolean);
    if (!words.length) return;
    playSpeech(`${id}-words`, words, 0.55);
  };

  useEffect(() => () => {
    try {
      recRef.current?.abort();
      window.speechSynthesis?.cancel();
    } catch {
      /* ignore */
    }
  }, []);

  /* ---- 主状态 ---- */
  const rootState = recording || phase === "listen" || phase === "transcribe" || fb.kind === "working"
    ? "working"
    : blocker
      ? "error"
      : lines.length > 0
        ? "success"
        : "idle";

  /* ---- 提交（打字路径：同步落票，400ms 内可见） ---- */
  const commit = useCallback(
    (raw: string, source: "typed" | "voice", sceneId: SceneId = scene) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      const now = new Date();
      const clock = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      setLines((prev) => [...prev, { id: idRef.current++, text: trimmed, scene: sceneId, time: clock, source }]);
      setRecords((prev) => {
        const next = [
          { scene: sceneId, text: trimmed, time: `${now.getDate()}/${now.getMonth() + 1} ${clock}` },
          ...prev,
        ].slice(0, 50);
        persist(next);
        return next;
      });
      setMicNote(null);
      setBlocker(null);
      if (phaseTimer.current) window.clearTimeout(phaseTimer.current);
      setPhase("done");
      phaseTimer.current = window.setTimeout(() => setPhase(null), 1600);
    },
    [scene],
  );

  const submitTyped = useCallback(() => {
    const value = text.trim();
    if (!value) {
      textRef.current?.focus();
      return;
    }
    commit(value, "typed");
  }, [text, commit]);

  /* ---- 录音（点击即换标签；识别器异步启动，启动前可再点一次取消） ---- */
  const startTimerRef = useRef<number | null>(null);
  const recordingRef = useRef(false);

  const clearStartTimer = () => {
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
  };

  const stopUi = () => {
    recordingRef.current = false;
    setRecording(false);
    setInterim(null);
  };

  const startMic = useCallback(() => {
    const SR = getSR();
    if (!SR) {
      setMicNote(ui.micUnsupported);
      textRef.current?.focus();
      return;
    }
    setMicNote(null);
    recordingRef.current = true;
    setRecording(true);
    setPhase("listen");
    finalRef.current = "";
    errorRef.current = null;
    clearStartTimer();
    /* 留出一拍让「停止」先画出来：识别器随后异步启动，失败时如实报错。 */
    startTimerRef.current = window.setTimeout(() => {
      startTimerRef.current = null;
      if (!recordingRef.current) return;
      try {
        const rec = new SR();
        recRef.current = rec;
        rec.lang = "zh-CN";
        rec.continuous = false;
        rec.interimResults = true;
        rec.onresult = (e) => {
          let interimText = "";
          for (let i = e.resultIndex; i < e.results.length; i += 1) {
            const r = e.results[i];
            if (r.isFinal) finalRef.current += r[0].transcript;
            else interimText += r[0].transcript;
          }
          if (interimText) setInterim(interimText);
        };
        rec.onerror = (e) => {
          errorRef.current = e.error;
          stopUi();
          if (e.error === "not-allowed" || e.error === "service-not-allowed") setMicNote(ui.micDenied);
          else if (e.error === "no-speech") setMicNote(ui.micNoSpeech);
          else setMicNote(ui.micError);
        };
        rec.onend = () => {
          stopUi();
          const heard = finalRef.current.trim();
          if (heard) {
            setPhase("transcribe");
            window.setTimeout(() => commit(heard, "voice"), 400);
          } else if (!errorRef.current) {
            setPhase(null);
            setMicNote(ui.micNoSpeech);
          }
        };
        rec.start();
      } catch {
        stopUi();
        setMicNote(ui.micError);
      }
    }, 400);
  }, [ui, commit]);

  const stopMic = () => {
    clearStartTimer();
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
  };

  const toggleMic = () => {
    if (recording) stopMic();
    else startMic();
  };

  /* ---- 主按钮：有字提交，无字开口 ---- */
  const onPrimary = () => {
    if (recording) {
      stopMic();
      return;
    }
    if (text.trim()) submitTyped();
    else startMic();
  };

  const hasText = text.trim().length > 0;
  /* 讲解的长度上限跟套餐走：免费 500 字、进阶版 2000 字（追问 300/600），与后端一致 */
  const textCap = plan === "advanced" ? 2000 : 500;
  const followUpCap = plan === "advanced" ? 600 : 300;

  /* ---- 进阶版讲解（服务端步骤；D10 多轮把历史随请求发送） ---- */
  const serializeFeedback = (r: FeedbackResult): string => {
    const parts: string[] = [`Fluidité ${r.fluency?.score ?? "?"}/100 : ${r.fluency?.note ?? ""}`];
    for (const c of r.corrections ?? []) {
      parts.push(`Correction : « ${c.original} » → « ${c.fix} » (${c.issue}${c.explanation ? ` ; ${c.explanation}` : ""})`);
    }
    for (const p of r.pronunciation ?? []) {
      parts.push(`Prononciation · ${p.aspect} : ${p.heard}${p.tip ? ` ; ${p.tip}` : ""}`);
    }
    return parts.join(" ");
  };

  const requestFeedback = async (payload: FeedbackRequest): Promise<FeedbackResult | null> => {
    try {
      const res = await fetch("/api/feedback/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 503) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        const code = data.error ?? "llm_not_connected";
        setBlocker(code);
        setFb({ kind: "pending", code });
        return null;
      }
      if (res.status === 401) {
        setFb({ kind: "auth" });
        return null;
      }
      if (res.status === 403) {
        setFb({ kind: "plan" });
        return null;
      }
      if (res.status === 429) {
        setFb({ kind: "quota" });
        return null;
      }
      if (res.status === 400) {
        const data = (await res.json().catch(() => ({}))) as { error?: string; detail?: string };
        setFb({ kind: "refused", detail: data.detail ?? data.error ?? "invalid_request" });
        return null;
      }
      if (!res.ok) {
        setFb({ kind: "fail" });
        return null;
      }
      return (await res.json()) as FeedbackResult;
    } catch {
      setFb({ kind: "fail" });
      return null;
    }
  };

  const runFeedback = async () => {
    const latest = lines[lines.length - 1];
    if (!latest) {
      setFb({ kind: "empty" });
      return;
    }
    setFb({ kind: "working" });
    const data = await requestFeedback({ scene, text: latest.text });
    if (!data) return;
    setFbResult(data);
    setFbThread([
      { role: "user", text: latest.text },
      { role: "assistant", text: serializeFeedback(data) },
    ]);
    setFollowUps([]);
    setFollowUpText("");
    setFb({ kind: "done" });
    setLlmState("ready");
  };

  /* 追问：把已发生的对话线程随请求发送，讲解在同一句上继续 */
  const sendFollowUp = async () => {
    const latest = lines[lines.length - 1];
    const question = followUpText.trim();
    if (!latest || !question) {
      followUpRef.current?.focus();
      return;
    }
    setFb({ kind: "working" });
    const data = await requestFeedback({
      scene,
      text: latest.text,
      history: fbThread,
      followUp: question,
    });
    if (!data) return;
    setFbResult(data);
    setFbThread((prev) => [
      ...prev,
      { role: "user", text: question },
      { role: "assistant", text: serializeFeedback(data) },
    ]);
    setFollowUps((prev) => [...prev, question]);
    setFollowUpText("");
    setFb({ kind: "done" });
  };

  /* D14 示例：真实例句一键填入场景与文本并落票 */
  const applyExample = () => {
    setScene(EXAMPLE_SCENE);
    commit(EXAMPLE_TEXT, "typed", EXAMPLE_SCENE);
  };

  /* ---- 记录操作 ---- */
  const deleteRecord = (index: number) => {
    setRecords((prev) => {
      const next = prev.filter((_, i) => i !== index);
      persist(next);
      return next;
    });
  };
  const clearAll = () => {
    if (!armClear) {
      setArmClear(true);
      if (clearTimer.current) window.clearTimeout(clearTimer.current);
      clearTimer.current = window.setTimeout(() => setArmClear(false), 3500);
      return;
    }
    if (clearTimer.current) window.clearTimeout(clearTimer.current);
    setArmClear(false);
    setRecords([]);
    persist([]);
  };

  const current = sceneById(scene);

  const copyLatest = async () => {
    const latest = lines[lines.length - 1];
    if (!latest) return;
    try {
      await navigator.clipboard.writeText(latest.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* 剪贴板不可用则忽略 */
    }
  };

  return (
    <>
    <section
      id="tool"
      className="ticket"
      data-capability="kaichang-lianxi"
      data-operation="tool-spec"
      data-state={rootState}
      data-llm-state={llmState}
      {...(blocker ? { "data-tool-blocker": blocker } : {})}
    >
      <div className={lines.length > 0 ? "ticket-pad has-result" : "ticket-pad"}>
      <div className="ticket-main">
        <div className="ticket-head-row">
          <span className="ticket-stamp">{ui.ticketTitle}</span>
          <span className="pill pill-mimosa">{ui.noSignupBadge}</span>
        </div>

        <label className="ticket-label" htmlFor="fk-scene">
          {ui.sceneLabel}
        </label>
        <select
          id="fk-scene"
          className="field"
          data-tool-input="scene"
          value={scene}
          onChange={(e) => {
            setScene(e.target.value as SceneId);
            setShowFr(false);
            stopSpeak();
          }}
        >
          {SCENE_GROUPS.map((group) => (
            <optgroup key={group} label={group}>
              {SCENES.filter((s) => s.group === group).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <label className="ticket-label" htmlFor="fk-text">
          {ui.typedLabel}
        </label>
        <div className="ticket-input-row">
          <textarea
            id="fk-text"
            ref={textRef}
            className="field field-area"
            data-tool-input="fallback-text"
            rows={2}
            maxLength={textCap}
            value={text}
            placeholder={ui.typedPlaceholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitTyped();
              }
            }}
          />
          <button
            type="button"
            className="mic-btn"
            data-record="mic"
            data-recording={recording ? "true" : "false"}
            aria-pressed={recording}
            aria-label={recording ? ui.micStop : ui.micAria}
            onClick={toggleMic}
          >
            <span className="mic-dot" aria-hidden="true" />
            {recording ? ui.micStop : ui.micIdle}
          </button>
        </div>
        <p className="ticket-hint">{ui.typedHint}</p>

        <div className="capability-actions" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="btn btn-primary primary"
            data-tool-primary
            data-jtbd-action
            data-ready={hasText || recording ? "true" : "false"}
            onClick={onPrimary}
          >
            {recording ? ui.micStop : hasText ? ui.primaryTyped : ui.primaryIdle}
          </button>
        </div>

        {/* D14 示例：真实例句（Tatoeba #1850476，CC BY 2.0 FR），一键填入场景与文本并落票 */}
        <div className="ticket-example">
          <button type="button" className="example-btn" data-shipsite-example onClick={applyExample}>
            {ui.exampleRun}
          </button>
          <span className="example-credit" data-shipsite-example-credit>
            {ui.exampleCredit}
            <a href="https://tatoeba.org/eng/sentences/show/7668724" rel="noopener noreferrer">
              {ui.exampleCreditSource}
            </a>
          </span>
        </div>

        {phase ? (
          <div className="stage-track" aria-live="polite">
            <span className="stage" data-on={phase === "listen"} data-done={phase !== "listen"}>
              {ui.stageListen}
            </span>
            <span className="stage-arrow" aria-hidden="true">
              →
            </span>
            <span className="stage" data-on={phase === "transcribe"} data-done={phase === "done"}>
              {ui.stageTranscribe}
            </span>
            <span className="stage-arrow" aria-hidden="true">
              →
            </span>
            <span className="stage" data-on={phase === "done"} data-done={phase === "done"}>
              {ui.stageDone}
            </span>
          </div>
        ) : null}
        {phase === "listen" && interim ? (
          <p className="stage-listen-hint">
            {ui.listeningHeard}
            <span className="french-inline"> {interim}</span>
          </p>
        ) : null}
        {phase === "listen" && !interim ? (
          <p className="stage-listen-hint">{ui.listeningHint}</p>
        ) : null}
        {phase === "transcribe" ? <p className="stage-listen-hint">{ui.transcribingHint}</p> : null}
        {micNote ? (
          <p className="status-note status-error" role="status">
            {micNote}
          </p>
        ) : null}

        {/* 本地练习记录：第一条记录前隐藏 */}
        {records.length > 0 ? (
          <div className="record-box">
            <div className="record-head">
              <span className="record-title">{ui.recordListTitle}</span>
              <span className="record-count">
                {records.length} {ui.recordCount}
              </span>
              <button type="button" className="record-clear" onClick={clearAll}>
                {armClear ? ui.recordClearConfirm : ui.recordClear}
              </button>
            </div>
            <ul className="record-list" data-record-list>
              {records.map((rec, i) => (
                <li key={`${rec.time}-${i}`}>
                  <span className="record-time">{rec.time}</span>
                  <span className="french-line">{rec.text}</span>
                  <button
                    type="button"
                    className="speak-btn"
                    aria-pressed={speak?.id === `rec-${i}` ? !speak.paused : undefined}
                    onClick={() => togglePlay(`rec-${i}`, rec.text, false)}
                    aria-label={ui.recordReplay}
                  >
                    ▶
                  </button>
                  <button
                    type="button"
                    className="record-del"
                    onClick={() => deleteRecord(i)}
                    aria-label={ui.recordDelete}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
        {lines.length > 0 ? (
        <div className="ticket-side">
        {/* 识别文本收据（工具结果落在这里） */}
        <div className="receipt" data-tool-output>
          <div className="receipt-head">
            <span>{ui.outputLabel}</span>
            <span>{current.short}</span>
          </div>
          {lines.length === 0 ? (
            <p className="receipt-empty">{ui.outputEmpty}</p>
          ) : (
            lines.map((line) => (
              <div className="receipt-line rise-in" key={line.id}>
                <p className="french-line">{line.text}</p>
                <div className="receipt-meta">
                  <span>{line.time}</span>
                  <span>{sceneById(line.scene).short}</span>
                  <span>{line.source === "voice" ? "🎙" : "⌨"}</span>
                </div>
                <div className="line-actions">
                  <button
                    type="button"
                    className="speak-btn"
                    aria-pressed={speak?.id === `line-${line.id}` ? !speak.paused : undefined}
                    onClick={() => togglePlay(`line-${line.id}`, line.text, false)}
                  >
                    {speak?.id === `line-${line.id}` ? (speak.paused ? ui.speakResume : ui.speakPause) : ui.speakPlay}
                  </button>
                  <button
                    type="button"
                    className="speak-btn"
                    onClick={() => playWords(`line-${line.id}`, line.text)}
                  >
                    {ui.speakSlow}
                  </button>
                  {line.id === lines[lines.length - 1].id ? (
                    <button type="button" className="speak-btn" onClick={copyLatest}>
                      {copied ? ui.copied : ui.copyLine}
                    </button>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>

        {/* 对话辅助：对方可能的接话（整句/逐词/慢速/翻译/语速） */}
        {lines.length > 0 ? (
          <div className="ticket-reply">
            <span className="ticket-label" style={{ marginTop: 0 }}>
              {ui.replyLabel}
            </span>
            <p className="french-line">{current.reply}</p>
            <p className="pinyin-line" lang="zh-Latn">{current.replyPinyin}</p>
            {showFr ? <p className="zh-line">{current.replyFr}</p> : null}
            <div className="line-actions">
              <button
                type="button"
                className="speak-btn"
                aria-pressed={speak?.id === "reply" ? !speak.paused : undefined}
                onClick={() => togglePlay("reply", current.reply, false)}
              >
                {speak?.id === "reply" ? (speak.paused ? ui.speakResume : ui.speakPause) : ui.speakPlay}
              </button>
              <button type="button" className="speak-btn" onClick={() => playWords("reply", current.reply)}>
                {ui.speakWords}
              </button>
              <button
                type="button"
                className="speak-btn"
                aria-pressed={showFr}
                onClick={() => setShowFr((v) => !v)}
              >
                {showFr ? ui.translateHide : ui.translateShow}
              </button>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.85rem" }}>
                {ui.speedLabel}
                <select
                  className="field speed-select"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  aria-label={ui.speedLabel}
                >
                  <option value="0.95">{ui.speedNormal}</option>
                  <option value="0.7">{ui.speedSlow}</option>
                  <option value="0.55">{ui.speedSlower}</option>
                </select>
              </label>
            </div>
          </div>
        ) : null}

        </div>
        ) : null}
      </div>
    </section>

    {/* 讲解存根：票面下方的一段（免费结果完整，付费只加讲解） */}
        {/* 进阶版讲解入口（免费结果永远完整可用，付费只加讲解） */}
        <div className="ticket-feedback">
          <div className="feedback-row">
            <span className="feedback-lead">{ui.feedbackOneLine}</span>
          </div>
          <div className="feedback-row">
            <button
              type="button"
              className="btn btn-secondary"
              data-shipsite-upgrade
              aria-disabled={fb.kind === "working"}
              onClick={runFeedback}
            >
              {fb.kind === "working" ? ui.feedbackWorking : ui.feedbackRun}
            </button>
            <a className="link-quiet" href="/pricing/">
              {ui.feedbackPricingLink}
            </a>
          </div>
          {fb.kind === "empty" ? (
            <p className="feedback-msg" role="status">
              <span className="status-note">{ui.feedbackEmpty}</span>
            </p>
          ) : null}
          {fb.kind === "pending" ? (
            <p className="status-note" role="status" data-tool-blocker={fb.code}>
              {ui.feedbackChannelPending}
            </p>
          ) : null}
          {fb.kind === "auth" ? (
            <p className="status-note" role="status">
              {ui.feedbackNeedsAuth}{" "}
              <a className="link-quiet" href="/pricing/">
                {ui.feedbackPricingLink}
              </a>
            </p>
          ) : null}
          {fb.kind === "plan" ? (
            <p className="status-note" role="status">
              {ui.feedbackNeedsPlan}{" "}
              <a className="link-quiet" href="/pricing/">
                {ui.feedbackPricingLink}
              </a>
            </p>
          ) : null}
          {fb.kind === "quota" ? (
            <p className="status-note" role="status">
              {ui.feedbackQuota}
            </p>
          ) : null}
          {fb.kind === "fail" ? (
            <p className="status-note status-error" role="status">
              {ui.feedbackFailed}
            </p>
          ) : null}
          {fb.kind === "refused" ? (
            <p className="status-note status-error" role="status">
              {ui.feedbackRefused}
              {fb.detail}
            </p>
          ) : null}
          {fb.kind === "done" && fbResult ? (
            <div className="fb-result rise-in">
              <div className="fb-score-row">
                <span className="fb-score">{fbResult.fluency.score}</span>
                <span className="fb-score-note">
                  {ui.fluencyLabel} · {fbResult.fluency.note}
                </span>
              </div>
              {fbResult.corrections.map((c, i) => (
                <div className="fb-item" key={i}>
                  <span className="fb-tag">{ui.correctionsLabel}</span>
                  <p className="french-line">{c.original}</p>
                  <p className="fix-line">
                    {ui.correctionFix}：{c.fix}
                  </p>
                  <p>
                    {ui.correctionIssue}：{c.issue}
                  </p>
                  <p>
                    {ui.correctionWhy}：{c.explanation}
                  </p>
                </div>
              ))}
              {/* D11：发音分项讲解——响应里有才渲染，没有就不显示占位 */}
              {fbResult.pronunciation && fbResult.pronunciation.length > 0 ? (
                <div className="fb-pron">
                  <span className="fb-tag">{ui.pronunciationLabel}</span>
                  {fbResult.pronunciation.map((p, i) => (
                    <div className="fb-item" key={`pron-${i}`}>
                      <p className="fix-line">{p.aspect}</p>
                      {p.heard ? (
                        <p>
                          {ui.pronHeard}：{p.heard}
                        </p>
                      ) : null}
                      {p.tip ? (
                        <p>
                          {ui.pronTip}：{p.tip}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
          {fb.kind === "done" ? (
            <div className="followup-row">
              <input
                ref={followUpRef}
                type="text"
                className="field followup-input"
                data-feedback-followup
                value={followUpText}
                maxLength={followUpCap}
                placeholder={ui.followupPlaceholder}
                aria-label={ui.followupLabel}
                onChange={(e) => setFollowUpText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sendFollowUp();
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-secondary followup-send"
                aria-disabled={!followUpText.trim()}
                onClick={sendFollowUp}
              >
                {ui.followupSend}
              </button>
            </div>
          ) : null}
          {followUps.length > 0 ? (
            <p className="followup-log">
              {followUps.length} {ui.followupTurns} · {followUps[followUps.length - 1]}
            </p>
          ) : null}
        </div>

        <p className="ticket-privacy">
          {ui.privacyLocal}
          <a href="/privacy/">{ui.privacyPolicy}</a>.
        </p>
    </>
  );
}
