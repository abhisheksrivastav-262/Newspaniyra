import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { articlesService, DbArticle } from '../../services/articles';
import { RichText } from '../../components/news/RichText';
import { NewsImage } from '../../components/news/NewsImage';
import { publicImageUrl } from '../../services/media';

export function ArticlePreview() {
  const { id }=useParams();
  const [row,setRow]=useState<DbArticle>();
  const [error,setError]=useState('');
  useEffect(()=>{ if(id) articlesService.getById(id).then(setRow).catch(e=>setError(e.message || 'खबर नहीं मिली')); },[id]);
  if(error) return <p role="alert">{error}</p>;
  if(!row) return <p>Loading…</p>;
  return <article className="max-w-3xl mx-auto bg-white rounded-xl p-5 sm:p-8 space-y-4">
    <Link to={`/admin/articles/${id}/edit`} className="text-red-800 underline text-sm">संपादक पर लौटें</Link>
    <p className="text-xs font-bold text-slate-500">Preview · {row.status}</p>
    <h1 className="font-devanagari text-3xl font-black">{row.title_hi || row.title}</h1>
    <p className="text-slate-600">{row.subheadline}</p>
    <NewsImage src={publicImageUrl(row.hero_image_url)} alt={row.hero_image_caption || row.title} fit="contain" className="w-full max-h-[70vh] min-h-56 rounded-xl bg-slate-950" />
    <div className="space-y-4"><RichText text={row.content}/></div>
  </article>;
}
