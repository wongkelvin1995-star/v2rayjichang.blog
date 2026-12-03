import { defineConfig } from 'astro/config';

// 静态站点生成（SSG）：所有核心正文在构建期输出为 HTML，便于 Bing 抓取。
export default defineConfig({
  site: 'https://v2rayjichang.blog',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed', wrap: true },
  },
});
