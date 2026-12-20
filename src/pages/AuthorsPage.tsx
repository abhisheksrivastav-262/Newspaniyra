import React from 'react';
import { Link } from 'react-router-dom';
import { useNews } from '../context/NewsContext';

export function AuthorsPage() {
  const {articles}=useNews();
  const authors=Array.from(new Map(articles.map(a=>[a.author.id,a.author])).values());
  return <div className="max-w-6xl mx-auto p-4">
    <h1 className="text-2xl font-black mb-5">लेखक और पत्रकार</h1>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{authors.map(a=><Link key={a.id} to={`/author/${a.id}`} className="bg-white border rounded-xl p-5">
      <p className="font-bold">{a.name}</p><p className="text-xs text-slate-500">{a.role}</p>
    </Link>)}</div>
  </div>;
}
