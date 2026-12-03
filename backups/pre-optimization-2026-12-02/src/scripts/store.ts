// 浏览器本地存储工具（收藏、对比、阅读记录、主题）。不上传任何数据。
export const KEYS = {
  theme: 'v2j-theme',
  favs: 'v2j-favs',
  compare: 'v2j-compare',
  history: 'v2j-history',
  compareHistory: 'v2j-compare-history',
} as const;

export interface Fav { id: string; title: string; url: string; type: string; at: number }

export function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 隐私模式下忽略 */ }
}
export function toast(msg: string) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  window.setTimeout(() => el.classList.remove('show'), 1800);
}
