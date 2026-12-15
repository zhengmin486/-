import { useRef } from "react";
import {
  CONFIG_TEMPLATES,
  isStepValid,
  summarizeConfig,
  validateBasics,
  validateWakeWord,
} from "../config";
import {
  CAPABILITY_ICONS,
  SECTION_META,
  SECTION_ORDER,
  THEMES,
  findTheme,
} from "../data";
import type {
  CapabilityDraft,
  ConfigParseResult,
  ConfigTemplate,
  FormErrors,
  PublishStatus,
} from "../types";
import { Icon } from "./Icon";

const STEPS = [
  { title: "基础信息", subtitle: "名称 · 分区 · 外观" },
  { title: "触发与玩法", subtitle: "唤醒词 · JSON 配置" },
  { title: "发布前门禁", subtitle: "检查并发布" },
];

interface CreatorPanelProps {
  draft: CapabilityDraft;
  step: number;
  errors: FormErrors;
  notice: string;
  status: PublishStatus;
  publishedAt: string | null;
  parsedConfig: ConfigParseResult;
  configDirty: boolean;
  configBase: string;
  onUpdate: (patch: Partial<CapabilityDraft>) => void;
  onStepChange: (target: number) => void;
  onNext: () => void;
  onBack: () => void;
  onPublish: () => void;
  onRequestTemplate: (template: ConfigTemplate) => void;
  onRequestReset: () => void;
}

export function CreatorPanel({
  draft,
  step,
  errors,
  notice,
  status,
  publishedAt,
  parsedConfig,
  configDirty,
  configBase,
  onUpdate,
  onStepChange,
  onNext,
  onBack,
  onPublish,
  onRequestTemplate,
  onRequestReset,
}: CreatorPanelProps) {
  const gutterRef = useRef<HTMLDivElement>(null);
  const theme = findTheme(draft.themeId);
  const lineCount = Math.max(1, draft.configText.split("\n").length);
  const lineNumbers = Array.from({ length: lineCount }, (_, index) => index + 1);

  const liveBasics = validateBasics(draft);
  const basicsOk = Object.keys(liveBasics).length === 0;
  const liveWakeError = validateWakeWord(draft.wakeWord);
  const configOk = parsedConfig.ok;
  const stepTwoOk = configOk && !liveWakeError;
  const allOk = basicsOk && stepTwoOk;
  const configSummary = parsedConfig.ok ? summarizeConfig(parsedConfig.config) : "";
  const activeTemplateId = configDirty
    ? null
    : CONFIG_TEMPLATES.find((template) => template.text === configBase)?.id ?? null;

  return (
    <section className="creator-panel" aria-label="创作发布台">
      <header className="panel-head">
        <div>
          <h1>创建能力</h1>
          <p>面向零基础的创作者：三步完成配置，右侧手机沙盒会实时同步你的每一次修改。</p>
        </div>
        <span className="panel-step-chip">
          STEP {step + 1} <i>/ 3</i>
        </span>
      </header>

      <nav aria-label="创建步骤">
        <ol className="steps">
          {STEPS.map((item, index) => {
            const current = index === step;
            const done = index < step && isStepValid(draft, index);
            const state = current ? "current" : done ? "done" : "todo";
            return (
              <li key={item.title}>
                <button
                  type="button"
                  className="step-item"
                  data-state={state}
                  aria-current={current ? "step" : undefined}
                  onClick={() => onStepChange(index)}
                >
                  <span className="step-index">
                    {done ? <Icon name="check" size={13} strokeWidth={2.2} /> : index + 1}
                  </span>
                  <span className="step-copy">
                    <strong>{item.title}</strong>
                    <small>{item.subtitle}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="step-track" aria-hidden="true">
          <span style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      </nav>

      <div className="step-body">
        {step === 0 && (
          <section className="step-pane" aria-label="基础信息">
            <div className="pane-head">
              <h2>基础信息</h2>
              <p>先给能力起个名字，再为它选一个安家的分区和外观。</p>
            </div>

            <div className="field" data-invalid={Boolean(errors.name)}>
              <div className="field-label-row">
                <label htmlFor="cap-name">
                  能力名称 <em>*</em>
                </label>
                <span className="field-count">{draft.name.length}/20</span>
              </div>
              <input
                id="cap-name"
                className="text-input"
                type="text"
                value={draft.name}
                maxLength={20}
                placeholder="例如：云朵放映厅"
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "cap-name-error" : "cap-name-hint"}
                onChange={(event) => onUpdate({ name: event.target.value })}
              />
              {errors.name ? (
                <p className="field-error" id="cap-name-error" role="alert">
                  <Icon name="alert" size={13} />
                  {errors.name}
                </p>
              ) : (
                <p className="field-hint" id="cap-name-hint">
                  2–20 个字，会显示在小小世界入口卡片的主标题上。
                </p>
              )}
            </div>

            <div className="field" data-invalid={Boolean(errors.intro)}>
              <div className="field-label-row">
                <label htmlFor="cap-intro">
                  一句话简介 <em>*</em>
                </label>
                <span className="field-count">{draft.intro.length}/60</span>
              </div>
              <textarea
                id="cap-intro"
                className="text-area"
                rows={2}
                value={draft.intro}
                maxLength={60}
                placeholder="用一句话告诉大家，这个能力能带来什么。"
                aria-invalid={Boolean(errors.intro)}
                aria-describedby={errors.intro ? "cap-intro-error" : "cap-intro-hint"}
                onChange={(event) => onUpdate({ intro: event.target.value })}
              />
              {errors.intro ? (
                <p className="field-error" id="cap-intro-error" role="alert">
                  <Icon name="alert" size={13} />
                  {errors.intro}
                </p>
              ) : (
                <p className="field-hint" id="cap-intro-hint">
                  4–60 个字，会显示在入口卡片的简介位置。
                </p>
              )}
            </div>

            <div className="field">
              <div className="field-label-row">
                <span className="field-label">
                  所属分区 <em>*</em>
                </span>
                <span className="field-count">三选一</span>
              </div>
              <div className="section-picker" role="group" aria-label="所属分区">
                {SECTION_ORDER.map((sectionId) => {
                  const meta = SECTION_META[sectionId];
                  const active = draft.section === sectionId;
                  return (
                    <button
                      key={sectionId}
                      type="button"
                      className="section-option"
                      data-selected={active}
                      aria-pressed={active}
                      onClick={() => onUpdate({ section: sectionId })}
                    >
                      <span className="section-emoji" aria-hidden="true">
                        {meta.emoji}
                      </span>
                      <strong>{meta.label}</strong>
                      <small>{meta.hint}</small>
                      {active && (
                        <span className="option-check" aria-hidden="true">
                          <Icon name="check" size={11} strokeWidth={2.4} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {errors.section && (
                <p className="field-error" role="alert">
                  <Icon name="alert" size={13} />
                  {errors.section}
                </p>
              )}
            </div>

            <div className="appearance-row">
              <div className="field appearance-field">
                <span className="field-label">图标</span>
                <div className="icon-picker" role="group" aria-label="能力图标">
                  {CAPABILITY_ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      className="icon-option"
                      data-selected={draft.icon === icon}
                      aria-pressed={draft.icon === icon}
                      aria-label={`图标 ${icon}`}
                      onClick={() => onUpdate({ icon })}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field appearance-field">
                <div className="field-label-row">
                  <span className="field-label">主题色</span>
                  <span className="field-count">{theme.label}</span>
                </div>
                <div className="theme-picker" role="group" aria-label="主题色">
                  {THEMES.map((option) => {
                    const active = option.id === draft.themeId;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className="theme-option"
                        style={{
                          background: `linear-gradient(135deg, ${option.color}, ${option.color2})`,
                        }}
                        data-selected={active}
                        aria-pressed={active}
                        aria-label={`主题色 ${option.label}`}
                        title={option.label}
                        onClick={() => onUpdate({ themeId: option.id })}
                      >
                        {active && <Icon name="check" size={12} strokeWidth={2.4} />}
                      </button>
                    );
                  })}
                </div>
                <div
                  className="theme-preview"
                  style={{
                    background: `linear-gradient(135deg, ${theme.color}, ${theme.color2})`,
                  }}
                >
                  <span aria-hidden="true">{draft.icon}</span>
                  <strong>{draft.name.trim() || "能力名称"}</strong>
                </div>
              </div>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="step-pane" aria-label="触发与玩法配置">
            <div className="pane-head">
              <h2>触发与玩法配置</h2>
              <p>先写一句唤醒词，再用结构化 JSON 描述玩法。可以一键套用模板，也可以直接改 JSON。</p>
            </div>

            <div className="field" data-invalid={Boolean(errors.wakeWord)}>
              <div className="field-label-row">
                <label htmlFor="cap-wake-word">
                  自然语言唤醒词 <em>*</em>
                </label>
                <span className="field-count">{draft.wakeWord.length}/16</span>
              </div>
              <input
                id="cap-wake-word"
                className="text-input"
                type="text"
                value={draft.wakeWord}
                maxLength={16}
                placeholder="例如：今晚吃什么 / 情绪语音胶囊"
                autoComplete="off"
                aria-invalid={Boolean(errors.wakeWord)}
                aria-describedby={errors.wakeWord ? "cap-wake-error" : "cap-wake-hint"}
                onChange={(event) => onUpdate({ wakeWord: event.target.value })}
              />
              {errors.wakeWord ? (
                <p className="field-error" id="cap-wake-error" role="alert">
                  <Icon name="alert" size={13} />
                  {errors.wakeWord}
                </p>
              ) : (
                <p className="field-hint" id="cap-wake-hint">
                  2–16 个字。用户对小小世界说出这句话，就会唤起你的能力。
                </p>
              )}
            </div>

            <div className="template-block">
              <div className="block-head">
                <span className="field-label">一键填入预设模板</span>
                <span className="block-note">点一下同时填入唤醒词与 JSON</span>
              </div>
              <div className="template-grid">
                {CONFIG_TEMPLATES.map((template) => {
                  const active = activeTemplateId === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      className="template-card"
                      data-active={active}
                      onClick={() => onRequestTemplate(template)}
                    >
                      <span className="template-emoji" aria-hidden="true">
                        {template.emoji}
                      </span>
                      <span className="template-copy">
                        <strong>{template.name}</strong>
                        <span>{template.description}</span>
                      </span>
                      <span className="template-fill">{active ? "已填入" : "填入"}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="config-block">
              <div className="block-head">
                <label className="field-label" htmlFor="cap-config">
                  结构化能力配置 <em>*</em>
                </label>
                <span
                  className="config-state"
                  data-dirty={configDirty}
                  data-valid={parsedConfig.ok}
                >
                  {configDirty ? "● 有未保存修改" : parsedConfig.ok ? "✓ 校验通过" : "● 待修正"}
                </span>
              </div>

              <div className="code-editor" data-invalid={!parsedConfig.ok}>
                <div className="code-head">
                  <span className="code-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="code-file">capability.config.json</span>
                  <button
                    type="button"
                    className="code-reset"
                    onClick={onRequestReset}
                    disabled={!configDirty}
                    title={
                      configDirty
                        ? "重置为上一次应用模板或发布时的内容"
                        : "当前没有未保存的修改"
                    }
                  >
                    <Icon name="undo" size={12} />
                    重置
                  </button>
                </div>
                <div className="code-body">
                  <div className="code-gutter" ref={gutterRef} aria-hidden="true">
                    {lineNumbers.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </div>
                  <textarea
                    id="cap-config"
                    className="code-input"
                    value={draft.configText}
                    spellCheck={false}
                    autoCapitalize="off"
                    autoCorrect="off"
                    wrap="off"
                    aria-invalid={!parsedConfig.ok}
                    aria-describedby="cap-config-feedback"
                    onChange={(event) => onUpdate({ configText: event.target.value })}
                    onScroll={(event) => {
                      if (gutterRef.current) {
                        gutterRef.current.scrollTop = event.currentTarget.scrollTop;
                      }
                    }}
                  />
                </div>
              </div>

              {parsedConfig.ok ? (
                <div className="config-feedback ok" id="cap-config-feedback" role="status">
                  <Icon name="check" size={13} strokeWidth={2.2} />
                  <span>配置有效：{configSummary}</span>
                </div>
              ) : (
                <div className="config-feedback error" id="cap-config-feedback" role="alert">
                  <div className="config-feedback-title">
                    <Icon name="alert" size={13} />
                    <span>
                      {parsedConfig.kind === "syntax"
                        ? "发现 JSON 语法问题，页面已安全兜底："
                        : "JSON 可以解析，但配置结构需要修正："}
                    </span>
                  </div>
                  <ul>
                    {parsedConfig.issues.map((issue, index) => (
                      <li key={index}>{issue}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="step-pane" aria-label="发布前门禁">
            <div className="pane-head">
              <h2>发布前门禁检查</h2>
              <p>确认能力信息与玩法配置，全部校验通过后即可发布到小小世界。</p>
            </div>

            <div className="review-card">
              <div className="review-hero">
                <span className="review-icon" style={{ background: theme.soft }} aria-hidden="true">
                  {draft.icon}
                </span>
                <div>
                  <strong>{draft.name.trim() || "未命名能力"}</strong>
                  <span>{draft.intro.trim() || "还没有填写简介"}</span>
                </div>
              </div>
              <dl className="review-grid">
                <div>
                  <dt>所属分区</dt>
                  <dd>
                    <span className="review-badge">
                      {SECTION_META[draft.section].emoji} {SECTION_META[draft.section].label}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>主题色</dt>
                  <dd>
                    <span
                      className="theme-dot"
                      style={{
                        background: `linear-gradient(135deg, ${theme.color}, ${theme.color2})`,
                      }}
                      aria-hidden="true"
                    />
                    {theme.label}
                  </dd>
                </div>
                <div>
                  <dt>自然语言唤醒词</dt>
                  <dd>{draft.wakeWord.trim() ? `「${draft.wakeWord.trim()}」` : "未填写"}</dd>
                </div>
                <div>
                  <dt>玩法配置</dt>
                  <dd>{parsedConfig.ok ? configSummary : "配置等待修正"}</dd>
                </div>
                {parsedConfig.ok && (
                  <div className="review-wide">
                    <dt>{parsedConfig.config.action === "spin" ? "转盘选项" : "心情与语音包"}</dt>
                    <dd className="review-chips">
                      {parsedConfig.config.action === "spin"
                        ? parsedConfig.config.choices?.map((choice) => (
                            <span key={choice}>{choice}</span>
                          ))
                        : (
                            <>
                              {parsedConfig.config.moods?.map((mood) => (
                                <span key={mood}>{mood}</span>
                              ))}
                              <span className="voice-chip">🔊 {parsedConfig.config.voice}</span>
                            </>
                          )}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <ul className="gate-list" aria-label="发布门禁检查项">
              <li className="gate-row" data-ok={basicsOk}>
                <span className="gate-mark" aria-hidden="true">
                  <Icon name={basicsOk ? "check" : "alert"} size={14} strokeWidth={2.2} />
                </span>
                <div className="gate-copy">
                  <strong>基础信息</strong>
                  <span>
                    {basicsOk
                      ? "名称、简介、分区与外观已填写完整"
                      : "仍有必填项缺失或格式不符合要求"}
                  </span>
                </div>
                {!basicsOk && (
                  <button type="button" className="gate-fix" onClick={() => onStepChange(0)}>
                    去修改
                  </button>
                )}
              </li>
              <li className="gate-row" data-ok={stepTwoOk}>
                <span className="gate-mark" aria-hidden="true">
                  <Icon name={stepTwoOk ? "check" : "alert"} size={14} strokeWidth={2.2} />
                </span>
                <div className="gate-copy">
                  <strong>唤醒词与能力配置</strong>
                  <span>
                    {stepTwoOk
                      ? `校验通过 · ${configSummary}`
                      : liveWakeError
                        ? "唤醒词尚未填写完整"
                        : "JSON 配置存在语法或结构问题"}
                  </span>
                </div>
                {!stepTwoOk && (
                  <button type="button" className="gate-fix" onClick={() => onStepChange(1)}>
                    去修改
                  </button>
                )}
              </li>
              <li className="gate-row" data-ok={allOk}>
                <span className="gate-mark" aria-hidden="true">
                  <Icon name={allOk ? "check" : "alert"} size={14} strokeWidth={2.2} />
                </span>
                <div className="gate-copy">
                  <strong>发布保存门禁</strong>
                  <span>
                    {allOk
                      ? "全部检查通过，可以发布到小小世界"
                      : "还有前置步骤未通过，门禁暂时拦截发布"}
                  </span>
                </div>
              </li>
            </ul>

            {publishedAt && status === "published" && (
              <div className="publish-result" role="status">
                <span className="publish-result-icon" aria-hidden="true">
                  <Icon name="check" size={16} strokeWidth={2.4} />
                </span>
                <div>
                  <strong>发布成功 · {publishedAt}</strong>
                  <span>
                    能力「{draft.name.trim()}」已同步到小小世界入口卡片，可以在右侧手机沙盒查看效果。
                  </span>
                </div>
              </div>
            )}
            {publishedAt && status === "dirty" && (
              <div className="publish-result dirty" role="status">
                <span className="publish-result-icon" aria-hidden="true">
                  <Icon name="refresh" size={16} strokeWidth={2.2} />
                </span>
                <div>
                  <strong>有未发布的修改</strong>
                  <span>
                    上次发布于 {publishedAt}。点击右下角「更新发布」把最新草稿同步到小小世界。
                  </span>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {notice && (
        <div className="step-notice" role="alert">
          <Icon name="alert" size={14} />
          <span>{notice}</span>
        </div>
      )}

      <footer className="panel-footer">
        <button
          type="button"
          className="btn-ghost"
          onClick={onBack}
          disabled={step === 0}
        >
          <Icon name="chevronLeft" size={14} />
          上一步
        </button>
        <div className="footer-right">
          <span className="actions-hint">
            {status === "draft"
              ? "尚未发布"
              : status === "published"
                ? "已发布当前版本"
                : "有改动尚未发布"}
          </span>
          {step < 2 ? (
            <button type="button" className="btn-primary" onClick={onNext}>
              下一步
              <Icon name="arrowRight" size={14} />
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={onPublish}>
              <Icon name={publishedAt ? "refresh" : "check"} size={14} strokeWidth={2.2} />
              {publishedAt ? "更新发布" : "确认发布"}
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}