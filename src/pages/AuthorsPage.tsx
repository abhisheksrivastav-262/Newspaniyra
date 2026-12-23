import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewsError, NewsSkeleton } from '../components/news/NewsLoading';

type AuthorRow={id:string;name:string;name_hi?:string;designation?:string};
export function AuthorsPage() {
  const [authors,setAuthors]=useState<AuthorRow[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(false);
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    let active=true;
    const controller=new AbortController();
    setLoading(true);setError(false);
    const timer=window.setTimeout(()=>controller.abort(),5000);
    fetch('/api/news?section=authors',{signal:controller.signal,cache:'no-store'})
      .then(r=>{if(!r.ok) throw new Error('Unavailable');return r.json();})
      .then(data=>{if(!controller.signal.aborted) setAuthors(data.authors || []);})
      .catch(()=>{if(active) setError(true);})
      .finally(()=>{window.clearTimeout(timer);if(active) setLoading(false);});
    return ()=>{active=false;window.clearTimeout(timer);controller.abort();};
  },[revision]);
  return <div className="max-w-6xl mx-auto p-4">
    <h1 className="text-2xl font-black mb-5">लेखक और पत्रकार</h1>
    {loading && <NewsSkeleton/>}{error && <NewsError retry={()=>setRevision(n=>n+1)}/>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{authors.map(a=><Link key={a.id} to={`/author/${a.id}`} className="bg-white border rounded-xl p-5">
      <p className="font-bold">{a.name_hi || a.name}</p><p className="text-xs text-slate-500">{a.designation}</p>
    </Link>)}</div>
  </div>;
}
