import type { Article } from '../types';

export interface NewsPage {articles:Article[]; hasMore:boolean; nextOffset:number}
export interface NewsQuery {section?:string; q?:string; state?:string; city?:string; author?:string; ids?:string; sort?:string; offset?:number; limit?:number; id?:string}
const cache=new Map<string,{until:number;value:NewsPage}>();
const inflight=new Map<string,Promise<NewsPage>>();
let generation=0;
export function clearPublicNewsCache() { generation++; cache.clear(); inflight.clear(); }
// Invalidate once per event, before individual feed subscribers refresh.
if(typeof window!=='undefined') {
  window.addEventListener('news-updated',clearPublicNewsCache);
  window.addEventListener('focus',clearPublicNewsCache);
  window.addEventListener('storage',e=>{if(e.key==='news-revision' || e.key===null) clearPublicNewsCache();});
}

export function fetchPublicNews(query:NewsQuery={}):Promise<NewsPage> {
  const params=new URLSearchParams();
  for(const [key,value] of Object.entries(query)) if(value!==undefined && value!=='') params.set(key,String(value));
  const key=params.toString();
  const saved=cache.get(key);
  if(saved && saved.until>Date.now()) return Promise.resolve(saved.value);
  const pending=inflight.get(key);
  if(pending) return pending;
  const current=generation;
  const request=(async()=>{
    const controller=new AbortController();
    const timeout=window.setTimeout(()=>controller.abort(),5000);
    try {
      const response=await fetch('/api/news?'+key,{signal:controller.signal,cache:'no-store'});
      if(!response.ok) throw new Error('News unavailable');
      const data=await response.json() as NewsPage;
      if(!Array.isArray(data.articles)) throw new Error('Invalid news response');
      if(current===generation) cache.set(key,{until:Date.now()+5000,value:data});
      return data;
    } finally { window.clearTimeout(timeout); }
  })();
  inflight.set(key,request);
  void request.finally(()=>{if(inflight.get(key)===request) inflight.delete(key);}).catch(()=>{});
  return request;
}
