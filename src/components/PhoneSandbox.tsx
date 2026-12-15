import type { CSSProperties } from "react";
import {
  FRAME_HEIGHT,
  FRAME_WIDTH,
  PHONE_HEIGHT,
  PHONE_WIDTH,
  PREVIEW_STATE_META,
  PREVIEW_STATE_ORDER,
  SANDBOX_STATE_META,
  findTheme,
} from "../data";
import { usePhoneScale } from "../hooks/usePhoneScale";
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
import { SandboxScreen } from "./SandboxScreen";

interface PhoneSandboxProps {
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
  onPreviewChange: (next: PreviewState) => void;
  onRetryPreview: () => void;
  onHostEmit: (name: string, ...args: string[]) => void;
}

export function PhoneSandbox({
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
  onPreviewChange,
  onRetryPreview,
  onHostEmit,
}: PhoneSandboxProps) {
  const { stageRef, scale } = usePhoneScale();
  const meta = SANDBOX_STATE_META[state];
  const previewMeta = PREVIEW_STATE_META[previewState];
  const theme = findTheme(themeId);

  return (
    <section className="panel phone-panel" aria-label="手机沙盒预览">
      <header className="panel-head phone-head">
        <div>
          <h2>手机沙盒</h2>
        </div>
        <span className="size-chip">
          {PHONE_WIDTH} × {PHONE_HEIGHT}
        </span>
      </header>

      <div className="state-banner" data-tone={meta.tone}>
        <span className="state-banner-dot" aria-hidden="true" />
        <div>
          <strong>{meta.label}状态</strong>
          <p>{meta.description}</p>
        </div>
      </div>

      <div className="preview-bar">
        <span className="preview-label">预览模式</span>
        <div className="preview-options" role="group" aria-label="预览模式切换">
          {PREVIEW_STATE_ORDER.map((id: PreviewState) => {
            const item = PREVIEW_STATE_META[id];
            const active = previewState === id;
            return (
              <button
                key={id}
                type="button"
                className="preview-chip"
                data-active={active}
                aria-pressed={active}
                title={item.description}
                onClick={() => onPreviewChange(id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="phone-stage"
        ref={stageRef}
        style={{ height: `${Math.round(FRAME_HEIGHT * scale)}px` }}
      >
        <div
          className="phone-frame"
          style={{
            transform: `scale(${scale})`,
            width: `${FRAME_WIDTH}px`,
            height: `${FRAME_HEIGHT}px`,
          }}
        >
          <div
            className="phone-screen"
            data-theme={previewState === "dark" ? "dark" : "light"}
            role="group"
            aria-label={`375 × 812 手机预览，当前 ${meta.label}状态，${previewMeta.label}预览`}
            style={
              {
                "--phone-accent": theme.color,
                "--phone-accent-2": theme.color2,
                "--phone-accent-soft": theme.soft,
              } as CSSProperties
            }
          >
            <SandboxScreen
              title={title}
              description={description}
              section={section}
              icon={icon}
              themeId={themeId}
              wakeWord={wakeWord}
              capabilities={capabilities}
              state={state}
              published={published}
              previewState={previewState}
              storySteps={storySteps}
              storyAnswers={storyAnswers}
              storyAwaitingContinue={storyAwaitingContinue}
              storyInterludes={storyInterludes}
              collectedIds={collectedIds}
              onChoice={onChoice}
              onContinue={onContinue}
              onRestart={onRestart}
              onInterludeDone={onInterludeDone}
              onCollect={onCollect}
              onRetryPreview={onRetryPreview}
              onHostEmit={onHostEmit}
            />
          </div>
        </div>
      </div>
    </section>
  );
}