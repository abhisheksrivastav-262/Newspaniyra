import React from 'react';
import { FeaturedStories } from '../components/news/FeaturedStories';
import { HeroNewsroom } from '../components/news/HeroNewsroom';
import { TopStoriesRail } from '../components/news/TopStoriesRail';
import { RegionalStateSection } from '../components/news/RegionalStateSection';
import { StoryCard } from '../components/news/StoryCard';
import { NewsletterCard } from '../components/common/NewsletterCard';
import { AdvertisementSlot } from '../components/common/AdvertisementSlot';
import { useNews } from '../context/NewsContext';
import { Link } from 'react-router-dom';
import { ChevronRight, Activity, Sparkles } from 'lucide-react';
import { getT } from '../lib/i18n';

export const HomePage: React.FC = () => {
  const { articles, language } = useNews();
  const t = getT(language==='en'?'en':'hi');
  const isEn = language==='en';
  const pradeshArticles = articles.filter(a => a.category === 'State News' || a.category === 'City News').slice(0, 4);
  const khelArticles = articles.filter(a => a.category === 'Cricket' || a.category === 'Sports').slice(0, 4);
  const manoranjanArticles = articles.filter(a => a.category === 'Entertainment').slice(0, 4);
  const vicharArticles = articles.filter(a => a.category === 'Opinion' || a.category === 'Explainers').slice(0, 4);
  const techArticles = articles.filter(a => a.category === 'Technology').slice(0, 2);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
      <HeroNewsroom />
      <AdvertisementSlot type="billboard" />
      <FeaturedStories />
      <TopStoriesRail />

      <section className="my-6 sm:my-8">
        <div className="flex items-center justify-between pb-2 mb-4 border-b-2 border-[#8B0000]">
          <h2 className={`${isEn?'':'font-devanagari'} font-black text-lg sm:text-xl text-slate-900 dark:text-slate-100 flex items-center gap-2`}>
            <span className="w-2 h-2 bg-[#8B0000] rounded-full"></span> {t.home.pradeshTitle}
          </h2>
          <Link to="/pradesh" className="text-xs font-bold text-[#8B0000] flex items-center gap-1">{t.common.readMore} <ChevronRight className="w-3.5 h-3.5" /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pradeshArticles.map(art => <StoryCard key={art.id} article={art} variant="standard" />)}
        </div>
      </section>

      <RegionalStateSection />

      <section className="my-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-900 dark:to-slate-800 border border-amber-200 dark:border-slate-700 rounded-xl p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className={`${isEn?'':'font-devanagari'} font-black text-base sm:text-lg text-[#8B0000] flex items-center gap-2`}><Sparkles className="w-5 h-5 text-amber-600" /> {t.home.bhavishyaTitle}</h2>
          <div className={`flex gap-1.5 text-xs font-bold ${isEn?'':'font-devanagari'}`}>
            <Link to="/bhavishya/rashifal" className="bg-[#8B0000] text-white px-3 py-1 rounded-full">{t.nav.rashifal}</Link>
            <Link to="/bhavishya/panchang" className="bg-white border px-3 py-1 rounded-full hover:bg-amber-100">{t.nav.panchang}</Link>
            <Link to="/bhavishya/vrat-tyohar" className="bg-white border px-3 py-1 rounded-full hover:bg-amber-100">{t.nav.vrat}</Link>
            <Link to="/bhavishya/bhavishyavani" className="bg-white border px-3 py-1 rounded-full hover:bg-amber-100">{t.nav.bhavishyavani}</Link>
          </div>
        </div>
        <div className={`grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs ${isEn?'':'font-devanagari'}`}>
          <Link to="/bhavishya/rashifal" className="bg-white dark:bg-slate-800 p-3 rounded-lg border text-center hover:shadow"><p className="text-lg">♈</p><p className="font-bold">{t.nav.rashifal}</p><p className="text-[11px] text-slate-500">{isEn?'12 zodiac signs':'12 राशियों का फल'}</p></Link>
          <Link to="/bhavishya/panchang" className="bg-white dark:bg-slate-800 p-3 rounded-lg border text-center hover:shadow"><p className="text-lg">📅</p><p className="font-bold">{t.nav.panchang}</p><p className="text-[11px] text-slate-500">{isEn?'Tithi • Muhurat':'तिथि • मुहूर्त'}</p></Link>
          <Link to="/bhavishya/vrat-tyohar" className="bg-white dark:bg-slate-800 p-3 rounded-lg border text-center hover:shadow"><p className="text-lg">🪔</p><p className="font-bold">{t.nav.vrat}</p><p className="text-[11px] text-slate-500">{isEn?'Upcoming':'आगामी पर्व'}</p></Link>
          <Link to="/bhavishya/bhavishyavani" className="bg-white dark:bg-slate-800 p-3 rounded-lg border text-center hover:shadow"><p className="text-lg">🔮</p><p className="font-bold">{t.nav.bhavishyavani}</p><p className="text-[11px] text-slate-500">{isEn?'Weekly':'साप्ताहिक'}</p></Link>
        </div>
      </section>

      {techArticles.length > 0 && <section className="my-6 bg-slate-900 text-white p-4 rounded-xl">
        <div className="flex items-center justify-between pb-2 mb-4 border-b border-white/10">
          <h2 className={`${isEn?'':'font-devanagari'} font-black text-lg flex items-center gap-2`}><Sparkles className="w-5 h-5 text-amber-400" /> {t.home.techDesk}</h2>
          <Link to="/tech" className="text-xs font-bold text-amber-300">{t.common.readMore} <ChevronRight className="w-3.5 h-3.5 inline" /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {techArticles.concat(articles.filter(a=>a.category==='Technology').slice(0,2)).slice(0,4).map(art => <StoryCard key={art.id} article={art} variant="standard" />)}
        </div>
      </section>}

      <section className="my-6">
        <div className="flex items-center justify-between pb-2 mb-4 border-b-2 border-[#8B0000]">
          <h2 className={`${isEn?'':'font-devanagari'} font-black text-lg flex items-center gap-2`}><Activity className="w-5 h-5 text-[#8B0000]" /> {t.home.khelTitle}</h2>
          <Link to="/khel" className="text-xs font-bold text-[#8B0000]">{t.common.readMore} <ChevronRight className="w-3.5 h-3.5 inline" /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {khelArticles.map(art => <StoryCard key={art.id} article={art} variant="standard" />)}
        </div>
      </section>

      <section className="my-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between pb-2 mb-3 border-b-2 border-[#8B0000]">
            <h2 className={`${isEn?'':'font-devanagari'} font-black`}>{t.home.manoranjan}</h2><Link to="/manoranjan" className="text-xs font-bold text-[#8B0000]">{t.common.readMore} →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {manoranjanArticles.slice(0,2).map(a => <StoryCard key={a.id} article={a} variant="standard" />)}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between pb-2 mb-3 border-b-2 border-[#8B0000]">
            <h2 className={`${isEn?'':'font-devanagari'} font-black`}>{t.home.dharmJyotish}</h2><Link to="/dharm" className="text-xs font-bold text-[#8B0000]">{t.common.readMore} →</Link>
          </div>
          <div className="bg-amber-50 dark:bg-slate-900 border border-amber-200 rounded-xl p-4">
            <p className={`${isEn?'':'font-devanagari'} font-bold text-[#8B0000]`}>{isEn?'Thought of the day':'आज का विचार'}</p>
            <p className={`${isEn?'':'font-devanagari'} text-sm mt-1 leading-relaxed`}>{isEn?'"The light of dharma illuminates life — devotion brings peace and wisdom into our lives."' : '“धर्म की ज्योति से ही जीवन में प्रकाश आता है — निष्काम भक्ति से जीवन में शांति और सकारात्मक ऊर्जा का संचार होता है।”'}</p>
            <Link to="/dharm" className="text-xs font-bold text-[#8B0000] mt-2 inline-block">{isEn?'Read spiritual news →':'धर्म खबरें पढ़ें →'}</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            {articles.filter(a=>a.category==='Health').slice(0,2).map(a => <StoryCard key={a.id} article={a} variant="standard" />)}
          </div>
        </div>
      </section>

      {vicharArticles.length > 0 && <section className="my-6 bg-white dark:bg-slate-900 p-4 rounded-xl border">
        <div className="flex items-center justify-between pb-2 mb-3 border-b-2 border-[#8B0000]">
          <h2 className={`${isEn?'':'font-devanagari'} font-black`}>{t.home.vicharTitle}</h2><Link to="/vichar" className="text-xs font-bold text-[#8B0000]">{t.common.readMore}</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{vicharArticles.map(a => <StoryCard key={a.id} article={a} variant="standard" />)}</div>
      </section>}

      <NewsletterCard />
    </div>
  );
};
