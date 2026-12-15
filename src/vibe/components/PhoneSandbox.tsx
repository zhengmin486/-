import { FRAME_HEIGHT, FRAME_WIDTH, PREVIEW_STATE_META, PREVIEW_STATE_ORDER } from "../data";
import { usePhoneScale } from "../hooks/usePhoneScale";
import type {
  CapabilityDraft,
  ConfigParseResult,
  PreviewState,
  PublishStatus,
  SdkEvent,
} from "../types";
import { SandboxScreen } from "./SandboxScreen";
import { SdkTerminal } from "./SdkTerminal";

interface PhoneSandboxProps {
  draft: CapabilityDraft;
  parsedConfig: ConfigParseResult;
  status: PublishStatus;
  previewState: PreviewState;
  onPreviewStateChange: (next: PreviewState) => void;
  events: SdkEvent[];
  onEmit: (name: string, ...args: string[]) => void;
  onClearEvents: () => void;
}

export function PhoneSandbox({
  draft,
  parsedConfig,
  status,
  previewState,
  onPreviewStateChange,
  events,
  onEmit,
  onClearEvents,
}: PhoneSandboxProps) {
  const { stageRef, scale } = usePhoneScale();
  const configBadge = parsedConfig.ok
    ? parsedConfig.config.action === "spin"
      ? "转盘玩法"
      : "语音胶囊"
    : "配置待完善";

  return (
    <section className="phone-panel" aria-label="手机沙盒预览">
      <header className="phone-panel-head">
        <div>
          <h2>手机沙盒</h2>
          <p>左侧的每次修改，都会实时同步到这台 375 × 812 的手机里。</p>
        </div>
        <span className="viewport-tag">
          <span aria-hidden="true" />
          375 × 812
        </span>
      </header>

      <div className="preview-bar-wrap">
        <div className="preview-bar-head">
          <span className="field-label">调试预览态</span>
          <span className="block-note">一键切换，观察异常与暗黑兜底</span>
        </div>
        <div className="preview-bar" role="group" aria-label="调试预览态切换">
          {PREVIEW_STATE_ORDER.map((id) => {
            const meta = PREVIEW_STATE_META[id];
            const active = previewState === id;
            return (
              <button
                key={id}
                type="button"
                className="preview-chip"
                data-tone={id}
                data-active={active}
                aria-pressed={active}
                onClick={() => onPreviewStateChange(id)}
              >
                <span className="preview-chip-dot" aria-hidden="true" />
                {meta.label}
              </button>
            );
          })}
        </div>
        <p className="preview-desc" data-tone={previewState} aria-live="polite">
          {PREVIEW_STATE_META[previewState].description}
        </p>
      </div>

      <div
        className="phone-stage"
        ref={stageRef}
        style={{ height: Math.round(FRAME_HEIGHT * scale) }}
      >
        <div
          className="phone-frame"
          style={{
            width: FRAME_WIDTH,
            height: FRAME_HEIGHT,
            transform: `scale(${scale})`,
          }}
        >
          <SandboxScreen
            draft={draft}
            configBadge={configBadge}
            status={status}
            previewState={previewState}
            onPreviewStateChange={onPreviewStateChange}
            onEmit={onEmit}
          />
        </div>
      </div>

      <SdkTerminal events={events} onClear={onClearEvents} />
    </section>
  );
}