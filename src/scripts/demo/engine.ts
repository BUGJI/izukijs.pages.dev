/**
 * 基于「步骤」的状态机：自动播放、上一步 / 下一步、点击进度段跳步、暂停 / 恢复。
 * 不依赖 rAF、不维护帧时间轴——每次跳转都先让宿主瞬时重建到目标步之前，再应用目标步。
 * 播放按钮同时承担自动播放（播放 / 暂停）与结束后重播的作用：
 * 自动播放播完最后一步后停在末步（按钮变为重播），点重播才从头开始；
 * 手动上一步 / 下一步 / 点击进度段会保留当前播放状态：正在播放时跳步后继续自动播，暂停时保持暂停。
 */
import { PausableTimers } from './timers';

export type ApplyMode = 'instant' | 'animate';
export type ApplyResult = 'ok' | 'blocked';

export interface EngineView {
  index: number;
  count: number;
  playing: boolean;
  blocked: boolean;
}

export interface StepHost {
  readonly count: number;
  hold(index: number): number;
  /** 清空宿主计时器、移除临时效果类，准备从第 0 步之前重建 DOM */
  beginRebuild(): void;
  /** 重建循环结束（尚未应用目标步）。animate=true 表示接下来要播放目标步的进入动画 */
  endRebuild(animate: boolean): void;
  /**
   * 应用某一步。
   * history=true 表示这是对「已执行过的历史步骤」的瞬时重建，宿主应使用当时记录的能力快照
   * （没有快照时才回退到当前能力），从而保证「开关变化从下一步生效」。
   */
  applyStep(index: number, mode: ApplyMode, history: boolean): ApplyResult;
  /**
   * 目标步应用完成后的记账钩子（重建循环里的历史步骤不会触发）：
   * - 用当前能力新执行的步骤：成功则记录能力快照并截断其后的旧快照，失败则丢弃该步快照；
   * - 复用历史快照（上一步回看）：截断目标步之后的快照，便于下一步按当前能力重新解析。
   */
  commitStep(index: number, reusedHistory: boolean, result: ApplyResult): void;
  /** 暂停 / 恢复宿主的计时器与 CSS 动画（通过 [data-paused]） */
  setPaused(paused: boolean): void;
  onUpdate(view: EngineView): void;
}

export class StepEngine {
  index = 0;
  blocked = false;
  playing = false;

  private readonly host: StepHost;
  private readonly advance = new PausableTimers();
  private wasPlayingBeforeBlock = false;

  constructor(host: StepHost) {
    this.host = host;
  }

  get count(): number {
    return this.host.count;
  }

  init(): void {
    this.advance.clear();
    this.host.beginRebuild();
    const result = this.host.applyStep(0, 'instant', false);
    this.host.commitStep(0, false, result);
    this.host.endRebuild(false);
    this.index = 0;
    this.blocked = result === 'blocked';
    this.playing = false;
    this.wasPlayingBeforeBlock = false;
    this.host.setPaused(false);
    this.emit();
  }

  play(): void {
    if (this.playing || this.blocked) return;
    if (this.index >= this.count - 1) {
      // 已经在最后一步：从头重播（仍然处于自动播放模式）
      this.playing = true;
      this.wasPlayingBeforeBlock = false;
      this.goTo(0, true, false);
      return;
    }
    this.playing = true;
    this.host.setPaused(false);
    if (this.advance.hasPending()) this.advance.resume();
    else this.scheduleAdvance();
    this.emit();
  }

  pause(): void {
    if (!this.playing) return;
    this.playing = false;
    this.wasPlayingBeforeBlock = false;
    this.advance.pause();
    this.host.setPaused(true);
    this.emit();
  }

  toggle(): void {
    if (this.playing) this.pause();
    else this.play();
  }

  /** 手动下一步：保留播放状态，播放下一步的进入动画（下一步按当前能力重新解析） */
  next(): void {
    const target = this.index >= this.count - 1 ? 0 : this.index + 1;
    this.goTo(target, true, false);
  }

  /** 手动上一步：保留播放状态，瞬时定位到上一步上次执行完成后的状态（复用其能力快照） */
  prev(): void {
    if (this.index <= 0) return;
    this.goTo(this.index - 1, false, true);
  }

  /** 跳到指定步（点击进度段）：保留播放状态，按当前能力重新解析并播放该步进入动画 */
  jumpTo(target: number): void {
    this.goTo(target, true, false);
  }

  /**
   * 能力开关变化后调用：
   * - 当前步未被阻断：只刷新界面（由 onUpdate 完成），历史不重算；
   * - 当前步被阻断：按新的能力重新解析；若因此满足条件，则执行当前步并
   *   在之前处于自动播放时继续自动播放。
   */
  handleCapsChanged(): void {
    if (!this.blocked) {
      this.emit();
      return;
    }
    const resume = this.wasPlayingBeforeBlock;
    this.playing = resume;
    this.wasPlayingBeforeBlock = false;
    this.goTo(this.index, true, false);
  }

  private scheduleAdvance(): void {
    this.advance.clear();
    this.advance.after(this.host.hold(this.index), () => {
      if (!this.playing) return;
      if (this.index >= this.count - 1) {
        // 一轮播放结束：停在末步并切到「重播」状态，不再无限循环
        this.playing = false;
        this.wasPlayingBeforeBlock = false;
        this.emit();
        return;
      }
      this.goTo(this.index + 1, true, false);
    });
  }

  private goTo(target: number, animate: boolean, reuseHistory: boolean): void {
    target = Math.max(0, Math.min(this.count - 1, target));
    this.advance.clear();
    this.host.beginRebuild();
    this.host.setPaused(false);

    let stop = -1;
    for (let j = 0; j < target; j++) {
      if (this.host.applyStep(j, 'instant', true) === 'blocked') {
        stop = j;
        break;
      }
    }

    if (stop >= 0) {
      this.host.commitStep(stop, false, 'blocked');
      this.host.endRebuild(false);
      this.index = stop;
      this.blocked = true;
      this.wasPlayingBeforeBlock = this.playing;
      this.playing = false;
      this.host.setPaused(true);
      this.emit();
      return;
    }

    this.host.endRebuild(animate);
    this.index = target;
    const result = this.host.applyStep(target, animate ? 'animate' : 'instant', reuseHistory);
    this.host.commitStep(target, reuseHistory, result);
    this.blocked = result === 'blocked';

    if (this.blocked) {
      this.wasPlayingBeforeBlock = this.playing;
      this.playing = false;
      this.host.setPaused(true);
    } else {
      this.wasPlayingBeforeBlock = false;
      this.host.setPaused(false);
    }

    this.emit();
    if (this.playing && !this.blocked) this.scheduleAdvance();
  }

  private emit(): void {
    this.host.onUpdate({
      index: this.index,
      count: this.count,
      playing: this.playing,
      blocked: this.blocked,
    });
  }
}
