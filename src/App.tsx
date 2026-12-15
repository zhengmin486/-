import { useCallback, useEffect, useRef, useState } from "react";
import { CreatorPanel } from "./components/CreatorPanel";
import { EventLogPanel } from "./components/EventLogPanel";
import { PhoneSandbox } from "./components/PhoneSandbox";
import { TopBar } from "./components/TopBar";
import {
  CAPABILITIES,
  COLLECTIBLES,
  MAX_EVENTS,
  PREVIEW_STATE_META,
  SANDBOX_STATE_META,
  STORY_STEPS,
} from "./data";
import { CONFIG_TEMPLATES, VOICE_TEMPLATE_TEXT, parseCapabilityConfig, summarizeConfig } from "./vibe/config";
import type {
  CapabilityId,
  Collectible,
  Draft,
  EventKind,
  FormErrors,
  PreviewState,
  PublishStatus,
  SandboxState,
  SdkEvent,
  StoryAnswer,
  StoryChoice,
  StoryInterludeKind,
  StoryInterludeResults,
  StoryStep,
} from "./types";

const INITIAL_DRAFT: Draft = {
  title: "雨后的街角",
  description: "雨停之后，便利店的灯光和一只湿漉漉的小猫，等着你做出一个小小的选择。",
  section: "theater",
  icon: "☁️",
  themeId: "violet",
  wakeWord: "雨后的街角",
  capabilities: ["dialogue", "collect"],
  configText: VOICE_TEMPLATE_TEXT,
};

const pad = (value: number) => value.toString().padStart(2, "0");
const formatClock = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

const normalizeDraft = (draft: Draft): Draft => ({
  ...draft,
  title: draft.title.trim(),
  description: draft.description.trim(),
  wakeWord: draft.wakeWord.trim(),
  capabilities: [...draft.capabilities].sort(),
  configText: draft.configText.trim(),
});

const isSameDraft = (left: Draft, right: Draft) => {
  const a = normalizeDraft(left);
  const b = normalizeDraft(right);
  return (
    a.title === b.title &&
    a.description === b.description &&
    a.section === b.section &&
    a.icon === b.icon &&
    a.themeId === b.themeId &&
    a.wakeWord === b.wakeWord &&
    a.configText === b.configText &&
    a.capabilities.join(",") === b.capabilities.join(",")
  );
};

const focusFirstError = (found: FormErrors) => {
  window.setTimeout(() => {
    const targetId = found.title
      ? "work-title"
      : found.description
        ? "work-description"
        : found.section
          ? "section-hall"
          : found.wakeWord
            ? "cap-wake-word"
            : found.configText
              ? "cap-config"
              : found.capabilities
                ? "cap-dialogue"
                : null;
    if (!targetId) return;
    const element = document.getElementById(targetId);
    element?.focus({ preventScroll: false });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element?.scrollIntoView({
      block: "center",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, 0);
};

function validateDraft(draft: Draft, upToStep: number): FormErrors {
  const errors: FormErrors = {};
  const title = draft.title.trim();
  const description = draft.description.trim();

  if (upToStep >= 0) {
    if (!title) {
      errors.title = "请填写能力名称。";
    } else if (title.length < 2) {
      errors.title = "名称至少 2 个字。";
    } else if (title.length > 24) {
      errors.title = "名称最多 24 个字。";
    }
    if (!description) {
      errors.description = "请填写一句话简介。";
    } else if (description.length < 8) {
      errors.description = "简介至少 8 个字。";
    } else if (description.length > 120) {
      errors.description = "简介最多 120 个字。";
    }
    if (!["hall", "game", "theater"].includes(draft.section)) {
      errors.section = "请选择所属分区。";
    }
  }

  if (upToStep >= 1) {
    const wakeWord = draft.wakeWord.trim();
    if (!wakeWord) {
      errors.wakeWord = "请填写唤醒词。";
    } else if (wakeWord.length < 2) {
      errors.wakeWord = "唤醒词至少 2 个字。";
    } else if (wakeWord.length > 16) {
      errors.wakeWord = "唤醒词最多 16 个字。";
    }

    const parsed = parseCapabilityConfig(draft.configText);
    if (!parsed.ok) {
      errors.configText = parsed.issues[0] ?? "配置有误。";
    }

    if (draft.capabilities.length === 0) {
      errors.capabilities = "请至少启用一项能力。";
    }
  }

  return errors;
}

function App() {
  const [draft, setDraft] = useState<Draft>(INITIAL_DRAFT);
  const [configBase, setConfigBase] = useState(INITIAL_DRAFT.configText);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [publishedSnapshot, setPublishedSnapshot] = useState<Draft | null>(null);

  const [sandboxState, setSandboxState] = useState<SandboxState>("idle");
  const [previewState, setPreviewState] = useState<PreviewState>("normal");
  const [storyAnswers, setStoryAnswers] = useState<StoryAnswer[]>([]);
  const [storyAwaitingContinue, setStoryAwaitingContinue] = useState(false);
  const [storyInterludes, setStoryInterludes] = useState<StoryInterludeResults>({
    wheel: null,
    voice: null,
  });
  const [collectedIds, setCollectedIds] = useState<string[]>([]);

  const [events, setEvents] = useState<SdkEvent[]>([]);
  const eventSeq = useRef(0);
  const initialized = useRef(false);

  const logEvent = useCallback(
    (kind: EventKind, name: string, payload: Array<[string, string]> = []) => {
      eventSeq.current += 1;
      const entry: SdkEvent = {
        id: `evt-${eventSeq.current}`,
        kind,
        name,
        time: formatClock(new Date()),
        payload,
      };
      setEvents((current) => [entry, ...current].slice(0, MAX_EVENTS));
    },
    [],
  );

  // 模拟 SDK 初始化：只在首次挂载时记录一次（StrictMode 下也不会重复）。
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    logEvent("init", "sdk.init", [
      ["env", "local-mock"],
      ["version", "1.0.0"],
      ["viewport", "375x812"],
    ]);
  }, [logEvent]);

  const status: PublishStatus = publishedAt
    ? publishedSnapshot && isSameDraft(draft, publishedSnapshot)
      ? "published"
      : "dirty"
    : "draft";

  const updateField = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(patch) as Array<keyof Draft>) {
        delete next[key];
      }
      return next;
    });
    setNotice("");
  };

  const toggleCapability = (id: CapabilityId) => {
    if (draft.capabilities.includes(id)) {
      setDraft((current) => ({
        ...current,
        capabilities: current.capabilities.filter((item) => item !== id),
      }));
      // 关闭能力时清掉该能力的进度，避免出现“未启用的能力还留着收集记录”的状态。
      if (id === "dialogue") {
        setStoryAnswers([]);
        setStoryAwaitingContinue(false);
        setStoryInterludes({ wheel: null, voice: null });
      }
      if (id === "collect") setCollectedIds([]);
    } else {
      setDraft((current) => ({ ...current, capabilities: [...current.capabilities, id] }));
    }
    setErrors((current) => {
      const next = { ...current };
      delete next.capabilities;
      return next;
    });
    setNotice("");
  };

  const applyTemplate = (templateId: string) => {
    const template = CONFIG_TEMPLATES.find((item) => item.id === templateId);
    if (!template) return;
    setDraft((current) => ({
      ...current,
      wakeWord: template.wakeWord,
      configText: template.text,
    }));
    setConfigBase(template.text);
    setErrors((current) => {
      const next = { ...current };
      delete next.wakeWord;
      delete next.configText;
      return next;
    });
    setNotice("");
  };

  const resetConfig = () => {
    setDraft((current) => ({ ...current, configText: configBase }));
    setErrors((current) => {
      const next = { ...current };
      delete next.configText;
      return next;
    });
    setNotice("");
  };

  const invalidStepOf = (found: FormErrors) =>
    found.title || found.description || found.section ? 0 : 1;

  const goToStep = (target: number) => {
    if (target > step) {
      const found = validateDraft(draft, target - 1);
      if (Object.keys(found).length > 0) {
        const invalidStep = invalidStepOf(found);
        setErrors(found);
        setStep(invalidStep);
        setNotice(invalidStep === 0 ? "请先补全基础信息。" : "请先完成玩法配置。");
        focusFirstError(found);
        return;
      }
    }
    setErrors({});
    setNotice("");
    setStep(target);
  };

  const publish = () => {
    const found = validateDraft(draft, 1);
    if (Object.keys(found).length > 0) {
      const invalidStep = invalidStepOf(found);
      setErrors(found);
      setStep(invalidStep);
      setNotice(invalidStep === 0 ? "请先补全基础信息。" : "请先完成玩法配置。");
      focusFirstError(found);
      return;
    }

    const stamp = formatClock(new Date());
    const from = SANDBOX_STATE_META[sandboxState].label;
    const enabledNames = CAPABILITIES.filter((item) =>
      draft.capabilities.includes(item.id),
    ).map((item) => item.name);
    const parsed = parseCapabilityConfig(draft.configText);
    const configSummary = parsed.ok && parsed.config ? summarizeConfig(parsed.config) : "未配置";

    setErrors({});
    setNotice("");
    setPublishedAt(stamp);
    setPublishedSnapshot(normalizeDraft(draft));
    setConfigBase(draft.configText);
    setPreviewState("normal");
    setStoryAnswers([]);
    setStoryAwaitingContinue(false);
    setStoryInterludes({ wheel: null, voice: null });
    setCollectedIds([]);
    setSandboxState("running");

    logEvent("state", "sandbox.state_changed", [
      ["from", from],
      ["to", SANDBOX_STATE_META.running.label],
      ["reason", "publish"],
    ]);
    logEvent("publish", "project.published", [
      ["title", draft.title.trim()],
      ["wake", draft.wakeWord.trim()],
      ["config", configSummary],
      ["capabilities", enabledNames.join(" / ")],
    ]);
  };

  const changeSandboxState = (next: SandboxState) => {
    if (next === sandboxState) return;
    setSandboxState(next);
    logEvent("state", "sandbox.state_changed", [
      ["from", SANDBOX_STATE_META[sandboxState].label],
      ["to", SANDBOX_STATE_META[next].label],
    ]);
  };

  const changePreviewState = (next: PreviewState) => {
    if (next === previewState) return;
    setPreviewState(next);
    logEvent("state", "preview.mode_changed", [
      ["from", PREVIEW_STATE_META[previewState].label],
      ["to", PREVIEW_STATE_META[next].label],
    ]);
  };

  const handleHostEmit = useCallback(
    (name: string, ...args: string[]) => {
      const formattedArgs = args.map((arg) => `'${arg}'`).join(", ");
      const call = `emit('${name}'${formattedArgs ? `, ${formattedArgs}` : ""})`;
      logEvent("host", call, [["source", "host"]]);
    },
    [logEvent],
  );

  const retryPreview = () => {
    setPreviewState("normal");
    handleHostEmit("requestRetry", "home");
  };

  const chooseStory = (stepIndex: number, step: StoryStep, choice: StoryChoice) => {
    if (sandboxState !== "running") return;
    if (storyAwaitingContinue || storyAnswers.length !== stepIndex) return;
    setStoryAnswers((current) => [...current, { stepId: step.id, choiceId: choice.id }]);
    setStoryAwaitingContinue(true);
    logEvent("dialogue", "dialogue.choice_selected", [
      ["story", draft.title.trim() || "未命名作品"],
      ["step", `${stepIndex + 1}/${STORY_STEPS.length}`],
      ["choice", choice.label],
      ["result", choice.id],
    ]);
  };

  const continueStory = () => {
    if (sandboxState !== "running" || !storyAwaitingContinue) return;
    setStoryAwaitingContinue(false);
  };

  const restartStory = () => {
    if (sandboxState !== "running" || storyAnswers.length === 0) return;
    setStoryAnswers([]);
    setStoryAwaitingContinue(false);
    setStoryInterludes({ wheel: null, voice: null });
    logEvent("dialogue", "dialogue.story_restarted", [
      ["story", draft.title.trim() || "未命名作品"],
    ]);
  };

  const finishInterlude = useCallback(
    (kind: StoryInterludeKind, result: string) => {
      setStoryInterludes((current) =>
        current[kind] === result ? current : { ...current, [kind]: result },
      );
      logEvent("dialogue", "dialogue.interlude_finished", [
        ["type", kind === "wheel" ? "转盘" : "语音胶囊"],
        ["result", result],
      ]);
    },
    [logEvent],
  );

  const collectItem = (item: Collectible) => {
    if (sandboxState !== "running") return;
    if (collectedIds.includes(item.id)) return;
    const next = [...collectedIds, item.id];
    setCollectedIds(next);
    logEvent("collect", "collect.item_collected", [
      ["item", item.name],
      ["progress", `${next.length}/${COLLECTIBLES.length}`],
    ]);
  };

  const clearEvents = () => setEvents([]);

  return (
    <div className="app-shell">
      <TopBar state={sandboxState} status={status} onStateChange={changeSandboxState} />

      <main className="workspace">
        <CreatorPanel
          draft={draft}
          configBase={configBase}
          step={step}
          errors={errors}
          notice={notice}
          status={status}
          publishedAt={publishedAt}
          onFieldChange={updateField}
          onToggleCapability={toggleCapability}
          onApplyTemplate={applyTemplate}
          onResetConfig={resetConfig}
          onStepChange={goToStep}
          onNext={() => goToStep(Math.min(2, step + 1))}
          onBack={() => goToStep(Math.max(0, step - 1))}
          onPublish={publish}
        />

        <PhoneSandbox
          title={draft.title}
          description={draft.description}
          section={draft.section}
          icon={draft.icon}
          themeId={draft.themeId}
          wakeWord={draft.wakeWord}
          capabilities={draft.capabilities}
          state={sandboxState}
          published={status === "published"}
          previewState={previewState}
          storySteps={STORY_STEPS}
          storyAnswers={storyAnswers}
          storyAwaitingContinue={storyAwaitingContinue}
          storyInterludes={storyInterludes}
          collectedIds={collectedIds}
          onChoice={chooseStory}
          onContinue={continueStory}
          onRestart={restartStory}
          onInterludeDone={finishInterlude}
          onCollect={collectItem}
          onPreviewChange={changePreviewState}
          onRetryPreview={retryPreview}
          onHostEmit={handleHostEmit}
        />
      </main>

      <EventLogPanel events={events} onClear={clearEvents} />
    </div>
  );
}

export default App;