import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useNews } from '../context/NewsContext';
import { StoryCard } from '../components/news/StoryCard';
import { ArticleGrid } from '../components/news/ArticleGrid';
import { AdvertisementSlot } from '../components/common/AdvertisementSlot';
import { usePublicNews } from '../hooks/usePublicNews';
import { NewsError, NewsSkeleton, NewsEmpty } from '../components/news/NewsLoading';
import { newestFirst } from '../lib/newsSections';
import type { Article } from '../types';

const sections=[
  {key:'breaking',title:'ब्रेकिंग न्यूज़',url:'/breaking',limit:4},
  {key:'featured',title:'चुनिंदा खबरें',url:'/featured',limit:4},
  {key:'pradesh',title:'प्रदेश',url:'/pradesh',limit:8},
  {key:'local',title:'स्थानीय खबरें',url:'/local',limit:8},
  {key:'sports',title:'खेल',url:'/sports',limit:6},
  {key:'entertainment',title:'मनोरंजन',url:'/entertainment',limit:6},
  {key:'religion',title:'धर्म',url:'/dharm',limit:6}
];

function NewsSection({title,url,articles,loadMore=false,onLoadMore,hasMore,moreLoading}: {title:string;url:string;articles:Article[];loadMore?:boolean;onLoadMore?:()=>void;hasMore?:boolean;moreLoading?:boolean}) {
  if (!articles.length) return null;
  return <section className="my-8">
    <div className="flex items-center justify-between gap-3 border-b-2 border-[#8B0000] pb-2 mb-4">
      <h2 className="font-devanagari text-xl sm:text-2xl font-black">{title}</h2>
      <Link to={url} className="shrink-0 flex items-center text-xs sm:text-sm font-bold text-[#8B0000] dark:text-red-400">और खबरें देखें <ChevronRight className="w-4 h-4"/></Link>
    </div>
    <ArticleGrid articles={articles} pageSize={loadMore ? 12 : articles.length} onLoadMore={onLoadMore} hasMore={hasMore} moreLoading={moreLoading}/>
  </section>;
}

function FeaturedSlider({articles}: {articles:Article[]}) {
  const [index,setIndex]=useState(0);
  useEffect(()=>setIndex(0),[articles.length]);
  if (!articles.length) return null;
  const current=Math.min(index,articles.length-1);
  return <section className="my-8">
    <div className="flex items-center justify-between gap-3 border-b-2 border-[#8B0000] pb-2 mb-4">
      <h2 className="font-devanagari text-xl sm:text-2xl font-black">चुनिंदा खबरें</h2>
      <div className="flex items-center gap-2">
        <Link to="/featured" className="text-xs sm:text-sm font-bold text-[#8B0000] dark:text-red-400">और खबरें देखें</Link>
        {articles.length>1 && <>
          <button type="button" aria-label="पिछली खबर" onClick={()=>setIndex((current+articles.length-1)%articles.length)} className="rounded-full border p-2"><ChevronLeft size={18}/></button>
          <button type="button" aria-label="अगली खबर" onClick={()=>setIndex((current+1)%articles.length)} className="rounded-full border p-2"><ChevronRight size={18}/></button>
        </>}
      </div>
    </div>
    <StoryCard article={articles[current]} variant="lead"/>
  </section>;
}

function DeferredSection({section}: {section:typeof sections[number]}) {
  const ref=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    if(visible) return;
    if(!('IntersectionObserver' in window)) {setVisible(true);return;}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)) {setVisible(true);observer.disconnect();}
    },{rootMargin:'150px'});
    if(ref.current) observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[visible]);
  const feed=usePublicNews({section:section.key,limit:Math.min(section.limit,20)},visible);
  return <div ref={ref}>
    {!visible && <div aria-hidden="true" className="my-8 h-40 rounded-xl bg-slate-100/60 dark:bg-slate-900/60"/>}
    {visible && feed.loading && <div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800 my-4"/>}
    {visible && feed.error && <NewsError retry={feed.retry}/>}
    {visible && !feed.error && !feed.loading && (section.key==='featured'
      ? <FeaturedSlider articles={feed.articles}/>
      : <NewsSection title={section.title} url={section.url} articles={feed.articles}/>)}
  </div>;
}

export const HomePage: React.FC = () => {
  const {articles,articlesLoading,newsError,retryNews,hasMoreNews,loadMoreNews,moreNewsLoading}=useNews();
  const sorted=[...articles].sort(newestFirst);
  const lead=sorted.find(a=>a.isLeadHero) || sorted[0];
  const latestFeed=sorted.filter(a=>a.id!==lead?.id);
  return <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4">
    {articlesLoading && <NewsSkeleton/>}
    {newsError && <NewsError retry={retryNews}/>}
    {lead && <section>
      <div className="flex items-center justify-between border-b-2 border-[#8B0000] mb-4 pb-2">
        <h1 className="font-devanagari text-xl sm:text-3xl font-black">मुख्य खबर</h1>
      </div>
      <StoryCard article={lead} variant="lead" priority/>
    </section>}
    {!articlesLoading && !newsError && !lead && <NewsEmpty home/>}
    <NewsSection title="ताज़ा खबरें" url="/latest" articles={latestFeed} loadMore
      onLoadMore={loadMoreNews} hasMore={hasMoreNews} moreLoading={moreNewsLoading}/>
    <AdvertisementSlot type="billboard"/>
    {articles.length>0 && sections.map(section=><DeferredSection key={section.key} section={section}/>)}
  </div>;
};
