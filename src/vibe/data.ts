import type {
  CapabilityDraft,
  MoodCapsule,
  PreviewState,
  PreviewStateMeta,
  SectionId,
  SectionMeta,
  ThemeOption,
  WheelItem,
} from "./types";
import { VOICE_TEMPLATE_TEXT } from "./config";

/** 手机逻辑视口尺寸：内部始终保持 375 × 812，只缩放外层机身。 */
export const PHONE_WIDTH = 375;
export const PHONE_HEIGHT = 812;
export const FRAME_PADDING = 7;
export const FRAME_WIDTH = PHONE_WIDTH + FRAME_PADDING * 2;
export const FRAME_HEIGHT = PHONE_HEIGHT + FRAME_PADDING * 2;

export const MAX_EVENTS = 30;

export const SECTION_ORDER: SectionId[] = ["hall", "game", "theater"];

export const SECTION_META: Record<SectionId, SectionMeta> = {
  hall: { id: "hall", label: "能力馆", emoji: "🧩", hint: "工具 · 助手 · 陪伴" },
  game: { id: "game", label: "游戏屋", emoji: "🎮", hint: "转盘 · 抽签 · 小游戏" },
  theater: { id: "theater", label: "小剧场", emoji: "🎭", hint: "故事 · 声音 · 角色" },
};

export const CAPABILITY_ICONS = ["☁️", "🎙️", "✨", "🎲", "🌙", "🔮", "🍀", "🎨"];

export const THEMES: ThemeOption[] = [
  { id: "violet", label: "星云紫", color: "#7c5cff", color2: "#b06bff", soft: "#efe9ff" },
  { id: "blue", label: "晴空蓝", color: "#3b82f6", color2: "#38bdf8", soft: "#e6f0ff" },
  { id: "teal", label: "薄荷青", color: "#0d9488", color2: "#34d399", soft: "#dcfaf3" },
  { id: "amber", label: "落日橙", color: "#f97316", color2: "#fbbf24", soft: "#fff1dc" },
  { id: "rose", label: "樱花粉", color: "#ec4899", color2: "#fb7185", soft: "#ffe6f1" },
];

export function findTheme(id: string): ThemeOption {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

export const PREVIEW_STATE_ORDER: PreviewState[] = ["normal", "skeleton", "error", "dark"];

export const PREVIEW_STATE_META: Record<PreviewState, PreviewStateMeta> = {
  normal: {
    id: "normal",
    label: "正常",
    description: "正常态：页面与两项预设能力都能正常游玩，点击按钮会向宿主上报 SDK 事件。",
  },
  skeleton: {
    id: "skeleton",
    label: "弱网骨架",
    description: "弱网骨架屏：模拟慢速网络下的加载占位，此时暂不可交互。",
  },
  error: {
    id: "error",
    label: "报错重试",
    description: "接口报错重试态：展示错误兜底与重试按钮，页面不会白屏崩溃。",
  },
  dark: {
    id: "dark",
    label: "暗黑氛围",
    description: "暗黑氛围：切换为深色主题，两项预设能力仍然可以正常游玩。",
  },
};

export const INITIAL_DRAFT: CapabilityDraft = {
  name: "云朵放映厅",
  intro: "把今天的心情投进云里，换一段专属于你的治愈旁白。",
  section: "theater",
  icon: "☁️",
  themeId: "violet",
  wakeWord: "云朵放映厅",
  configText: VOICE_TEMPLATE_TEXT,
};

export const WHEEL_ITEMS: WheelItem[] = [
  { label: "火锅", emoji: "🍲", color: "#ff8f6b" },
  { label: "拉面", emoji: "🍜", color: "#ffc857" },
  { label: "寿司", emoji: "🍣", color: "#ff9fc0" },
  { label: "烧烤", emoji: "🍢", color: "#a78bfa" },
  { label: "麻辣烫", emoji: "🌶️", color: "#60b8ff" },
  { label: "轻食", emoji: "🥗", color: "#5fd99a" },
];

export const MOOD_CAPSULES: MoodCapsule[] = [
  {
    id: "happy",
    label: "开心",
    emoji: "😄",
    hostMood: "happy",
    voice: "元气汽水 · 明亮少女声",
    text: "太好啦！把这份开心放大一点：今天的好运正在向你靠拢，记得把笑容分给身边的人，也留一点给自己。",
    color: "#f59e0b",
  },
  {
    id: "calm",
    label: "平静",
    emoji: "🌊",
    hostMood: "calm",
    voice: "晚风电台 · 温柔女声",
    text: "此刻不需要赶路。听一听呼吸的声音，让思绪像水面一样慢慢铺开，你已经做得很好了。",
    color: "#3b82f6",
  },
  {
    id: "healing",
    label: "治愈",
    emoji: "🌿",
    hostMood: "healing",
    voice: "森林来信 · 轻柔旁白",
    text: "如果今天有一点累，就把肩膀放下来吧。晚风会替你收好疲惫，明天醒来又是新的一页。",
    color: "#10b981",
  },
  {
    id: "energetic",
    label: "元气",
    emoji: "⚡",
    hostMood: "energetic",
    voice: "清晨跑道 · 活力播报",
    text: "电量已充满！伸个懒腰，喝一口水，把最重要的一件事先做掉——你可以的，现在就出发！",
    color: "#ec4899",
  },
];

export const PRESET_ABILITIES = [
  {
    id: "wheel" as const,
    name: "今晚吃什么转盘",
    emoji: "🍜",
    description: "选择困难症急救，转一下交给命运。",
    meta: "游戏屋 · 6 个选项",
    tone: "amber" as const,
  },
  {
    id: "voice" as const,
    name: "AI 情绪语音胶囊",
    emoji: "🎙️",
    description: "选一种心情，让 AI 写一段只给你的语音。",
    meta: "能力馆 · 4 种心情",
    tone: "blue" as const,
  },
];