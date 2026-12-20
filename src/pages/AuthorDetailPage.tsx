import React from 'react';
import { useParams } from 'react-router-dom';
import { useNews } from '../context/NewsContext';
import { StoryCard } from '../components/news/StoryCard';

export function AuthorDetailPage() {
  const {authorId}=useParams();
  const {articles}=useNews();
  const stories=articles.filter(a=>a.author.id===authorId);
  const author=stories[0]?.author;
  return <div className="max-w-6xl mx-auto p-4">
    <h1 className="text-2xl font-black mb-5">{author?.name || 'लेखक उपलब्ध नहीं है'}</h1>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{stories.map(a=><StoryCard key={a.id} article={a}/>)}</div>
  </div>;
}
