import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Pause, Play, ChevronRight } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { useLocation } from 'react-router-dom';
import { usePublicNews } from '../../hooks/usePublicNews';

export const BreakingTicker: React.FC = () => {
  const { articles, language }=useNews();
  const {pathname}=useLocation();
  const feed=usePublicNews({section:'breaking',limit:5},pathname!=='/');
  const [paused,setPaused]=useState(false);
  const stories=(pathname==='/'?articles:feed.articles).filter(a=>a.isBreaking || a.isFlash);
  if(!stories.length) return null;
  return <div className="bg-[#8B0000] text-white text-xs flex items-center border-y border-[#7a0000]">
    <div className="bg-[#5a0000] px-3 py-2 font-black flex items-center gap-1.5 shrink-0 z-10"><Flame className="w-4 h-4 text-amber-300"/> ब्रेकिंग न्यूज़</div>
    <div className="overflow-hidden whitespace-nowrap flex-1 py-2" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}>
      <div className={paused?'inline-block':'inline-block animate-ticker'}>
        {[...stories,...stories].map((a,i)=><Link key={a.id+'-'+i} to={`/article/${a.id}`} className="inline-flex items-center gap-2 mx-6 hover:text-amber-200">
          {a.isFlash && <span className="text-amber-300 font-bold">FLASH</span>}{language==='hi'?a.hindiTitle||a.title:a.title}<ChevronRight className="w-3 h-3"/>
        </Link>)}
      </div>
    </div>
    <button aria-label={paused?'चलाएँ':'रोकें'} onClick={()=>setPaused(!paused)} className="px-3 py-2 bg-[#5a0000]">{paused?<Play className="w-4 h-4"/>:<Pause className="w-4 h-4"/>}</button>
  </div>;
};
