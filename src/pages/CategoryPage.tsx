import React, { useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { usePublicNews } from '../hooks/usePublicNews';
import { NewsError, NewsSkeleton, NewsEmpty } from '../components/news/NewsLoading';
import { ArticleGrid } from '../components/news/ArticleGrid';

const labels: Record<string,string> = {
  latest:'ताज़ा खबरें', breaking:'ब्रेकिंग न्यूज़', featured:'चुनिंदा खबरें', local:'स्थानीय खबरें',
  pradesh:'प्रदेश', sports:'खेल', entertainment:'मनोरंजन', religion:'धर्म', search:'खोज परिणाम'
};
export const CategoryPage: React.FC<{defaultCategory?:string}> = ({defaultCategory}) => {
  const {categorySlug}=useParams();
  const {pathname}=useLocation();
  const [params]=useSearchParams();
  const [sort,setSort]=useState<'latest'|'popular'>('latest');
  const section=defaultCategory || categorySlug || pathname.replace(/^\//,'');
  const q=(params.get('q') || '').trim().toLowerCase();
  const city=(params.get('city') || '').toLowerCase();
  const feed=usePublicNews({section, q:section==='search'?q:undefined, city:city || undefined,sort,limit:16},section!=='search' || !!q);
  return <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-8">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#8B0000] pb-4 mb-5">
      <h1 className="font-devanagari text-2xl sm:text-3xl font-black">{labels[section] || section.replace(/[-_]+/g,' ')}{section==='search' && q ? ' · '+q : ''}</h1>
      <div className="flex gap-2 text-sm">
        {(['latest','popular'] as const).map(s=><button key={s} type="button" onClick={()=>setSort(s)}
          className={'rounded-full px-4 py-1.5 font-bold '+(sort===s?'bg-[#8B0000] text-white':'border')}>{s==='latest'?'ताज़ा':'लोकप्रिय'}</button>)}
      </div>
    </header>
    {feed.loading ? <NewsSkeleton/> : <>
      {feed.error && <NewsError retry={feed.retry}/>}
      {feed.articles.length ? <ArticleGrid articles={feed.articles} pageSize={16} resetKey={section+'|'+q+'|'+city+'|'+sort}
        onLoadMore={feed.loadMore} hasMore={feed.hasMore} moreLoading={feed.moreLoading}/> :
        !feed.error && <NewsEmpty search={section==='search'}/>}
    </>}
  </div>;
};
