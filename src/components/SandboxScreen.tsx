import { useEffect, useRef, useState } from "react";
import {
  COLLECTIBLES,
  SANDBOX_STATE_META,
  SECTION_META,
  findTheme,
} from "../data";
import type {
  CapabilityId,
  Collectible,
  PreviewState,
  SandboxState,
  SectionId,
  StoryAnswer,
  StoryChoice,
  StoryInterludeKind,
  StoryInterludeResults,
  StoryStep,
} from "../types";
import { VoiceCapsule } from "../vibe/components/VoiceCapsule";
import { WheelGame } from "../vibe/components/WheelGame";
import { Icon } from "./Icon";

interface SandboxScreenProps {
  title: string;
  description: string;
  section: SectionId;
  icon: string;
  themeId: string;
  wakeWord: string;
  capabilities: CapabilityId[];
  state: SandboxState;
  published: boolean;
  previewState: PreviewState;
  storySteps: StoryStep[];
  storyAnswers: StoryAnswer[];
  storyAwaitingContinue: boolean;
  storyInterludes: StoryInterludeResults;
  collectedIds: string[];
  onChoice: (stepIndex: number, step: StoryStep, choice: StoryChoice) => void;
  onContinue: () => void;
  onRestart: () => void;
  onInterludeDone: (kind: StoryInterludeKind, result: string) => void;
  onCollect: (item: Collectible) => void;
  onRetryPreview: () => void;
  onHostEmit: (name: string, ...args: string[]) => void;
}

const TABS = [
  { icon: "grid", label: "世界" },
  { icon: "book", label: "剧情" },
  { icon: "bag", label: "收集" },
  { icon: "user", label: "我的" },
] as const;

function StatusIcons() {
  return (
    <span className="status-icons" aria-hidden="true">
      <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
        <rect x="0" y="7.5" width="3" height="3.5" rx="1" />
        <rect x="4.6" y="5.4" width="3" height="5.6" rx="1" />
        <rect x="9.2" y="3" width="3" height="8" rx="1" />
        <rect x="13.8" y="0.6" width="3" height="10.4" rx="1" />
      </svg>
      <svg
        width="15"
        height="11"
        viewBox="0 0 15 11"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      >
        <path d="M1.2 3.6a9.6 9.6 0 0 1 12.6 0" />
        <path d="M3.6 6.1a6.2 6.2 0 0 1 7.8 0" />
        <path d="M6.1 8.6a2.8 2.8 0 0 1 2.8 0" />
      </svg>
      <span className="battery">
        <span />
      </span>
    </span>
  );
}

export function SandboxScreen({
  title,
  description,
  section,
  icon,
  themeId,
  wakeWord,
  capabilities,
  state,
  published,
  previewState,
  storySteps,
  storyAnswers,
  storyAwaitingContinue,
  storyInterludes,
  collectedIds,
  onChoice,
  onContinue,
  onRestart,
  onInterludeDone,
  onCollect,
  onRetryPreview,
  onHostEmit,
}: SandboxScreenProps) {
  const running = state === "running";
  const meta = SANDBOX_STATE_META[state];
  const theme = findTheme(themeId);
  const sectionMeta = SECTION_META[section];
  const hasDialogue = capabilities.includes("dialogue");
  const hasCollect = capabilities.includes("collect");
  const allCollected = collectedIds.length === COLLECTIBLES.length;
  const totalSteps = storySteps.length;
  const allAnswered = storyAnswers.length >= totalSteps;
  const finished = allAnswered && !storyAwaitingContinue;
  const activeStepIndex = storyAnswers.length;
  const activeStep =
    !storyAwaitingContinue && !allAnswered ? storySteps[activeStepIndex] : null;
  const progressStep = finished
    ? totalSteps
    : storyAnswers.length + (storyAwaitingContinue ? 0 : 1);
  const progressLabel = finished
    ? "已完成"
    : `第 ${Math.min(progressStep, totalSteps)}/${totalSteps} 步`;

  const [playView, setPlayView] = useState<"home" | "wheel" | "voice">("home");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<number | null>(null);

  useEffect(() => {
    if (previewState !== "normal") setPlayView("home");
  }, [previewState]);

  useEffect(() => {
    return () => {
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    };
  }, []);

  useEffect(() => {
    if (running || flashTimer.current === null) return;
    window.clearTimeout(flashTimer.current);
    flashTimer.current = null;
    setFlash(null);
  }, [running]);

  // 每次选择或继续后，把剧情滚动到最新内容，模拟真实应用的新消息行为。
  useEffect(() => {
    if (playView !== "home") return;
    const node = scrollRef.current;
    if (!node) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduceMotion ? "auto" : "smooth";
    if (storyAnswers.length === 0 && !storyAwaitingContinue) {
      node.scrollTo({ top: 0, behavior });
      return;
    }
    node.scrollTo({ top: node.scrollHeight, behavior });
  }, [storyAnswers.length, storyAwaitingContinue, playView]);

  const handleCollect = (item: Collectible) => {
    if (!running || collectedIds.includes(item.id)) return;
    onCollect(item);
    setFlash(item.name);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 2200);
  };

  const interludeSummary = (kind: StoryInterludeKind, result: string) =>
    kind === "wheel" ? `今晚吃${result}` : `此刻心情 · ${result}`;

  const hasInterludeResult = Boolean(storyInterludes.wheel || storyInterludes.voice);

  if (previewState === "skeleton") {
    return (
      <div className="screen preview-screen" data-state={state} data-preview="skeleton">
        <div className="status-bar">
          <span className="status-time">9:41</span>
          <span className="island" aria-hidden="true" />
          <StatusIcons />
        </div>
        <div className="preview-skeleton" role="status" aria-label="正在加载">
          <div className="sk-line sk-line-sm" />
          <div className="sk-hero" />
          <div className="sk-row">
            <div className="sk-block" />
            <div className="sk-block" />
          </div>
          <div className="sk-line sk-line-lg" />
          <div className="sk-line" />
          <div className="sk-line sk-line-md" />
          <div className="sk-block sk-block-tall" />
        </div>
      </div>
    );
  }

  if (previewState === "error") {
    return (
      <div className="screen preview-screen" data-state={state} data-preview="error">
        <div className="status-bar">
          <span className="status-time">9:41</span>
          <span className="island" aria-hidden="true" />
          <StatusIcons />
        </div>
        <div className="preview-error" role="alert">
          <span className="preview-error-icon" aria-hidden="true">
            <Icon name="alert" size={26} />
          </span>
          <strong>页面加载失败</strong>
          <p>网络开小差了，点一下重新加载。</p>
          <button type="button" className="btn btn-primary preview-retry" onClick={onRetryPreview}>
            重新加载
          </button>
        </div>
      </div>
    );
  }

  if (playView !== "home") {
    return (
      <div className="screen" data-state={state} data-view={playView}>
        <div className="status-bar">
          <span className="status-time">9:41</span>
          <span className="island" aria-hidden="true" />
          <StatusIcons />
        </div>
        {playView === "wheel" ? (
          <WheelGame
            onBack={() => setPlayView("home")}
            onEmit={onHostEmit}
            disabled={!running}
            onResult={(item) => onInterludeDone("wheel", item.label)}
          />
        ) : (
          <VoiceCapsule
            onBack={() => setPlayView("home")}
            onEmit={onHostEmit}
            disabled={!running}
            onComplete={(mood) => onInterludeDone("voice", mood.label)}
          />
        )}
        {!running && (
          <div className="lock-bar">
            <Icon name="lock" size={12} />
            当前为{meta.label}状态，互动已锁定
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="screen" data-state={state} data-preview={previewState}>
      <div className="status-bar">
        <span className="status-time">9:41</span>
        <span className="island" aria-hidden="true" />
        <StatusIcons />
      </div>

      <div className="app-bar">
        <span className="app-back" aria-hidden="true">
          <Icon name="chevronLeft" size={16} />
        </span>
        <span className="app-title">
          <strong>小小世界</strong>
          <small>互动预览</small>
        </span>
        <span className="app-state" data-tone={meta.tone}>
          <span className="dot" aria-hidden="true" />
          {meta.label}
        </span>
      </div>

      <div className="screen-scroll" ref={scrollRef}>
        <section className="hero hero-with-cover">
          <img className="hero-cover" src="./rainy-street.jpg" alt="" decoding="async" />
          <span className="hero-shade" aria-hidden="true" />
          <span
            className="hero-badge"
            aria-hidden="true"
            style={{ background: theme.color, boxShadow: `0 10px 22px -10px ${theme.color}` }}
          >
            {icon}
          </span>
          <div className="hero-tags">
            <span className="hero-chip hero-chip-section">
              <span aria-hidden="true">{sectionMeta.emoji}</span>
              {sectionMeta.label}
            </span>
            <span className="hero-chip">互动作品</span>
            {published && <span className="hero-chip hero-chip-live">已发布</span>}
          </div>
          <h1>{title.trim() || "未命名作品"}</h1>
          <p>{description.trim() || "还没有简介"}</p>
          <div className="hero-meta">
            <span>唤醒词 · {wakeWord.trim() || "未设置"}</span>
            <span>{capabilities.length} 项互动能力</span>
          </div>
        </section>

        {!hasDialogue && (
          <section className="block preset-block">
            <div className="block-head">
              <h2>预设能力</h2>
              <span>2 个</span>
            </div>
            <div className="preset-grid">
              <button
                type="button"
                className="preset-card"
                data-tone="amber"
                disabled={!running}
                onClick={() => setPlayView("wheel")}
              >
                <span className="preset-emoji" aria-hidden="true">
                  🍜
                </span>
                <span className="preset-copy">
                  <strong>今晚吃什么转盘</strong>
                  <span>{storyInterludes.wheel ? `今晚吃${storyInterludes.wheel}` : "不知道吃什么就转一下。"}</span>
                  <em>剧情插曲 · 6 个选项</em>
                </span>
                <Icon name="arrowRight" size={14} />
              </button>
              <button
                type="button"
                className="preset-card"
                data-tone="blue"
                disabled={!running}
                onClick={() => setPlayView("voice")}
              >
                <span className="preset-emoji" aria-hidden="true">
                  🎙️
                </span>
                <span className="preset-copy">
                  <strong>AI 情绪语音胶囊</strong>
                  <span>
                    {storyInterludes.voice
                      ? `此刻心情 · ${storyInterludes.voice}`
                      : "选一种心情，听一段语音。"}
                  </span>
                  <em>剧情插曲 · 4 种心情</em>
                </span>
                <Icon name="arrowRight" size={14} />
              </button>
            </div>
          </section>
        )}

        {hasDialogue && (
          <section className="block">
            <div className="block-head">
              <h2>剧情</h2>
              <span>{progressLabel}</span>
            </div>

            <div className="chat story-thread">
              {storyAnswers.map((answer, index) => {
                const step = storySteps[index];
                if (!step) return null;
                const picked = step.choices.find((item) => item.id === answer.choiceId);
                return (
                  <div className="story-turn" key={step.id}>
                    <div className="story-step-head">
                      <span>第 {index + 1} 步</span>
                      <strong>{step.title}</strong>
                    </div>
                    {step.paragraphs.map((paragraph) => (
                      <p className="narration" key={paragraph}>
                        {paragraph}
                      </p>
                    ))}
                    {picked && (
                      <>
                        <div className="bubble bubble-user">{picked.label}</div>
                        <div className="bubble bubble-reply">{picked.response}</div>
                      </>
                    )}
                    {step.interludes && hasInterludeResult && (
                      <div className="story-interlude-results">
                        {step.interludes.map((item) => {
                          const result = storyInterludes[item.id];
                          if (!result) return null;
                          return (
                            <span key={item.id} className="interlude-result-chip">
                              <span aria-hidden="true">{item.emoji}</span>
                              {interludeSummary(item.id, result)}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {activeStep && (
                <div className="story-turn story-turn-active">
                  <div className="story-step-head">
                    <span>第 {activeStepIndex + 1} 步</span>
                    <strong>{activeStep.title}</strong>
                  </div>
                  {activeStep.paragraphs.map((paragraph) => (
                    <p className="narration" key={paragraph}>
                      {paragraph}
                    </p>
                  ))}
                  {activeStep.interludes && (
                    <div className="story-interlude-box">
                      <div className="story-interlude-head">
                        <span>剧情插曲</span>
                        <small>{activeStep.interludes.length} 个</small>
                      </div>
                      <div className="story-interlude-grid">
                        {activeStep.interludes.map((item) => {
                          const result = storyInterludes[item.id];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              className="story-interlude-card"
                              data-done={Boolean(result)}
                              disabled={!running}
                              onClick={() => setPlayView(item.id)}
                            >
                              <span className="interlude-emoji" aria-hidden="true">
                                {item.emoji}
                              </span>
                              <span className="interlude-copy">
                                <strong>{item.title}</strong>
                                <span>
                                  {result ? interludeSummary(item.id, result) : item.hint}
                                </span>
                              </span>
                              <Icon name={result ? "undo" : "arrowRight"} size={13} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div className="choice-list">
                    {activeStep.choices.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="choice-btn"
                        disabled={!running}
                        onClick={() => onChoice(activeStepIndex, activeStep, item)}
                      >
                        <span>{item.label}</span>
                        <Icon name="arrowRight" size={13} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {storyAwaitingContinue && (
                <button
                  type="button"
                  className="continue-btn"
                  disabled={!running}
                  onClick={onContinue}
                >
                  <span>{allAnswered ? "完成故事" : "继续"}</span>
                  <Icon
                    name={allAnswered ? "check" : "arrowRight"}
                    size={14}
                    strokeWidth={2.2}
                  />
                </button>
              )}

              {finished && (
                <div className="story-finish" role="status">
                  <span className="story-finish-icon" aria-hidden="true">
                    <Icon name="check" size={14} strokeWidth={2.4} />
                  </span>
                  <div className="story-finish-copy">
                    <strong>故事完成</strong>
                    <span>{totalSteps} 步都走完了，换个选择再看看。</span>
                  </div>
                  <button
                    type="button"
                    className="restart-btn story-restart"
                    disabled={!running}
                    onClick={onRestart}
                  >
                    <Icon name="undo" size={12} />
                    重新体验
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {hasCollect && (
          <section className="block">
            <div className="block-head">
              <h2>收集</h2>
              {flash ? (
                <span className="collect-flash" role="status" aria-live="polite">
                  <Icon name="spark" size={10} />
                  获得「{flash}」
                </span>
              ) : allCollected ? (
                <span className="collect-complete" role="status">
                  <Icon name="check" size={10} strokeWidth={2.4} />
                  全部集齐
                </span>
              ) : (
                <span>
                  {collectedIds.length}/{COLLECTIBLES.length} 已收集
                </span>
              )}
            </div>
            <div className="collect-grid">
              {COLLECTIBLES.map((item) => {
                const done = collectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="collect-tile"
                    data-collected={done}
                    disabled={!running || done}
                    onClick={() => handleCollect(item)}
                    aria-label={`${item.name}，${done ? "已收集" : "点击收集"}`}
                  >
                    <span className="collect-icon" aria-hidden="true">
                      <Icon name={done ? "check" : item.icon} size={15} />
                    </span>
                    <span className="collect-name">{item.name}</span>
                    <span className="collect-state">
                      {done ? "已收集" : running ? item.hint : "运行后可收集"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {!hasDialogue && !hasCollect && (
          <section className="block empty-block">
            <Icon name="info" size={18} />
            <strong>还没有启用互动能力</strong>
            <p>去左侧开启一项能力吧。</p>
          </section>
        )}
      </div>

      {!running && (
        <div className="lock-bar">
          <Icon name="lock" size={12} />
          当前为{meta.label}状态，互动已锁定
        </div>
      )}

      <nav className="tab-bar" aria-hidden="true">
        {TABS.map((tab, index) => (
          <span key={tab.label} className="tab" data-active={index === 0}>
            <span className="tab-icon">
              <Icon name={tab.icon} size={17} />
              {tab.label === "收集" && collectedIds.length > 0 && (
                <span className="tab-badge">{collectedIds.length}</span>
              )}
            </span>
            {tab.label}
          </span>
        ))}
      </nav>
      <div className="home-indicator" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}