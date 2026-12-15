export type SectionId = "hall" | "game" | "theater";

export type PreviewState = "normal" | "skeleton" | "error" | "dark";

export type PublishStatus = "draft" | "published" | "dirty";

export type CapabilityAction = "spin" | "voice";

export type IconName =
  | "spark"
  | "check"
  | "chevronLeft"
  | "chevronRight"
  | "arrowRight"
  | "refresh"
  | "alert"
  | "info"
  | "trash"
  | "undo"
  | "x"
  | "moon"
  | "code"
  | "play"
  | "lock"
  | "grid"
  | "compass"
  | "user";

export interface SectionMeta {
  id: SectionId;
  label: string;
  emoji: string;
  hint: string;
}

export interface ThemeOption {
  id: string;
  label: string;
  color: string;
  color2: string;
  soft: string;
}

export interface CapabilityDraft {
  name: string;
  intro: string;
  section: SectionId;
  icon: string;
  themeId: string;
  wakeWord: string;
  configText: string;
}

export interface FormErrors {
  name?: string;
  intro?: string;
  section?: string;
  wakeWord?: string;
}

export interface CapabilityConfig {
  action: CapabilityAction;
  choices?: string[];
  moods?: string[];
  voice?: string;
  mood?: string;
}

export type ConfigParseResult =
  | { ok: true; config: CapabilityConfig }
  | { ok: false; kind: "syntax" | "schema"; issues: string[] };

export interface ConfigTemplate {
  id: string;
  name: string;
  emoji: string;
  badge: string;
  description: string;
  wakeWord: string;
  text: string;
}

export interface SdkEvent {
  id: string;
  time: string;
  name: string;
  args: string[];
}

export interface PreviewStateMeta {
  id: PreviewState;
  label: string;
  description: string;
}

export interface WheelItem {
  label: string;
  emoji: string;
  color: string;
}

export interface MoodCapsule {
  id: string;
  label: string;
  emoji: string;
  hostMood: string;
  voice: string;
  text: string;
  color: string;
}