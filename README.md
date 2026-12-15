# 小小世界 · 创作者发布台与手机沙盒预览器

一个面向「Vibe Coding」场景的前端作品。主页（`index.html`）已经把初版创作者发布台与重构版能力工坊融合成同一个工作台：

- **左侧三步创作**：基础信息（能力名称、一句话简介、所属分区、图标、主题色）→ 玩法配置（唤醒词、转盘 / 语音胶囊一键模板、结构化 JSON 编辑器与精确报错、互动能力开关、未保存修改的二次确认）→ 发布前确认与发布状态。
- **右侧 375 × 812 手机沙盒**：实时同步左侧配置，内置《雨后的街角》8 步互动剧情与点击收集，以及《今晚吃什么转盘》《AI 情绪语音胶囊》两个可玩预设能力；支持正常 / 弱网骨架 / 报错重试 / 暗黑氛围四态预览。
- **顶部与底部**：顶部切换待机 / 编辑 / 运行 / 暂停四态，底部输出本地模拟的宿主 SDK 事件日志（含 `emit('setMood', 'happy')`、`emit('playVoice', ...)` 等）。手机作品卡使用 `public/rainy-street.jpg` 作为封面。

项目是纯前端实现，没有后端、数据库和账号体系，也不接入真实 AI 接口或外部 SDK。所有交互与事件都在浏览器里完成，启动即可演示。`vibe.html` 保留为重构过程中独立子界面的存档，不参与主页导航。

---

## 一、快速开始

环境要求：Node.js 22.12+ 与 npm（开发环境为 Node 22.23）。

```bash
npm ci          # 按 package-lock.json 精确安装依赖（或 npm install）
npm run dev     # 启动开发服务器：http://localhost:5173/
npm run build   # 生产构建：tsc -b + Vite 打包到 dist/
npm run preview # 本地预览 dist/ 构建产物
```

构建命令 `npm run build` 会先跑 `tsc -b`，类型错误会直接中断构建；当前生产构建零报错，产物位于 `dist/`。

---

## 二、技术栈

| 技术 | 用途 |
| --- | --- |
| React 19 + TypeScript | 组件、状态管理与类型约束 |
| Vite | 开发服务器与生产构建 |
| 原生 CSS（`src/style.css` 为主，融入了子界面确认弹窗与玩法样式） | 布局、视觉系统、手机界面与动效 |
| ResizeObserver + transform | 手机外框按可用宽度缩放 |
| `useState` / `useRef` / `useCallback` / `useEffect` | 全部状态与副作用，无额外状态库 |

没有引入 UI 组件库、CSS 框架或动画库：视觉层次由 CSS 变量、间距、圆角、阴影和少量关键帧动画完成，方便逐像素调整。

---

## 三、功能说明

### 1. 三步创作流程

1. **基础信息**：能力名称（2–24 字）、一句话简介（8–120 字）、所属分区（能力馆 / 游戏屋 / 小剧场）、图标（8 个表情）与主题色（5 套色板）。本地受控输入，实时字数统计，字段级错误提示与 `aria-invalid`；分区、图标、主题色会同步到手机封面与玩法页面。
2. **玩法配置**：唤醒词（2–16 字）、玩法模板（转盘玩法 / 语音胶囊）、结构化 JSON 配置框（轻量扫描器精确提示行列与语法 / 结构问题）、以及「互动对话」「点击收集」两张能力卡。有未保存的配置时切换模板或点「恢复默认」会弹出温和二次确认，不会直接覆盖；输入非法 JSON 时字段高亮并自动聚焦。
3. **确认发布**：展示名称、简介、分区与外观、唤醒词、玩法摘要、已启用能力、预览模式与沙盒视口信息，点击发布后写入发布时间、重置沙盒进度并自动切换到「运行」。发布后再修改会提示有未发布内容；把修改改回已发布版本时，状态会自动恢复为「已发布」。

**校验不能绕过**：点击步骤导航向前跳转时，会对目标步骤之前的全部步骤执行同一套校验；不通过时自动定位到第一个出错的步骤，把焦点移到对应输入框、JSON 配置框或能力卡并给出提示，不会进入目标步骤。发布按钮执行同一套校验。

### 2. 手机沙盒

- 手机内部视口固定 `375 × 812`，外框加上 7px 机身与圆角，模拟真机外形；工作台变窄时只缩放外层机身（`transform: scale`），逻辑视口尺寸不变。
- 手机内部是一个完整的移动端界面：状态栏（时间 / 灵动岛 / 信号 / 电量）、应用栏（返回、应用名、当前状态胶囊）、带封面的作品卡（分区标签、主题色图标、名称、简介、唤醒词、能力数量、发布角标）、预设能力卡片、剧情区、收集区、底部标签栏与 Home 指示条。
- 名称、简介、分区、图标、主题色、唤醒词、能力开关与 JSON 配置都直接读取创建流程的状态，输入即同步，不需要额外的「刷新预览」动作。
- 手机上方有「预览模式」切换条：**正常 / 弱网骨架 / 报错重试 / 暗黑氛围**。暗黑模式通过 `data-theme="dark"` 覆盖手机内所有层级；报错态点击「重新加载」会记录 `emit('requestRetry', 'home')` 并回到正常态；弱网态显示骨架屏。

### 3. 两个可玩预设能力与两项互动能力

**今晚吃什么转盘**：运行状态下点击预设卡片进入，6 个选项的彩色转盘使用 rAF 缓动旋转 5 圈，支持 `prefers-reduced-motion` 降级直接出结果；点击「开始转」会向宿主发出 `emit('haptic', 'light')`、`emit('setMood', 'happy')` 与 `emit('toast', '今晚吃X！')`。

**AI 情绪语音胶囊**：提供开心 / 平静 / 治愈 / 元气 4 种心情，选择后流式逐字生成旁白，并发出 `emit('setMood', ...)` 与 `emit('playVoice', ...)`；生成过程中再次点击其他心情或重新生成，会用 `AbortController` 中断旧请求并记录 `emit('abort', 'voice-stream')`。

**互动对话**：8 步连续剧情（雨停之后 → 旧项圈 → 先做点什么 → 它叫年糕 → 寻猫启事 → 跟我走吗 → 巷口的灯 → 雨后的告别），每步提供 3 个选项。选择后依次出现「用户气泡（所选选项）」和「回复气泡（对应反馈）」，三个选项对应三段不同的即时结果；阅读后点「继续」进入下一步，第 8 步点「完成故事」后展示完成卡片与「重新体验」按钮。选择、继续和重新体验时，手机内剧情区都会自动滚到最新内容，顶部同步显示当前步数进度。

**点击收集**：三个可收集物（雨滴徽章 / 旧车票 / 玻璃弹珠），点击后物件卡片变绿、图标变成对勾、状态变为「已收集」，卡片标题处出现「获得「雨滴徽章」」的绿色行内提示，物件有一次弹跳动画；已收集的物件被 `disabled` 锁死，无法重复获得。计数同步显示为 `1/3 已收集`，收集完三件后变为「全部集齐」，底部标签栏的「收集」角标同步更新。

### 4. 四种沙盒状态

| 状态 | 视觉 | 行为 |
| --- | --- | --- |
| 待机 | 中性灰 | 预览可见，互动锁定 |
| 编辑 | 蓝色 | 左侧配置照常同步，互动锁定 |
| 运行 | 绿色 | 预设能力、对话选择与收集全部可用 |
| 暂停 | 琥珀色 | 互动锁定，但对话结果与收集进度完整保留 |

状态切换会同时更新顶部状态胶囊、右侧状态说明条、手机应用栏里的状态胶囊和手机底部的锁定条，并写入一条 `sandbox.state_changed` 事件。从「暂停」切回「运行」后，已选的剧情与已收集物件都还在，可以继续玩；在转盘 / 语音页面暂停时，玩法按钮也会被禁用。

### 5. SDK 事件日志

底部固定区域，记录 `sdk.init`、`sandbox.state_changed`、`preview.mode_changed`、`dialogue.choice_selected`、`dialogue.story_restarted`、`collect.item_collected`、`project.published` 以及宿主 `emit('...')` 事件。每条包含时间（`HH:MM:SS`）、事件名和键值对内容；最新事件在最前，最多保留 30 条，超出自动丢弃最旧的一条，支持一键清空。

### 6. 融合说明

初版主页为主框架，重构版能力工坊的以下能力已改造并并入主页：基础信息扩展字段、唤醒词与 JSON 玩法配置、模板切换 / 重置二次确认、两个可玩预设能力、四态预览、宿主 `emit` 事件条。`vibe.html` 仍保留为独立子页面存档，便于对照重构过程，但主页顶栏已不再展示跳转入口。

---

## 四、项目目录

```text
.
├── index.html                  # 主页入口（融合后的统一创作工作台）
├── vibe.html                   # 独立子界面存档（不参与主页导航）
├── package.json
├── tsconfig.json / tsconfig.app.json
├── vite.config.ts              # Vite 多入口配置：index.html + vibe.html
├── public/
│   └── rainy-street.jpg        # 《雨后的街角》手机封面图
└── src/
    ├── main.tsx                # 主页 React 入口
    ├── App.tsx                 # 唯一状态源：草稿、JSON 配置、预览模式、沙盒状态、进度、事件日志
    ├── types.ts / data.ts      # 主页共享类型、剧情/收集物/状态/分区主题常量
    ├── style.css               # 主页样式（含融合后的弹窗、转盘、语音胶囊样式）
    ├── vite-env.d.ts
    ├── hooks/usePhoneScale.ts  # 主页手机外框缩放
    ├── components/             # 主页组件（TopBar / CreatorPanel / PhoneSandbox / SandboxScreen / EventLogPanel / Icon）
    └── vibe/                   # 重构版源码；主页复用其配置校验、确认弹窗与轮盘/语音组件
        ├── main.tsx / App.tsx
        ├── types.ts / data.ts / config.ts
        ├── style.css
        ├── hooks/usePhoneScale.ts
        └── components/         # CreatorPanel / PhoneSandbox / SandboxScreen / TopBar /
                                # WheelGame / VoiceCapsule / SdkTerminal / ConfirmDialog / Icon
```

---

## 五、关键数据结构与状态管理

### 1. 数据结构

```ts
type SandboxState = "idle" | "edit" | "running" | "paused";
type PublishStatus = "draft" | "published" | "dirty";
type CapabilityId = "dialogue" | "collect";

interface Draft {
  title: string;
  description: string;
  section: "hall" | "game" | "theater";
  icon: string;
  themeId: string;
  wakeWord: string;
  capabilities: CapabilityId[];
  configText: string;     // 结构化 JSON 文本，由 parseCapabilityConfig 校验
}

interface SdkEvent {
  id: string;
  name: string;          // 事件名，如 sandbox.state_changed
  kind: EventKind;       // 决定日志着色：init / state / dialogue / collect / publish
  time: string;          // HH:MM:SS
  payload: Array<[string, string]>; // 有序键值对，直接渲染为 payload chips
}
```

能力、剧情、收集物、状态文案都是 `data.ts` 里的常量数据：能力用 ID 判断是否启用，不依赖展示名称；剧情用 `STORY_STEPS` 定义 8 个 `StoryStep`，每步的 3 个选项各自带 `response` 字段，保证不同选项有可辨认的结果；收集物带 `id / name / hint / icon`。

### 2. 状态归谁管

`App.tsx` 是唯一的状态所有者，所有可变状态都放在这里：

| 状态 | 类型 | 说明 |
| --- | --- | --- |
| `draft` | `Draft` | 名称、简介、分区、图标、主题色、唤醒词、玩法 JSON 与已启用能力 |
| `step` | `number` | 当前步骤 0–2 |
| `errors` / `notice` | `FormErrors` / `string` | 字段级错误与步骤提示 |
| `configBase` | `string` | 上次应用模板 / 发布时的 JSON 文本，用于判断是否有未保存配置修改 |
| `publishedAt` / `publishedSnapshot` | `string \| null` / `Draft \| null` | 发布时间与发布时的草稿快照，比较当前草稿与快照推导 `PublishStatus`（含所有新增字段） |
| `sandboxState` | `SandboxState` | 四种沙盒状态 |
| `previewState` | `PreviewState` | 正常 / 弱网骨架 / 报错重试 / 暗黑氛围 |
| `storyAnswers` | `StoryAnswer[]` | 已完成的剧情选择（步 ID + 选项 ID），长度即当前进度 |
| `storyAwaitingContinue` | `boolean` | 已选择但尚未点「继续 / 完成故事」的暂停阶段 |
| `collectedIds` | `string[]` | 已收集物件 ID |
| `events` | `SdkEvent[]` | 事件日志，写入时 `slice(0, 30)` |

`events`、`sandboxState`、`storyAnswers`、`storyAwaitingContinue`、`collectedIds` 是相互独立的切片：切换状态不会重置进度（暂停后继续仍停留在当前步和当前反馈），发布才重置进度，关闭某项能力时只清理该能力的进度，避免出现「能力没开却留着收集记录」的脏数据。

`PublishStatus` 不是独立状态，而是比较当前草稿与 `publishedSnapshot` 推导出来的，因此不会出现「已发布」与「有改动」同时为真的情况，也不会在用户把内容改回发布版本后仍停留在「有修改未发布」。

### 3. 为什么不需要 Redux

状态集中在一个组件、层级只有两层，全部通过 props 与回调传递即可。日志写入封装在 `useCallback` 的 `logEvent` 里，依赖为空，不会因为父组件重渲染而失效；`sdk.init` 用 `useRef` 保证只在首次挂载记录一次，React StrictMode 下也不会重复。

---

## 六、组件之间的通信方式

数据向下、事件向上，没有跨层 Context：

```text
App（唯一状态源）
├── TopBar          ← state, status, onStateChange
├── CreatorPanel    ← draft, configBase, step, errors, notice, status, publishedAt,
│                     onFieldChange, onToggleCapability, onApplyTemplate, onResetConfig,
│                     onStepChange, onNext, onBack, onPublish
├── PhoneSandbox    ← title, description, section, icon, themeId, wakeWord, capabilities,
│                     state, published, previewState, storySteps, storyAnswers,
│                     storyAwaitingContinue, collectedIds, onChoice, onContinue, onRestart,
│                     onCollect, onPreviewChange, onRetryPreview, onHostEmit
│   └── SandboxScreen ← 同上；内部渲染首页 / 转盘 / 语音胶囊 / 骨架 / 报错视图
└── EventLogPanel   ← events, onClear
```

- **受控组件**：输入框不持有内部状态，`onChange` 直接把补丁交给 `onFieldChange`，由 `App` 合并到 `draft`，所以左侧输入和右侧手机始终读同一份数据。
- **交互回传**：`SandboxScreen` 不直接改状态，也不写日志，只调用父级的 `onChoice / onContinue / onRestart / onCollect`；`App` 在回调里先判断 `sandboxState === "running"`，再更新进度并调用 `logEvent`。状态守卫放在回调里，而不是只靠按钮 `disabled`，双层拦截。
- **只存在于局部的状态**：手机里的「获得「XX」」提示、对话自动滚动，属于纯展示状态，留在 `SandboxScreen` 内部，不进 `App`；手机缩放在 `usePhoneScale` 里，只与容器尺寸有关。

---

## 七、SDK 事件模拟方式

项目没有接入真实 SDK，而是实现了一个本地模拟层：

```ts
const logEvent = useCallback(
  (kind: EventKind, name: string, payload: Array<[string, string]> = []) => {
    eventSeq.current += 1;
    setEvents((current) => [
      { id: `evt-${eventSeq.current}`, kind, name, time: formatClock(new Date()), payload },
      ...current,
    ].slice(0, 30));
  },
  [],
);
```

- 一条事件 = 事件名 + 有顺序的键值对 + 本地时间，渲染时按 `kind` 着色（状态蓝、对话紫、收集绿、发布琥珀、初始化灰）。
- 新事件插到数组头部，天然「最新在前」；`slice(0, 30)` 控制上限；清空即把数组置空。
- 日志只记录「真正发生」的行为：待机/编辑状态下点选项不会产生事件，重复点击已收集物件也不会产生事件。

事件清单：

| 事件名 | 触发时机 | payload 示例 |
| --- | --- | --- |
| `sdk.init` | 首次挂载 | `env=local-mock, version=1.0.0, viewport=375x812` |
| `sandbox.state_changed` | 切换状态 / 发布后自动运行 | `from=待机, to=运行` |
| `dialogue.choice_selected` | 运行状态下选择选项 | `story=雨后的街角, step=1/8, choice=蹲下来看看小猫, result=crouch` |
| `dialogue.story_restarted` | 运行状态下点击重新体验 | `story=雨后的街角` |
| `collect.item_collected` | 运行状态下成功收集 | `item=雨滴徽章, progress=1/3` |
| `project.published` | 发布成功 | `title=雨后的街角, wake=今晚吃什么, config=转盘 · 6 个选项, capabilities=互动对话 / 点击收集` |
| `preview.mode_changed` | 切换预览模式 | `from=正常, to=暗黑氛围` |
| `emit('haptic', 'light')` | 转盘开始旋转 | `source=host` |
| `emit('setMood', 'happy')` | 转盘结束 / 语音切换心情 | `source=host` |
| `emit('toast', '今晚吃寿司！')` | 转盘出结果 | `source=host` |
| `emit('playVoice', '森林来信 · 轻柔旁白')` | 语音胶囊开始播放 | `source=host` |
| `emit('abort', 'voice-stream')` | 语音生成中切换心情 | `source=host` |
| `emit('requestRetry', 'home')` | 报错态点击重新加载 | `source=host` |

---

## 八、视觉与交互设计要点

- 工作台是「上控制、左创作、右预览、下日志」的四段式布局，创作区与预览区用同一套面板样式（1px 边框 + 20px 圆角 + 极浅投影）区分层级，不靠重色块。
- 紫色作为唯一强调色（`--accent: #6b4df6`），四种沙盒状态各自有语义色：灰 / 蓝 / 绿 / 琥珀，顶部胶囊、右侧说明条、手机内胶囊、锁定条四处同时生效，状态一眼可辨。
- 手机界面用渐变作品卡建立视觉焦点，卡片、气泡、收集格子分层，信息密度接近真实互动故事类 App，而不是「白底 + 几个按钮」。
- 所有可点击元素都有 hover / active / disabled / focus-visible 四态；禁用态统一降透明度并换成 `not-allowed` 光标，避免「看起来能点但点了没反应」。

---

## 九、实现范围

已实现：

- 三步创建流程、字段校验、步骤导航越级拦截；基础信息包含分区 / 图标 / 主题色，玩法配置包含唤醒词、模板、结构化 JSON 编辑器与二次确认。
- 名称 / 简介 / 分区 / 图标 / 主题色 / 唤醒词 / 能力配置与手机预览实时同步。
- 375 × 812 固定逻辑视口 + 外框按宽度缩放。
- 预设能力：今晚吃什么转盘、AI 情绪语音胶囊（流式打字 + `AbortController` 中断）。
- 互动对话（8 步剧情、每步 3 个选项 + 继续 + 重新体验）与点击收集（三物件 + 不可重复）。
- 待机 / 编辑 / 运行 / 暂停四态，运行可交互、暂停保留进度。
- 正常 / 弱网骨架 / 报错重试 / 暗黑氛围四态预览。
- 本地 SDK 事件日志：初始化、状态变化、预览切换、宿主 `emit` 事件、对话选择、收集成功、发布成功，30 条上限与清空。

未实现（任务未要求，故未添加）：后端与持久化、登录、真实 AI 生成、真实 SDK 接入、用户自定义代码运行。

---

## 十、AI 协同开发复盘

**使用的 AI 工具**：豆包（Doubao）桌面端 AI 编程助手，在本地电脑上以「对话提需求 → AI 直接改代码 → 本地运行验收」的方式推进。整个项目没有手写代码片段再粘贴，而是由 AI 直接编辑仓库文件，开发者负责定义需求、启动服务、在浏览器里逐项操作并做取舍判断。

**协作流程**：`npm install` → `npm run dev` → 在浏览器逐个走完三步创建、四态切换、两项互动、日志上限 → 用截图核对布局 → `npm run build` → 修正 → 再次回归。

以下问题都是 AI 初版实现里真实出现、并在实际运行或构建中被发现的，不是事后编造的场景。

### 1. 构建直接失败：缺少 Vite 的客户端类型声明

- **现象**：执行 `npm run build`，`tsc -b` 报 `src/main.tsx(4,8): error TS2882: Cannot find module or type declarations for side-effect import of './style.css'`，构建中断。
- **发现方式**：第一次跑构建命令就暴露，不是靠猜测。
- **判断与修复**：问题不在 CSS，而在 TypeScript 不认识「副作用式导入 CSS」。补一个 `src/vite-env.d.ts`（`/// <reference types="vite/client" />`）后重新构建，`tsc -b && vite build` 通过。
- **经验**：只跑 `npm run dev` 是发现不了这类问题的——Vite 开发服务器不做完整类型检查，交付前必须真跑一次 build。

### 2. 「撑满空白」的布局优化反而更难看

- **初版实现**：当只启用一项能力时，手机内容不足一屏，底部留出大片灰色空白。AI 的处理是给最后一个卡片加 `flex: 1 0 auto`，并把选项列表改成 `margin-top: auto` 推到底部。
- **现象**：关闭「点击收集」后截图中，剧情卡片被拉高到接近整屏，旁白和选项列表之间出现约 200px 的空档，视觉上像内容丢失，比原来的留白更糟。
- **判断与修复**：这是「为了填满而填满」的典型错误。判断标准应该是内容是否还需要呼吸感，而不是容器是否被填满。于是回退这两条样式，改用更轻的手段让短内容也不显得突兀（保留卡片边界 + 底部备案文案），并接受「内容少就留白」这一移动端常见形态。
- **经验**：AI 很容易用「填满容器」来解决留白问题，实际效果必须回到截图判断，不能只看代码是否合理。

### 3. 收集提示遮住了被点击的物件

- **初版实现**：收集成功后在手机底部 `bottom: 96px` 弹一个深色 toast「获得「雨滴徽章」」。
- **现象**：内容较短时，toast 正好压住收集卡片的下半部分，把刚点过的物件和相邻物件的名称挡住 2 秒；而收集结果恰恰是要给人看的东西。
- **判断与修复**：把反馈移到「被操作对象所在区域」——收集卡片标题右侧变成绿色的「获得「雨滴徽章」」行内提示（2.2 秒后恢复成 `1/3 已收集`），物件本身加一次弹跳动画。这样既没有遮挡，也让反馈和物件在同一视觉区域。
- **经验**：浮层反馈要和内容争空间，位置必须用真实截图验证，不能凭数值估算。

### 4. 状态说明文案与实际启用的能力不一致

- **初版实现**：「运行」状态的说明写死为「作品正在运行，对话选择与点击收集都可以体验。」
- **现象**：把「点击收集」关掉后，手机里已经没有收集区块，说明条却仍在承诺这项能力可用。
- **判断与修复**：改成「作品正在运行，已启用的互动能力都可以体验。」；手机里的空态区块仍然负责在「一项能力都没开」时给出具体指引。
- **经验**：状态说明属于 UI 的一部分，必须跟着配置变，不能当成静态文案。

### 5. 手机「已发布」角标与顶部状态自相矛盾

- **初版实现**：手机作品卡上的「已发布」角标由 `publishedAt !== null` 控制。
- **现象**：发布后修改作品名称，顶部状态已经变成「有未发布的修改」，手机里却还挂着「已发布」。
- **判断与修复**：角标改为按 `status === "published"` 渲染，`status` 由「是否发布过 + 发布后是否改过」推导，改动后角标自动消失，和顶部状态保持一致。
- **经验**：同一事实只能有一个推导来源，多个布尔值各自为政迟早会打架。

### 6. 双入口拆分：两套同名样式互相覆盖

- **初版实现**：重构版最初直接覆盖在 `src/` 下，与初版共用 `.topbar`、`.app-shell`、`.workspace`、`.phone-frame` 等同名类。后来要求「初版做主页、重构版放子界面」，如果简单把两套组件挂在同一个入口，两份全局 `style.css` 会互相污染，页面圆角、顶栏和手机样式都会错位。
- **判断与修复**：改成 Vite 多页面入口：`index.html` 只加载初版 `src/main.tsx` + `src/style.css`，`vibe.html` 只加载 `src/vibe/main.tsx` + `src/vibe/style.css`，并在 `vite.config.ts` 的 `rollupOptions.input` 中登记两个页面。重构代码整体移入 `src/vibe/`，主页保持初版实现不变，只在顶栏增加跳转按钮，并在初版手机作品卡中接入 `rainy-street.jpg` 封面。
- **经验**：不是所有「合并展示」都适合靠在同页加条件渲染解决；样式作用域冲突时，多页面入口比给几千行 CSS 逐个加前缀更可靠。

### 7. 对照常见「AI 前端槽点」的第二轮优化

参考公开讨论中总结的 AI 生成前端常见问题（风格模板化、装饰性状态元素过多、无意义徽章、忽略可访问性、状态逻辑想当然、只验证代码不验证界面），又做了一轮真实检查与修正：

- **恢复交互过渡**：此前为了迁就某个验收环境的截图异常，在子界面写死了 `* { transition: none !important; }`，把按钮、输入框、卡片本来写好的过渡全部抹掉。这属于「绕过症状」而不是修复问题；现在已移除该全局禁用，只保留 `prefers-reduced-motion` 下的降级，并在浏览器中确认步骤高亮、卡片切换等状态正常推进。
- **修正语音胶囊的陈旧请求状态**：AI 初版在流式文本已经生成完成后没有清空 `AbortController` 引用，导致「再播一次」也会上报一次 `abort` 并显示「已中断上一段生成」。现在完成时会同步置空引用；实测完成后重播只产生新的 `setMood / playVoice`，生成中快速切换才会出现 `abort` 和新一轮语音事件。
- **降低读屏噪音**：语音旁白原先整段 `aria-live="polite"`，每 26ms 输出一个字都会触发一次播报。现在改为视觉文本不加 live，另用 `sr-only` 的 `role="status"` 仅在「开始生成 / 已完成」时通知；JSON 配置框补上 `aria-describedby` 关联错误区域。
- **补齐确认弹窗键盘行为**：二次确认弹窗加入 Tab 焦点循环、Escape 取消，并在关闭后把焦点还给触发按钮，避免键盘焦点跑回遮罩后面的页面。
- **减少模板化装饰**：移除子界面顶栏「React · TypeScript · 本地沙盒」这类把技术栈泄漏进产品界面的标签、移除轮盘/语音页右上角无意义的静态「可玩」徽章、把 `LIVE / DONE / IDLE` 换成直白的「生成中 / 已完成 / 待播放」；首页保留封面图而不是紫色渐变占位卡片。
- **对比度与长文本布局**：加深两套界面的次级文字颜色变量；初版手机气泡的入场动画去掉 `opacity: 0` 起始帧，只保留位移，避免动画未执行时把对话反馈隐藏成一段空白；同时修正早期截图中气泡不可见造成的假性留白。
- **窄屏顶栏收纳**：子界面返回主页按钮在 520px 以下收成图标按钮并保留 `aria-label`，避免 375px 宽度下 `brand + 返回按钮 + 状态胶囊` 溢出。

### 8. 融合重构版回到初版框架

- **问题**：把重构版拆成 `vibe.html` 独立子页后，两套页面各自维护一套状态与布局；初版主页有 8 步剧情、收集、四态与日志，子页有分区 / 图标 / 主题色、JSON 编辑器、预设能力、四态预览，用户需要在两个页面间来回跳转，体验被割裂。
- **判断与修复**：以初版主页框架为唯一主体，把重构版能力按「数据与校验复用、样式与组件适配」的方式融入：`Draft` 扩展分区、图标、主题色、唤醒词与 `configText`；CreatorPanel 接入确认弹窗与 JSON 校验；PhoneSandbox 顶部增加预览模式条，手机内接入转盘、语音胶囊与骨架 / 报错 / 暗黑状态；宿主 `emit` 事件统一进入底部 SDK 日志；并补齐暗黑模式下对初版卡片、气泡、收集区的覆盖样式。实测发现转盘 / 语音页底部出现横向滚动条，补上 `overflow-x: hidden` 与指示条样式后消失。
- **经验**：合并两套实现时，先保留主框架的状态归属和视觉体系，再逐块移植功能；共用组件只暴露必要参数（如玩法组件的 `disabled` 支持暂停锁定），比拼成一个大组件更容易验证和回退。

### 复盘小结

AI 在「一次性写出结构完整、能跑的代码」上效率很高，但三类问题几乎必然出现：**构建/类型链路没人验证**、**视觉决策只按代码逻辑推断**、**同一个事实被多处状态重复表达**。这次的做法是把「运行、点击、截图、构建」当成 AI 的验收环节而不是人的专属环节——每改完一轮就在浏览器里真实操作一遍，用实际渲染结果推翻不合理的推断。

---

## 十一、说明

- 项目为纯前端演示，数据只存在于页面内存，刷新即回到初始示例（主页默认《雨后的街角》小剧场、☁️ 星云紫、语音胶囊模板并启用互动对话与点击收集）。
- `vibe.html` 为重构阶段独立子界面的保留存档，主页已经内置其全部核心能力。
- 手机内的底部标签栏、返回按钮等属于界面拟真元素，不承担真实页面跳转。
- `public/rainy-street.jpg` 为项目封面插画素材，仅用于主页手机预览的作品卡片。