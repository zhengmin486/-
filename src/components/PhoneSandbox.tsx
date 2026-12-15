import { FRAME_HEIGHT, FRAME_WIDTH, PHONE_HEIGHT, PHONE_WIDTH, SANDBOX_STATE_META } from "../data";
import { usePhoneScale } from "../hooks/usePhoneScale";
import type { CapabilityId, Collectible, SandboxState, StoryChoice } from "../types";
import { SandboxScreen } from "./SandboxScreen";

interface PhoneSandboxProps {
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

export function PhoneSandbox({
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
}: PhoneSandboxProps) {
  const { stageRef, scale } = usePhoneScale();
  const meta = SANDBOX_STATE_META[state];

  return (
    <section className="panel phone-panel" aria-label="手机沙盒预览">
      <header className="panel-head phone-head">
        <div>
          <h2>手机沙盒</h2>
          <p className="panel-note">实时预览作品内容与互动效果。</p>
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

      <div
        className="phone-stage"
        ref={stageRef}
        style={{ height: `${Math.round(FRAME_HEIGHT * scale)}px` }}
      >
        <div
          className="phone-frame"
          style={{ transform: `scale(${scale})`, width: `${FRAME_WIDTH}px`, height: `${FRAME_HEIGHT}px` }}
        >
          <div className="phone-screen" role="group" aria-label={`375 × 812 手机预览，当前 ${meta.label}状态`}>
            <SandboxScreen
              title={title}
              description={description}
              capabilities={capabilities}
              state={state}
              published={published}
              choiceId={choiceId}
              collectedIds={collectedIds}
              storyChoices={storyChoices}
              onChoice={onChoice}
              onRestart={onRestart}
              onCollect={onCollect}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
