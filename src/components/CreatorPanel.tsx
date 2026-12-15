import { CAPABILITIES, capabilityNames } from "../data";
import type {
  CapabilityId,
  Draft,
  FormErrors,
  PublishStatus,
} from "../types";
import { Icon } from "./Icon";

const STEPS = [
  { label: "基础信息", hint: "名称与简介" },
  { label: "能力配置", hint: "互动能力" },
  { label: "确认发布", hint: "检查并发布" },
];

const TITLE_LIMIT = 24;
const DESCRIPTION_LIMIT = 120;

interface CreatorPanelProps {
  draft: Draft;
  step: number;
  errors: FormErrors;
  notice: string;
  status: PublishStatus;
  publishedAt: string | null;
  onFieldChange: (patch: Partial<Draft>) => void;
  onToggleCapability: (id: CapabilityId) => void;
  onStepChange: (step: number) => void;
  onNext: () => void;
  onBack: () => void;
  onPublish: () => void;
}

export function CreatorPanel({
  draft,
  step,
  errors,
  notice,
  status,
  publishedAt,
  onFieldChange,
  onToggleCapability,
  onStepChange,
  onNext,
  onBack,
  onPublish,
}: CreatorPanelProps) {
  const enabledNames = capabilityNames(draft.capabilities);
  const publishLabel = status === "draft" ? "确认发布" : "更新发布";

  return (
    <section className="panel creator-panel" aria-label="创作发布台">
      <header className="panel-head">
        <div>
          <h2>创建作品</h2>
          <p className="panel-note">三个步骤完成配置，右侧沙盒会实时同步你的改动。</p>
        </div>
        <span className="step-badge">
          STEP {step + 1}
          <span>/ 3</span>
        </span>
      </header>

      <nav className="step-nav" aria-label="创建步骤">
        <ol>
          {STEPS.map((item, index) => {
            const state = index === step ? "current" : index < step ? "done" : "todo";
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className="step-item"
                  data-state={state}
                  aria-current={index === step ? "step" : undefined}
                  onClick={() => onStepChange(index)}
                >
                  <span className="step-index" aria-hidden="true">
                    {state === "done" ? <Icon name="check" size={13} strokeWidth={2.2} /> : index + 1}
                  </span>
                  <span className="step-copy">
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="step-track" aria-hidden="true">
          <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </nav>

      <div className="step-body">
        {step === 0 && (
          <div className="form-block">
            <div className="form-heading">
              <h3>先介绍你的作品</h3>
              <p>名称会出现在手机顶部，简介决定读者第一眼看到的氛围。</p>
            </div>

            <div className="field" data-invalid={Boolean(errors.title)}>
              <div className="field-head">
                <label htmlFor="work-title">作品名称</label>
                <span className="field-count">
                  {draft.title.length}/{TITLE_LIMIT}
                </span>
              </div>
              <input
                id="work-title"
                className="text-input"
                value={draft.title}
                maxLength={TITLE_LIMIT}
                placeholder="例如：雨后的街角"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "work-title-error" : "work-title-hint"}
                onChange={(event) => onFieldChange({ title: event.target.value })}
              />
              {errors.title ? (
                <p className="field-error" id="work-title-error">
                  <Icon name="alert" size={12} />
                  {errors.title}
                </p>
              ) : (
                <p className="field-hint" id="work-title-hint">
                  2–24 个字符，建议使用有画面感的名字。
                </p>
              )}
            </div>

            <div className="field" data-invalid={Boolean(errors.description)}>
              <div className="field-head">
                <label htmlFor="work-description">内容简介</label>
                <span className="field-count">
                  {draft.description.length}/{DESCRIPTION_LIMIT}
                </span>
              </div>
              <textarea
                id="work-description"
                className="text-area"
                value={draft.description}
                maxLength={DESCRIPTION_LIMIT}
                rows={4}
                placeholder="用一两句话描述这个故事发生了什么。"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? "work-description-error" : "work-description-hint"}
                onChange={(event) => onFieldChange({ description: event.target.value })}
              />
              {errors.description ? (
                <p className="field-error" id="work-description-error">
                  <Icon name="alert" size={12} />
                  {errors.description}
                </p>
              ) : (
                <p className="field-hint" id="work-description-hint">
                  至少 8 个字，会显示在手机预览的作品卡片中。
                </p>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="form-block">
            <div className="form-heading">
              <h3>选择作品能力</h3>
              <p>两项能力可以同时启用，切换后手机预览会立即变化。</p>
            </div>

            <div className="cap-list" role="group" aria-label="作品能力">
              {CAPABILITIES.map((item) => {
                const checked = draft.capabilities.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="cap-card"
                    data-selected={checked}
                    aria-pressed={checked}
                    onClick={() => onToggleCapability(item.id)}
                  >
                    <span className="cap-icon" aria-hidden="true">
                      <Icon name={item.icon} size={17} />
                    </span>
                    <span className="cap-body">
                      <strong>{item.name}</strong>
                      <span className="cap-summary">{item.summary}</span>
                      <span className="cap-state">
                        {checked ? (
                          <>
                            <Icon name="check" size={11} strokeWidth={2.4} />
                            已启用 · 预览中可体验
                          </>
                        ) : (
                          "未启用"
                        )}
                      </span>
                    </span>
                    <span className="switch" data-on={checked} aria-hidden="true">
                      <span />
                    </span>
                  </button>
                );
              })}
            </div>

            {errors.capabilities ? (
              <p className="field-error" role="alert">
                <Icon name="alert" size={12} />
                {errors.capabilities}
              </p>
            ) : (
              <p className="field-hint">
                当前启用 {enabledNames.length} 项：
                {enabledNames.length ? enabledNames.join(" · ") : "无"}
              </p>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="form-block">
            <div className="form-heading">
              <h3>确认作品信息</h3>
              <p>发布后会重置沙盒进度，并自动切换到「运行」状态。</p>
            </div>

            <div className="review">
              <div className="review-row">
                <span className="review-label">作品名称</span>
                <strong className="review-title">{draft.title.trim() || "尚未填写"}</strong>
              </div>
              <div className="review-row">
                <span className="review-label">内容简介</span>
                <p className="review-desc">{draft.description.trim() || "尚未填写"}</p>
              </div>
              <div className="review-row">
                <span className="review-label">已启用能力</span>
                <div className="review-tags">
                  {enabledNames.length > 0 ? (
                    enabledNames.map((name) => (
                      <span key={name} className="review-tag">
                        <Icon name="check" size={11} strokeWidth={2.4} />
                        {name}
                      </span>
                    ))
                  ) : (
                    <span className="review-empty">尚未启用任何能力</span>
                  )}
                </div>
              </div>
              <div className="review-row">
                <span className="review-label">沙盒视口</span>
                <p className="review-meta">375 × 812 · 固定逻辑尺寸，外层按工作台宽度缩放</p>
              </div>
            </div>

            {publishedAt && (
              <div className="publish-result" role="status">
                <Icon name="check" size={14} strokeWidth={2.2} />
                <div>
                  <strong>作品已发布于 {publishedAt}</strong>
                  <span>手机沙盒已切换到运行状态，可以直接体验互动。</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {notice && (
        <p className="step-notice" role="alert">
          <Icon name="alert" size={13} />
          {notice}
        </p>
      )}

      <footer className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onBack} disabled={step === 0}>
          上一步
        </button>
        <div className="actions-right">
          <span className="actions-hint">
            {status === "published" ? "已保存当前版本" : status === "dirty" ? "有改动尚未发布" : "尚未发布"}
          </span>
          {step < 2 ? (
            <button type="button" className="btn btn-primary" onClick={onNext}>
              下一步
              <Icon name="arrowRight" size={15} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onPublish}>
              <Icon name="spark" size={15} />
              {publishLabel}
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}
