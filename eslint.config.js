// ESLint 扁平配置：检查 TypeScript 与 Node 脚本；.astro 模板由 `astro check` 负责类型检查。
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const nodeGlobals = { process: 'readonly', console: 'readonly', fetch: 'readonly', URL: 'readonly', setTimeout: 'readonly', AbortSignal: 'readonly' };
const browserGlobals = {
  window: 'readonly', document: 'readonly', localStorage: 'readonly', navigator: 'readonly', location: 'readonly',
  history: 'readonly', fetch: 'readonly', URL: 'readonly', URLSearchParams: 'readonly', setTimeout: 'readonly',
  clearTimeout: 'readonly', console: 'readonly', HTMLElement: 'readonly', HTMLInputElement: 'readonly',
  HTMLSelectElement: 'readonly', HTMLDialogElement: 'readonly', HTMLButtonElement: 'readonly', Element: 'readonly',
  Event: 'readonly', KeyboardEvent: 'readonly', CustomEvent: 'readonly', requestAnimationFrame: 'readonly',
};

export default tseslint.config(
  { ignores: ['dist/**', '.astro/**', 'node_modules/**', 'reports/**', 'backups/**', '**/*.astro', '**/*.json'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['scripts/**/*.mjs', '*.config.*', 'tests/**'], languageOptions: { globals: nodeGlobals } },
  { files: ['src/**/*.ts'], languageOptions: { globals: { ...browserGlobals, ...nodeGlobals } } },
  // Playwright 脚本中 page.evaluate 回调在浏览器内执行
  { files: ['scripts/e2e.mjs', 'scripts/perf.mjs'], languageOptions: { globals: { ...browserGlobals, PerformanceObserver: 'readonly', performance: 'readonly' } } },
);
