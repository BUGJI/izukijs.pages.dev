/**
 * 演示用的能力协商模型。
 * 规则与主仓库 docs/CONTROL_MODES.md、model/Capability.kt 对齐（截至 2026-12）：
 * - 能力按用途分两类：读屏（截图 / OCR）与操控（点击 / 文本输入）；
 * - 上层按「能力」取后端，可以混合：例如持续录屏读屏 + 蓝牙 HID 操控；
 * - 读屏后端：持续录屏、无障碍（API 30+）、Shizuku、无线调试、Root；蓝牙 HID 不提供读屏；
 * - 操控后端：无障碍（文本输入部分支持）、Shizuku、无线调试、Root、蓝牙 HID；持续录屏不提供操控；
 * - 演示为了结果直观使用固定优先级；真实应用可在「设置 → 控制后端」按能力调整优先级。
 */
import type { DemoCap } from './types';

export interface Caps {
  a11y: boolean;
  capture: boolean;
  shizuku: boolean;
  wireless: boolean;
  root: boolean;
  hid: boolean;
}

export type RoleKey = 'read' | 'operate';

export interface RoleProviders {
  read: DemoCap | null;
  operate: DemoCap | null;
}

export type NeedKey = RoleKey;
export type BlockKey = 'readNone' | 'operateNone';

export type Resolution =
  | { ok: true }
  | { ok: false; block: BlockKey; fix: DemoCap[] };

export const ALL_CAPS: DemoCap[] = ['a11y', 'capture', 'shizuku', 'wireless', 'root', 'hid'];

/** 演示默认全部开启：让用户从「后端都能用」开始，再尝试逐个关闭 */
export const DEFAULT_CAPS: Caps = {
  a11y: true,
  capture: true,
  shizuku: true,
  wireless: true,
  root: true,
  hid: true,
};

/** 读屏优先级：持续录屏（一次授权常驻）优先，其次控制后端截图 */
export const READ_PRIORITY: DemoCap[] = ['capture', 'a11y', 'shizuku', 'wireless', 'root'];

/** 操控优先级（演示预设） */
export const OPERATE_PRIORITY: DemoCap[] = ['a11y', 'shizuku', 'wireless', 'root', 'hid'];

export const ROLE_ORDER: RoleKey[] = ['read', 'operate'];

/** 每个后端能提供哪些能力类别（用于侧栏的能力标签与说明） */
export const CAP_PROVIDES: Record<DemoCap, RoleKey[]> = {
  a11y: ['read', 'operate'],
  capture: ['read'],
  shizuku: ['read', 'operate'],
  wireless: ['read', 'operate'],
  root: ['read', 'operate'],
  hid: ['operate'],
};

export function resolveRoles(caps: Caps): RoleProviders {
  const read = READ_PRIORITY.find((cap) => caps[cap]) ?? null;
  const operate = OPERATE_PRIORITY.find((cap) => caps[cap]) ?? null;
  return { read, operate };
}

export function resolveNeed(caps: Caps, needs: readonly NeedKey[]): Resolution {
  const roles = resolveRoles(caps);
  for (const need of needs) {
    if (need === 'read' && !roles.read) {
      return { ok: false, block: 'readNone', fix: [...READ_PRIORITY] };
    }
    if (need === 'operate' && !roles.operate) {
      return { ok: false, block: 'operateNone', fix: [...OPERATE_PRIORITY] };
    }
  }
  return { ok: true };
}

/** 某个开关当前正在为哪些能力提供后端（用于侧栏「正在提供」标签） */
export function rolesForCap(cap: DemoCap, roles: RoleProviders): RoleKey[] {
  return ROLE_ORDER.filter((role) => roles[role] === cap);
}
