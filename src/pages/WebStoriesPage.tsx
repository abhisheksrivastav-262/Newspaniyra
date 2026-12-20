import React from 'react';
import { useNews } from '../context/NewsContext';
import { StoryCard } from '../components/news/StoryCard';
export function WebStoriesPage() {
  const {articles}=useNews();
  return <div className="max-w-6xl mx-auto p-4"><h1 className="text-2xl font-black mb-4">वेब स्टोरीज़</h1>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{articles.filter(a=>a.isFeatured || a.isLeadHero).map(a=><StoryCard key={a.id} article={a}/>)}</div>
  </div>;
}
