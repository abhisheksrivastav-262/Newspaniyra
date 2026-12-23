import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePublicNews } from '../hooks/usePublicNews';
import { NewsError, NewsSkeleton, NewsEmpty } from '../components/news/NewsLoading';
import { useLocations } from '../hooks/useLocations';
import { ArticleGrid } from '../components/news/ArticleGrid';
import { newestFirst } from '../lib/newsSections';

export const CityPage: React.FC = () => {
  const { stateId, cityName } = useParams();
  const feed=usePublicNews({section:"latest",state:stateId,city:cityName,limit:16},!!cityName);
  const locations=useLocations();
  const state=locations.find(l=>l.type==='state' && (l.slug===stateId || l.id===stateId));
  const city=locations.find(l=>l.type==='city' && (l.slug===cityName || l.id===cityName));
  return <div className="max-w-7xl mx-auto px-4 py-6">
    <header className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b-2 border-red-900">
      <h1 className="font-devanagari text-3xl font-black">{city ? city.name_hi || city.name : 'शहर'} की खबरें</h1>
      {state && <Link to={`/state/${state.slug}`} className="text-sm font-bold text-red-800">{state.name_hi || state.name}</Link>}
    </header>
    {feed.loading ? <NewsSkeleton/> : <>
      {feed.error && <NewsError retry={feed.retry}/>}
      {feed.articles.length ? <ArticleGrid articles={feed.articles} pageSize={16} resetKey={stateId}
        onLoadMore={feed.loadMore} hasMore={feed.hasMore} moreLoading={feed.moreLoading}/> :
        !feed.error && <NewsEmpty/>}
    </>}
  </div>;
};
