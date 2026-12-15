import { useState } from "react";
import type { CSSProperties } from "react";
import {
  CAPABILITIES,
  CAPABILITY_ICONS,
  PREVIEW_STATE_META,
  SECTION_META,
  SECTION_ORDER,
  THEMES,
  capabilityNames,
  findTheme,
} from "../data";
import {
  CONFIG_TEMPLATES,
  parseCapabilityConfig,
  summarizeConfig,
  validateWakeWord,
} from "../vibe/config";
import { ConfirmDialog } from "../vibe/components/ConfirmDialog";
import type {
  CapabilityId,
  Draft,
  FormErrors,
  PublishStatus,
  SectionId,
} from "../types";
import { Icon } from "./Icon";

const STEPS = [
  { label: "基础信息", hint: "名称 · 分区 · 外观" },
  { label: "玩法配置", hint: "唤醒词 · 模板 · 能力" },
  { label: "确认发布", hint: "检查并发布" },
];

const TITLE_LIMIT = 24;
const DESCRIPTION_LIMIT = 120;
const WAKE_WORD_LIMIT = 16;

type PendingConfirm =
  | {
      kind: "template";
      templateId: string;
      title: string;
      body: string;
      confirmLabel: string;
    }
  | {
      kind: "reset";
      title: string;
      body: string;
      confirmLabel: string;
    };

interface CreatorPanelProps {
  draft: Draft;
  configBase: string;
  step: number;
  errors: FormErrors;
  notice: string;
  status: PublishStatus;
  publishedAt: string | null;
  onFieldChange: (patch: Partial<Draft>) => void;
  onToggleCapability: (id: CapabilityId) => void;
  onApplyTemplate: (templateId: string) => void;
  onResetConfig: () => void;
  onStepChange: (step: number) => void;
  onNext: () => void;
  onBack: () => void;
  onPublish: () => void;
}

export function CreatorPanel({
  draft,
  configBase,
  step,
  errors,
  notice,
  status,
  publishedAt,
  onFieldChange,
  onToggleCapability,
  onApplyTemplate,
  onResetConfig,
  onStepChange,
  onNext,
  onBack,
  onPublish,
}: CreatorPanelProps) {
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);

  const enabledNames = capabilityNames(draft.capabilities);
  const publishLabel = status === "draft" ? "确认发布" : "更新发布";
  const parsedConfig = parseCapabilityConfig(draft.configText);
  const configSummary =
    parsedConfig.ok && parsedConfig.config ? summarizeConfig(parsedConfig.config) : null;
  const configDirty = draft.configText !== configBase;
  const activeTemplateId = CONFIG_TEMPLATES.find((item) => item.text === draft.configText)?.id;

  const titleOk = draft.title.trim().length >= 2 && draft.title.trim().length <= TITLE_LIMIT;
  const descriptionOk =
    draft.description.trim().length >= 8 && draft.description.trim().length <= DESCRIPTION_LIMIT;
  const basicsOk = titleOk && descriptionOk && SECTION_ORDER.includes(draft.section);
  const configOk =
    !validateWakeWord(draft.wakeWord) && parsedConfig.ok && draft.capabilities.length > 0;
  const configGateOk = !validateWakeWord(draft.wakeWord) && parsedConfig.ok;
  const stepValid = [basicsOk, configOk, true];

  const requestTemplate = (templateId: string) => {
    const template = CONFIG_TEMPLATES.find((item) => item.id === templateId);
    if (!template) return;
    if (configDirty) {
      setPendingConfirm({
        kind: "template",
        templateId,
        title: "切换模板？",
        body: `当前配置还没保存，切换成「${template.name}」后会被替换。`,
        confirmLabel: "替换配置",
      });
      return;
    }
    onApplyTemplate(templateId);
  };

  const requestReset = () => {
    if (!configDirty) return;
    setPendingConfirm({
      kind: "reset",
      title: "恢复默认配置？",
      body: "当前修改会被还原到上次使用的配置。",
      confirmLabel: "恢复配置",
    });
  };

  const confirmPending = () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === "template") {
      onApplyTemplate(pendingConfirm.templateId);
    } else {
      onResetConfig();
    }
    setPendingConfirm(null);
  };

  return (
    <>
      <section className="panel creator-panel" aria-label="创作发布台">
        <header className="panel-head">
          <div>
            <h2>创建作品</h2>
          </div>
          <span className="step-badge">
            STEP {step + 1}
            <span>/ 3</span>
          </span>
        </header>

        <nav className="step-nav" aria-label="创建步骤">
          <ol>
            {STEPS.map((item, index) => {
              const state =
                index === step
                  ? "current"
                  : index < step && stepValid[index]
                    ? "done"
                    : "todo";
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
                      {state === "done" ? (
                        <Icon name="check" size={13} strokeWidth={2.2} />
                      ) : (
                        index + 1
                      )}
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
                <h3>基础信息</h3>
              </div>

              <div className="field" data-invalid={Boolean(errors.title)}>
                <div className="field-head">
                  <label htmlFor="work-title">能力名称</label>
                  <span className="field-count">
                    {draft.title.length}/{TITLE_LIMIT}
                  </span>
                </div>
                <input
                  id="work-title"
                  className="text-input"
                  value={draft.title}
                  maxLength={TITLE_LIMIT}
                  placeholder="雨后的街角"
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? "work-title-error" : "work-title-hint"}
                  onChange={(event) => onFieldChange({ title: event.target.value })}
                />
                {errors.title ? (
                  <p className="field-error" id="work-title-error" role="alert">
                    <Icon name="alert" size={12} />
                    {errors.title}
                  </p>
                ) : (
                  <p className="field-hint" id="work-title-hint">
                    2–24 个字
                  </p>
                )}
              </div>

              <div className="field" data-invalid={Boolean(errors.description)}>
                <div className="field-head">
                  <label htmlFor="work-description">一句话简介</label>
                  <span className="field-count">
                    {draft.description.length}/{DESCRIPTION_LIMIT}
                  </span>
                </div>
                <textarea
                  id="work-description"
                  className="text-area"
                  value={draft.description}
                  maxLength={DESCRIPTION_LIMIT}
                  rows={3}
                  placeholder="写一句简介"
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? "work-description-error" : "work-description-hint"
                  }
                  onChange={(event) => onFieldChange({ description: event.target.value })}
                />
                {errors.description ? (
                  <p className="field-error" id="work-description-error" role="alert">
                    <Icon name="alert" size={12} />
                    {errors.description}
                  </p>
                ) : (
                  <p className="field-hint" id="work-description-hint">
                    8–120 个字
                  </p>
                )}
              </div>

              <div className="field" data-invalid={Boolean(errors.section)}>
                <div className="field-head">
                  <span className="field-label">所属分区</span>
                </div>
                <div className="section-grid" role="group" aria-label="所属分区">
                  {SECTION_ORDER.map((id: SectionId) => {
                    const meta = SECTION_META[id];
                    const selected = draft.section === id;
                    return (
                      <button
                        key={id}
                        id={`section-${id}`}
                        type="button"
                        className="section-option"
                        data-selected={selected}
                        aria-pressed={selected}
                        onClick={() => onFieldChange({ section: id })}
                      >
                        <span aria-hidden="true">{meta.emoji}</span>
                        <strong>{meta.label}</strong>
                        <small>{meta.hint}</small>
                      </button>
                    );
                  })}
                </div>
                {errors.section && (
                  <p className="field-error" role="alert">
                    <Icon name="alert" size={12} />
                    {errors.section}
                  </p>
                )}
              </div>

              <div className="style-row">
                <div className="field">
                  <div className="field-head">
                    <span className="field-label">图标</span>
                  </div>
                  <div className="icon-grid" role="group" aria-label="图标">
                    {CAPABILITY_ICONS.map((item) => {
                      const selected = draft.icon === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          className="icon-option"
                          data-selected={selected}
                          aria-pressed={selected}
                          aria-label={`图标 ${item}`}
                          onClick={() => onFieldChange({ icon: item })}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="field">
                  <div className="field-head">
                    <span className="field-label">主题色</span>
                    <span className="field-count">{findTheme(draft.themeId).label}</span>
                  </div>
                  <div className="theme-grid" role="group" aria-label="主题色">
                    {THEMES.map((theme) => {
                      const selected = draft.themeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          className="theme-option"
                          data-selected={selected}
                          aria-pressed={selected}
                          aria-label={theme.label}
                          title={theme.label}
                          style={
                            {
                              "--swatch": theme.color,
                              "--swatch2": theme.color2,
                            } as CSSProperties
                          }
                          onClick={() => onFieldChange({ themeId: theme.id })}
                        >
                          <span className="theme-swatch" aria-hidden="true" />
                          <span className="theme-name">{theme.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="form-block">
              <div className="form-heading">
                <h3>玩法配置</h3>
              </div>

              <div className="field" data-invalid={Boolean(errors.wakeWord)}>
                <div className="field-head">
                  <label htmlFor="cap-wake-word">唤醒词</label>
                  <span className="field-count">
                    {draft.wakeWord.length}/{WAKE_WORD_LIMIT}
                  </span>
                </div>
                <input
                  id="cap-wake-word"
                  className="text-input"
                  value={draft.wakeWord}
                  maxLength={WAKE_WORD_LIMIT}
                  placeholder="例如：今晚吃什么"
                  aria-invalid={Boolean(errors.wakeWord)}
                  aria-describedby={errors.wakeWord ? "cap-wake-word-error" : "cap-wake-word-hint"}
                  onChange={(event) => onFieldChange({ wakeWord: event.target.value })}
                />
                {errors.wakeWord ? (
                  <p className="field-error" id="cap-wake-word-error" role="alert">
                    <Icon name="alert" size={12} />
                    {errors.wakeWord}
                  </p>
                ) : (
                  <p className="field-hint" id="cap-wake-word-hint">
                    2–16 个字
                  </p>
                )}
              </div>

              <div className="field" data-invalid={Boolean(errors.configText)}>
                <div className="field-head">
                  <label htmlFor="cap-config">玩法配置</label>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={requestReset}
                    disabled={!configDirty}
                  >
                    <Icon name="undo" size={11} />
                    恢复默认
                  </button>
                </div>

                <div className="template-row" role="group" aria-label="玩法模板">
                  {CONFIG_TEMPLATES.map((template) => {
                    const active = activeTemplateId === template.id;
                    return (
                      <button
                        key={template.id}
                        type="button"
                        className="template-option"
                        data-selected={active}
                        aria-pressed={active}
                        onClick={() => requestTemplate(template.id)}
                      >
                        <span className="template-emoji" aria-hidden="true">
                          {template.emoji}
                        </span>
                        <span className="template-copy">
                          <strong>{template.name}</strong>
                          <small>{template.description}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <textarea
                  id="cap-config"
                  className="code-input"
                  value={draft.configText}
                  rows={11}
                  spellCheck={false}
                  aria-invalid={Boolean(errors.configText)}
                  aria-describedby="cap-config-feedback"
                  onChange={(event) => onFieldChange({ configText: event.target.value })}
                />

                {parsedConfig.ok && parsedConfig.config ? (
                  <p className="config-ok" id="cap-config-feedback">
                    <Icon name="check" size={12} strokeWidth={2.4} />
                    {summarizeConfig(parsedConfig.config)}
                  </p>
                ) : (
                  <div className="config-issues" id="cap-config-feedback" aria-live="polite">
                    {errors.configText ? (
                      <p className="field-error" role="alert">
                        <Icon name="alert" size={12} />
                        {errors.configText}
                      </p>
                    ) : (
                      !parsedConfig.ok &&
                      parsedConfig.issues.slice(0, 2).map((issue) => (
                        <p className="field-error" key={issue}>
                          <Icon name="alert" size={12} />
                          {issue}
                        </p>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="field">
                <div className="field-head">
                  <span className="field-label">互动能力</span>
                  <span className="field-count">{enabledNames.length} 项</span>
                </div>
                <div className="cap-list" role="group" aria-label="作品能力">
                  {CAPABILITIES.map((item) => {
                    const checked = draft.capabilities.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        id={`cap-${item.id}`}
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
                                已启用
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
                {errors.capabilities && (
                  <p className="field-error" role="alert">
                    <Icon name="alert" size={12} />
                    {errors.capabilities}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="form-block">
              <div className="form-heading">
                <h3>确认发布</h3>
              </div>

              <ul className="publish-checks" aria-label="发布前检查">
                <li data-ok={basicsOk}>
                  <span className="check-mark" aria-hidden="true">
                    <Icon name={basicsOk ? "check" : "alert"} size={12} strokeWidth={2.2} />
                  </span>
                  <span className="check-copy">
                    <strong>基础信息完整</strong>
                    <small>
                      {SECTION_META[draft.section].label} · {draft.icon} · {findTheme(draft.themeId).label}
                    </small>
                  </span>
                </li>
                <li data-ok={configGateOk}>
                  <span className="check-mark" aria-hidden="true">
                    <Icon name={configGateOk ? "check" : "alert"} size={12} strokeWidth={2.2} />
                  </span>
                  <span className="check-copy">
                    <strong>唤醒词与 JSON 配置通过</strong>
                    <small>{configSummary || "玩法配置未通过"}</small>
                  </span>
                </li>
                <li data-ok={draft.capabilities.length > 0}>
                  <span className="check-mark" aria-hidden="true">
                    <Icon
                      name={draft.capabilities.length > 0 ? "check" : "alert"}
                      size={12}
                      strokeWidth={2.2}
                    />
                  </span>
                  <span className="check-copy">
                    <strong>互动能力已启用</strong>
                    <small>{enabledNames.join(" · ") || "尚未启用互动能力"}</small>
                  </span>
                </li>
                <li data-ok={true}>
                  <span className="check-mark" aria-hidden="true">
                    <Icon name="check" size={12} strokeWidth={2.2} />
                  </span>
                  <span className="check-copy">
                    <strong>预设能力已融入剧情</strong>
                    <small>转盘 · 语音胶囊 · 第 1 步剧情插曲</small>
                  </span>
                </li>
              </ul>

              <div className="review">
                <div className="review-row">
                  <span className="review-label">能力名称</span>
                  <strong className="review-title">{draft.title.trim() || "尚未填写"}</strong>
                </div>
                <div className="review-row">
                  <span className="review-label">一句话简介</span>
                  <p className="review-desc">{draft.description.trim() || "尚未填写"}</p>
                </div>
                <div className="review-row">
                  <span className="review-label">分区与外观</span>
                  <p className="review-meta">
                    {SECTION_META[draft.section].emoji} {SECTION_META[draft.section].label} ·{" "}
                    {draft.icon} · {findTheme(draft.themeId).label}
                  </p>
                </div>
                <div className="review-row">
                  <span className="review-label">唤醒词</span>
                  <p className="review-meta">{draft.wakeWord.trim() || "尚未填写"}</p>
                </div>
                <div className="review-row">
                  <span className="review-label">玩法配置</span>
                  <p className="review-meta">{configSummary || "尚未填写"}</p>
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
                    <span className="review-tag">
                      <Icon name="check" size={11} strokeWidth={2.4} />
                      剧情插曲 · 转盘 / 语音
                    </span>
                  </div>
                </div>
                <div className="review-row">
                  <span className="review-label">预览模式</span>
                  <p className="review-meta">{PREVIEW_STATE_META.normal.label}</p>
                </div>
                <div className="review-row">
                  <span className="review-label">沙盒视口</span>
                  <p className="review-meta">375 × 812</p>
                </div>
              </div>

              {publishedAt && status === "published" && (
                <div className="publish-result" role="status">
                  <Icon name="check" size={14} strokeWidth={2.2} />
                  <div>
                    <strong>已发布 · {publishedAt}</strong>
                    <span>可以直接在手机里体验了。</span>
                  </div>
                </div>
              )}
              {publishedAt && status === "dirty" && (
                <div className="publish-result dirty" role="status">
                  <Icon name="info" size={14} />
                  <div>
                    <strong>有未发布的修改</strong>
                    <span>上次发布：{publishedAt}。点击「更新发布」保存最新内容。</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {notice && (
          <p className="step-notice" role="alert" aria-live="polite">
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
              {status === "published" ? "已发布" : status === "dirty" ? "有改动未发布" : "未发布"}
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

      <ConfirmDialog
        open={pendingConfirm !== null}
        tone="amber"
        title={pendingConfirm?.title ?? ""}
        body={pendingConfirm?.body ?? ""}
        confirmLabel={pendingConfirm?.confirmLabel ?? ""}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={confirmPending}
      />
    </>
  );
}