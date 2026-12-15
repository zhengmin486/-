import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PRESET_ABILITIES, SECTION_META, findTheme } from "../data";
import type { CapabilityDraft, PreviewState, PublishStatus } from "../types";
import { Icon } from "./Icon";
import { VoiceCapsule } from "./VoiceCapsule";
import { WheelGame } from "./WheelGame";

type ScreenView = "home" | "wheel" | "voice";

interface SandboxScreenProps {
  draft: CapabilityDraft;
  configBadge: string;
  status: PublishStatus;
  previewState: PreviewState;
  onPreviewStateChange: (next: PreviewState) => void;
  onEmit: (name: string, ...args: string[]) => void;
}

function PhoneStatusBar() {
  return (
    <div className="phone-statusbar" aria-hidden="true">
      <span className="status-time">9:41</span>
      <span className="status-island" />
      <span className="status-icons">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="0.8" />
          <rect x="4.5" y="5" width="3" height="6" rx="0.8" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="0.8" />
          <rect x="13.5" y="0" width="3" height="11" rx="0.8" />
        </svg>
        <svg
          width="16"
          height="11"
          viewBox="0 0 16 11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <path d="M1.2 3.6a9.6 9.6 0 0 1 13.6 0" />
          <path d="M3.6 6.2a6.2 6.2 0 0 1 8.8 0" />
          <circle cx="8" cy="9.1" r="1.1" fill="currentColor" stroke="none" />
        </svg>
        <span className="status-battery">
          <i />
        </span>
      </span>
    </div>
  );
}

function HomeView({
  draft,
  configBadge,
  status,
  onOpen,
}: {
  draft: CapabilityDraft;
  configBadge: string;
  status: PublishStatus;
  onOpen: (view: ScreenView) => void;
}) {
  const theme = findTheme(draft.themeId);
  const section = SECTION_META[draft.section];
  const statusLabel = status === "published" ? "已发布" : status === "dirty" ? "有修改" : "预览草稿";

  return (
    <div className="home-view">
      <header className="app-bar">
        <span className="app-logo" aria-hidden="true">
          小
        </span>
        <div className="app-bar-title">
          <strong>小小世界</strong>
          <span>发现好玩的小能力</span>
        </div>
        <span className="app-bar-me" aria-hidden="true">
          我
        </span>
      </header>

      <div className="screen-scroll home-scroll">
        <section
          className="world-card"
          style={{ background: `linear-gradient(135deg, ${theme.color}, ${theme.color2})` }}
          aria-label="小小世界入口卡片"
        >
          <span className="world-orb orb-a" aria-hidden="true" />
          <span className="world-orb orb-b" aria-hidden="true" />
          <div className="world-top">
            <span className="world-section-chip">
              {section.emoji} {section.label}
            </span>
            <span className="world-status-chip" data-status={status}>
              {statusLabel}
            </span>
          </div>
          <span className="world-icon" aria-hidden="true">
            {draft.icon}
          </span>
          <h1>{draft.name.trim() || "未命名能力"}</h1>
          <p>{draft.intro.trim() || "写一句话简介，让路过的人知道这里会发生什么。"}</p>
          <div className="world-foot">
            <span className="world-wake">
              <Icon name="spark" size={12} />
              唤醒词「{draft.wakeWord.trim() || "待设置"}」
            </span>
            <span className="world-badge-mini">{configBadge}</span>
          </div>
        </section>

        <div className="shelf-head">
          <h2>点开就能玩</h2>
          <span>2 个预设能力</span>
        </div>

        <div className="preset-list">
          {PRESET_ABILITIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="preset-card"
              data-tone={item.tone}
              onClick={() => onOpen(item.id)}
            >
              <span className="preset-icon" aria-hidden="true">
                {item.emoji}
              </span>
              <span className="preset-copy">
                <strong>{item.name}</strong>
                <span>{item.description}</span>
                <small>{item.meta}</small>
              </span>
              <span className="preset-go" aria-hidden="true">
                <Icon name="chevronRight" size={16} />
              </span>
            </button>
          ))}
        </div>

        <div className="wake-card" aria-label="唤醒词提示">
          <span className="wake-card-icon" aria-hidden="true">
            <Icon name="spark" size={15} />
          </span>
          <div className="wake-card-copy">
            <span>试着对小小世界说</span>
            <strong>「{draft.wakeWord.trim() || "待设置唤醒词"}」</strong>
          </div>
          <span className="wake-card-tag">唤醒词</span>
        </div>

        <p className="sync-note">— 入口卡片与左侧编辑实时同步 —</p>
      </div>

      <nav className="app-tabs" aria-label="小小世界底部导航">
        <span className="app-tab" data-active="true">
          <Icon name="grid" size={17} />
          世界
        </span>
        <span className="app-tab">
          <Icon name="compass" size={17} />
          发现
        </span>
        <span className="app-tab">
          <Icon name="user" size={17} />
          我的
        </span>
      </nav>
      <div className="home-indicator" aria-hidden="true" />
    </div>
  );
}

function SkeletonView({ note }: { note: string }) {
  return (
    <div className="home-view skeleton-view" aria-label="骨架屏加载中" aria-busy="true">
      <header className="app-bar">
        <span className="sk sk-logo" />
        <div className="sk-lines">
          <span className="sk sk-line w60" />
          <span className="sk sk-line w40" />
        </div>
      </header>
      <div className="screen-scroll home-scroll">
        <div className="sk sk-hero" />
        <div className="shelf-head">
          <span className="sk sk-line w40" />
          <span className="sk sk-line w20" />
        </div>
        <div className="sk sk-card" />
        <div className="sk sk-card" />
        <div className="sk-loading-note" role="status">
          <span className="mini-spinner" aria-hidden="true" />
          {note}
        </div>
      </div>
      <div className="home-indicator" aria-hidden="true" />
    </div>
  );
}

function ErrorView({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="error-view" role="alert">
      <div className="error-art" aria-hidden="true">
        <span>☁️</span>
        <i>!</i>
      </div>
      <h2>哎呀，加载走神了</h2>
      <p>接口开小差了（HTTP 500）。页面已经稳稳兜底，没有白屏，点一下重试就好。</p>
      <button type="button" className="play-cta retry-cta" onClick={onRetry}>
        <Icon name="refresh" size={16} />
        重新加载
      </button>
      <span className="error-code">TINY-WORLD · ERR_REQUEST_FAILED</span>
      <p className="play-tip">
        重试会向宿主上报 <code>emit('retryRequest', 'tiny-world/home')</code>，随后恢复为正常态。
      </p>
      <div className="home-indicator" aria-hidden="true" />
    </div>
  );
}

export function SandboxScreen({
  draft,
  configBadge,
  status,
  previewState,
  onPreviewStateChange,
  onEmit,
}: SandboxScreenProps) {
  const [view, setView] = useState<ScreenView>("home");
  const [retrying, setRetrying] = useState(false);
  const retryTimer = useRef<number | null>(null);
  const theme = findTheme(draft.themeId);

  useEffect(() => {
    if (previewState === "skeleton" || previewState === "error") {
      setView("home");
    }
    if (previewState !== "error") {
      if (retryTimer.current) {
        window.clearTimeout(retryTimer.current);
        retryTimer.current = null;
      }
      setRetrying(false);
    }
  }, [previewState]);

  useEffect(
    () => () => {
      if (retryTimer.current) window.clearTimeout(retryTimer.current);
    },
    [],
  );

  const handleRetry = () => {
    if (retrying) return;
    onEmit("retryRequest", "tiny-world/home");
    setView("home");
    setRetrying(true);
    if (retryTimer.current) window.clearTimeout(retryTimer.current);
    retryTimer.current = window.setTimeout(() => {
      retryTimer.current = null;
      setRetrying(false);
      onPreviewStateChange("normal");
    }, 1200);
  };

  const showSkeleton = previewState === "skeleton" || (previewState === "error" && retrying);

  return (
    <div
      className="phone-screen"
      data-theme={previewState === "dark" ? "dark" : "light"}
      data-preview={previewState}
      style={
        {
          "--cap-color": theme.color,
          "--cap-color-2": theme.color2,
        } as CSSProperties
      }
      role="group"
      aria-label="375 × 812 手机预览"
    >
      <PhoneStatusBar />

      {showSkeleton ? (
        <SkeletonView
          note={
            previewState === "error"
              ? "网络恢复中，正在重新加载小小世界…"
              : "弱网模拟中 · 正在加载小小世界…"
          }
        />
      ) : previewState === "error" ? (
        <ErrorView onRetry={handleRetry} />
      ) : view === "home" ? (
        <HomeView draft={draft} configBadge={configBadge} status={status} onOpen={setView} />
      ) : view === "wheel" ? (
        <WheelGame onBack={() => setView("home")} onEmit={onEmit} />
      ) : (
        <VoiceCapsule onBack={() => setView("home")} onEmit={onEmit} />
      )}
    </div>
  );
}