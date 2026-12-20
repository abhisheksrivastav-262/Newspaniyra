import React from 'react';
import { Link } from 'react-router-dom';
import { useNews } from '../context/NewsContext';
export function VideosPage() {
  const {articles}=useNews();
  const rows=articles.filter(a=>a.videoUrl);
  return <div className="max-w-6xl mx-auto p-4"><h1 className="text-2xl font-black mb-4">वीडियो खबरें</h1>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{rows.map(a=><Link key={a.id} to={`/article/${a.id}`} className="bg-white border rounded-xl overflow-hidden">
      {a.heroImage && <img src={a.heroImage} alt="" className="aspect-video w-full object-cover"/>}<p className="p-4 font-bold">{a.hindiTitle||a.title}</p>
    </Link>)}</div>{!rows.length && <p>अभी कोई वीडियो खबर उपलब्ध नहीं है।</p>}</div>;
}
