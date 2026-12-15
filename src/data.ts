import type {
  CapabilityId,
  CapabilityMeta,
  Collectible,
  SandboxState,
  SandboxStateMeta,
  StoryStep,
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

export const STORY_STEPS: StoryStep[] = [
  {
    id: "meet",
    title: "雨停之后",
    paragraphs: [
      "雨刚停，街角还留着浅浅的水洼。便利店的灯把地面照成暖黄色，远处传来电车驶过的声音。",
      "你注意到店门口蹲着一只湿漉漉的小猫，正躲在一个旧纸箱里抬头看你。",
    ],
    interludes: [
      {
        id: "wheel",
        title: "今晚吃什么转盘",
        hint: "雨停后，顺手决定今晚吃什么。",
        emoji: "🍜",
      },
      {
        id: "voice",
        title: "AI 情绪语音胶囊",
        hint: "听听此刻的心情旁白。",
        emoji: "🎙️",
      },
    ],
    choices: [
      {
        id: "crouch",
        label: "蹲下来看看小猫",
        response: "你放轻脚步蹲下，小猫犹豫了一下，没有躲开，只是把尾巴收得更紧了些。",
      },
      {
        id: "towel",
        label: "先去便利店买条毛巾",
        response: "店员从柜台下抽出一条干毛巾。你回到门口时，小猫还在纸箱里，正探着脑袋望你。",
      },
      {
        id: "photo",
        label: "拍下这一幕",
        response: "你举起手机，快门声让小猫缩了缩脖子。它没有跑远，只是睁圆眼睛盯着你。",
      },
    ],
  },
  {
    id: "collar",
    title: "旧项圈",
    paragraphs: [
      "纸箱边压着一截褪色的红绳，小猫脖子上挂着一只磨花了的旧项圈，铃铛已经不会响了。便利店门口的风铃轻轻晃了一下。",
    ],
    choices: [
      {
        id: "check",
        label: "轻轻查看项圈",
        response: "你凑近了些，看清项圈内侧缝着一小块布标，上面歪歪扭扭绣着一个名字。",
      },
      {
        id: "ask",
        label: "问问店员",
        response: "店员探头看了一眼：「它这几天总在门口躲雨，脖子上好像一直戴着项圈。」",
      },
      {
        id: "umbrella",
        label: "把伞挪到纸箱上方",
        response: "你把伞往纸箱那边斜了斜，雨棚滴下的水不再落在小猫背上。它抬头看了看伞，又看了看你。",
      },
    ],
  },
  {
    id: "care",
    title: "先做点什么",
    paragraphs: [
      "小猫的毛还湿着，肚子轻轻起伏。便利店透出暖气和关东煮的味道，街上的行人渐渐多了起来。",
    ],
    choices: [
      {
        id: "treat",
        label: "买一根猫条",
        response: "店员笑着递来一根猫条。你挤了一点在纸箱边，小猫嗅了嗅，终于凑过来小口舔起来。",
      },
      {
        id: "dry",
        label: "要一条干毛巾",
        response: "你向店员借来干毛巾，轻轻盖在小猫背上。它抖了一下，慢慢放松下来。",
      },
      {
        id: "wait",
        label: "在台阶上等一等",
        response: "你在旁边台阶坐下，没有说话。过了一会儿，小猫自己从纸箱里探出半个身子，朝你走了两步。",
      },
    ],
  },
  {
    id: "name",
    title: "它叫年糕",
    paragraphs: [
      "小猫离你更近了些，项圈上的小布标也看得更清楚了——上面绣着「年糕」两个字，针脚有些旧，却被洗得很干净。",
    ],
    choices: [
      {
        id: "call",
        label: "试着叫它「年糕」",
        response: "「年糕？」你轻声叫了一下。小猫的耳朵立刻动了动，抬头应了一声细细的「喵」。",
      },
      {
        id: "watch",
        label: "看看它的反应",
        response: "你念出布标上的名字，小猫歪了歪头，尾巴尖轻轻扫过纸箱边缘。它似乎听懂了。",
      },
      {
        id: "ask-owner",
        label: "问店员认不认识它",
        response: "店员想了想：「年糕？巷口修车铺的老板好像一直在找一只叫这个名字的猫。」",
      },
    ],
  },
  {
    id: "poster",
    title: "寻猫启事",
    paragraphs: [
      "便利店的玻璃门上贴着一张被雨水打湿过的寻猫启事，照片里的小猫戴着同一条红绳项圈，下面写着一行电话号码和「酬谢」两个字。",
    ],
    choices: [
      {
        id: "call",
        label: "拨通启事上的电话",
        response: "电话响了两声就被接起，那头传来一个焦急的声音：「年糕？你看到年糕了吗？」",
      },
      {
        id: "compare",
        label: "再对照一下照片",
        response: "照片里的小猫额前有一撮白毛，和眼前这只一模一样。你记下了启事角落里的地址。",
      },
      {
        id: "towel-dry",
        label: "先把年糕擦干",
        response: "你用毛巾把年糕身上的雨水一点点擦干。它舒服地眯起眼，喉咙里发出很轻的呼噜声。",
      },
    ],
  },
  {
    id: "follow",
    title: "跟我走吗",
    paragraphs: [
      "雨后的街道安静下来，巷口离这里只隔一个转角。年糕蹲在纸箱边，似乎在等你决定下一步。",
    ],
    choices: [
      {
        id: "hand",
        label: "伸出手等它",
        response: "你把手放在纸箱前。年糕闻了闻你的指尖，慢慢把前爪搭了上来。",
      },
      {
        id: "carry",
        label: "把它抱进怀里",
        response: "你轻轻抱起年糕，它先是僵了一下，随后把脑袋埋进你的臂弯里，没有挣扎。",
      },
      {
        id: "lead",
        label: "用猫条引它出来",
        response: "你晃了晃手里的猫条，年糕犹豫片刻，跳出纸箱，跟在你脚边一步一步往前走。",
      },
    ],
  },
  {
    id: "lamp",
    title: "巷口的灯",
    paragraphs: [
      "转过街角，修车铺的卷帘门半开着，门口挂着一盏暖黄的灯。一位系着围裙的老板正举着手机，在雨棚下左右张望。",
    ],
    choices: [
      {
        id: "bring",
        label: "把年糕抱过去",
        response: "老板一看到年糕，立刻放下手机迎上来：「哎呀，你跑哪儿去了！」年糕也轻巧地跳进他怀里。",
      },
      {
        id: "verify",
        label: "先和老板核对信息",
        response: "你问起寻猫启事上的电话号码。老板连忙报出一串数字，和你记下的一模一样，这才松了口气。",
      },
      {
        id: "tell-story",
        label: "先说说遇到它的经过",
        response: "你把便利店门口和旧纸箱的事讲了一遍。老板听得直点头，说这两天雨太大，一不留神它就溜了出去。",
      },
    ],
  },
  {
    id: "farewell",
    title: "雨后的告别",
    paragraphs: [
      "老板抱着年糕，转身从店里拿出一条干净的毯子把它裹好。年糕趴在他肩上，回头看了你一眼，尾巴轻轻晃了晃。",
    ],
    choices: [
      {
        id: "remind",
        label: "提醒老板关好门",
        response: "「以后记得把卷帘门拉好。」你笑着提醒。老板不好意思地挠挠头，保证以后一定看紧它，还硬塞给你一瓶热饮。",
      },
      {
        id: "contact",
        label: "留下联系方式",
        response: "你把号码留给老板：「要是它又跑出来，可以告诉我。」老板认真存下号码，说改天请你在便利店喝热的。",
      },
      {
        id: "visit",
        label: "约好下次来看它",
        response: "你摸摸年糕的脑袋：「下次再来看你。」它像是听懂了，用尾巴在你手背上轻轻扫了一下。",
      },
    ],
  },
];

export const COLLECTIBLES: Collectible[] = [
  { id: "rain-badge", name: "雨滴徽章", hint: "积水里", icon: "drop" },
  { id: "old-ticket", name: "旧车票", hint: "长椅下", icon: "ticket" },
  { id: "glass-marble", name: "玻璃弹珠", hint: "店门口", icon: "marble" },
];

export function capabilityNames(ids: CapabilityId[]): string[] {
  return CAPABILITIES.filter((item) => ids.includes(item.id)).map((item) => item.name);
}

export {
  SECTION_ORDER,
  SECTION_META,
  CAPABILITY_ICONS,
  THEMES,
  findTheme,
  PREVIEW_STATE_ORDER,
  PREVIEW_STATE_META,
} from "./vibe/data";
