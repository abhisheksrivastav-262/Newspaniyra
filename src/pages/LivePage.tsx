import React from 'react';
import { Link } from 'react-router-dom';
import { usePublicNews } from '../hooks/usePublicNews';
import { NewsError, NewsSkeleton } from '../components/news/NewsLoading';

export function LivePage() {
  const feed=usePublicNews({section:'breaking',limit:16});
  return <div className="max-w-4xl mx-auto px-4 py-6">
    <header className="bg-red-950 text-white p-6 rounded-xl mb-6"><h1 className="font-devanagari text-3xl font-black">लाइव न्यूज़ डेस्क</h1></header>
    {feed.loading && <NewsSkeleton/>}
    {feed.error && <NewsError retry={feed.retry}/>}
    <div className="space-y-4">{feed.articles.map(a=><article key={a.id} className="bg-white dark:bg-slate-900 border rounded-xl p-5">
      <p className="text-xs text-red-800 font-bold">{new Date(a.publishedAt).toLocaleString('hi-IN',{timeZone:'Asia/Kolkata'})}</p>
      <Link to={`/article/${a.id}`} className="font-devanagari text-xl font-black">{a.hindiTitle||a.title}</Link>
      <p className="text-sm mt-2">{a.subheadline}</p>
    </article>)}</div>
    {!feed.loading && !feed.error && !feed.articles.length && <p>अभी कोई ब्रेकिंग या फ्लैश खबर उपलब्ध नहीं है।</p>}
    {feed.hasMore && <button onClick={feed.loadMore} disabled={feed.moreLoading} className="mt-4 bg-red-900 text-white rounded-full px-4 py-2">और खबरें देखें</button>}
  </div>;
}
