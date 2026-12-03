/**
 * 课表数据源: 知叙课表只使用导入的外置课表, 不提供教务系统内置课表
 * - 保留原有接口(页面/备份/提醒仍通过它判断数据源), 值恒为 external
 * - 启动时把持久化值统一改写为 external, 兼容旧版本安装过的 builtin 设置
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ScheduleSource = 'builtin' | 'external';

const KEY = 'schedule.source.v1';

let primed = false;
let priming: Promise<void> | null = null;
const subs = new Set<() => void>();

function notify() {
  subs.forEach((cb) => cb());
}

export function getScheduleSource(): ScheduleSource {
  return 'external';
}

export function isExternalSchedule(): boolean {
  return true;
}

/** 旧版本可能存过 builtin: 统一改写成 external, 页面无需再处理内置课表 */
export function primeScheduleSource(): Promise<void> {
  if (primed) return Promise.resolve();
  if (priming) return priming;
  priming = AsyncStorage.getItem(KEY)
    .then((v) => {
      if (v !== 'external') void AsyncStorage.setItem(KEY, 'external').catch(() => {});
    })
    .catch(() => {})
    .finally(() => {
      primed = true;
      priming = null;
      notify();
    });
  return priming;
}

export function setScheduleSource(_v: ScheduleSource): void {
  void AsyncStorage.setItem(KEY, 'external').catch(() => {});
  notify();
}

/** 恢复备份后重新读取持久化值(内存里的旧值会失效) */
export async function reloadScheduleSource(): Promise<void> {
  primed = false;
  await primeScheduleSource();
}

export function subscribeScheduleSource(cb: () => void): () => void {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
}
