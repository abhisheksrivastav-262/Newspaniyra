import React, { createContext, useContext, useEffect, useState } from 'react';
import { mockArticles } from '../data/mockNewsData';
import { Article, CategoryType, LanguageCode, LiveUpdate, UserProfile } from '../types';
import { articlesService } from '../services/articles';
import { locationsService } from '../services/locations';

interface NewsContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  articles: Article[];
  articlesLoading: boolean;
  savedArticleIds: string[];
  toggleSaveArticle: (articleId: string) => void;
  isArticleSaved: (articleId: string) => boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  setFontSize: (size: 'sm' | 'md' | 'lg' | 'xl') => void;
  liveUpdates: LiveUpdate[];
  userProfile: UserProfile;
  addArticle: (newArticle: Omit<Article, 'id' | 'publishedAt' | 'viewsCount' | 'commentsCount' | 'sharesCount'>) => void;
  updateArticle: (id: string, updatedFields: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
  speechPlayingId: string | null;
  toggleSpeech: (articleId: string, text: string) => void;
}

const NewsContext = createContext<NewsContextType | undefined>(undefined);

const initialProfile: UserProfile = {
  name: 'Rajesh Sharma',
  email: 'rajesh.s@example.com',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  subscriptionPlan: 'Premium',
  savedArticleIds: ['art-01', 'art-02'],
  readingHistoryIds: ['art-01', 'art-04', 'art-05'],
  followedTopics: ['India', 'Politics', 'Business', 'Cricket'],
  followedAuthors: ['auth-1', 'auth-2']
};

export const NewsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const local = localStorage.getItem('ir_theme');
    return (local === 'dark' || local === 'light') ? local : 'light';
  });

  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('ir_lang') as LanguageCode | null;
    // Default to Hindi for News Paniyara
    if (saved === 'en' || saved === 'hi') return saved;
    return 'hi';
  });

  const [articles, setArticles] = useState<Article[]>([]);
  const [articlesLoading,setArticlesLoading]=useState(true);

  const [savedArticleIds, setSavedArticleIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('ir_saved');
    return saved ? JSON.parse(saved) : ['art-01', 'art-02'];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');
  const [speechPlayingId, setSpeechPlayingId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('ir_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ir_lang', language);
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  }, [language]);

  useEffect(() => {
    localStorage.setItem('ir_saved', JSON.stringify(savedArticleIds));
  }, [savedArticleIds]);

  // The public site and the editor read the same published articles.
  useEffect(() => {
    let active = true;
    let request = 0;
    const refresh = async () => {
      const current = ++request;
      try {
        const [{ data }, locations] = await Promise.all([
          articlesService.list({ status: 'published' }),
          locationsService.list().catch(() => [])
        ]);
        if (!active || current !== request) return;
        const location = (id?: string) => {
          const row = locations.find(l => l.id === id);
          return row?.name_hi || row?.name;
        };
        setArticles(data.filter(r => !(r as any).is_demo && !/^\s*\[(DEMO|डेमो)/i.test(r.title)).map(r => ({
          id: r.id, slug: r.slug, title: r.title, hindiTitle: r.title_hi || r.title,
          subheadline: r.subheadline || r.excerpt || '',
          content: typeof r.content === 'string' ? [r.content] : r.content,
          category: (r.categories?.name || 'India') as CategoryType,
          subcategory: r.subcategory, state: location(r.state_id), city: location(r.city_id),
          author: r.authors
            ? { id: r.authors.id, name: r.authors.name, role: 'Reporter', avatar: r.authors.avatar_url || '/assets/news-paniyara.png', bio: '' }
            : mockArticles[0].author,
          publishedAt: r.published_at || r.created_at, readTimeMinutes: 3,
          heroImage: r.hero_image_url || '', imageCaption: r.hero_image_caption || '',
          sourceName: r.source_name, sourceUrl: r.source_url,
          previousSlugs:r.previous_slugs || [], seoTitle:r.seo_title, seoDescription:r.seo_description, seoKeywords:r.seo_keywords,
          isFlash: r.is_flash, isFeatured: r.is_featured, additionalImages: r.additional_images || [], videoUrl: r.video_url,
          isBreaking: r.is_breaking, isLeadHero: r.is_lead, isTrending: r.is_trending,
          isExclusive: r.is_exclusive, tags: r.tags || [], viewsCount: r.views_count || 0, commentsCount: 0, sharesCount: 0
        })));
      } catch (error) { console.error('Unable to load articles', error); }
      finally { if(active && current===request) setArticlesLoading(false); }
    };
    refresh();
    const interval=window.setInterval(refresh,30000);
    window.addEventListener('focus',refresh);
    window.addEventListener('news-updated', refresh);
    window.addEventListener('locations-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus',refresh);
      window.removeEventListener('news-updated', refresh);
      window.removeEventListener('locations-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSaveArticle = (articleId: string) => {
    setSavedArticleIds(prev =>
      prev.includes(articleId)
        ? prev.filter(id => id !== articleId)
        : [...prev, articleId]
    );
  };

  const isArticleSaved = (articleId: string) => savedArticleIds.includes(articleId);

  const addArticle = (newArtData: Omit<Article, 'id' | 'publishedAt' | 'viewsCount' | 'commentsCount' | 'sharesCount'>) => {
    const newArticle: Article = {
      ...newArtData,
      id: `art-${Date.now()}`,
      publishedAt: new Date().toISOString(),
      viewsCount: 120,
      commentsCount: 0,
      sharesCount: 10,
      isDemo: true
    };
    setArticles(prev => [newArticle, ...prev]);
  };

  const updateArticle = (id: string, updatedFields: Partial<Article>) => {
    setArticles(prev =>
      prev.map(a => (a.id === id ? { ...a, ...updatedFields } : a))
    );
  };

  const deleteArticle = (id: string) => {
    setArticles(prev => prev.filter(a => a.id !== id));
  };

  const toggleSpeech = (articleId: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (speechPlayingId === articleId) {
        window.speechSynthesis.cancel();
        setSpeechPlayingId(null);
      } else {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text.slice(0, 500));
        utterance.rate = 1.0;
        utterance.onend = () => setSpeechPlayingId(null);
        utterance.onerror = () => setSpeechPlayingId(null);
        window.speechSynthesis.speak(utterance);
        setSpeechPlayingId(articleId);
      }
    }
  };

  return (
    <NewsContext.Provider
      value={{
        theme,
        toggleTheme,
        language,
        setLanguage,
        articles,
        articlesLoading,
        savedArticleIds,
        toggleSaveArticle,
        isArticleSaved,
        searchQuery,
        setSearchQuery,
        isSearchOpen,
        setIsSearchOpen,
        fontSize,
        setFontSize,
        liveUpdates: articles.map(a => ({
          id: 'live-' + a.id,
          timestamp: new Date(a.publishedAt).toLocaleString('hi-IN', { timeZone: 'Asia/Kolkata' }),
          timeAgo: '', title: a.hindiTitle || a.title, body: a.subheadline,
          isKeyDevelopment: a.isBreaking, authorName: a.author.name, category: a.category
        })),
        userProfile: initialProfile,
        addArticle,
        updateArticle,
        deleteArticle,
        speechPlayingId,
        toggleSpeech
      }}
    >
      {children}
    </NewsContext.Provider>
  );
};

export const useNews = () => {
  const context = useContext(NewsContext);
  if (!context) {
    throw new Error('useNews must be used within a NewsProvider');
  }
  return context;
};
