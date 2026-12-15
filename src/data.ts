import type {
  CapabilityId,
  CapabilityMeta,
  Collectible,
  SandboxState,
  SandboxStateMeta,
  StoryChoice,
} from "./types";

/** 手机逻辑视口尺寸，内部始终保持 375 × 812，只缩放外层机身。 */
export const PHONE_WIDTH = 375;
export const PHONE_HEIGHT = 812;
export const FRAME_PADDING = 7;
export const FRAME_WIDTH = PHONE_WIDTH + FRAME_PADDING * 2;
export const FRAME_HEIGHT = PHONE_HEIGHT + FRAME_PADDING * 2;

export const MAX_EVENTS = 30;

export const SANDBOX_STATE_META: Record<SandboxState, SandboxStateMeta> = {
  idle: {
    label: "待机",
    tone: "idle",
    description: "等待开始。",
  },
  edit: {
    label: "编辑",
    tone: "edit",
    description: "正在编辑，手机里暂时不能互动。",
  },
  running: {
    label: "运行",
    tone: "running",
    description: "正在运行，可以开始体验。",
  },
  paused: {
    label: "暂停",
    tone: "paused",
    description: "已暂停，当前进度已保留。",
  },
};

export const SANDBOX_STATE_ORDER: SandboxState[] = ["idle", "edit", "running", "paused"];

export const CAPABILITIES: CapabilityMeta[] = [
  {
    id: "dialogue",
    name: "互动对话",
    summary: "选一个回应，看看故事怎么继续。",
    icon: "chat",
  },
  {
    id: "collect",
    name: "点击收集",
    summary: "点击场景里的物件，收集它们。",
    icon: "pointer",
  },
];

export const STORY: { paragraphs: string[]; choices: StoryChoice[] } = {
  paragraphs: [
    "雨刚停，街角还留着浅浅的水洼。便利店的灯把地面照成暖黄色，远处传来电车驶过的声音。",
    "你注意到店门口蹲着一只湿漉漉的小猫，正抬头看你。",
  ],
  choices: [
    {
      id: "cat",
      label: "蹲下来看看小猫",
      response: "小猫犹豫了一下，慢慢走近，把脑袋抵在你的掌心。它似乎愿意跟你走了。",
    },
    {
      id: "towel",
      label: "先去便利店买条毛巾",
      response: "店员从柜台下抽出一条干毛巾：「给它擦擦吧。」你回到门口，小猫还在原地等你。",
    },
    {
      id: "photo",
      label: "拍下这一幕然后离开",
      response: "闪光灯亮起的一瞬间，小猫钻进了雨棚的阴影。照片里只剩下一小团模糊的影子。",
    },
  ],
};

export const COLLECTIBLES: Collectible[] = [
  { id: "rain-badge", name: "雨滴徽章", hint: "积水里", icon: "drop" },
  { id: "old-ticket", name: "旧车票", hint: "长椅下", icon: "ticket" },
  { id: "glass-marble", name: "玻璃弹珠", hint: "店门口", icon: "marble" },
];

export function capabilityNames(ids: CapabilityId[]): string[] {
  return CAPABILITIES.filter((item) => ids.includes(item.id)).map((item) => item.name);
}
