import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNews } from '../context/NewsContext';
import { useLocations } from '../hooks/useLocations';
import { StoryCard } from '../components/news/StoryCard';

export const StatePage: React.FC = () => {
  const { stateId } = useParams();
  const { articles } = useNews();
  const locations = useLocations();
  const states = locations.filter(l=>l.type==='state');
  const state = states.find(l=>l.slug===stateId || l.id===stateId);
  if (!state) return <div className="p-8">राज्य उपलब्ध नहीं है। <Link to="/" className="underline">मुखपृष्ठ</Link></div>;
  const ids = new Set([state.id]);
  for (let changed=true; changed;) {
    changed=false;
    for (const l of locations) if(l.parent_id && ids.has(l.parent_id) && !ids.has(l.id)) { ids.add(l.id); changed=true; }
  }
  const cities=locations.filter(l=>l.type==='city' && !!l.parent_id && ids.has(l.parent_id));
  const stories=articles.filter(a=>[state.name,state.name_hi,state.slug].some(n=>n && a.state?.toLowerCase()===n.toLowerCase()));
  return <div className="max-w-7xl mx-auto px-4 py-6">
    <header className="bg-slate-900 text-white rounded-xl p-6 mb-6">
      <h1 className="font-devanagari text-3xl font-black">{state.name_hi || state.name} की खबरें</h1>
      <div className="flex gap-2 overflow-x-auto mt-4">
        {cities.map(c=><Link key={c.id} to={`/city/${state.slug}/${c.slug}`} className="whitespace-nowrap text-xs border border-slate-600 rounded px-3 py-1.5">{c.name_hi || c.name}</Link>)}
      </div>
    </header>
    {stories.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{stories.map(a=><StoryCard key={a.id} article={a}/>)}</div> : <p>इस राज्य की खबरें अभी उपलब्ध नहीं हैं।</p>}
  </div>;
};
