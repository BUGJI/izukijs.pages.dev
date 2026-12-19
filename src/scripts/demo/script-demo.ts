/**
 * 「脚本运行」演示客户端：能力开关 → 解析 → 步骤执行 / 阻断，并同步代码高亮、手机画面与字幕。
 */
import { StepEngine, type ApplyMode, type ApplyResult, type EngineView, type StepHost } from './engine';
import { PausableTimers } from './timers';
import { DEFAULT_CAPS, resolveNeed, type Caps } from './capabilities';
import {
  SCRIPT_INITIAL,
  SCRIPT_STEPS,
  scriptStateAt,
  type ScriptPhoneState,
} from './scenario';
import { bindProgress, forceReflow, prefersReducedMotion, setFx, updateChrome } from './chrome';
import type { DemoCap, DemoControlLabels } from './types';

type BlockKey = 'readNone' | 'operateNone';

interface ScriptI18n {
  controls: DemoControlLabels;
  blocked: {
    badge: string;
    readNone: { title: string; hint: string };
    operateNone: { title: string; hint: string };
  };
}

export class ScriptDemoHost implements StepHost {
  readonly count = SCRIPT_STEPS.length;
  engine: StepEngine;

  private readonly root: HTMLElement;
  private readonly phone: HTMLElement;
  private readonly codeScroll: HTMLElement;
  private readonly blockedCard: HTMLElement;
  private readonly blockedLive: HTMLElement;
  private readonly blockedBadge: HTMLElement;
  private readonly blockedTitle: HTMLElement;
  private readonly blockedHint: HTMLElement;
  private readonly i18n: ScriptI18n;
  private readonly timers = new PausableTimers();
  private readonly reduced = prefersReducedMotion();

  private readonly caps: Caps = { ...DEFAULT_CAPS };
  private readonly switches = new Map<DemoCap, HTMLButtonElement>();
  private readonly capRows = new Map<DemoCap, HTMLElement>();
  private readonly resetBtn: HTMLButtonElement | null;
  private readonly codeLines: HTMLElement[];

  private blockedKey: BlockKey | null = null;
  private blockedFix: DemoCap[] = [];
  /** 每一步执行时所用能力的快照：保证回看历史步骤时仍按当时的能力重建 */
  private readonly snapshots: Array<Caps | undefined> = [];

  constructor(root: HTMLElement) {
    this.root = root;
    this.i18n = JSON.parse(root.dataset.i18n ?? '{}') as ScriptI18n;
    this.phone = root.querySelector<HTMLElement>('[data-demo-phone]')!;
    this.codeScroll = root.querySelector<HTMLElement>('[data-code-scroll]')!;
    this.blockedCard = root.querySelector<HTMLElement>('[data-blocked-card]')!;
    this.blockedLive = root.querySelector<HTMLElement>('[data-blocked-live]')!;
    this.blockedBadge = root.querySelector<HTMLElement>('[data-blocked-badge]')!;
    this.blockedTitle = root.querySelector<HTMLElement>('[data-blocked-title]')!;
    this.blockedHint = root.querySelector<HTMLElement>('[data-blocked-hint]')!;

    root.querySelectorAll<HTMLButtonElement>('[data-cap-switch]').forEach((btn) => {
      const cap = btn.dataset.capSwitch as DemoCap;
      this.switches.set(cap, btn);
      this.caps[cap] = btn.getAttribute('aria-checked') === 'true';
    });
    root.querySelectorAll<HTMLElement>('[data-cap-row]').forEach((el) => {
      this.capRows.set(el.dataset.capRow as DemoCap, el);
    });

    this.resetBtn = root.querySelector<HTMLButtonElement>('[data-caps-reset]');
    this.codeLines = Array.from(root.querySelectorAll<HTMLElement>('[data-line]'));

    this.engine = new StepEngine(this);
  }

  start(): void {
    this.bind();
    this.engine.init();
  }

  private bind(): void {
    this.switches.forEach((btn, cap) => {
      btn.addEventListener('click', () => {
        this.caps[cap] = !this.caps[cap];
        this.refreshControls();
        this.engine.handleCapsChanged();
      });
    });
    this.resetBtn?.addEventListener('click', () => {
      (Object.keys(this.caps) as DemoCap[]).forEach((cap) => {
        this.caps[cap] = true;
      });
      this.refreshControls();
      this.engine.handleCapsChanged();
    });
    this.refreshControls();
    this.root.querySelector('[data-action="prev"]')?.addEventListener('click', () => this.engine.prev());
    this.root.querySelector('[data-action="next"]')?.addEventListener('click', () => this.engine.next());
    this.root.querySelector('[data-action="play"]')?.addEventListener('click', () => this.engine.toggle());
    bindProgress(this.root, (index) => this.engine.jumpTo(index));
  }

  /* ------------------------- StepHost ------------------------- */

  hold(index: number): number {
    const base = SCRIPT_STEPS[index].hold;
    return index === this.count - 1 ? base + 1400 : base;
  }

  beginRebuild(): void {
    this.timers.clear();
    this.root.classList.add('is-rebuilding');
    this.root.removeAttribute('data-paused');
    this.phone.classList.remove('is-typing', 'is-just-saved');
    this.phone.removeAttribute('data-fx');
    this.blockedKey = null;
    this.blockedFix = [];
  }

  endRebuild(animate: boolean): void {
    if (animate) {
      this.root.classList.remove('is-rebuilding');
      forceReflow(this.root);
    } else {
      // 等两帧后再放开过渡，避免瞬时重建时触发 CSS 过渡
      requestAnimationFrame(() => {
        requestAnimationFrame(() => this.root.classList.remove('is-rebuilding'));
      });
    }
  }

  commitStep(index: number, reusedHistory: boolean, result: ApplyResult): void {
    if (reusedHistory) {
      // 回看历史步骤：保留该步自身的快照，截断其后快照，下一步会按当前能力重新解析
      if (result === 'blocked') {
        this.snapshots.length = Math.min(this.snapshots.length, index);
      } else {
        this.snapshots.length = Math.min(this.snapshots.length, index + 1);
      }
      return;
    }
    if (result === 'ok') {
      this.snapshots[index] = { ...this.caps };
      this.snapshots.length = index + 1;
    } else {
      this.snapshots.length = Math.min(this.snapshots.length, index);
    }
  }

  applyStep(index: number, mode: ApplyMode, history: boolean): ApplyResult {
    const meta = SCRIPT_STEPS[index];
    this.timers.clear();
    this.blockedKey = null;
    this.blockedFix = [];

    const capsUsed = history ? (this.snapshots[index] ?? this.caps) : this.caps;
    const resolution = resolveNeed(capsUsed, meta.needs);
    if (!resolution.ok) {
      this.blockedKey = resolution.block;
      this.blockedFix = resolution.fix;
      return 'blocked';
    }

    if (mode === 'instant' || meta.actionMs <= 0) {
      if (index === 0 && mode === 'animate') {
        // 循环回到第 0 步时，先回到桌面再滑入待办列表
        this.applyPhone(SCRIPT_INITIAL);
        this.timers.after(40, () => this.applyPhone(scriptStateAt(0)));
      } else {
        this.applyPhone(scriptStateAt(index));
      }
      return 'ok';
    }

    const pre: ScriptPhoneState = index > 0 ? scriptStateAt(index - 1) : { ...SCRIPT_INITIAL };
    const settle = (): void => {
      this.phone.classList.remove('is-typing');
      setFx(this.phone, null);
      this.applyPhone(scriptStateAt(index));
    };

    switch (meta.effect) {
      case 'ocrFind':
        this.applyPhone(pre);
        setFx(this.phone, 'scan');
        this.timers.after(meta.actionMs, settle);
        break;
      case 'clickFab':
        this.applyPhone(pre);
        setFx(this.phone, 'tap-fab');
        this.timers.after(meta.actionMs, settle);
        break;
      case 'input':
        // 等待阶段：OCR 命中输入框，同时逐字出现文本；settle 后移除 is-typing 即为完成态
        this.applyPhone({ ...pre, hl: 'title', typed: true });
        this.phone.classList.add('is-typing');
        this.timers.after(meta.actionMs, settle);
        break;
      case 'save':
        this.applyPhone(pre);
        setFx(this.phone, 'tap-save');
        this.timers.after(meta.actionMs, () => {
          setFx(this.phone, null);
          this.applyPhone(scriptStateAt(index));
          this.phone.classList.add('is-just-saved');
        });
        break;
      default:
        this.applyPhone(scriptStateAt(index));
    }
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
    updateChrome(this.root, view, this.i18n.controls);

    // 代码行：当前步高亮，已执行步骤标记完成
    const active = new Set(SCRIPT_STEPS[view.index].lines);
    const done = new Set<number>();
    for (let j = 0; j < view.index; j++) {
      for (const line of SCRIPT_STEPS[j].lines) done.add(line);
    }
    let firstActive: HTMLElement | null = null;
    for (const el of this.codeLines) {
      const line = Number(el.dataset.line);
      const isActive = active.has(line);
      el.classList.toggle('is-active', isActive);
      el.classList.toggle('is-done', !isActive && done.has(line));
      if (isActive && !firstActive) firstActive = el;
    }
    this.scrollToActiveLine(firstActive, view.index);

    // 开关状态与「恢复全部开启」按钮跟随最新选择
    this.refreshControls();

    // 阻断提示
    if (view.blocked && this.blockedKey) {
      const copy = this.i18n.blocked[this.blockedKey];
      this.blockedBadge.textContent = this.i18n.blocked.badge;
      this.blockedTitle.textContent = copy.title;
      this.blockedHint.textContent = copy.hint;
      this.blockedCard.hidden = false;
      this.blockedLive.textContent = `${copy.title} — ${copy.hint}`;
    } else {
      this.blockedCard.hidden = true;
      this.blockedLive.textContent = '';
    }
    for (const [cap, row] of this.capRows) {
      row.classList.toggle('needs-attention', view.blocked && this.blockedFix.includes(cap));
    }
  }

  /* ------------------------- 内部工具 ------------------------- */

  private applyPhone(state: ScriptPhoneState): void {
    this.phone.dataset.screen = state.screen;
    this.phone.dataset.hl = state.hl ?? '';
    this.phone.dataset.added = state.added ? '1' : '0';
    this.phone.dataset.typed = state.typed ? '1' : '0';
  }

  private refreshControls(): void {
    let allOff = true;
    this.switches.forEach((btn, cap) => {
      const on = this.caps[cap];
      if (on) allOff = false;
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      const row = this.capRows.get(cap);
      if (row) row.dataset.enabled = on ? 'true' : 'false';
    });
    // 仅当所有能力都关闭后才显示「恢复全部开启」
    if (this.resetBtn) this.resetBtn.hidden = !allOff;
  }

  private scrollToActiveLine(el: HTMLElement | null, stepIndex: number): void {
    const scroller = this.codeScroll;
    if (!el || scroller.scrollHeight <= scroller.clientHeight + 2) {
      if (scroller.scrollHeight <= scroller.clientHeight + 2) scroller.scrollTop = 0;
      return;
    }
    const target = el.offsetTop - scroller.clientHeight / 2 + el.offsetHeight / 2;
    const max = scroller.scrollHeight - scroller.clientHeight;
    const top = Math.max(0, Math.min(target, max));
    const smooth = !this.reduced && stepIndex > 0 && !this.root.classList.contains('is-rebuilding');
    scroller.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  }
}
