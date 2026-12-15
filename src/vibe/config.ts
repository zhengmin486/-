import type {
  CapabilityConfig,
  CapabilityDraft,
  ConfigParseResult,
  ConfigTemplate,
  FormErrors,
  SectionId,
} from "./types";

const SPIN_CONFIG = {
  action: "spin",
  choices: ["火锅", "拉面", "寿司", "烧烤", "麻辣烫", "轻食"],
  mood: "happy",
};

const VOICE_CONFIG = {
  action: "voice",
  moods: ["开心", "平静", "治愈", "元气"],
  voice: "晚风电台 · 温柔女声",
  mood: "calm",
};

export const SPIN_TEMPLATE_TEXT = JSON.stringify(SPIN_CONFIG, null, 2);
export const VOICE_TEMPLATE_TEXT = JSON.stringify(VOICE_CONFIG, null, 2);

export const CONFIG_TEMPLATES: ConfigTemplate[] = [
  {
    id: "spin",
    name: "转盘玩法模板",
    emoji: "🎡",
    badge: "spin",
    description: "适合随机选择、抽签类能力，选项数量可以自由增删。",
    wakeWord: "今晚吃什么",
    text: SPIN_TEMPLATE_TEXT,
  },
  {
    id: "voice",
    name: "语音胶囊模板",
    emoji: "🎙️",
    badge: "voice",
    description: "适合情绪陪伴、语音旁白类能力，支持多种心情与语音包。",
    wakeWord: "情绪语音胶囊",
    text: VOICE_TEMPLATE_TEXT,
  },
];

const VALID_SECTIONS: SectionId[] = ["hall", "game", "theater"];

export function validateBasics(draft: CapabilityDraft): FormErrors {
  const errors: FormErrors = {};
  const name = draft.name.trim();
  const intro = draft.intro.trim();

  if (!name) {
    errors.name = "能力名称不能为空，它会显示在小小世界入口卡片上。";
  } else if (name.length < 2) {
    errors.name = "能力名称至少需要 2 个字，太短了别人记不住。";
  } else if (name.length > 20) {
    errors.name = "能力名称最多 20 个字，试着精简一下。";
  }

  if (!intro) {
    errors.intro = "一句话简介不能为空，用一句话告诉大家这里能做什么。";
  } else if (intro.length < 4) {
    errors.intro = "一句话简介至少需要 4 个字。";
  } else if (intro.length > 60) {
    errors.intro = "一句话简介最多 60 个字，像一句话那样轻巧就好。";
  }

  if (!VALID_SECTIONS.includes(draft.section)) {
    errors.section = "请为能力选择一个所属分区。";
  }

  return errors;
}

export function validateWakeWord(value: string): string | undefined {
  const wake = value.trim();
  if (!wake) return "唤醒词不能为空，用户需要一句话唤醒你的能力。";
  if (wake.length < 2) return "唤醒词至少需要 2 个字。";
  if (wake.length > 16) return "唤醒词最多 16 个字，短一点更容易被记住。";
  return undefined;
}

export function validateConfigStep(draft: CapabilityDraft): FormErrors {
  const errors: FormErrors = {};
  const wakeError = validateWakeWord(draft.wakeWord);
  if (wakeError) errors.wakeWord = wakeError;
  return errors;
}

interface JsonScanError {
  index: number;
  reason: string;
}

/** 轻量 JSON 语法扫描器：用于在 JSON.parse 失败时定位到具体的行列与原因。 */
class JsonScanner {
  private pos = 0;

  constructor(private readonly src: string) {}

  private skipWhitespace() {
    while (this.pos < this.src.length && /\s/.test(this.src[this.pos])) this.pos += 1;
  }

  private fail(index: number, reason: string): JsonScanError {
    return { index, reason };
  }

  scan(): JsonScanError | null {
    this.skipWhitespace();
    if (this.pos >= this.src.length) return this.fail(this.pos, "内容是空的");
    const err = this.value();
    if (err) return err;
    this.skipWhitespace();
    if (this.pos < this.src.length) {
      return this.fail(this.pos, `JSON 结束后还有多余内容 "${this.src[this.pos]}"`);
    }
    return null;
  }

  private value(): JsonScanError | null {
    this.skipWhitespace();
    if (this.pos >= this.src.length) {
      return this.fail(this.pos, "内容不完整，这里还需要一个值");
    }
    const ch = this.src[this.pos];
    if (ch === "{") return this.object();
    if (ch === "[") return this.array();
    if (ch === '"') return this.string();
    if (ch === "-" || (ch >= "0" && ch <= "9")) return this.number();
    const rest = this.src.slice(this.pos, this.pos + 5);
    if (rest.startsWith("true")) {
      this.pos += 4;
      return null;
    }
    if (rest.startsWith("false")) {
      this.pos += 5;
      return null;
    }
    if (rest.startsWith("null")) {
      this.pos += 4;
      return null;
    }
    if (ch === "]") return this.fail(this.pos, '这里多了一个 "]" ，前面可能多了一个逗号');
    if (ch === "}") return this.fail(this.pos, '这里多了一个 "}"，前面可能多了一个逗号');
    if (ch === "'") return this.fail(this.pos, "字符串必须使用双引号，不能使用单引号");
    return this.fail(
      this.pos,
      `无法识别的内容 "${ch}"，值需要用双引号、数字、对象、数组或 true/false/null`,
    );
  }

  private string(): JsonScanError | null {
    const start = this.pos;
    this.pos += 1;
    while (this.pos < this.src.length) {
      const ch = this.src[this.pos];
      if (ch === '"') {
        this.pos += 1;
        return null;
      }
      if (ch === "\\") {
        this.pos += 1;
        if (this.pos >= this.src.length) {
          return this.fail(this.pos, "字符串里的转义序列不完整");
        }
        const esc = this.src[this.pos];
        if ('"\\/bfnrt'.includes(esc)) {
          this.pos += 1;
        } else if (esc === "u") {
          const hex = this.src.slice(this.pos + 1, this.pos + 5);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
            return this.fail(this.pos - 1, '"\\u" 后面需要 4 位十六进制字符');
          }
          this.pos += 5;
        } else {
          return this.fail(this.pos - 1, `无法识别的转义符 "\\${esc}"`);
        }
        continue;
      }
      if (ch === "\n" || ch === "\r") {
        return this.fail(this.pos, "字符串里不能直接换行，请补上结束的双引号");
      }
      this.pos += 1;
    }
    return this.fail(start, "字符串缺少结束的双引号");
  }

  private number(): JsonScanError | null {
    const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(this.src.slice(this.pos));
    if (!match) return this.fail(this.pos, "数字格式不正确");
    this.pos += match[0].length;
    return null;
  }

  private object(): JsonScanError | null {
    this.pos += 1;
    this.skipWhitespace();
    if (this.pos >= this.src.length) return this.fail(this.pos, '对象缺少右花括号 "}"');
    if (this.src[this.pos] === "}") {
      this.pos += 1;
      return null;
    }
    while (true) {
      this.skipWhitespace();
      if (this.pos >= this.src.length) return this.fail(this.pos, '对象缺少右花括号 "}"');
      const ch = this.src[this.pos];
      if (ch !== '"') {
        if (ch === "'") return this.fail(this.pos, "属性名必须使用双引号，不能用单引号");
        if (ch === "}") return this.fail(this.pos, "这里多了一个逗号，或者缺少属性名");
        return this.fail(this.pos, "属性名需要用双引号包裹");
      }
      const keyError = this.string();
      if (keyError) return keyError;
      this.skipWhitespace();
      if (this.pos >= this.src.length) {
        return this.fail(this.pos, '属性名后面缺少冒号 ":"，对象也没有闭合');
      }
      if (this.src[this.pos] !== ":") {
        return this.fail(this.pos, '属性名后面缺少冒号 ":"');
      }
      this.pos += 1;
      const valueError = this.value();
      if (valueError) return valueError;
      this.skipWhitespace();
      if (this.pos >= this.src.length) return this.fail(this.pos, '对象缺少右花括号 "}"');
      if (this.src[this.pos] === ",") {
        this.pos += 1;
        this.skipWhitespace();
        if (this.pos < this.src.length && this.src[this.pos] === "}") {
          return this.fail(this.pos, "属性末尾多了一个逗号，删除它或补上下一个属性");
        }
        continue;
      }
      if (this.src[this.pos] === "}") {
        this.pos += 1;
        return null;
      }
      return this.fail(this.pos, '这里缺少逗号 "," 或右花括号 "}"');
    }
  }

  private array(): JsonScanError | null {
    this.pos += 1;
    this.skipWhitespace();
    if (this.pos >= this.src.length) return this.fail(this.pos, '数组缺少右方括号 "]"');
    if (this.src[this.pos] === "]") {
      this.pos += 1;
      return null;
    }
    while (true) {
      this.skipWhitespace();
      if (this.pos >= this.src.length) return this.fail(this.pos, '数组缺少右方括号 "]"');
      const itemError = this.value();
      if (itemError) return itemError;
      this.skipWhitespace();
      if (this.pos >= this.src.length) return this.fail(this.pos, '数组缺少右方括号 "]"');
      if (this.src[this.pos] === ",") {
        this.pos += 1;
        this.skipWhitespace();
        if (this.pos < this.src.length && this.src[this.pos] === "]") {
          return this.fail(this.pos, "数组末尾多了一个逗号，删除它或补上下一个选项");
        }
        continue;
      }
      if (this.src[this.pos] === "]") {
        this.pos += 1;
        return null;
      }
      return this.fail(this.pos, '数组元素之间缺少逗号 ","');
    }
  }
}

function locateJsonError(source: string, error: unknown): string {
  const scanError = new JsonScanner(source).scan();
  if (scanError) {
    const before = source.slice(0, Math.min(scanError.index, source.length));
    const lines = before.split("\n");
    const line = lines.length;
    const column = lines[lines.length - 1].length + 1;
    return `第 ${line} 行第 ${column} 列附近：${scanError.reason}。`;
  }
  const raw = error instanceof Error ? error.message : String(error);
  return `语法有误：${raw}`;
}

function checkSchema(value: unknown): { config?: CapabilityConfig; issues: string[] } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { issues: ["配置的根节点必须是一个 JSON 对象（以 { 开头、以 } 结尾）。"] };
  }

  const obj = value as Record<string, unknown>;
  const issues: string[] = [];

  if (obj.action === undefined) {
    issues.push('缺少必填字段 "action"，可选值为 "spin"（转盘玩法）或 "voice"（语音胶囊）。');
  } else if (obj.action !== "spin" && obj.action !== "voice") {
    issues.push(
      `字段 "action" 的值 ${JSON.stringify(obj.action)} 不受支持，只能是 "spin" 或 "voice"。`,
    );
  }

  if (obj.action === "spin") {
    if (!Array.isArray(obj.choices)) {
      issues.push('字段 "choices" 必须是字符串数组，例如 ["火锅", "拉面"]。');
    } else if (obj.choices.length < 2) {
      issues.push('字段 "choices" 至少需要 2 个选项，转盘才转得起来。');
    } else if (obj.choices.length > 8) {
      issues.push('字段 "choices" 最多支持 8 个选项，太多会让转盘挤在一起。');
    } else {
      obj.choices.forEach((item, index) => {
        if (typeof item !== "string" || !item.trim()) {
          issues.push(`字段 "choices" 的第 ${index + 1} 项必须是非空字符串。`);
        }
      });
    }
  }

  if (obj.action === "voice") {
    if (!Array.isArray(obj.moods)) {
      issues.push('字段 "moods" 必须是字符串数组，例如 ["开心", "平静"]。');
    } else if (obj.moods.length < 2) {
      issues.push('字段 "moods" 至少需要 2 种心情。');
    } else if (obj.moods.length > 6) {
      issues.push('字段 "moods" 最多支持 6 种心情。');
    } else {
      obj.moods.forEach((item, index) => {
        if (typeof item !== "string" || !item.trim()) {
          issues.push(`字段 "moods" 的第 ${index + 1} 项必须是非空字符串。`);
        }
      });
    }
    if (typeof obj.voice !== "string" || !obj.voice.trim()) {
      issues.push('字段 "voice" 必须是非空字符串，用来描述语音包名称。');
    }
  }

  if (obj.mood !== undefined && typeof obj.mood !== "string") {
    issues.push('字段 "mood" 如果填写，必须是字符串，例如 "happy"。');
  }

  if (issues.length > 0) return { issues };

  const config: CapabilityConfig = {
    action: obj.action as CapabilityConfig["action"],
    choices: Array.isArray(obj.choices)
      ? (obj.choices as string[]).map((item) => item.trim())
      : undefined,
    moods: Array.isArray(obj.moods)
      ? (obj.moods as string[]).map((item) => item.trim())
      : undefined,
    voice: typeof obj.voice === "string" ? obj.voice.trim() : undefined,
    mood: typeof obj.mood === "string" ? obj.mood.trim() : undefined,
  };

  return { config, issues: [] };
}

export function parseCapabilityConfig(text: string): ConfigParseResult {
  const source = text.trim();
  if (!source) {
    return {
      ok: false,
      kind: "syntax",
      issues: ["能力配置不能为空，可以点击上方「一键填入预设模板」快速开始。"],
    };
  }

  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch (error) {
    return {
      ok: false,
      kind: "syntax",
      issues: [`JSON 语法错误 — ${locateJsonError(source, error)}`],
    };
  }

  const { config, issues } = checkSchema(data);
  if (!config) return { ok: false, kind: "schema", issues };
  return { ok: true, config };
}

export function summarizeConfig(config: CapabilityConfig): string {
  if (config.action === "spin") {
    return `转盘玩法 · ${config.choices?.length ?? 0} 个选项`;
  }
  return `语音胶囊 · ${config.moods?.length ?? 0} 种心情 · ${config.voice ?? ""}`;
}

/** 返回第一个未通过校验的步骤索引；全部通过时返回 -1。 */
export function firstInvalidStep(draft: CapabilityDraft): number {
  if (Object.keys(validateBasics(draft)).length > 0) return 0;
  const stepOneErrors = validateConfigStep(draft);
  const parsed = parseCapabilityConfig(draft.configText);
  if (Object.keys(stepOneErrors).length > 0 || !parsed.ok) return 1;
  return -1;
}

export function isStepValid(draft: CapabilityDraft, stepIndex: number): boolean {
  if (stepIndex === 0) return Object.keys(validateBasics(draft)).length === 0;
  if (stepIndex === 1) {
    return (
      Object.keys(validateConfigStep(draft)).length === 0 &&
      parseCapabilityConfig(draft.configText).ok
    );
  }
  return firstInvalidStep(draft) === -1;
}