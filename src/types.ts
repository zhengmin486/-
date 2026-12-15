export type SandboxState = "idle" | "edit" | "running" | "paused";

export type CapabilityId = "dialogue" | "collect";

export type SectionId = "hall" | "game" | "theater";

export type PreviewState = "normal" | "skeleton" | "error" | "dark";

export type PublishStatus = "draft" | "published" | "dirty";

export type EventKind = "init" | "state" | "dialogue" | "collect" | "publish" | "host";

export type IconName =
  | "spark"
  | "chat"
  | "pointer"
  | "lock"
  | "check"
  | "drop"
  | "ticket"
  | "marble"
  | "chevronLeft"
  | "play"
  | "pause"
  | "edit"
  | "trash"
  | "arrowRight"
  | "undo"
  | "info"
  | "grid"
  | "book"
  | "bag"
  | "user"
  | "more"
  | "alert";

export interface Draft {
  title: string;
  description: string;
  section: SectionId;
  icon: string;
  themeId: string;
  wakeWord: string;
  capabilities: CapabilityId[];
  configText: string;
}

export type FormErrors = Partial<Record<keyof Draft, string>>;

export interface CapabilityMeta {
  id: CapabilityId;
  name: string;
  summary: string;
  icon: IconName;
}

export interface StoryChoice {
  id: string;
  label: string;
  response: string;
}

export type StoryInterludeKind = "wheel" | "voice";

export interface StoryInterlude {
  id: StoryInterludeKind;
  title: string;
  hint: string;
  emoji: string;
}

export type StoryInterludeResults = Record<StoryInterludeKind, string | null>;

export interface StoryStep {
  id: string;
  title: string;
  paragraphs: string[];
  choices: StoryChoice[];
  interludes?: StoryInterlude[];
}

export interface StoryAnswer {
  stepId: string;
  choiceId: string;
}

export interface Collectible {
  id: string;
  name: string;
  hint: string;
  icon: IconName;
}

export interface SdkEvent {
  id: string;
  name: string;
  kind: EventKind;
  time: string;
  payload: Array<[string, string]>;
}

export interface SandboxStateMeta {
  label: string;
  tone: "idle" | "edit" | "running" | "paused";
  description: string;
}
