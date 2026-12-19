/**
 * 交互演示的双语文案类型（内容维护在 src/content.ts 的 demo 字段）。
 * 结构约定：
 * - 语言无关的分镜/手机状态在 scenario.ts、capabilities.ts；
 * - 这里只描述需要本地化的文字，中英文对象由 Content 类型强制对齐。
 */

export type DemoCap = 'a11y' | 'capture' | 'shizuku' | 'wireless' | 'root' | 'hid';

export interface DemoStepCopy {
  title: string;
  desc: string;
}

export interface DemoControlLabels {
  prev: string;
  next: string;
  play: string;
  pause: string;
  replay: string;
}

export interface DemoCommonContent {
  tabsLabel: string;
  simBadge: string;
  stepLabel: string;
  controlsLabel: string;
  controls: DemoControlLabels;
  home: {
    date: string;
    apps: {
      todo: string;
      chat: string;
      settings: string;
      camera: string;
      music: string;
      weather: string;
    };
  };
}

export interface ScriptDemoContent {
  editorFile: string;
  editorTitle: string;
  code: string[];
  steps: DemoStepCopy[];
  phoneLabel: string;
  blocked: {
    badge: string;
    readNone: { title: string; hint: string };
    operateNone: { title: string; hint: string };
  };
  caps: {
    title: string;
    hint: string;
    resetLabel: string;
    linkLabel: string;
    backends: DemoCap[];
    rows: Record<DemoCap, { name: string }>;
    roles: { read: string; operate: string };
  };
  ui: {
    listTitle: string;
    listSub: string;
    chipAll: string;
    chipToday: string;
    itemMilk: string;
    itemMilkTag: string;
    itemMail: string;
    itemMailTag: string;
    itemNewTag: string;
    fab: string;
    editTitle: string;
    fieldLabel: string;
    placeholder: string;
    save: string;
    hlOcr: string;
    taskText: string;
  };
}

export interface McpToolCall {
  name: string;
  result: string;
}

export interface McpStepCopy extends DemoStepCopy {
  /** 仅首步的用户请求与末步的 Agent 最终回复 */
  chat?:
    | { kind: 'user'; text: string }
    | { kind: 'agent'; text: string; badges?: string[] };
  /** 这一步里折叠展示的工具调用（名称 + 一句话结果） */
  tools?: McpToolCall[];
}

export interface McpDemoContent {
  chatTitle: string;
  chatSub: string;
  phoneLabel: string;
  progress: {
    /** 占位符：{done} {total} */
    running: string;
    /** 占位符：{total} */
    done: string;
    showDetails: string;
    hideDetails: string;
    pendingLabel: string;
  };
  steps: McpStepCopy[];
  ui: {
    chatsTitle: string;
    chatsSearch: string;
    groupName: string;
    groupPreview: string;
    groupTime: string;
    groupBadge: string;
    peerWang: string;
    peerWangPreview: string;
    peerWangTime: string;
    family: string;
    familyPreview: string;
    familyTime: string;
    files: string;
    filesPreview: string;
    filesTime: string;
    chatHeader: string;
    chatHeaderSub: string;
    dayDivider: string;
    msg1Sender: string;
    msg1Text: string;
    msg2Sender: string;
    msg2Text: string;
    inputPlaceholder: string;
    sendLabel: string;
    typedText: string;
    sentMeta: string;
    hlOcr: string;
    hlSent: string;
    hlInput: string;
  };
}

export interface DemoContent {
  kicker: string;
  title: string;
  sub: string;
  tabs: { script: string; mcp: string };
  footnote: string;
  links: { modes: string; mcp: string; scriptApi: string };
  noscript: string;
  common: DemoCommonContent;
  script: ScriptDemoContent;
  mcp: McpDemoContent;
}
