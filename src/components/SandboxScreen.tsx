import { useEffect, useRef, useState } from "react";
import { COLLECTIBLES, SANDBOX_STATE_META, STORY } from "../data";
import type { CapabilityId, Collectible, SandboxState, StoryChoice } from "../types";
import { Icon } from "./Icon";

interface SandboxScreenProps {
  title: string;
  description: string;
  capabilities: CapabilityId[];
  state: SandboxState;
  published: boolean;
  choiceId: string | null;
  collectedIds: string[];
  storyChoices: StoryChoice[];
  onChoice: (choice: StoryChoice) => void;
  onRestart: () => void;
  onCollect: (item: Collectible) => void;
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
      <svg width="15" height="11" viewBox="0 0 15 11" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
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
  capabilities,
  state,
  published,
  choiceId,
  collectedIds,
  storyChoices,
  onChoice,
  onRestart,
  onCollect,
}: SandboxScreenProps) {
  const running = state === "running";
  const meta = SANDBOX_STATE_META[state];
  const hasDialogue = capabilities.includes("dialogue");
  const hasCollect = capabilities.includes("collect");
  const choice = storyChoices.find((item) => item.id === choiceId) ?? null;
  const allCollected = collectedIds.length === COLLECTIBLES.length;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<number | null>(null);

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

  // 选择后把对话区滚动到反馈位置，模拟真实应用的“新消息”行为。
  useEffect(() => {
    if (!choice) return;
    const node = scrollRef.current;
    if (!node) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({ top: node.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [choice]);

  const handleCollect = (item: Collectible) => {
    if (!running || collectedIds.includes(item.id)) return;
    onCollect(item);
    setFlash(item.name);
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 2200);
  };

  return (
    <div className="screen" data-state={state}>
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
          <div className="hero-tags">
            <span className="hero-chip">互动作品</span>
            {published && <span className="hero-chip hero-chip-live">已发布</span>}
          </div>
          <h1>{title.trim() || "未命名作品"}</h1>
          <p>{description.trim() || "还没有简介"}</p>
          <div className="hero-meta">
            <span>{capabilities.length} 项互动能力</span>
            <span>作者 · 小小世界</span>
          </div>
        </section>

        {hasDialogue && (
          <section className="block">
            <div className="block-head">
              <h2>剧情</h2>
              <span>{choice ? "已选择" : "选择一个回应"}</span>
            </div>

            <div className="chat">
              {STORY.paragraphs.map((paragraph) => (
                <p className="narration" key={paragraph}>
                  {paragraph}
                </p>
              ))}
              {choice && (
                <>
                  <div className="bubble bubble-user">{choice.label}</div>
                  <div className="bubble bubble-reply">{choice.response}</div>
                  <button
                    type="button"
                    className="restart-btn"
                    disabled={!running}
                    onClick={onRestart}
                  >
                    <Icon name="undo" size={12} />
                    重新体验
                  </button>
                </>
              )}
            </div>

            {!choice && (
              <div className="choice-list">
                {storyChoices.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="choice-btn"
                    disabled={!running}
                    onClick={() => onChoice(item)}
                  >
                    <span>{item.label}</span>
                    <Icon name="arrowRight" size={13} />
                  </button>
                ))}
              </div>
            )}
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
