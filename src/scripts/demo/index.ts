/**
 * 演示区入口：Tab 切换、懒初始化各演示宿主、进入视口后开始自动播放、离开视口自动暂停。
 * 首次自动播放延后 AUTO_START_DELAY，等演示外壳的入场动画先落定。
 * 尊重 prefers-reduced-motion：不自动播放，但仍可手动逐步与切换开关。
 */
import { prefersReducedMotion } from './chrome';
import { ScriptDemoHost } from './script-demo';
import { McpDemoHost } from './mcp-demo';
import type { StepEngine } from './engine';

type TabName = 'script' | 'mcp';

/** 首次自动播放前的等待：让演示外壳的入场动画（约 0.55s）先被看到，再开始第 0 步 */
const AUTO_START_DELAY = 250;

interface DemoController {
  name: TabName;
  engine: StepEngine;
}

export function initDemos(): void {
  document.querySelectorAll<HTMLElement>('[data-demo-shell]').forEach((shell) => {
    initShell(shell);
  });
}

function initShell(shell: HTMLElement): void {
  const tabs = Array.from(shell.querySelectorAll<HTMLButtonElement>('[data-tab]'));
  const reduced = prefersReducedMotion();
  const controllers: Partial<Record<TabName, DemoController>> = {};
  const autoStarted: Record<TabName, boolean> = { script: false, mcp: false };
  const autoPaused: Record<TabName, boolean> = { script: false, mcp: false };
  const autoStartTimers: Partial<Record<TabName, number>> = {};

  let activeTab: TabName = 'script';
  let inView = false;
  let visibilityPaused = false;
  let observer: IntersectionObserver | null = null;

  const panelFor = (tab: HTMLButtonElement): HTMLElement | null => {
    const id = tab.getAttribute('aria-controls');
    return id ? document.getElementById(id) : null;
  };

  const toolbarFor = (name: TabName): HTMLElement | null => {
    const tab = tabs.find((btn) => btn.dataset.tab === name);
    const panel = tab ? panelFor(tab) : null;
    return panel?.querySelector<HTMLElement>('.demo-toolbar') ?? panel;
  };

  // 以当前面板顶部工具栏作为「在视口内」的观察目标：矮视口（横屏手机）下整块面板太高，
  // 用整块面板的比例阈值会永远达不到。
  const observeActive = (): void => {
    if (!observer) return;
    observer.disconnect();
    inView = false;
    const target = toolbarFor(activeTab);
    if (target) observer.observe(target);
  };

  const ensureController = (name: TabName): DemoController => {
    const existing = controllers[name];
    if (existing) return existing;
    const tab = tabs.find((btn) => btn.dataset.tab === name);
    const panel = tab ? panelFor(tab) : null;
    if (!panel) throw new Error(`[demo] missing panel for tab ${name}`);
    let controller: DemoController;
    if (name === 'script') {
      const host = new ScriptDemoHost(panel);
      host.start();
      controller = { name, engine: host.engine };
    } else {
      const host = new McpDemoHost(panel);
      host.start();
      controller = { name, engine: host.engine };
    }
    controllers[name] = controller;
    return controller;
  };

  const maybeAutoStart = (): void => {
    if (reduced || !inView || document.hidden) return;
    const controller = controllers[activeTab];
    if (!controller) return;
    if (autoPaused[activeTab]) {
      autoPaused[activeTab] = false;
      if (!controller.engine.blocked) controller.engine.play();
      return;
    }
    if (!autoStarted[activeTab]) {
      const name = activeTab;
      if (autoStartTimers[name] !== undefined) return;
      autoStartTimers[name] = window.setTimeout(() => {
        delete autoStartTimers[name];
        // 等待期间可能已滚出视口 / 切到后台 / 切走 Tab：直接作废，下次满足条件再重新排队
        if (reduced || !inView || document.hidden || activeTab !== name) return;
        const current = controllers[name];
        if (!current || autoStarted[name]) return;
        autoStarted[name] = true;
        // 用户已在这 250ms 内手动开始播放：不重复触发
        if (!current.engine.playing) current.engine.play();
      }, AUTO_START_DELAY);
    }
  };

  const pauseForVisibility = (): void => {
    const controller = controllers[activeTab];
    if (!controller) return;
    if (controller.engine.playing) {
      controller.engine.pause();
      autoPaused[activeTab] = true;
    }
  };

  const selectTab = (name: TabName, focusTab = false): void => {
    if (name === activeTab) {
      if (focusTab) tabs.find((btn) => btn.dataset.tab === name)?.focus();
      return;
    }
    // 切换前暂停当前自动播放，避免后台继续计时；记为「因切走而暂停」，切回视口后自动恢复
    const previous = controllers[activeTab];
    if (previous?.engine.playing) {
      previous.engine.pause();
      autoPaused[activeTab] = true;
    }
    activeTab = name;
    for (const tab of tabs) {
      const selected = tab.dataset.tab === name;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
      const panel = panelFor(tab);
      if (panel) panel.hidden = !selected;
      if (selected && focusTab) tab.focus();
    }
    ensureController(name);
    if (observer) {
      // 新面板顶部工具栏的交叉回调会触发 maybeAutoStart
      observeActive();
    } else {
      maybeAutoStart();
    }
  };

  tabs.forEach((tab, index) => {
    const name = tab.dataset.tab as TabName;
    tab.addEventListener('click', () => selectTab(name));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      const nextTab = tabs[nextIndex];
      if (!nextTab) return;
      selectTab(nextTab.dataset.tab as TabName, true);
    });
  });

  // 先初始化第一个 Tab，页面其余部分滚动到视口后再开始自动播放
  ensureController(activeTab);

  // 支持通过锚点直接打开指定演示：#demo-mcp / #demo-script
  const selectTabFromHash = (): void => {
    if (window.location.hash === '#demo-mcp') selectTab('mcp');
    else if (window.location.hash === '#demo-script') selectTab('script');
  };
  selectTabFromHash();
  window.addEventListener('hashchange', selectTabFromHash);

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView) maybeAutoStart();
        else pauseForVisibility();
      },
      { threshold: 0.35 },
    );
    observeActive();
  } else {
    inView = true;
    maybeAutoStart();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      const controller = controllers[activeTab];
      if (controller?.engine.playing) {
        controller.engine.pause();
        visibilityPaused = true;
      }
    } else if (visibilityPaused) {
      visibilityPaused = false;
      if (inView && autoStarted[activeTab]) {
        autoPaused[activeTab] = true;
        maybeAutoStart();
      }
    } else if (inView) {
      // 首次自动播放的延后计时在后台期间作废后，回到前台且仍在视口内时重新排队
      maybeAutoStart();
    }
  });
}
