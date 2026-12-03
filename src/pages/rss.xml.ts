import type { APIRoute } from 'astro';
import { articles, docs } from '../utils/content';
import { SITE, abs } from '../utils/site';

const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc822 = (d: string) => new Date(`${d}T08:00:00+08:00`).toUTCString();

export const GET: APIRoute = () => {
  const entries = [
    ...articles.map((a) => ({ t: a.frontmatter.h1, u: `/articles/${a.slug}/`, d: a.frontmatter.description, date: a.frontmatter.updated })),
    ...docs.map((d) => ({ t: d.frontmatter.h1, u: d.frontmatter.path, d: d.frontmatter.description, date: d.frontmatter.updated })),
  ].sort((a, b) => b.date.localeCompare(a.date) || a.u.localeCompare(b.u)).slice(0, 50);
  const items = entries.map((a) => `    <item>
      <title>${x(a.t)}</title>
      <link>${abs(a.u)}</link>
      <guid isPermaLink="true">${abs(a.u)}</guid>
      <description>${x(a.d)}</description>
      <pubDate>${rfc822(a.date)}</pubDate>
    </item>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${x(SITE.name)}</title>
    <link>${SITE.url}/</link>
    <description>V2Ray网络协议知识、客户端兼容性与机场选购原创文章</description>
    <language>zh-CN</language>
    <atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml" />
    <lastBuildDate>${rfc822(SITE.contentDate)}</lastBuildDate>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
