import { useCallback, useEffect, useRef, useState } from "react";
import { CreatorPanel } from "./components/CreatorPanel";
import { EventLogPanel } from "./components/EventLogPanel";
import { PhoneSandbox } from "./components/PhoneSandbox";
import { TopBar } from "./components/TopBar";
import { CAPABILITIES, COLLECTIBLES, MAX_EVENTS, SANDBOX_STATE_META, STORY } from "./data";
import type {
  CapabilityId,
  Collectible,
  Draft,
  EventKind,
  FormErrors,
  PublishStatus,
  SandboxState,
  SdkEvent,
  StoryChoice,
} from "./types";

const INITIAL_DRAFT: Draft = {
  title: "雨后的街角",
  description: "雨停之后，便利店的灯光和一只湿漉漉的小猫，等着你做出一个小小的选择。",
  capabilities: ["dialogue", "collect"],
};

const pad = (value: number) => value.toString().padStart(2, "0");
const formatClock = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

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
      errors.description = "简介至少 8 个字，读者才知道这是个什么世界。";
    }
  }

  if (upToStep >= 1 && draft.capabilities.length === 0) {
    errors.capabilities = "至少启用一项能力，作品才能被体验。";
  }

  return errors;
}

function App() {
  const [draft, setDraft] = useState<Draft>(INITIAL_DRAFT);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [dirtyAfterPublish, setDirtyAfterPublish] = useState(false);

  const [sandboxState, setSandboxState] = useState<SandboxState>("idle");
  const [choiceId, setChoiceId] = useState<string | null>(null);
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

  const status: PublishStatus = publishedAt ? (dirtyAfterPublish ? "dirty" : "published") : "draft";

  const markDraftChanged = () => {
    if (publishedAt) setDirtyAfterPublish(true);
  };

  const updateField = (patch: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      const next = { ...current };
      if ("title" in patch) delete next.title;
      if ("description" in patch) delete next.description;
      return next;
    });
    setNotice("");
    markDraftChanged();
  };

  const toggleCapability = (id: CapabilityId) => {
    if (draft.capabilities.includes(id)) {
      setDraft((current) => ({
        ...current,
        capabilities: current.capabilities.filter((item) => item !== id),
      }));
      // 关闭能力时清掉该能力的进度，避免出现“未启用的能力还留着收集记录”的状态。
      if (id === "dialogue") setChoiceId(null);
      if (id === "collect") setCollectedIds([]);
    } else {
      setDraft((current) => ({ ...current, capabilities: [...current.capabilities, id] }));
    }
    setErrors((current) => ({ ...current, capabilities: undefined }));
    setNotice("");
    markDraftChanged();
  };

  const invalidStepOf = (found: FormErrors) => (found.title || found.description ? 0 : 1);

  const goToStep = (target: number) => {
    if (target > step) {
      const found = validateDraft(draft, target - 1);
      if (Object.keys(found).length > 0) {
        setErrors(found);
        setStep(invalidStepOf(found));
        setNotice("还有必填项没有完成，已定位到需要补充的步骤。");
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
      setErrors(found);
      setStep(invalidStepOf(found));
      setNotice("发布前需要先补齐作品信息与能力配置。");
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
    setDirtyAfterPublish(false);
    setChoiceId(null);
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

  const chooseStory = (choice: StoryChoice) => {
    if (sandboxState !== "running") return;
    setChoiceId(choice.id);
    logEvent("dialogue", "dialogue.choice_selected", [
      ["story", draft.title.trim() || "未命名作品"],
      ["choice", choice.label],
      ["result", choice.id],
    ]);
  };

  const restartStory = () => {
    if (sandboxState !== "running") return;
    setChoiceId(null);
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
          choiceId={choiceId}
          collectedIds={collectedIds}
          storyChoices={STORY.choices}
          onChoice={chooseStory}
          onRestart={restartStory}
          onCollect={collectItem}
        />
      </main>

      <EventLogPanel events={events} onClear={clearEvents} />
    </div>
  );
}

export default App;
