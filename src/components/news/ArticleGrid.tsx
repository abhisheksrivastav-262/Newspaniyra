import React, { useEffect, useState } from 'react';
import type { Article } from '../../types';
import { StoryCard } from './StoryCard';

export function ArticleGrid({articles, pageSize=12, resetKey='', onLoadMore, hasMore=false, moreLoading=false}: {articles: Article[]; pageSize?: number; resetKey?: string; onLoadMore?:()=>void; hasMore?:boolean; moreLoading?:boolean}) {
  const [limit,setLimit]=useState(pageSize);
  useEffect(()=>setLimit(pageSize),[pageSize,resetKey]);
  return <>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {articles.slice(0,limit).map(a=><StoryCard key={a.id} article={a}/>)}
    </div>
    {(limit<articles.length || hasMore) && <div className="mt-6 text-center">
      <button type="button" disabled={moreLoading} onClick={()=>{if(limit<articles.length) setLimit(n=>n+pageSize); else if(onLoadMore) {setLimit(n=>n+pageSize);onLoadMore();}}} className="rounded-full bg-[#8B0000] px-6 py-2.5 font-bold text-white hover:bg-red-800">{moreLoading?'लोड हो रहा है…':'और खबरें देखें'}</button>
    </div>}
  </>;
}
