import type { MarkdownInstance } from 'astro';

export interface Faq { q: string; a: string }
export interface Ref { title: string; url: string; note?: string }

export interface ArticleFm {
  title: string; description: string; h1: string; slug: string; num: number; group: 'A' | 'B' | 'C' | 'D';
  published: string; updated: string; relatedBrands?: string[]; relatedLinks?: string[];
  keywords?: string[]; sources?: Ref[]; faq?: Faq[];
}
export interface DocFm {
  title: string; description: string; h1: string; slug: string; order: number; navLabel: string;
  checkedDate: string; updated: string; keywords?: string[]; references?: Ref[]; faq?: Faq[];
}

type Md<T> = MarkdownInstance<T & Record<string, unknown>>;

const articleMods = import.meta.glob<Md<ArticleFm>>('../content/articles/*.md', { eager: true });
const protocolMods = import.meta.glob<Md<DocFm>>('../content/protocols/*.md', { eager: true });
const clientMods = import.meta.glob<Md<DocFm>>('../content/clients/*.md', { eager: true });
const guideMods = import.meta.glob<Md<DocFm>>('../content/guides/*.md', { eager: true });

function fileSlug(p: string) {
  return p.split('/').pop()!.replace(/\.md$/, '');
}

export const GROUPS: Record<string, string> = {
  A: 'V2Ray核心专题', B: '品牌专题', C: '客户端技术专题', D: '网络知识与消费研究',
};

export const articles = Object.entries(articleMods)
  .map(([p, m]) => ({ ...m, slug: fileSlug(p) }))
  .sort((a, b) => (a.frontmatter.num ?? 99) - (b.frontmatter.num ?? 99));

function docs(mods: Record<string, Md<DocFm>>) {
  return Object.entries(mods)
    .map(([p, m]) => ({ ...m, slug: fileSlug(p) }))
    .sort((a, b) => (a.frontmatter.order ?? 99) - (b.frontmatter.order ?? 99));
}
export const protocols = docs(protocolMods);
export const clients = docs(clientMods);
export const guides = docs(guideMods).filter((g) => g.slug !== 'subscriptions');
export const subscriptionsDoc = docs(guideMods).find((g) => g.slug === 'subscriptions');

export function readingChars(raw: string) {
  return raw.replace(/[`#*>\-|[\]()]/g, '').replace(/\s/g, '').length;
}
