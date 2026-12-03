// 全站交互：主题切换、移动菜单、全站搜索、优惠码复制、收藏、对比栏、阅读记录。
// 所有个人数据只保存在浏览器 localStorage，不上传服务器。
import { KEYS, read, write, toast, type Fav } from './store';
import { searchDocs, type Doc } from './search';

/* ---------- 主题 ---------- */
document.getElementById('theme-toggle')?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(KEYS.theme, next); } catch { /* ignore */ }
  toast(next === 'light' ? '已切换为浅色模式' : '已切换为暗色模式');
});

/* ---------- 移动菜单 ---------- */
const menuBtn = document.getElementById('menu-toggle');
const nav = document.getElementById('main-nav');
menuBtn?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
});

/* ---------- 复制优惠码 ---------- */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
document.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-copy]');
  if (!btn) return;
  const code = btn.dataset.copy!;
  const ok = await copyText(code);
  toast(ok ? `已复制优惠码 ${code}` : `复制失败，请手动复制：${code}`);
  if (ok) {
    const old = btn.textContent;
    btn.textContent = '已复制';
    window.setTimeout(() => { btn.textContent = old; }, 1500);
  }
});

/* ---------- 收藏 ---------- */
function favs() { return read<Fav[]>(KEYS.favs, []); }
function refreshFavUi() {
  const list = favs();
  const c = document.getElementById('fav-count');
  if (c) c.textContent = String(list.length);
  document.querySelectorAll<HTMLElement>('[data-fav]').forEach((b) => {
    const on = list.some((f) => f.id === b.dataset.fav);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '★ 已收藏' : '☆ 收藏';
  });
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fav]');
  if (!b) return;
  const id = b.dataset.fav!;
  let list = favs();
  if (list.some((f) => f.id === id)) {
    list = list.filter((f) => f.id !== id);
    toast('已取消收藏');
  } else {
    list.unshift({ id, title: b.dataset.favTitle ?? document.title, url: b.dataset.favUrl ?? location.pathname, type: id.split(':')[0], at: Date.now() });
    toast('已加入收藏（保存在本机浏览器）');
  }
  write(KEYS.favs, list.slice(0, 200));
  refreshFavUi();
});

/* ---------- 对比栏 ---------- */
const MAX_COMPARE = 4;
function compareList() { return read<string[]>(KEYS.compare, []); }
function refreshCompareUi() {
  const list = compareList();
  document.querySelectorAll<HTMLElement>('[data-compare]').forEach((b) => {
    const on = list.includes(b.dataset.compare!);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '✓ 已加入对比' : '加入对比';
  });
  const tray = document.getElementById('compare-tray');
  const text = document.getElementById('compare-tray-text');
  const go = document.getElementById('compare-tray-go') as HTMLAnchorElement | null;
  const onComparePage = location.pathname.startsWith('/compare/');
  if (tray && text && go) {
    tray.classList.toggle('show', list.length > 0 && !onComparePage);
    text.textContent = `已选 ${list.length}/${MAX_COMPARE} 家`;
    go.href = `/compare/?b=${list.join(',')}`;
  }
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-compare]');
  if (!b) return;
  const slug = b.dataset.compare!;
  let list = compareList();
  if (list.includes(slug)) list = list.filter((s) => s !== slug);
  else if (list.length >= MAX_COMPARE) { toast(`最多同时对比 ${MAX_COMPARE} 家`); return; }
  else list.push(slug);
  write(KEYS.compare, list);
  refreshCompareUi();
  window.dispatchEvent(new CustomEvent('compare-change'));
});
document.getElementById('compare-tray-clear')?.addEventListener('click', () => {
  write(KEYS.compare, []);
  refreshCompareUi();
  window.dispatchEvent(new CustomEvent('compare-change'));
});

/* ---------- 阅读记录（仅品牌页与内容页） ---------- */
if (/^\/(brands|articles|protocols|clients|guides)\/[^/]+\/$/.test(location.pathname)) {
  const h = read<{ url: string; title: string; at: number }[]>(KEYS.history, []).filter((x) => x.url !== location.pathname);
  h.unshift({ url: location.pathname, title: document.querySelector('h1')?.textContent?.trim() ?? document.title, at: Date.now() });
  write(KEYS.history, h.slice(0, 50));
}

/* ---------- 全站搜索 ---------- */
let index: Doc[] | null = null;
const dlg = document.getElementById('search-dialog') as HTMLDialogElement | null;
const input = document.getElementById('search-input') as HTMLInputElement | null;
const out = document.getElementById('search-results');

async function loadIndex() {
  if (index) return index;
  const res = await fetch('/search-index.json');
  index = (await res.json()) as Doc[];
  return index;
}
function esc(s: string) {
  return s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}
async function runSearch() {
  if (!input || !out) return;
  const docs = await loadIndex();
  const q = input.value.trim();
  const hits = searchDocs(docs, q);
  out.innerHTML = q
    ? hits.length
      ? hits.map((d) => `<li><a href="${d.u}">${esc(d.t)}<small>${esc(d.c)} · ${d.u}</small></a></li>`).join('')
      : `<li class="muted" style="padding:12px">没有找到“${esc(q)}”相关内容。可尝试品牌名、VMess、VLESS、v2rayN 等关键词。</li>`
    : '<li class="muted" style="padding:12px">输入品牌、别名、协议、客户端或套餐名称开始搜索。</li>';
}
function openSearch() {
  if (!dlg) return;
  dlg.showModal();
  input?.focus();
  void runSearch();
}
document.getElementById('search-open')?.addEventListener('click', openSearch);
document.getElementById('search-close')?.addEventListener('click', () => dlg?.close());
input?.addEventListener('input', () => void runSearch());
// type=search 输入框里按 Esc 默认只清空文字；这里让 Esc 直接关闭对话框
input?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); dlg?.close(); }
});
document.addEventListener('keydown', (e) => {
  const tag = (e.target as HTMLElement).tagName;
  if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
    e.preventDefault();
    openSearch();
  }
});
document.querySelectorAll<HTMLElement>('[data-open-search]').forEach((el) => el.addEventListener('click', openSearch));

refreshFavUi();
refreshCompareUi();
