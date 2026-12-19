/**
 * 两个演示共用的外框更新：播放控件、字幕显隐、进度段、根节点状态属性。
 */
import type { EngineView } from './engine';
import type { DemoControlLabels } from './types';

export function forceReflow(el: HTMLElement): void {
  // 读取布局属性以强制浏览器 flush 样式，便于重新触发 CSS 动画
  void el.offsetWidth;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function setHidden(el: Element, hidden: boolean): void {
  (el as HTMLElement).hidden = hidden;
}

/** 重新触发由 data-fx 驱动的进入动作动画 */
export function setFx(phone: HTMLElement, fx: string | null): void {
  phone.removeAttribute('data-fx');
  if (fx) {
    forceReflow(phone);
    phone.setAttribute('data-fx', fx);
  }
}

export function scrollToEnd(el: HTMLElement, smooth: boolean): void {
  el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
}

export function updateChrome(root: HTMLElement, view: EngineView, labels: DemoControlLabels): void {
  root.dataset.index = String(view.index);
  root.dataset.playing = String(view.playing);
  root.dataset.blocked = String(view.blocked);
  root.dataset.last = String(view.index === view.count - 1);

  const prev = root.querySelector<HTMLButtonElement>('[data-action="prev"]');
  if (prev) prev.disabled = view.index <= 0;

  const play = root.querySelector<HTMLButtonElement>('[data-action="play"]');
  if (play) {
    play.disabled = view.blocked;
    let label = labels.play;
    if (view.playing) label = labels.pause;
    else if (view.index === view.count - 1) label = labels.replay;
    play.setAttribute('aria-label', label);
    play.title = label;
    const sr = play.querySelector<HTMLElement>('.btn-sr');
    if (sr) sr.textContent = label;
  }

  const next = root.querySelector<HTMLButtonElement>('[data-action="next"]');
  if (next) next.disabled = view.count <= 1;

  root.querySelectorAll<HTMLElement>('[data-caption-step]').forEach((el) => {
    el.hidden = Number(el.dataset.captionStep) !== view.index;
  });

  root.querySelectorAll<HTMLButtonElement>('[data-progress-step]').forEach((el) => {
    const j = Number(el.dataset.progressStep);
    el.classList.toggle('is-done', j < view.index);
    el.classList.toggle('is-active', j === view.index);
    el.classList.toggle('is-blocked', j === view.index && view.blocked);
    if (j === view.index) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
}

/** 进度段点击跳步：跳步本身不改变播放 / 暂停状态（由 StepEngine.jumpTo 保证） */
export function bindProgress(root: HTMLElement, onJump: (index: number) => void): void {
  root.querySelectorAll<HTMLButtonElement>('[data-progress-step]').forEach((btn) => {
    btn.addEventListener('click', () => onJump(Number(btn.dataset.progressStep)));
  });
}
