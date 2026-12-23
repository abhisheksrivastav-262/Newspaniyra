import React from 'react';
import { usePublicNews } from '../hooks/usePublicNews';
import { NewsError, NewsSkeleton } from '../components/news/NewsLoading';
import { StoryCard } from '../components/news/StoryCard';
export function WebStoriesPage() {
  const feed=usePublicNews({section:'webstories',limit:16});
  const articles=feed.articles;
  return <div className="max-w-6xl mx-auto p-4"><h1 className="text-2xl font-black mb-4">वेब स्टोरीज़</h1>
    {feed.loading && <NewsSkeleton/>}{feed.error && <NewsError retry={feed.retry}/>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{articles.filter(a=>a.isFeatured || a.isLeadHero).map(a=><StoryCard key={a.id} article={a}/>)}</div>
  </div>;
}
