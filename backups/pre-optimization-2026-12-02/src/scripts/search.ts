// 全站搜索的纯函数部分（可单元测试）。
export interface Doc { t: string; u: string; k: string; c: string }

export function searchDocs(docs: Doc[], q: string): Doc[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return docs
    .map((d) => {
      const hay = `${d.t} ${d.k}`.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (!hay.includes(t)) return { d, score: -1 };
        score += d.t.toLowerCase().includes(t) ? 3 : 1;
      }
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map((x) => x.d);
}
