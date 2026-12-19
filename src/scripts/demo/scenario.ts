/**
 * 两个演示的分镜元数据与手机状态推导（语言无关，服务端与客户端共用）。
 * 文案在 src/content.ts 的 demo.script / demo.mcp 中按同一下标一一对应；
 * 构建时 content.ts 会校验步骤数量、代码行数与工具调用数量。
 */
import type { NeedKey } from './capabilities';

/* ============================ 脚本运行演示 ============================ */

export type ScriptScreen = 'home' | 'list' | 'edit';
export type ScriptHighlight = 'fab' | 'title' | null;

export interface ScriptPhoneState {
  screen: ScriptScreen;
  hl: ScriptHighlight;
  added: boolean;
  typed: boolean;
}

export type ScriptEffect = 'launch' | 'ocrFind' | 'clickFab' | 'input' | 'save';

export interface ScriptStepMeta {
  effect: ScriptEffect;
  /** 本步自动播放总停留时长（含 actionMs） */
  hold: number;
  /** 进入动作的 pending 时长；0 表示无 pending，直接落到结果态 */
  actionMs: number;
  /** 高亮的代码行号（1-based） */
  lines: number[];
  /** 本步需要的能力类别：读屏 / 操控；空数组表示不依赖控制能力 */
  needs: NeedKey[];
}

export const SCRIPT_STEPS: ScriptStepMeta[] = [
  { effect: 'launch', hold: 2000, actionMs: 0, lines: [3, 4], needs: [] },
  { effect: 'ocrFind', hold: 2600, actionMs: 900, lines: [7], needs: ['read'] },
  { effect: 'clickFab', hold: 2300, actionMs: 550, lines: [8], needs: ['operate'] },
  { effect: 'input', hold: 3300, actionMs: 1350, lines: [11, 12, 13], needs: ['read', 'operate'] },
  { effect: 'save', hold: 3700, actionMs: 720, lines: [16, 17], needs: ['read', 'operate'] },
];

export const SCRIPT_INITIAL: ScriptPhoneState = {
  screen: 'home',
  hl: null,
  added: false,
  typed: false,
};

function applyScriptEffect(state: ScriptPhoneState, effect: ScriptEffect): ScriptPhoneState {
  switch (effect) {
    case 'launch':
      return { ...state, screen: 'list' };
    case 'ocrFind':
      return { ...state, hl: 'fab' };
    case 'clickFab':
      return { ...state, screen: 'edit', hl: null };
    case 'input':
      return { ...state, typed: true, hl: null };
    case 'save':
      return { ...state, screen: 'list', added: true, hl: null };
    default:
      return state;
  }
}

export function scriptStateAt(index: number): ScriptPhoneState {
  let state: ScriptPhoneState = { ...SCRIPT_INITIAL };
  for (let i = 0; i <= index && i < SCRIPT_STEPS.length; i++) {
    state = applyScriptEffect(state, SCRIPT_STEPS[i].effect);
  }
  return state;
}

/* ============================ Agent × MCP 演示 ============================ */

export type McpScreen = 'home' | 'chats' | 'chat';
export type McpHighlight = 'group' | 'msg' | 'input' | 'sent' | null;

export interface McpPhoneState {
  screen: McpScreen;
  hl: McpHighlight;
  keyboard: boolean;
  typed: boolean;
  sent: boolean;
}

export type McpEffect =
  | 'ask'
  | 'launch'
  | 'openGroup'
  | 'read'
  | 'compose'
  | 'send'
  | 'final';

export interface McpStepMeta {
  effect: McpEffect;
  hold: number;
  actionMs: number;
  /** 本步折叠的工具调用数量（与 content.ts 里该步的 tools 数量一致） */
  toolCount: number;
  /** 进入 pending 阶段时贴在手机上的视觉效果（CSS 以 data-fx 匹配） */
  fx: string | null;
}

export const MCP_STEPS: McpStepMeta[] = [
  { effect: 'ask', hold: 1800, actionMs: 0, toolCount: 0, fx: null },
  { effect: 'launch', hold: 2000, actionMs: 850, toolCount: 2, fx: 'launch' },
  { effect: 'openGroup', hold: 2400, actionMs: 1300, toolCount: 1, fx: 'scan' },
  { effect: 'read', hold: 2300, actionMs: 1000, toolCount: 1, fx: 'scan' },
  { effect: 'compose', hold: 3100, actionMs: 1750, toolCount: 2, fx: 'tap-input' },
  { effect: 'send', hold: 2300, actionMs: 1000, toolCount: 2, fx: 'tap-send' },
  { effect: 'final', hold: 4200, actionMs: 0, toolCount: 0, fx: null },
];

export const MCP_TOOL_TOTAL = MCP_STEPS.reduce((sum, step) => sum + step.toolCount, 0);

export const MCP_INITIAL: McpPhoneState = {
  screen: 'home',
  hl: null,
  keyboard: false,
  typed: false,
  sent: false,
};

function applyMcpEffect(state: McpPhoneState, effect: McpEffect): McpPhoneState {
  switch (effect) {
    case 'ask':
      return state;
    case 'launch':
      return { ...state, screen: 'chats' };
    case 'openGroup':
      return { ...state, screen: 'chat', hl: null };
    case 'read':
      return { ...state, hl: 'msg' };
    case 'compose':
      // text 调用带 dismiss_ime=true：输入完成后软键盘收起
      return { ...state, typed: true, keyboard: false, hl: null };
    case 'send':
      return { ...state, sent: true, typed: false, keyboard: false, hl: 'sent' };
    case 'final':
      return state;
    default:
      return state;
  }
}

export function mcpStateAt(index: number): McpPhoneState {
  let state: McpPhoneState = { ...MCP_INITIAL };
  for (let i = 0; i <= index && i < MCP_STEPS.length; i++) {
    state = applyMcpEffect(state, MCP_STEPS[i].effect);
  }
  return state;
}
