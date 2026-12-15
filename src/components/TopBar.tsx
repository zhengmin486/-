import { SANDBOX_STATE_META, SANDBOX_STATE_ORDER } from "../data";
import type { PublishStatus, SandboxState } from "../types";

const STATUS_TEXT: Record<PublishStatus, string> = {
  draft: "未发布",
  published: "已发布",
  dirty: "有未发布的修改",
};

interface TopBarProps {
  state: SandboxState;
  status: PublishStatus;
  onStateChange: (next: SandboxState) => void;
}

export function TopBar({ state, status, onStateChange }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            小
          </span>
          <span className="brand-text">
            <strong>小小世界</strong>
            <small>创作者工作台</small>
          </span>
        </div>

        <a className="subpage-link" href="./vibe.html" title="进入重构后的进阶子界面">
          <span aria-hidden="true">✦</span>
          能力工坊 · 子界面
        </a>

        <div className="state-cluster">
          <span className="state-cluster-label">沙盒状态</span>
          <div className="state-switcher" role="group" aria-label="沙盒状态切换">
            {SANDBOX_STATE_ORDER.map((id) => {
              const meta = SANDBOX_STATE_META[id];
              const active = state === id;
              return (
                <button
                  key={id}
                  type="button"
                  className="state-chip"
                  data-tone={meta.tone}
                  data-active={active}
                  aria-pressed={active}
                  onClick={() => onStateChange(id)}
                >
                  <span className="state-dot" aria-hidden="true" />
                  {meta.label}
                </button>
              );
            })}
          </div>
          <span className="status-pill" data-status={status} title="作品发布状态">
            <span className="status-pill-dot" aria-hidden="true" />
            {STATUS_TEXT[status]}
          </span>
        </div>
      </div>
    </header>
  );
}
