/**
 * 可暂停 / 恢复的 setTimeout 集合。
 * 用于自动播放的步进计时，以及 MCP 演示里「工具调用中 → 完成」的 pending 阶段，
 * 保证暂停时计时也会冻结、恢复后从剩余时间继续。
 */
interface TimerItem {
  fn: () => void;
  remaining: number;
  startedAt: number;
  handle: number | null;
}

export class PausableTimers {
  private items: TimerItem[] = [];
  private paused = false;

  after(ms: number, fn: () => void): void {
    const item: TimerItem = { fn, remaining: Math.max(0, ms), startedAt: 0, handle: null };
    this.items.push(item);
    if (!this.paused) this.arm(item);
  }

  private arm(item: TimerItem): void {
    item.startedAt = performance.now();
    item.handle = window.setTimeout(() => {
      item.handle = null;
      this.items = this.items.filter((entry) => entry !== item);
      item.fn();
    }, item.remaining);
  }

  clear(): void {
    for (const item of this.items) {
      if (item.handle !== null) window.clearTimeout(item.handle);
      item.handle = null;
    }
    this.items = [];
    this.paused = false;
  }

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    const now = performance.now();
    for (const item of this.items) {
      if (item.handle !== null) {
        window.clearTimeout(item.handle);
        item.handle = null;
        item.remaining = Math.max(0, item.remaining - (now - item.startedAt));
      }
    }
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    for (const item of this.items) {
      if (item.handle === null) this.arm(item);
    }
  }

  hasPending(): boolean {
    return this.items.length > 0;
  }

  get isPaused(): boolean {
    return this.paused;
  }
}
