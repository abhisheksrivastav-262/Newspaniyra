import React from 'react';
import { Link } from 'react-router-dom';
import { usePublicNews } from '../hooks/usePublicNews';
import { NewsError, NewsSkeleton } from '../components/news/NewsLoading';
export function PhotosPage() {
  const feed=usePublicNews({section:'photos',limit:16});
  const articles=feed.articles;
  const rows=articles.filter(a=>a.additionalImages?.length);
  return <div className="max-w-6xl mx-auto p-4"><h1 className="text-2xl font-black mb-4">फोटो गैलरी</h1>
    {feed.loading && <NewsSkeleton/>}{feed.error && <NewsError retry={feed.retry}/>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{rows.map(a=><Link key={a.id} to={`/article/${a.id}`} className="bg-white border rounded-xl overflow-hidden">
      <img loading="lazy" onError={e=>{e.currentTarget.style.display='none';}} src={a.additionalImages![0]} alt="" className="aspect-video w-full object-cover"/><p className="p-4 font-bold">{a.hindiTitle||a.title}</p>
    </Link>)}</div>{!rows.length && <p>अभी कोई फोटो गैलरी उपलब्ध नहीं है।</p>}{feed.hasMore && <button onClick={feed.loadMore} disabled={feed.moreLoading} className="mt-4 rounded-full bg-red-900 text-white px-4 py-2">और खबरें देखें</button>}</div>;
}
