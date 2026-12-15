import { useCallback, useEffect, useRef, useState } from "react";
import { CreatorPanel } from "./components/CreatorPanel";
import { EventLogPanel } from "./components/EventLogPanel";
import { PhoneSandbox } from "./components/PhoneSandbox";
import { TopBar } from "./components/TopBar";
import { CAPABILITIES, COLLECTIBLES, MAX_EVENTS, SANDBOX_STATE_META, STORY_STEPS } from "./data";
import type {
  CapabilityId,
  Collectible,
  Draft,
  EventKind,
  FormErrors,
  PublishStatus,
  SandboxState,
  SdkEvent,
  StoryAnswer,
  StoryChoice,
  StoryStep,
} from "./types";

const INITIAL_DRAFT: Draft = {
  title: "雨后的街角",
  description: "雨停之后，便利店的灯光和一只湿漉漉的小猫，等着你做出一个小小的选择。",
  capabilities: ["dialogue", "collect"],
};

const pad = (value: number) => value.toString().padStart(2, "0");
const formatClock = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

const normalizeDraft = (draft: Draft): Draft => ({
  title: draft.title.trim(),
  description: draft.description.trim(),
  capabilities: [...draft.capabilities].sort(),
});

const isSameDraft = (left: Draft, right: Draft) => {
  const a = normalizeDraft(left);
  const b = normalizeDraft(right);
  return (
    a.title === b.title &&
    a.description === b.description &&
    a.capabilities.join(",") === b.capabilities.join(",")
  );
};

const focusFirstError = (found: FormErrors) => {
  window.setTimeout(() => {
    const targetId = found.title
      ? "work-title"
      : found.description
        ? "work-description"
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
      errors.title = "作品名称不能为空。";
    } else if (title.length < 2) {
      errors.title = "作品名称至少 2 个字。";
    }
    if (!description) {
      errors.description = "内容简介不能为空。";
    } else if (description.length < 8) {
      errors.description = "简介至少 8 个字。";
    }
  }

  if (upToStep >= 1 && draft.capabilities.length === 0) {
    errors.capabilities = "请至少启用一项能力。";
  }

  return errors;
}

function App() {
  const [draft, setDraft] = useState<Draft>(INITIAL_DRAFT);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [publishedSnapshot, setPublishedSnapshot] = useState<Draft | null>(null);

  const [sandboxState, setSandboxState] = useState<SandboxState>("idle");
  const [storyAnswers, setStoryAnswers] = useState<StoryAnswer[]>([]);
  const [storyAwaitingContinue, setStoryAwaitingContinue] = useState(false);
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
      if ("title" in patch) delete next.title;
      if ("description" in patch) delete next.description;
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

  const invalidStepOf = (found: FormErrors) => (found.title || found.description ? 0 : 1);

  const goToStep = (target: number) => {
    if (target > step) {
      const found = validateDraft(draft, target - 1);
      if (Object.keys(found).length > 0) {
        const invalidStep = invalidStepOf(found);
        setErrors(found);
        setStep(invalidStep);
        setNotice(invalidStep === 0 ? "请先补全作品信息。" : "请先完成能力配置。");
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
      setNotice(invalidStep === 0 ? "请先补全作品信息。" : "请先完成能力配置。");
      focusFirstError(found);
      return;
    }

    const stamp = formatClock(new Date());
    const from = SANDBOX_STATE_META[sandboxState].label;
    const enabledNames = CAPABILITIES.filter((item) =>
      draft.capabilities.includes(item.id),
    ).map((item) => item.name);

    setErrors({});
    setNotice("");
    setPublishedAt(stamp);
    setPublishedSnapshot(normalizeDraft(draft));
    setStoryAnswers([]);
    setStoryAwaitingContinue(false);
    setCollectedIds([]);
    setSandboxState("running");

    logEvent("state", "sandbox.state_changed", [
      ["from", from],
      ["to", SANDBOX_STATE_META.running.label],
      ["reason", "publish"],
    ]);
    logEvent("publish", "project.published", [
      ["title", draft.title.trim()],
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
    logEvent("dialogue", "dialogue.story_restarted", [
      ["story", draft.title.trim() || "未命名作品"],
    ]);
  };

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
          step={step}
          errors={errors}
          notice={notice}
          status={status}
          publishedAt={publishedAt}
          onFieldChange={updateField}
          onToggleCapability={toggleCapability}
          onStepChange={goToStep}
          onNext={() => goToStep(Math.min(2, step + 1))}
          onBack={() => goToStep(Math.max(0, step - 1))}
          onPublish={publish}
        />

        <PhoneSandbox
          title={draft.title}
          description={draft.description}
          capabilities={draft.capabilities}
          state={sandboxState}
          published={status === "published"}
          storySteps={STORY_STEPS}
          storyAnswers={storyAnswers}
          storyAwaitingContinue={storyAwaitingContinue}
          collectedIds={collectedIds}
          onChoice={chooseStory}
          onContinue={continueStory}
          onRestart={restartStory}
          onCollect={collectItem}
        />
      </main>

      <EventLogPanel events={events} onClear={clearEvents} />
    </div>
  );
}

export default App;
