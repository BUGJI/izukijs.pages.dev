/**
 * 「Agent × MCP」演示客户端：每一步对应手机动作与进度卡片；
 * 工具调用默认折叠为「已完成 N / 总数」计数，展开可看每次调用的名称与一句话结果。
 */
import { StepEngine, type ApplyMode, type ApplyResult, type EngineView, type StepHost } from './engine';
import { PausableTimers } from './timers';
import { MCP_INITIAL, MCP_STEPS, mcpStateAt, type McpPhoneState } from './scenario';
import { bindProgress, forceReflow, prefersReducedMotion, setFx, updateChrome } from './chrome';
import type { DemoControlLabels } from './types';

interface McpI18n {
  controls: DemoControlLabels;
}

export class McpDemoHost implements StepHost {
  readonly count = MCP_STEPS.length;
  engine: StepEngine;

  private readonly root: HTMLElement;
  private readonly phone: HTMLElement;
  private readonly chatScroll: HTMLElement;
  private readonly progress: HTMLElement | null;
  private readonly doneEls: HTMLElement[];
  private readonly toolLines: HTMLElement[];
  private readonly chatEls: HTMLElement[];
  private readonly i18n: McpI18n;
  private readonly timers = new PausableTimers();
  private readonly reduced = prefersReducedMotion();

  private currentIndex = 0;
  /** 当前步处于 pending 动作阶段时，其工具调用尚未完成计数 */
  private pendingStep: number | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.i18n = JSON.parse(root.dataset.i18n ?? '{}') as McpI18n;
    this.phone = root.querySelector<HTMLElement>('[data-demo-phone]')!;
    this.chatScroll = root.querySelector<HTMLElement>('[data-chat-scroll]')!;
    this.progress = root.querySelector<HTMLElement>('[data-tool-progress]');
    this.doneEls = Array.from(root.querySelectorAll<HTMLElement>('[data-tool-done]'));
    this.toolLines = Array.from(root.querySelectorAll<HTMLElement>('[data-tool-step]'));
    this.chatEls = Array.from(root.querySelectorAll<HTMLElement>('[data-chat-step]'));
    this.engine = new StepEngine(this);
  }

  start(): void {
    this.bind();
    this.engine.init();
  }

  private bind(): void {
    this.root.querySelector('[data-action="prev"]')?.addEventListener('click', () => this.engine.prev());
    this.root.querySelector('[data-action="next"]')?.addEventListener('click', () => this.engine.next());
    this.root.querySelector('[data-action="play"]')?.addEventListener('click', () => this.engine.toggle());
    bindProgress(this.root, (index) => this.engine.jumpTo(index));
    // 展开 / 收起工具明细会改变对话区高度：跟随滚动，避免最终回复被挤出视口
    this.root.querySelector('.tool-details')?.addEventListener('toggle', () => this.scrollPanes());
  }

  /* ------------------------- StepHost ------------------------- */

  hold(index: number): number {
    const base = MCP_STEPS[index].hold;
    return index === this.count - 1 ? base + 1400 : base;
  }

  beginRebuild(): void {
    this.timers.clear();
    this.pendingStep = null;
    this.root.classList.add('is-rebuilding');
    this.root.removeAttribute('data-paused');
    this.phone.classList.remove('is-typing', 'is-just-sent');
    this.phone.removeAttribute('data-fx');
    this.root
      .querySelectorAll<HTMLElement>('.is-new, .is-pending')
      .forEach((el) => el.classList.remove('is-new', 'is-pending'));
  }

  endRebuild(animate: boolean): void {
    if (animate) {
      this.root.classList.remove('is-rebuilding');
      forceReflow(this.root);
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => this.root.classList.remove('is-rebuilding'));
      });
    }
  }

  commitStep(_index: number, _reusedHistory: boolean, _result: ApplyResult): void {
    // MCP 演示没有能力开关，无需记录快照
  }

  applyStep(index: number, mode: ApplyMode, _history: boolean): ApplyResult {
    const meta = MCP_STEPS[index];
    this.timers.clear();
    this.pendingStep = null;
    this.currentIndex = index;

    if (mode === 'animate') this.markNew(index);

    if (mode === 'instant' || meta.actionMs <= 0) {
      this.applyPhone(mcpStateAt(index));
      this.syncTools();
      return 'ok';
    }

    const pre: McpPhoneState = index > 0 ? mcpStateAt(index - 1) : { ...MCP_INITIAL };
    this.pendingStep = index;

    if (meta.fx) setFx(this.phone, meta.fx);

    switch (meta.effect) {
      case 'openGroup':
        // 扫描列表时先高亮命中的群聊，再进入群聊
        this.applyPhone(pre);
        this.timers.after(420, () => this.applyPhone({ ...pre, hl: 'group' }));
        break;
      case 'compose':
        // 先点输入框（聚焦高亮），键盘弹出后逐字输入，settle 时收起键盘
        this.applyPhone({ ...pre, hl: 'input' });
        this.timers.after(620, () => {
          this.applyPhone({ ...pre, hl: null, keyboard: true, typed: true });
          forceReflow(this.phone);
          this.phone.classList.add('is-typing');
        });
        break;
      default:
        this.applyPhone(pre);
    }

    this.syncTools();

    this.timers.after(meta.actionMs, () => {
      this.pendingStep = null;
      this.phone.classList.remove('is-typing');
      setFx(this.phone, null);
      this.applyPhone(mcpStateAt(index));
      if (meta.effect === 'send') this.phone.classList.add('is-just-sent');
      this.syncTools();
      this.scrollPanes();
    });

    return 'ok';
  }

  setPaused(paused: boolean): void {
    if (paused) {
      this.timers.pause();
      this.root.setAttribute('data-paused', 'true');
    } else {
      this.timers.resume();
      this.root.removeAttribute('data-paused');
    }
  }

  onUpdate(view: EngineView): void {
    this.currentIndex = view.index;
    updateChrome(this.root, view, this.i18n.controls);

    for (const el of this.chatEls) {
      el.hidden = Number(el.dataset.chatStep) > view.index;
    }

    this.syncTools();
    this.scrollPanes();
  }

  /* ------------------------- 内部工具 ------------------------- */

  private markNew(index: number): void {
    this.root
      .querySelectorAll<HTMLElement>(`[data-chat-step="${index}"]`)
      .forEach((el) => el.classList.add('is-new'));
  }

  private applyPhone(state: McpPhoneState): void {
    this.phone.dataset.screen = state.screen;
    this.phone.dataset.hl = state.hl ?? '';
    this.phone.dataset.kb = state.keyboard ? '1' : '0';
    this.phone.dataset.typed = state.typed ? '1' : '0';
    this.phone.dataset.sent = state.sent ? '1' : '0';
  }

  /** 同步进度卡片：已完成工具计数、工具明细行显隐 / pending、完成后切换为 ✓ 状态 */
  private syncTools(): void {
    const index = this.currentIndex;
    const pending = this.pendingStep;

    let done = 0;
    for (let i = 0; i < this.count; i++) {
      if (i < index || (i === index && pending !== index)) done += MCP_STEPS[i].toolCount;
    }
    for (const el of this.doneEls) el.textContent = String(done);

    for (const line of this.toolLines) {
      const step = Number(line.dataset.toolStep);
      line.hidden = step > index;
      line.classList.toggle('is-pending', step === index && pending === index);
    }

    if (this.progress) {
      this.progress.dataset.state = index >= this.count - 1 ? 'done' : 'running';
    }
  }

  private scrollPanes(): void {
    const behavior: ScrollBehavior = this.reduced ? 'auto' : 'smooth';
    requestAnimationFrame(() => {
      this.chatScroll.scrollTo({ top: this.chatScroll.scrollHeight, behavior });
    });
  }
}
