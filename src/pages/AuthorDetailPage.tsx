import React from 'react';
import { useParams } from 'react-router-dom';
import { usePublicNews } from '../hooks/usePublicNews';
import { ArticleGrid } from '../components/news/ArticleGrid';
import { NewsError, NewsSkeleton } from '../components/news/NewsLoading';

export function AuthorDetailPage() {
  const {authorId}=useParams();
  const feed=usePublicNews({section:'latest',author:authorId,limit:16},!!authorId);
  return <div className="max-w-6xl mx-auto p-4">
    <h1 className="text-2xl font-black mb-5">{feed.articles[0]?.author.name || 'लेखक'}</h1>
    {feed.loading && <NewsSkeleton/>}
    {feed.error && <NewsError retry={feed.retry}/>}
    <ArticleGrid articles={feed.articles} pageSize={16} resetKey={authorId} onLoadMore={feed.loadMore} hasMore={feed.hasMore} moreLoading={feed.moreLoading}/>
  </div>;
}
