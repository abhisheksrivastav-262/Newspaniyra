import React, { useState } from 'react';
import { Newspaper } from 'lucide-react';

interface NewsImageProps {
  src?: string;
  alt: string;
  className?: string;
  fit?: 'cover' | 'contain';
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function NewsImage({ src, alt, className='', fit='cover', loading='lazy', fetchPriority='auto' }: NewsImageProps) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <div role="img" aria-label={alt || 'समाचार की तस्वीर उपलब्ध नहीं'} className={`grid place-items-center bg-gradient-to-br from-slate-900 via-[#541b1b] to-[#a91f1a] text-white ${className}`}>
    <div className="text-center px-3"><Newspaper className="w-8 h-8 mx-auto mb-2 opacity-80"/><span className="font-devanagari text-xs font-bold">न्यूज़ पनियरा</span></div>
  </div>;
  return <img src={src} alt={alt} loading={loading} fetchPriority={fetchPriority} onError={()=>setFailed(true)} className={`${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`} />;
}
