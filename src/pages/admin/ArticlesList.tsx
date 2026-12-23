import { editorOptions } from '../../services/editorOptions';
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { articlesService, DbArticle, NewsFilters } from '../../services/articles';
import { locationsService } from '../../services/locations';
import { publicImageUrl } from '../../services/media';
import { NewsImage } from '../../components/news/NewsImage';
import { Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';

const size=20;
export function ArticlesList() {
  const [params,setParams]=useSearchParams();
  const page=Math.max(1,Number(params.get('page')) || 1);
  const filters:NewsFilters={status:params.get('status')||undefined,flag:params.get('flag')||undefined,
    category:params.get('category')||undefined,state:params.get('state')||undefined,district:params.get('district')||undefined,
    author:params.get('author')||undefined,search:params.get('search')||undefined,from:params.get('from')||undefined,
    to:params.get('to')||undefined,trash:params.get('trash')==='1'};
  const [form,setForm]=useState<Record<string,string>>({});
  const [rows,setRows]=useState<DbArticle[]>([]);
  const [count,setCount]=useState(0);
  const [mode,setMode]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [selected,setSelected]=useState<Set<string>>(new Set());
  const [cats,setCats]=useState<any[]>([]);
  const [locations,setLocations]=useState<any[]>([]);
  const [authors,setAuthors]=useState<any[]>([]);
  const [confirmAction,setConfirmAction]=useState<{ids:string[];permanent:boolean}|null>(null);
  const [bulkCategory,setBulkCategory]=useState('');
  const [revision,setRevision]=useState(0);
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    editorOptions().then(r=>{setCats(r.categories);setAuthors(r.authors);}).catch(()=>{});
    locationsService.list().then(setLocations).catch(()=>{});
  },[]);
  useEffect(()=>{
    setForm(Object.fromEntries(params.entries()));
    setSelected(new Set());
    let active=true;
    setLoading(true);
    articlesService.managementPage(filters,page,size).then(r=>{
      if(active) { setRows(r.data); setCount(r.count); setMode(r.mode); setError(''); }
    }).catch(e=>{if(active) setError(e.message || 'खबरें लोड नहीं हो सकीं');})
      .finally(()=>{if(active) setLoading(false);});
    return ()=>{active=false;};
  },[params,revision]);
  const refresh=()=>setRevision(v=>v+1);
  const run=async (fn:()=>Promise<unknown>)=>{
    setBusy(true);
    try { await fn(); setSelected(new Set()); refresh(); setError(''); }
    catch(e:any) { setError(e.message || 'बदलाव सहेजे नहीं जा सके'); }
    finally {setBusy(false);}
  };
  const setField=(key:string,value:string)=>setForm(f=>({...f,[key]:value}));
  const apply=()=>{
    const next=new URLSearchParams();
    Object.entries(form).forEach(([k,v])=>{if(v && k!=='page') next.set(k,v);});
    setParams(next);
  };
  const go=(n:number)=>{const next=new URLSearchParams(params); next.set('page',String(n)); setParams(next);};
  const update=(ids:string[],payload:Partial<DbArticle>)=>run(()=>articlesService.bulkUpdate(ids,payload));
  const confirmDelete=()=>{ if(!confirmAction) return; const {ids,permanent}=confirmAction;
    setConfirmAction(null);
    run(async()=>{for(const id of ids) { if(permanent) await articlesService.remove(id); else await articlesService.trash(id); }});
  };
  const action=async (a:DbArticle,value:string)=>{
    if(!value) return;
    if(value==='trash' || value==='permanent') {setConfirmAction({ids:[a.id],permanent:value==='permanent'}); return;}
    if(value==='restore') {await run(()=>articlesService.restore(a.id)); return;}
    const flags:Record<string,string>={breaking:'is_breaking',flash:'is_flash',featured:'is_featured',trending:'is_trending'};
    if(flags[value]) {await update([a.id],{[flags[value]]:!(a as any)[flags[value]]}); return;}
    if(['published','unpublished','draft'].includes(value)) await update([a.id],{status:value as any,...(value==='published' && !a.published_at ? {published_at:new Date().toISOString()} : {})});
  };
  const selectAll=async()=>{
    setBusy(true);
    try {
      const ids=new Set<string>();
      for(let n=1;;n++) {
        const result=await articlesService.managementPage(filters,n,500);
        result.data.forEach(r=>ids.add(r.id));
        if(ids.size>=result.count || !result.data.length) break;
      }
      setSelected(ids);
    } catch(e:any) {setError(e.message || 'चयन पूरा नहीं हुआ');}
    finally {setBusy(false);}
  };
  const toggle=(id:string)=>setSelected(old=>{const n=new Set(old); n.has(id)?n.delete(id):n.add(id); return n;});
  const location=(id?:string)=>locations.find(l=>l.id===id);
  const pages=Math.max(1,Math.ceil(count/size));
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="font-devanagari text-2xl font-black">समाचार प्रबंधन</h1><p className="text-sm text-slate-500">{count.toLocaleString('hi-IN')} रिकॉर्ड</p></div>
      <Link to="/admin/articles/new" className="inline-flex items-center gap-2 bg-[#8B0000] text-white px-4 py-2 rounded-xl font-bold text-sm"><Plus className="w-4 h-4"/> नई खबर</Link>
    </div>
    <form onSubmit={e=>{e.preventDefault(); apply();}} className="bg-white border rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <label className="text-xs font-bold">खोज
        <input value={form.search||''} onChange={e=>setField('search',e.target.value)} placeholder="शीर्षक, ID, लेखक, स्थान, कीवर्ड" className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"/>
      </label>
      <label className="text-xs font-bold">स्थिति
        <select value={form.status||''} onChange={e=>setField('status',e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2">
          <option value="">सभी</option>{[['published','प्रकाशित'],['draft','ड्राफ्ट'],['unpublished','अप्रकाशित'],['review','समीक्षा'],['scheduled','निर्धारित'],['archived','आर्काइव']].map(([v,n])=><option key={v} value={v}>{n}</option>)}
        </select>
      </label>
      <label className="text-xs font-bold">प्रकार
        <select value={form.flag||''} onChange={e=>setField('flag',e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2">
          <option value="">सभी प्रकार</option>{[['is_breaking','ब्रेकिंग'],['is_flash','फ्लैश'],['is_featured','फीचर्ड'],['is_trending','ट्रेंडिंग']].map(([v,n])=><option key={v} value={v}>{n}</option>)}
        </select>
      </label>
      <label className="text-xs font-bold">श्रेणी
        <select value={form.category||''} onChange={e=>setField('category',e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2"><option value="">सभी श्रेणियाँ</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name_hi||c.name}</option>)}</select>
      </label>
      <label className="text-xs font-bold">राज्य
        <select value={form.state||''} onChange={e=>{setField('state',e.target.value);setField('district','');}} className="mt-1 w-full border rounded-lg px-3 py-2"><option value="">सभी राज्य</option>{locations.filter(l=>l.type==='state').map(l=><option key={l.id} value={l.id}>{l.name_hi||l.name}</option>)}</select>
      </label>
      <label className="text-xs font-bold">ज़िला
        <select value={form.district||''} onChange={e=>setField('district',e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2"><option value="">सभी ज़िले</option>{locations.filter(l=>l.type==='district' && (!form.state || l.parent_id===form.state)).map(l=><option key={l.id} value={l.id}>{l.name_hi||l.name}</option>)}</select>
      </label>
      <label className="text-xs font-bold">लेखक
        <select value={form.author||''} onChange={e=>setField('author',e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-2"><option value="">सभी लेखक</option>{authors.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
      </label>
      <div className="grid grid-cols-2 gap-2">{[['from','से'],['to','तक']].map(([k,n])=><label key={k} className="text-xs font-bold">{n}<input type="date" value={form[k]||''} onChange={e=>setField(k,e.target.value)} className="mt-1 w-full border rounded-lg px-1 py-2 text-xs"/></label>)}</div>
      <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-4">
        <label className="text-xs font-bold"><input type="checkbox" checked={form.trash==='1'} onChange={e=>setField('trash',e.target.checked?'1':'')}/> ट्रैश</label>
        <button className="inline-flex items-center gap-1 bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-bold"><Search className="w-4 h-4"/> फ़िल्टर</button>
        <button type="button" onClick={()=>setParams({})} className="text-xs underline">साफ़ करें</button>
      </div>
    </form>
    {mode==='local' && <p className="bg-amber-50 text-amber-900 rounded-lg p-3 text-sm">स्थानीय रिकॉर्ड दिख रहे हैं। साझा डेटाबेस के लिए Supabase माइग्रेशन लागू करें।</p>}
    {error && <p role="alert" className="bg-red-50 text-red-800 rounded-lg p-3">{error}</p>}
    {count>size && <button onClick={selectAll} disabled={busy} className="text-xs font-bold text-red-800 underline">सभी मिलती खबरें चुनें ({count})</button>}
    {!!selected.size && <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-3 rounded-xl text-xs font-bold">
      <span>{selected.size} चयनित</span>
      {!filters.trash && <><button onClick={()=>update([...selected],{status:'published'})}>Publish</button>
        <button onClick={()=>update([...selected],{status:'unpublished'})}>Unpublish</button>
        <button onClick={()=>update([...selected],{status:'draft'})}>Draft</button>
        <select value={bulkCategory} onChange={e=>setBulkCategory(e.target.value)} className="border rounded p-1"><option value="">श्रेणी</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name_hi||c.name}</option>)}</select>
        <button disabled={!bulkCategory} onClick={()=>update([...selected],{category_id:bulkCategory})}>श्रेणी बदलें</button>
        <button className="text-red-800" onClick={()=>setConfirmAction({ids:[...selected],permanent:false})}>ट्रैश में भेजें</button></>}
      {filters.trash && <button onClick={()=>run(async()=>{for(const id of selected) await articlesService.restore(id);})}>Restore</button>}
    </div>}
    <div className="bg-white border rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100"><tr>
            <th className="p-3"><input type="checkbox" aria-label="इस पेज के सभी चुनें" checked={!!rows.length && rows.every(r=>selected.has(r.id))} onChange={e=>setSelected(new Set(e.target.checked?rows.map(r=>r.id):[]))}/></th>
            {['क्रम','ID','खबर','श्रेणी','राज्य','लेखक','प्रकाशन','अपडेट','व्यूज','स्थिति','कार्य'].map(n=><th key={n} className="p-3 whitespace-nowrap">{n}</th>)}
          </tr></thead>
          <tbody className="divide-y">{rows.map((a,i)=><tr key={a.id} className="align-top">
            <td className="p-3"><input type="checkbox" checked={selected.has(a.id)} onChange={()=>toggle(a.id)} aria-label="खबर चुनें"/></td>
            <td className="p-3">{(page-1)*size+i+1}</td><td className="p-3 font-mono max-w-24 break-all">{a.id}</td>
            <td className="p-3 min-w-52"><div className="flex gap-2 items-start"><NewsImage src={publicImageUrl(a.thumbnail_url || a.hero_image_url)} alt={a.title_hi||a.title} className="w-12 h-10 rounded shrink-0"/><span className="font-bold font-devanagari">{a.title_hi||a.title}</span></div></td>
            <td className="p-3">{a.categories?.name_hi||a.categories?.name||'—'}</td>
            <td className="p-3">{location(a.state_id)?.name_hi||location(a.state_id)?.name||'—'}</td>
            <td className="p-3">{a.authors?.name||'—'}</td>
            <td className="p-3 whitespace-nowrap">{a.published_at ? new Date(a.published_at).toLocaleString('hi-IN',{timeZone:'Asia/Kolkata'}) : '—'}</td>
            <td className="p-3 whitespace-nowrap">{new Date(a.updated_at).toLocaleString('hi-IN',{timeZone:'Asia/Kolkata'})}</td>
            <td className="p-3">{a.views_count||0}</td><td className="p-3">{a.deleted_at?'Trash':a.status}</td>
            <td className="p-3 min-w-32"><div className="flex flex-col gap-2">
              <Link className="text-red-800 font-bold" to={`/admin/articles/${a.id}/preview`}>देखें</Link>
              <Link className="text-red-800 font-bold" to={`/admin/articles/${a.id}/edit`}>संपादित करें</Link>
              <select disabled={busy} aria-label="खबर की कार्रवाई" value="" onChange={e=>action(a,e.target.value)} className="border rounded p-1">
                <option value="">कार्रवाई</option>
                {filters.trash ? <><option value="restore">Restore</option><option value="permanent">Permanent Delete</option></> :
                <><option value="published">Publish</option><option value="unpublished">Unpublish</option><option value="draft">Move to Draft</option>
                <option value="breaking">{a.is_breaking?'Remove':'Mark as'} Breaking</option><option value="flash">{a.is_flash?'Remove':'Mark as'} Flash</option>
                <option value="featured">{a.is_featured?'Remove':'Mark as'} Featured</option><option value="trending">{a.is_trending?'Remove':'Mark as'} Trending</option><option value="trash">Move to Trash</option></>}
              </select>
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>
      {loading ? <p className="p-5 text-sm">Loading…</p> : !rows.length && <p className="p-5 text-sm">कोई खबर नहीं मिली।</p>}
      <div className="flex items-center justify-between p-3 border-t text-xs font-bold">
        <button disabled={page<=1} onClick={()=>go(page-1)} className="flex items-center disabled:opacity-40"><ChevronLeft className="w-4 h-4"/> पिछला</button>
        <span>{page} / {pages}</span><button disabled={page>=pages} onClick={()=>go(page+1)} className="flex items-center disabled:opacity-40">अगला <ChevronRight className="w-4 h-4"/></button>
      </div>
    </div>
    {confirmAction && <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white text-slate-900 rounded-2xl p-6 max-w-sm w-full space-y-4">
        <h2 className="font-devanagari font-black">{confirmAction.permanent?'क्या आप चयनित खबर हमेशा के लिए डिलीट करना चाहते हैं?':'क्या आप इस न्यूज़ को डिलीट करना चाहते हैं?'}</h2>
        <p className="text-xs">{confirmAction.permanent?'यह कार्रवाई वापस नहीं की जा सकेगी।':'खबर ट्रैश में जाएगी और वहाँ से वापस लाई जा सकेगी।'}</p>
        <div className="flex justify-end gap-2"><button onClick={()=>setConfirmAction(null)} className="border rounded-lg px-3 py-2">Cancel</button>
          <button onClick={confirmDelete} className="bg-red-800 text-white rounded-lg px-3 py-2">{confirmAction.permanent?'Permanently Delete':'Delete News'}</button></div>
      </div>
    </div>}
  </div>;
}
