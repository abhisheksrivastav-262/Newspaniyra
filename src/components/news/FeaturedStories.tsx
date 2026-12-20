import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { StoryCard } from './StoryCard';

export function FeaturedStories() {
  const {articles}=useNews();
  const rail=useRef<HTMLDivElement>(null);
  const stories=articles.filter(a=>a.isFeatured);
  if(!stories.length) return null;
  return <section className="my-8 border rounded-xl bg-white dark:bg-slate-900 p-4">
    <div className="flex items-center justify-between mb-4"><h2 className="font-devanagari text-xl font-black">फीचर्ड खबरें</h2>
      <div className="flex gap-2">{[-1,1].map(d=><button key={d} aria-label={d<0?'पिछली खबरें':'अगली खबरें'} onClick={()=>rail.current?.scrollBy({left:d*320,behavior:'smooth'})} className="border rounded-full p-2">{d<0?<ChevronLeft className="w-4 h-4"/>:<ChevronRight className="w-4 h-4"/>}</button>)}</div>
    </div>
    <div ref={rail} className="flex gap-4 overflow-x-auto snap-x">{stories.map(a=><div key={a.id} className="w-72 shrink-0 snap-start"><StoryCard article={a}/></div>)}</div>
  </section>;
}
