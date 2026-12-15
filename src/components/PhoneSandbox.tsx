import { FRAME_HEIGHT, FRAME_WIDTH, PHONE_HEIGHT, PHONE_WIDTH, SANDBOX_STATE_META } from "../data";
import { usePhoneScale } from "../hooks/usePhoneScale";
import type {
  CapabilityId,
  Collectible,
  SandboxState,
  StoryAnswer,
  StoryChoice,
  StoryStep,
} from "../types";
import { SandboxScreen } from "./SandboxScreen";

interface PhoneSandboxProps {
  title: string;
  description: string;
  capabilities: CapabilityId[];
  state: SandboxState;
  published: boolean;
  storySteps: StoryStep[];
  storyAnswers: StoryAnswer[];
  storyAwaitingContinue: boolean;
  collectedIds: string[];
  onChoice: (stepIndex: number, step: StoryStep, choice: StoryChoice) => void;
  onContinue: () => void;
  onRestart: () => void;
  onCollect: (item: Collectible) => void;
}

export function PhoneSandbox({
  title,
  description,
  capabilities,
  state,
  published,
  storySteps,
  storyAnswers,
  storyAwaitingContinue,
  collectedIds,
  onChoice,
  onContinue,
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
              storySteps={storySteps}
              storyAnswers={storyAnswers}
              storyAwaitingContinue={storyAwaitingContinue}
              collectedIds={collectedIds}
              onChoice={onChoice}
              onContinue={onContinue}
              onRestart={onRestart}
              onCollect={onCollect}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
