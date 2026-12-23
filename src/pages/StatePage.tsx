import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePublicNews } from '../hooks/usePublicNews';
import { NewsError, NewsSkeleton, NewsEmpty } from '../components/news/NewsLoading';
import { useLocations } from '../hooks/useLocations';
import { ArticleGrid } from '../components/news/ArticleGrid';
import { newestFirst } from '../lib/newsSections';

export const StatePage: React.FC = () => {
  const { stateId } = useParams();
  const feed=usePublicNews({section:"latest",state:stateId,limit:16},!!stateId);
  const locations = useLocations();
  const states = locations.filter(l=>l.type==='state');
  const state = states.find(l=>l.slug===stateId || l.id===stateId);

  const ids = new Set(state ? [state.id] : []);
  for (let changed=true; changed;) {
    changed=false;
    for (const l of locations) if(l.parent_id && ids.has(l.parent_id) && !ids.has(l.id)) { ids.add(l.id); changed=true; }
  }
  const cities=locations.filter(l=>l.type==='city' && !!l.parent_id && ids.has(l.parent_id));
  return <div className="max-w-7xl mx-auto px-4 py-6">
    <header className="bg-slate-900 text-white rounded-xl p-6 mb-6">
      <h1 className="font-devanagari text-3xl font-black">{state?.name_hi || state?.name || stateId?.replace(/-/g,' ')} की खबरें</h1>
      <div className="flex gap-2 overflow-x-auto mt-4">
        {cities.map(c=><Link key={c.id} to={`/city/${state.slug}/${c.slug}`} className="whitespace-nowrap text-xs border border-slate-600 rounded px-3 py-1.5">{c.name_hi || c.name}</Link>)}
      </div>
    </header>
    {feed.loading ? <NewsSkeleton/> : <>
      {feed.error && <NewsError retry={feed.retry}/>}
      {feed.articles.length ? <ArticleGrid articles={feed.articles} pageSize={16} resetKey={stateId}
        onLoadMore={feed.loadMore} hasMore={feed.hasMore} moreLoading={feed.moreLoading}/> :
        !feed.error && <NewsEmpty/>}
    </>}
  </div>;
};
