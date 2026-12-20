import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { articlesService, DbArticle, NewsFilters } from '../../services/articles';

const cards:{label:string; filter:NewsFilters; url:string}[]=[
  {label:'कुल खबरें',filter:{},url:'/admin/articles'},
  {label:'प्रकाशित',filter:{status:'published'},url:'/admin/articles?status=published'},
  {label:'ड्राफ्ट',filter:{status:'draft'},url:'/admin/articles?status=draft'},
  {label:'ब्रेकिंग',filter:{flag:'is_breaking'},url:'/admin/articles?flag=is_breaking'},
  {label:'फ्लैश',filter:{flag:'is_flash'},url:'/admin/articles?flag=is_flash'},
  {label:'फीचर्ड',filter:{flag:'is_featured'},url:'/admin/articles?flag=is_featured'},
  {label:'ट्रेंडिंग',filter:{flag:'is_trending'},url:'/admin/articles?flag=is_trending'},
  {label:'आज की खबरें',filter:{status:'published'},url:'/admin/articles?status=published'},
  {label:'ट्रैश',filter:{trash:true},url:'/admin/articles?trash=1'}
];
export function Dashboard() {
  const [counts,setCounts]=useState<(number|null)[]>([]);
  const [views,setViews]=useState<number|null>(null);
  const [recent,setRecent]=useState<DbArticle[]>([]);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const part=(type:string)=>today.find(p=>p.type===type)?.value;
    const date=[part('year'),part('month'),part('day')].join('-');
    Promise.all(cards.map(c=>articlesService.managementPage(c.label==='आज की खबरें'?{...c.filter,from:date,to:date}:c.filter,1,1)))
      .then(results=>{if(active) setCounts(results.map(r=>r.count));})
      .catch(e=>{if(active) setError(e.message || 'आँकड़े उपलब्ध नहीं हैं');});
    articlesService.list({order:'updated_at'}).then(r=>{
      if(active) {setRecent(r.data.slice(0,6)); setViews(r.data.reduce((sum,a)=>sum+(a.views_count||0),0));}
    }).catch(e=>{if(active) setError(e.message || 'आँकड़े उपलब्ध नहीं हैं');});
    return ()=>{active=false;};
  },[]);
  const now=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'});
  return <div className="space-y-6">
    <div className="flex justify-between items-center gap-3"><h1 className="text-2xl font-black font-devanagari">न्यूज़रूम डैशबोर्ड</h1>
      <Link to="/admin/articles/new" className="bg-red-900 text-white rounded-xl px-4 py-2 text-sm font-bold">नई खबर</Link></div>
    {error && <p role="alert" className="text-red-800">{error}</p>}
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
      {cards.map((c,i)=><Link key={c.label} to={c.label==='आज की खबरें'?`/admin/articles?status=published&from=${now}&to=${now}`:c.url}
        className="bg-white border border-red-100 hover:border-red-800 rounded-2xl p-4 shadow-sm">
        <p className="text-2xl font-black text-red-900">{counts[i]?.toLocaleString('hi-IN') ?? '—'}</p>
        <p className="text-sm font-bold font-devanagari mt-2">{c.label}</p>
      </Link>)}
      <Link to="/admin/articles" className="bg-white border border-red-100 rounded-2xl p-4"><p className="text-2xl font-black text-red-900">{views?.toLocaleString('hi-IN') ?? '—'}</p><p className="text-sm font-bold mt-2">कुल व्यूज</p></Link>
    </div>
    <section className="bg-white border rounded-2xl p-5 space-y-3">
      <div className="flex justify-between"><h2 className="font-black">हाल में अपडेट</h2><Link to="/admin/articles" className="text-red-800 text-sm underline">सभी खबरें</Link></div>
      {recent.map(a=><Link key={a.id} to={`/admin/articles/${a.id}/edit`} className="block p-3 border rounded-xl text-sm font-bold">{a.title_hi||a.title} <span className="text-xs text-slate-500">· {a.status}</span></Link>)}
    </section>
  </div>;
}
