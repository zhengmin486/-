import { Icon } from "./Icon";
import type { PublishStatus } from "../types";

const STATUS_TEXT: Record<PublishStatus, string> = {
  draft: "草稿 · 尚未发布",
  published: "已发布",
  dirty: "有未发布的修改",
};

interface TopBarProps {
  status: PublishStatus;
}

export function TopBar({ status }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="spark" size={18} strokeWidth={1.9} />
          </span>
          <span className="brand-text">
            <strong>小小世界</strong>
            <small>能力工坊 · 进阶子界面</small>
          </span>
        </div>

        <a className="topbar-home-link" href="./index.html" aria-label="返回初版主页">
          <Icon name="chevronLeft" size={14} />
          <span className="home-link-text">返回初版主页</span>
        </a>

        <div className="topbar-right">
          <span className="status-pill" data-status={status} title="能力发布状态">
            <span className="status-pill-dot" aria-hidden="true" />
            {STATUS_TEXT[status]}
          </span>
        </div>
      </div>
    </header>
  );
}