import type { MarkdownInstance } from 'astro';

export interface Faq { q: string; a: string }
export interface Ref { title: string; url: string; note?: string }

export interface ArticleFm {
  title: string; description: string; h1: string; slug: string; num: number; group: 'A' | 'B' | 'C' | 'D';
  published: string; updated: string; relatedBrands?: string[]; relatedLinks?: string[];
  keywords?: string[]; sources?: Ref[]; faq?: Faq[];
}
export interface DocFm {
  title: string; description: string; h1: string; path: string; section: string; order: number; navLabel: string;
  checkedDate: string; updated: string; primaryKeyword?: string; secondaryKeywords?: string[]; intent?: string;
  keywords?: string[]; references?: Ref[]; faq?: Faq[];
}

type Md<T> = MarkdownInstance<T & Record<string, unknown>>;

const articleMods = import.meta.glob<Md<ArticleFm>>('../content/articles/*.md', { eager: true });
const docMods = import.meta.glob<Md<DocFm>>('../content/docs/**/*.md', { eager: true });

function fileSlug(p: string) {
  return p.split('/').pop()!.replace(/\.md$/, '');
}

export const GROUPS: Record<string, string> = {
  A: 'V2Ray核心专题', B: '品牌专题', C: '客户端与兼容性', D: '网络知识与消费研究',
};

export const articles = Object.entries(articleMods)
  .map(([p, m]) => ({ ...m, slug: fileSlug(p) }))
  .sort((a, b) => (a.frontmatter.num ?? 99) - (b.frontmatter.num ?? 99));

/** 知识类页面（百科、下载、教程、排障、对比等），URL 由 frontmatter.path 决定 */
export const docs = Object.entries(docMods)
  .map(([file, m]) => ({ ...m, file }))
  .filter((d) => typeof d.frontmatter.path === 'string')
  .sort((a, b) => (a.frontmatter.order ?? 99) - (b.frontmatter.order ?? 99));

export const docByPath = (p: string) => docs.find((d) => d.frontmatter.path === p);
export const docsIn = (section: string) => docs.filter((d) => d.frontmatter.section === section);

/** 分组元数据：名称与总览页 */
export const SECTIONS: Record<string, { name: string; href: string | null }> = {
  v2ray: { name: 'V2Ray百科', href: '/v2ray/' },
  protocols: { name: '协议百科', href: '/protocols/' },
  compare: { name: '技术对比', href: '/protocols/' },
  clients: { name: '客户端中心', href: '/clients/' },
  download: { name: '下载中心', href: '/download/' },
  compatibility: { name: '兼容性中心', href: '/compatibility/' },
  guides: { name: '使用指南', href: '/guides/' },
  troubleshooting: { name: '故障排查', href: '/troubleshooting/' },
  security: { name: '安全与隐私', href: '/security/' },
  subscription: { name: '订阅知识', href: '/subscription/' },
  misc: { name: 'V2Ray百科', href: '/v2ray/' },
};

export function readingChars(raw: string) {
  return raw.replace(/[`#*>\-|[\]()]/g, '').replace(/\s/g, '').length;
}
