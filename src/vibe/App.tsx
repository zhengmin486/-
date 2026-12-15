import { useCallback, useMemo, useRef, useState } from "react";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { CreatorPanel } from "./components/CreatorPanel";
import { PhoneSandbox } from "./components/PhoneSandbox";
import { TopBar } from "./components/TopBar";
import {
  firstInvalidStep,
  isStepValid,
  parseCapabilityConfig,
  validateBasics,
  validateConfigStep,
} from "./config";
import { INITIAL_DRAFT, MAX_EVENTS, SECTION_META } from "./data";
import type {
  CapabilityDraft,
  ConfigTemplate,
  FormErrors,
  PreviewState,
  PublishStatus,
  SdkEvent,
} from "./types";

type PendingConfigAction =
  | { kind: "template"; template: ConfigTemplate }
  | { kind: "reset" };

const pad = (value: number) => value.toString().padStart(2, "0");
const formatClock = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

function focusField(stepIndex: number, errors: FormErrors) {
  const targetId =
    stepIndex === 0
      ? errors.name
        ? "cap-name"
        : errors.intro
          ? "cap-intro"
          : null
      : errors.wakeWord
        ? "cap-wake-word"
        : null;
  if (!targetId) return;
  window.requestAnimationFrame(() => {
    const element = document.getElementById(targetId);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element?.focus();
    element?.scrollIntoView({
      block: "center",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  });
}

function App() {
  const [draft, setDraft] = useState<CapabilityDraft>(INITIAL_DRAFT);
  const [configBase, setConfigBase] = useState(INITIAL_DRAFT.configText);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [dirtyAfterPublish, setDirtyAfterPublish] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingConfigAction | null>(null);

  const [previewState, setPreviewState] = useState<PreviewState>("normal");
  const [events, setEvents] = useState<SdkEvent[]>([]);
  const eventSeq = useRef(0);

  const parsedConfig = useMemo(() => parseCapabilityConfig(draft.configText), [draft.configText]);
  const configDirty = draft.configText !== configBase;
  const status: PublishStatus = publishedAt ? (dirtyAfterPublish ? "dirty" : "published") : "draft";

  const logEmit = useCallback((name: string, ...args: string[]) => {
    eventSeq.current += 1;
    const entry: SdkEvent = {
      id: `sdk-${eventSeq.current}`,
      time: formatClock(new Date()),
      name,
      args,
    };
    setEvents((current) => [entry, ...current].slice(0, MAX_EVENTS));
  }, []);

  const markDraftChanged = () => {
    if (publishedAt) setDirtyAfterPublish(true);
  };

  const updateDraft = (patch: Partial<CapabilityDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      const next = { ...current };
      if ("name" in patch) delete next.name;
      if ("intro" in patch) delete next.intro;
      if ("section" in patch) delete next.section;
      if ("wakeWord" in patch) delete next.wakeWord;
      return next;
    });
    setNotice("");
    markDraftChanged();
  };

  const applyTemplate = (template: ConfigTemplate) => {
    setDraft((current) => ({
      ...current,
      wakeWord: template.wakeWord,
      configText: template.text,
    }));
    setConfigBase(template.text);
    setErrors((current) => ({ ...current, wakeWord: undefined }));
    setNotice("");
    markDraftChanged();
  };

  const requestTemplate = (template: ConfigTemplate) => {
    if (configDirty) {
      setPendingAction({ kind: "template", template });
      return;
    }
    applyTemplate(template);
  };

  const requestReset = () => {
    if (!configDirty) return;
    setPendingAction({ kind: "reset" });
  };

  const closeDialog = () => setPendingAction(null);

  const confirmPending = () => {
    if (!pendingAction) return;
    if (pendingAction.kind === "template") {
      applyTemplate(pendingAction.template);
    } else {
      setDraft((current) => ({ ...current, configText: configBase }));
      setNotice("");
      markDraftChanged();
    }
    setPendingAction(null);
  };

  const goToStep = (target: number) => {
    if (target === step) return;

    if (target > step) {
      for (let index = 0; index < target; index += 1) {
        if (isStepValid(draft, index)) continue;
        if (index === 0) {
          const found = validateBasics(draft);
          setErrors(found);
          setStep(0);
          setNotice("还有必填项没有完成，已定位到需要补充的字段。");
          focusField(0, found);
        } else {
          const found = validateConfigStep(draft);
          setErrors(found);
          setStep(1);
          setNotice(
            parseCapabilityConfig(draft.configText).ok
              ? "请先补全唤醒词，再继续下一步。"
              : "能力配置还没有通过校验，先修正后再继续下一步。",
          );
          focusField(1, found);
        }
        return;
      }
    }

    setErrors({});
    setNotice("");
    setStep(target);
  };

  const publish = () => {
    const invalid = firstInvalidStep(draft);
    if (invalid !== -1) {
      if (invalid === 0) {
        const found = validateBasics(draft);
        setErrors(found);
        setStep(0);
        setNotice("发布前检查未通过：请先补全基础信息。");
        focusField(0, found);
      } else {
        const found = validateConfigStep(draft);
        setErrors(found);
        setStep(1);
        setNotice(
          parseCapabilityConfig(draft.configText).ok
            ? "发布前检查未通过：请先补全唤醒词。"
            : "发布前检查未通过：能力配置里还有需要修正的地方。",
        );
        focusField(1, found);
      }
      return;
    }

    const stamp = formatClock(new Date());
    setPublishedAt(stamp);
    setDirtyAfterPublish(false);
    setConfigBase(draft.configText);
    setErrors({});
    setNotice("");
    logEmit("capabilityPublished", draft.name.trim(), SECTION_META[draft.section].label);
  };

  const handleEmit = useCallback(
    (name: string, ...args: string[]) => {
      logEmit(name, ...args);
    },
    [logEmit],
  );

  const clearEvents = () => setEvents([]);

  const dialogCopy = pendingAction
    ? pendingAction.kind === "template"
      ? {
          tone: "amber" as const,
          title: "切换模板前确认一下",
          body: `当前配置有未保存的修改。切换为「${pendingAction.template.name}」后，这些修改会被覆盖，确定继续吗？`,
          confirmLabel: "继续切换",
        }
      : {
          tone: "amber" as const,
          title: "重置配置前确认一下",
          body: "当前配置有未保存的修改。重置后会回到上一次应用模板或发布时的内容，确定继续吗？",
          confirmLabel: "确认重置",
        }
    : null;

  return (
    <div className="app-shell">
      <TopBar status={status} />

      <main className="workspace">
        <CreatorPanel
          draft={draft}
          step={step}
          errors={errors}
          notice={notice}
          status={status}
          publishedAt={publishedAt}
          parsedConfig={parsedConfig}
          configDirty={configDirty}
          configBase={configBase}
          onUpdate={updateDraft}
          onStepChange={goToStep}
          onNext={() => goToStep(Math.min(2, step + 1))}
          onBack={() => goToStep(Math.max(0, step - 1))}
          onPublish={publish}
          onRequestTemplate={requestTemplate}
          onRequestReset={requestReset}
        />

        <PhoneSandbox
          draft={draft}
          parsedConfig={parsedConfig}
          status={status}
          previewState={previewState}
          onPreviewStateChange={setPreviewState}
          events={events}
          onEmit={handleEmit}
          onClearEvents={clearEvents}
        />
      </main>

      <footer className="page-foot">
        小小世界 · Vibe Coding 创作者发布台 — 左侧配置实时同步到右侧 375 × 812 手机沙盒
      </footer>

      {dialogCopy && (
        <ConfirmDialog
          open
          tone={dialogCopy.tone}
          title={dialogCopy.title}
          body={dialogCopy.body}
          confirmLabel={dialogCopy.confirmLabel}
          onCancel={closeDialog}
          onConfirm={confirmPending}
        />
      )}
    </div>
  );
}

export default App;