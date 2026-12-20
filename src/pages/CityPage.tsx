import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useNews } from '../context/NewsContext';
import { useLocations } from '../hooks/useLocations';
import { StoryCard } from '../components/news/StoryCard';

export const CityPage: React.FC = () => {
  const { stateId, cityName } = useParams();
  const { articles } = useNews();
  const locations=useLocations();
  const state=locations.find(l=>l.type==='state' && (l.slug===stateId || l.id===stateId));
  const city=locations.find(l=>l.type==='city' && (l.slug===cityName || l.id===cityName));
  const stories=city ? articles.filter(a=>[city.name,city.name_hi,city.slug].some(n=>n && a.city?.toLowerCase()===n.toLowerCase()) &&
    (!state || [state.name,state.name_hi,state.slug].some(n=>n && a.state?.toLowerCase()===n.toLowerCase()))) : [];
  return <div className="max-w-7xl mx-auto px-4 py-6">
    <header className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b-2 border-red-900">
      <h1 className="font-devanagari text-3xl font-black">{city ? city.name_hi || city.name : 'शहर'} की खबरें</h1>
      {state && <Link to={`/state/${state.slug}`} className="text-sm font-bold text-red-800">{state.name_hi || state.name}</Link>}
    </header>
    {stories.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{stories.map(a=><StoryCard key={a.id} article={a}/>)}</div> : <p>इस शहर की खबरें अभी उपलब्ध नहीं हैं।</p>}
  </div>;
};
