import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useNews } from '../../context/NewsContext';
import { MegaMenu } from './MegaMenu';
import { Search, Sun, Moon, Menu, MapPin, ChevronDown, Newspaper, Sparkles, X } from 'lucide-react';
import { getT } from '../../lib/i18n';

const citiesHi = ['पनियरा', 'महराजगंज', 'भिलाई', 'दुर्ग', 'लखनऊ', 'गोरखपुर'];
const citiesEn = ['Paniyara', 'Maharajganj', 'Bhilai', 'Durg', 'Lucknow', 'Gorakhpur'];

export const GlobalHeader: React.FC = () => {
  const { theme, toggleTheme, setIsSearchOpen, language, setLanguage } = useNews();
  const t = getT(language === 'en' ? 'en' : 'hi');
  const cities = language === 'en' ? citiesEn : citiesHi;
  const [selectedCity, setSelectedCity] = useState(cities[0]);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isBhavishyaOpen, setIsBhavishyaOpen] = useState(false);
  const [isPradeshOpen, setIsPradeshOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [mobilePradeshOpen, setMobilePradeshOpen] = useState(false);
  const [today, setToday] = useState(() => new Date());

  const pradeshRef = useRef<HTMLDivElement>(null);
  const bhavishyaRef = useRef<HTMLDivElement>(null);

  const location = useLocation();

  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pradeshRef.current && !pradeshRef.current.contains(e.target as Node)) {
        setIsPradeshOpen(false);
      }
      if (bhavishyaRef.current && !bhavishyaRef.current.contains(e.target as Node)) {
        setIsBhavishyaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const dateLocale = language === 'en' ? 'en-IN' : 'hi-IN';
  const currentDate = today.toLocaleDateString(dateLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  });
  const compactDate = today.toLocaleDateString(dateLocale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  });

  const mainCategories = [
    { name: t.nav.home, path: '/' },
    { name: t.nav.deshVidesh, path: '/desh-videsh' },
    { name: t.nav.khel, path: '/khel' },
    { name: t.nav.dharm, path: '/dharm' },
    { name: t.nav.manoranjan, path: '/manoranjan' },
    { name: t.nav.vichar, path: '/vichar' },
    { name: t.nav.lifestyle, path: '/lifestyle-health' },
    { name: t.nav.tech, path: '/tech' },
    { name: t.nav.epaper, path: '/epaper' },
  ];

  const bhavishyaItems = [
    { name: 'दैनिक राशिफल (Horoscope)', path: '/bhavishya/rashifal', icon: '♈' },
    { name: 'दैनिक पंचांग (Panchang)', path: '/bhavishya/panchang', icon: '📅' },
    { name: 'व्रत-त्यौहार (Festivals)', path: '/bhavishya/vrat-tyohar', icon: '🪔' },
    { name: 'भविष्यवाणी (Predictions)', path: '/bhavishya/bhavishyavani', icon: '🔮' },
  ];

  return (
    <header className="bg-white dark:bg-[#0B0F17] text-[#111827] dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 transition-colors sticky top-0 z-40">
      {/* TOP BAR */}
      <div className="bg-[#8B0000] dark:bg-[#7a0000] text-white text-[10px] sm:text-[11px] py-1.5 px-3 sm:px-4 font-sans-ui">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 shrink-1 min-w-0">
            <span className="hidden sm:inline font-medium text-amber-100 truncate">{currentDate} • {language==='en'?'Paniyara':'पनियरा'}</span>
            <span className="sm:hidden shrink-0 whitespace-nowrap font-medium text-amber-100">{compactDate}</span>
            <div className="hidden md:flex items-center gap-1 text-amber-50">
              <MapPin className="w-3 h-3 shrink-0" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-transparent border-none outline-none font-semibold cursor-pointer py-0 text-white text-[11px]"
              >
                {cities.map(c => (<option key={c} value={c} className="bg-white text-slate-900">{c}</option>))}
              </select>
              <span className="text-amber-200">• 29°C</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Toggle */}
            <div className="flex items-center bg-white/20 rounded-full p-0.5">
              <button onClick={() => setLanguage('hi')} className={`px-2 sm:px-3 py-1 rounded-full text-[11px] font-black transition-colors cursor-pointer ${language==='hi' ? 'bg-white text-[#8B0000]' : 'text-white hover:bg-white/10'}`}>हिंदी</button>
              <button onClick={() => setLanguage('en')} className={`px-2 sm:px-3 py-1 rounded-full text-[11px] font-black transition-colors cursor-pointer ${language==='en' ? 'bg-white text-[#8B0000]' : 'text-white hover:bg-white/10'}`}>EN</button>
            </div>

            {/* Top Bar E-Paper Button (Always visible on mobile & desktop) */}
            <Link 
              to="/epaper" 
              className="flex items-center gap-1 font-black bg-white hover:bg-amber-100 text-[#8B0000] px-2.5 sm:px-3 py-1 rounded-full transition-all shadow-xs cursor-pointer text-[10px] sm:text-[11px]"
              title="न्यूज़ पनियरा ई-पेपर पढ़ें"
            >
              <Newspaper className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#8B0000]" />
              <span>{t.header.epaper}</span>
            </Link>

            <a href="tel:+919415117553" className="hidden lg:flex items-center gap-1 font-semibold text-amber-100 hover:text-white cursor-pointer">
              📞 9415117553
            </a>
            
            <button onClick={toggleTheme} className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-colors cursor-pointer" title={theme === 'light' ? 'Dark' : 'Light'}>
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-300" />}
            </button>
          </div>
        </div>
      </div>

      {/* BRAND AREA - Clean Masthead Logo */}
      <div className="py-2.5 sm:py-3.5 px-3 sm:px-6 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0B0F17]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <button onClick={() => setIsMobileNavOpen(!isMobileNavOpen)} className="lg:hidden p-2 -ml-2 rounded-xl bg-neutral-100 dark:bg-slate-800 text-black dark:text-white shrink-0 cursor-pointer">
            {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Master Logo Image Only */}
          <Link to="/" className="flex items-center shrink-0 group">
              <img
              src="/assets/news-paniyara.png"
              alt="न्यूज़ पनियरा — सच खबर, सबके लिए"
              className="h-12 sm:h-20 md:h-24 w-auto max-w-[70px] sm:max-w-[120px] object-contain transition-transform group-hover:scale-[1.02]"
            />
            <span className="ml-1.5 sm:ml-3 min-w-0"><strong className="block text-[17px] sm:text-2xl leading-tight font-black text-[#102a56] font-devanagari whitespace-nowrap">न्यूज़ पनियरा</strong><small className="text-[8px] sm:text-xs font-bold tracking-wide text-[#8B0000] whitespace-nowrap">News Paniyara · सच खबर, सबके लिए</small></span>
          </Link>

          {/* Center Tagline & Establishment 2020 */}
          <div className="hidden lg:block text-center flex-1 px-4">
            <p className="font-devanagari text-[11px] text-neutral-700 dark:text-neutral-300 font-semibold italic leading-tight">
              “सच खबर, सबके लिए”
            </p>
            <div className="flex items-center justify-center gap-2 mt-1.5 text-[11px] font-bold text-[#8B0000] dark:text-red-400 uppercase tracking-widest font-mono">
              <span className="bg-neutral-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-neutral-300 dark:border-slate-700">
                {language==='en' ? 'EST. 2020' : 'स्थापना : 2020'}
              </span>
              <span>•</span>
              <span>{language==='en' ? 'Paniyara · Bhilai' : 'पनियरा · भिलाई'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button onClick={() => setIsSearchOpen(true)} className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-[#8B0000] hover:text-white transition-colors cursor-pointer" title={t.header.search}>
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* PRIMARY NAV */}
      <nav className={`bg-[#8B0000] dark:bg-[#7a0000] text-white shadow-md ${isMobileNavOpen ? 'block' : 'hidden'} lg:block`}>
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center relative">
          <button onClick={() => setIsMegaMenuOpen(!isMegaMenuOpen)} className="hidden lg:flex items-center gap-1.5 py-2.5 px-3 bg-[#5a0000] hover:bg-black font-bold text-xs uppercase tracking-wider shrink-0 mr-2 rounded cursor-pointer">
            <Menu className="w-4 h-4" /> {t.header.वर्ग}
          </button>

          <div className={`hidden lg:flex items-center gap-1 py-1.5 flex-1 min-w-0 font-bold text-[13px] sm:text-sm overflow-x-auto xl:overflow-visible ${language==='hi'?'font-devanagari':''}`}>
            {/* Home */}
            <Link to="/" className={`px-2.5 sm:px-3 py-1.5 rounded-full whitespace-nowrap transition-colors cursor-pointer shrink-0 ${location.pathname === '/' ? 'bg-white text-[#8B0000] font-black' : 'hover:bg-white/20 text-white'}`}>
              {t.nav.home}
            </Link>

            {/* Desh Videsh */}
            <Link to="/desh-videsh" className={`px-2.5 sm:px-3 py-1.5 rounded-full whitespace-nowrap transition-colors cursor-pointer shrink-0 ${location.pathname === '/desh-videsh' ? 'bg-white text-[#8B0000] font-black' : 'hover:bg-white/20 text-white'}`}>
              {t.nav.deshVidesh}
            </Link>

            {/* PRADESH (Interactive Dropdown for 11 Cities) */}
            <div 
              ref={pradeshRef} 
              className="relative shrink-0 group/pradesh py-1" 
              onMouseEnter={() => setIsPradeshOpen(true)} 
              onMouseLeave={() => setIsPradeshOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsPradeshOpen(prev => !prev)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-full flex items-center gap-1 whitespace-nowrap transition-all cursor-pointer select-none ${
                  location.pathname.startsWith('/pradesh') || isPradeshOpen 
                    ? 'bg-white text-[#8B0000] font-black shadow-md ring-2 ring-white/40' 
                    : 'hover:bg-white/20 text-white'
                }`}
              >
                <span>{t.nav.pradesh}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isPradeshOpen ? 'rotate-180 text-[#8B0000]' : ''}`} />
              </button>

              {/* City Selection Dropdown Popup with Invisible Hover Bridge */}
              {isPradeshOpen && (
                <div 
                  className="absolute top-full left-0 pt-1.5 w-72 z-50 animate-in fade-in zoom-in-95 duration-150"
                  style={{ minWidth: '280px' }}
                >
                  <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border-2 border-[#8B0000] overflow-hidden">
                    <div className="bg-[#8B0000] text-white text-xs font-black px-3.5 py-2.5 flex items-center justify-between font-devanagari">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-300" /> 
                        प्रदेश के शहर (Select City)
                      </span>
                      <Link 
                        to="/pradesh" 
                        onClick={() => setIsPradeshOpen(false)} 
                        className="text-[10px] text-amber-200 hover:text-white underline cursor-pointer"
                      >
                        सभी खबरें →
                      </Link>
                    </div>

                    <div className="p-2.5 grid grid-cols-2 gap-1.5 font-devanagari text-xs max-h-72 overflow-y-auto">
                      {citiesHi.map((cityName, idx) => (
                        <Link
                          key={cityName}
                          to={`/pradesh?city=${encodeURIComponent(cityName)}`}
                          onClick={() => { 
                            setSelectedCity(cityName); 
                            setIsPradeshOpen(false); 
                          }}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-slate-800 dark:text-slate-200 hover:bg-red-50 hover:text-[#8B0000] dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-red-200 cursor-pointer"
                        >
                          <span className="w-2 h-2 rounded-full bg-[#8B0000] shrink-0" />
                          <span className="truncate">{language === 'en' ? citiesEn[idx] : cityName}</span>
                        </Link>
                      ))}
                    </div>

                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-center">
                      <Link
                        to="/pradesh"
                        onClick={() => setIsPradeshOpen(false)}
                        className="text-xs font-black text-[#8B0000] dark:text-amber-400 hover:underline font-devanagari block py-1"
                      >
                        उत्तर प्रदेश और छत्तीसगढ़ की खबरें देखें →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* BHAVISHYA JIGYASA (Interactive Dropdown for Rashifal, Panchang, Vrat-Tyohar, Bhavishyavani) */}
            <div 
              ref={bhavishyaRef} 
              className="relative shrink-0 group/bhavishya py-1" 
              onMouseEnter={() => setIsBhavishyaOpen(true)} 
              onMouseLeave={() => setIsBhavishyaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsBhavishyaOpen(prev => !prev)}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer select-none ${
                  location.pathname.startsWith('/bhavishya') || isBhavishyaOpen 
                    ? 'bg-white text-[#8B0000] font-black shadow-md ring-2 ring-white/40' 
                    : 'text-amber-200 hover:text-white hover:bg-white/20'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.nav.bhavishya}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isBhavishyaOpen ? 'rotate-180 text-[#8B0000]' : ''}`} />
              </button>

              {/* Bhavishya Dropdown with Hover Bridge */}
              {isBhavishyaOpen && (
                <div 
                  className="absolute top-full left-0 pt-1.5 w-64 z-50 animate-in fade-in zoom-in-95 duration-150"
                  style={{ minWidth: '260px' }}
                >
                  <div className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-2xl shadow-2xl border-2 border-[#8B0000] overflow-hidden">
                    <div className="bg-[#8B0000] text-white text-xs font-black px-3.5 py-2.5 flex items-center justify-between font-devanagari">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        भविष्य जिज्ञासा (Astrology)
                      </span>
                      <Link 
                        to="/bhavishya" 
                        onClick={() => setIsBhavishyaOpen(false)} 
                        className="text-[10px] text-amber-200 hover:text-white underline cursor-pointer"
                      >
                        सभी →
                      </Link>
                    </div>

                    <div className="p-2 font-devanagari space-y-1">
                      <Link
                        to="/bhavishya/rashifal"
                        onClick={() => setIsBhavishyaOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold hover:bg-amber-50 dark:hover:bg-slate-800 rounded-xl text-slate-900 dark:text-white transition-colors border border-transparent hover:border-amber-200 cursor-pointer"
                      >
                        <span className="text-base">♈</span>
                        <div className="leading-tight">
                          <p className="font-black text-slate-900 dark:text-white">दैनिक राशिफल (Horoscope)</p>
                          <p className="text-[10px] text-slate-500 font-normal">सभी 12 राशियों का आज का फल</p>
                        </div>
                      </Link>

                      <Link
                        to="/bhavishya/panchang"
                        onClick={() => setIsBhavishyaOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold hover:bg-amber-50 dark:hover:bg-slate-800 rounded-xl text-slate-900 dark:text-white transition-colors border border-transparent hover:border-amber-200 cursor-pointer"
                      >
                        <span className="text-base">📅</span>
                        <div className="leading-tight">
                          <p className="font-black text-slate-900 dark:text-white">दैनिक पंचांग (Panchang)</p>
                          <p className="text-[10px] text-slate-500 font-normal">तिथि, मुहूर्त, राहुकाल व सूर्योदय</p>
                        </div>
                      </Link>

                      <Link
                        to="/bhavishya/vrat-tyohar"
                        onClick={() => setIsBhavishyaOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold hover:bg-amber-50 dark:hover:bg-slate-800 rounded-xl text-slate-900 dark:text-white transition-colors border border-transparent hover:border-amber-200 cursor-pointer"
                      >
                        <span className="text-base">🪔</span>
                        <div className="leading-tight">
                          <p className="font-black text-slate-900 dark:text-white">व्रत एवं त्यौहार (Festivals)</p>
                          <p className="text-[10px] text-slate-500 font-normal">आगामी पर्व एवं पूजन विधि</p>
                        </div>
                      </Link>

                      <Link
                        to="/bhavishya/bhavishyavani"
                        onClick={() => setIsBhavishyaOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold hover:bg-amber-50 dark:hover:bg-slate-800 rounded-xl text-slate-900 dark:text-white transition-colors border border-transparent hover:border-amber-200 cursor-pointer"
                      >
                        <span className="text-base">🔮</span>
                        <div className="leading-tight">
                          <p className="font-black text-slate-900 dark:text-white">भविष्यवाणी (Predictions)</p>
                          <p className="text-[10px] text-slate-500 font-normal">ज्योतिष विश्लेषण व विशेष भविष्यफल</p>
                        </div>
                      </Link>
                    </div>

                    <div className="p-2 bg-amber-50 dark:bg-slate-800 border-t border-amber-200 dark:border-slate-700 text-center">
                      <Link
                        to="/bhavishya"
                        onClick={() => setIsBhavishyaOpen(false)}
                        className="text-xs font-black text-[#8B0000] dark:text-amber-400 hover:underline font-devanagari block py-1"
                      >
                        संपूर्ण भविष्य जिज्ञासा पोर्टल खोलें →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Remaining categories */}
            {mainCategories.filter(c => c.name !== t.nav.home && c.name !== t.nav.deshVidesh && c.path !== '/epaper').map(cat => {
              const isActive = location.pathname === cat.path;
              return (
                <Link key={cat.name} to={cat.path} className={`px-2.5 sm:px-3 py-1.5 rounded-full whitespace-nowrap transition-colors cursor-pointer shrink-0 ${isActive ? 'bg-white text-[#8B0000] font-black' : 'hover:bg-white/20 text-white'}`}>
                  {cat.name}
                </Link>
              );
            })}

            {/* E-PAPER SPECIAL HIGHLIGHT PILL */}
            <Link 
              to="/epaper" 
              className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0 ${
                location.pathname.startsWith('/epaper')
                  ? 'bg-amber-400 text-black font-black ring-2 ring-amber-300'
                  : 'bg-white/20 hover:bg-white text-white hover:text-[#8B0000] font-black'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>{t.nav.epaper}</span>
            </Link>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileNavOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-t border-[#5a0000] p-3 space-y-3 max-h-[75vh] overflow-y-auto">
            {/* Mobile language switch */}
            <div className="flex gap-2">
              <button onClick={()=>setLanguage('hi')} className={`flex-1 py-2 rounded-full font-bold border ${language==='hi'?'bg-[#8B0000] text-white border-[#8B0000]':'bg-white border-slate-200'}`}>हिंदी</button>
              <button onClick={()=>setLanguage('en')} className={`flex-1 py-2 rounded-full font-bold border ${language==='en'?'bg-[#8B0000] text-white border-[#8B0000]':'bg-white border-slate-200'}`}>English</button>
            </div>

            {/* Pradesh Section with 9 Cities on Mobile */}
            <div className="bg-red-50 dark:bg-slate-800 rounded-xl p-3 border-2 border-red-200 dark:border-red-900">
              <div
                onClick={() => setMobilePradeshOpen(!mobilePradeshOpen)}
                className="font-black text-xs text-[#8B0000] dark:text-red-400 flex items-center justify-between font-devanagari uppercase cursor-pointer"
              >
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> प्रदेश (पनियरा, महराजगंज, भिलाई, दुर्ग)</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${mobilePradeshOpen ? 'rotate-180' : ''}`} />
              </div>

              {mobilePradeshOpen && (
                <div className="grid grid-cols-3 gap-1.5 mt-2.5 pt-2 border-t border-red-200 font-devanagari text-xs">
                  {citiesHi.map((cityName, idx) => (
                    <Link
                      key={cityName}
                      to={`/pradesh?city=${encodeURIComponent(cityName)}`}
                      onClick={() => { setSelectedCity(cityName); setIsMobileNavOpen(false); }}
                      className="bg-white dark:bg-slate-700 border border-red-200 dark:border-slate-600 rounded-lg p-2 text-center font-bold text-xs hover:bg-red-100 text-black dark:text-white"
                    >
                      {language === 'en' ? citiesEn[idx] : cityName}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Bhavishya Jigyasa Options on Mobile (Single Clean Section) */}
            <div className="bg-amber-50 dark:bg-slate-800 rounded-xl p-3 border-2 border-amber-300 dark:border-amber-700">
              <p className="font-black text-xs text-[#8B0000] dark:text-amber-400 mb-2.5 flex items-center gap-1.5 font-devanagari uppercase">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>भविष्य जिज्ञासा</span>
              </p>
              <div className="grid grid-cols-2 gap-2 font-devanagari">
                {bhavishyaItems.map(b => (
                  <Link
                    key={b.path}
                    to={b.path}
                    onClick={() => setIsMobileNavOpen(false)}
                    className="bg-white dark:bg-slate-700 border border-amber-200 dark:border-slate-600 rounded-lg p-2 text-center text-xs font-black shadow-xs hover:bg-amber-100 flex items-center justify-center gap-1 text-black dark:text-white"
                  >
                    <span>{b.icon}</span>
                    <span>{b.name.split(' ')[0]}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Main Categories Grid */}
            <div className="grid grid-cols-2 gap-2">
              <Link to="/pradesh" onClick={() => setIsMobileNavOpen(false)} className={`p-2.5 rounded-lg text-center font-bold border ${location.pathname === '/pradesh' ? 'bg-[#8B0000] text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-200'} font-devanagari`}>प्रदेश</Link>
              {mainCategories.map(cat => (
                <Link key={cat.name} to={cat.path} onClick={() => setIsMobileNavOpen(false)} className={`p-2.5 rounded-lg text-center font-bold border ${location.pathname === cat.path ? 'bg-[#8B0000] text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-200'} ${language==='hi'?'font-devanagari':''}`}>{cat.name}</Link>
              ))}
            </div>

            <div className="flex gap-2">
              <Link to="/epaper" onClick={() => setIsMobileNavOpen(false)} className="flex-1 bg-[#8B0000] text-white p-2.5 rounded-lg text-center font-bold text-sm font-devanagari">📰 {t.nav.epaper}</Link>
              <Link to="/contact" onClick={() => setIsMobileNavOpen(false)} className="flex-1 bg-slate-900 text-white p-2.5 rounded-lg text-center font-bold text-sm">{t.header.contact}</Link>
            </div>
          </div>
        )}
      </nav>

      <MegaMenu isOpen={isMegaMenuOpen} onClose={() => setIsMegaMenuOpen(false)} />
    </header>
  );
};
