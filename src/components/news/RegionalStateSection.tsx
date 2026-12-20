import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ChevronRight } from 'lucide-react';
import { useNews } from '../../context/NewsContext';
import { useLocations } from '../../hooks/useLocations';
import { StoryCard } from './StoryCard';

export const RegionalStateSection: React.FC = () => {
  const { articles } = useNews();
  const locations = useLocations();
  const states = locations.filter(l=>l.type==='state');
  const [selected, setSelected] = useState('');
  const state = states.find(l=>l.id===selected) || states.find(l=>l.slug==='uttar-pradesh') || states[0];
  if (!state) return null;
  const children = new Set([state.id]);
  for (let changed=true; changed;) {
    changed=false;
    for (const l of locations) if (l.parent_id && children.has(l.parent_id) && !children.has(l.id)) {
      children.add(l.id); changed=true;
    }
  }
  const cities = locations.filter(l=>l.type==='city' && !!l.parent_id && children.has(l.parent_id));
  const name = state.name_hi || state.name;
  const stories = articles.filter(a=>[state.name,state.name_hi,state.slug].some(n=>n && a.state?.toLowerCase()===n.toLowerCase())).slice(0,4);
  return <section className="my-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b-2 border-red-900">
      <h2 className="font-devanagari font-black text-xl flex items-center gap-2"><MapPin className="w-5 h-5 text-red-800"/> राज्य और शहर</h2>
      <Link to={`/state/${state.slug}`} className="text-xs font-bold text-red-800 flex items-center">{name} की खबरें <ChevronRight className="w-4 h-4"/></Link>
    </div>
    <div className="flex gap-2 overflow-x-auto pb-3">
      {states.map(s=><button key={s.id} onClick={()=>setSelected(s.id)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${s.id===state.id?'bg-red-900 text-white':'bg-slate-100 dark:bg-slate-800'}`}>{s.name_hi || s.name}</button>)}
    </div>
    <div className="flex gap-2 overflow-x-auto py-3">
      {cities.map(c=><Link key={c.id} to={`/city/${state.slug}/${c.slug}`} className="whitespace-nowrap text-xs border rounded px-3 py-1.5">{c.name_hi || c.name}</Link>)}
    </div>
    {stories.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-3">{stories.map(a=><StoryCard key={a.id} article={a}/>)}</div>
      : <p className="text-sm text-slate-500 py-4">इस राज्य की प्रकाशित खबरें अभी उपलब्ध नहीं हैं।</p>}
  </section>;
};
