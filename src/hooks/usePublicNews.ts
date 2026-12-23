import { useCallback, useEffect, useRef, useState } from 'react';
import type { Article } from '../types';
import { clearPublicNewsCache, fetchPublicNews, type NewsQuery } from '../services/publicNews';

export function usePublicNews(query:NewsQuery, enabled=true) {
  const key=JSON.stringify(query);
  const [articles,setArticles]=useState<Article[]>([]);
  const [loading,setLoading]=useState(enabled);
  const [error,setError]=useState(false);
  const [hasMore,setHasMore]=useState(false);
  const [nextOffset,setNextOffset]=useState(0);
  const [moreLoading,setMoreLoading]=useState(false);
  const sequence=useRef(0);
  const currentKey=useRef(key);
  currentKey.current=key;
  const refresh=useCallback(async (quiet=false)=>{
    if(!enabled) return;
    const seq=++sequence.current;
    if(!quiet) {setLoading(true);setError(false);setArticles([]);setHasMore(false);}
    try {
      const result=await fetchPublicNews(JSON.parse(key));
      if(seq!==sequence.current || currentKey.current!==key) return;
      setArticles(result.articles);setHasMore(result.hasMore);setNextOffset(result.nextOffset);setError(false);
    } catch {
      if(seq!==sequence.current || currentKey.current!==key) return;
      setError(true);
      if(quiet) {setArticles([]);setHasMore(false);}
    } finally { if(seq===sequence.current) {setLoading(false);setMoreLoading(false);} }
  },[key,enabled]);
  useEffect(()=>{
    if(!enabled) {setLoading(false);setArticles([]);setError(false);setHasMore(false);return;}
    void refresh();
    const update=()=>{void refresh(true);};
    const interval=window.setInterval(update,30000);
    window.addEventListener('news-updated',update);
    window.addEventListener('storage',update);
    window.addEventListener('focus',update);
    return ()=>{sequence.current++;window.clearInterval(interval);
      window.removeEventListener('news-updated',update);window.removeEventListener('storage',update);window.removeEventListener('focus',update);};
  },[refresh,enabled]);
  const loadMore=async()=>{
    if(moreLoading || !hasMore) return;
    const seq=sequence.current;
    setMoreLoading(true);
    try {
      const result=await fetchPublicNews({...JSON.parse(key),offset:nextOffset});
      if(seq!==sequence.current || currentKey.current!==key) return;
      setArticles(old=>[...old,...result.articles.filter(a=>!old.some(b=>a.id===b.id))]);
      setHasMore(result.hasMore);setNextOffset(result.nextOffset);setError(false);
    } catch { if(seq===sequence.current) setError(true); }
    finally { if(seq===sequence.current) setMoreLoading(false); }
  };
  return {articles,loading,error,hasMore,moreLoading,loadMore,retry:()=>{clearPublicNewsCache();void refresh();}};
}
