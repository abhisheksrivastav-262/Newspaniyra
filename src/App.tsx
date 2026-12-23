import React, { useEffect, lazy, Suspense } from 'react';
import { NewsSkeleton } from './components/news/NewsLoading';
import { BrowserRouter, Routes, Route, useLocation, Outlet } from 'react-router-dom';
import { NewsProvider } from './context/NewsContext';
import { AuthProvider } from './context/AuthContext';
import { GlobalHeader } from './components/common/GlobalHeader';
import { BreakingTicker } from './components/common/BreakingTicker';
import { GlobalFooter } from './components/common/GlobalFooter';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { MessageCircle, Phone } from 'lucide-react';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { AdminLayout } from './components/admin/AdminLayout';

import { HomePage } from './pages/HomePage';
const ArticlePage=lazy(()=>import('./pages/ArticlePage').then(m=>({default:m.ArticlePage})));
import { CategoryPage } from './pages/CategoryPage';
const StatePage=lazy(()=>import('./pages/StatePage').then(m=>({default:m.StatePage})));
const CityPage=lazy(()=>import('./pages/CityPage').then(m=>({default:m.CityPage})));
const LivePage=lazy(()=>import('./pages/LivePage').then(m=>({default:m.LivePage})));
const VideosPage=lazy(()=>import('./pages/VideosPage').then(m=>({default:m.VideosPage})));
const PhotosPage=lazy(()=>import('./pages/PhotosPage').then(m=>({default:m.PhotosPage})));
const WebStoriesPage=lazy(()=>import('./pages/WebStoriesPage').then(m=>({default:m.WebStoriesPage})));
const EpaperPage=lazy(()=>import('./pages/EpaperPage').then(m=>({default:m.EpaperPage})));
const EpaperReadPage=lazy(()=>import('./pages/EpaperReadPage').then(m=>({default:m.EpaperReadPage})));
const SubscribePage=lazy(()=>import('./pages/SubscribePage').then(m=>({default:m.SubscribePage})));
const ProfilePage=lazy(()=>import('./pages/ProfilePage').then(m=>({default:m.ProfilePage})));
const LoginPage=lazy(()=>import('./pages/LoginPage').then(m=>({default:m.LoginPage})));
const AuthorsPage=lazy(()=>import('./pages/AuthorsPage').then(m=>({default:m.AuthorsPage})));
const AuthorDetailPage=lazy(()=>import('./pages/AuthorDetailPage').then(m=>({default:m.AuthorDetailPage})));
const PodcastsPage=lazy(()=>import('./pages/PodcastsPage').then(m=>({default:m.PodcastsPage})));
const StaticPage=lazy(()=>import('./pages/StaticPage').then(m=>({default:m.StaticPage})));
const BhavishyaPage=lazy(()=>import('./pages/BhavishyaPage').then(m=>({default:m.BhavishyaPage})));

const AdminLogin=lazy(()=>import('./pages/admin/AdminLogin').then(m=>({default:m.AdminLogin})));
const Dashboard=lazy(()=>import('./pages/admin/Dashboard').then(m=>({default:m.Dashboard})));
const ArticlesList=lazy(()=>import('./pages/admin/ArticlesList').then(m=>({default:m.ArticlesList})));
const ArticlePreview=lazy(()=>import('./pages/admin/ArticlePreview').then(m=>({default:m.ArticlePreview})));
const ArticleEditor=lazy(()=>import('./pages/admin/ArticleEditor').then(m=>({default:m.ArticleEditor})));
const MediaLibrary=lazy(()=>import('./pages/admin/MediaLibrary').then(m=>({default:m.MediaLibrary})));
const CategoriesManager=lazy(()=>import('./pages/admin/CategoriesManager').then(m=>({default:m.CategoriesManager})));
const EpaperManager=lazy(()=>import('./pages/admin/EpaperManager').then(m=>({default:m.EpaperManager})));
const AuthorsManager=lazy(()=>import('./pages/admin/AuthorsManager').then(m=>({default:m.AuthorsManager})));
const BreakingManager=lazy(()=>import('./pages/admin/BreakingManager').then(m=>({default:m.BreakingManager})));
const LocationsManager=lazy(()=>import('./pages/admin/LocationsManager').then(m=>({default:m.LocationsManager})));
const HomepageBuilder=lazy(()=>import('./pages/admin/HomepageBuilder').then(m=>({default:m.HomepageBuilder})));
const NavigationManager=lazy(()=>import('./pages/admin/NavigationManager').then(m=>({default:m.NavigationManager})));
const AdvertisementsManager=lazy(()=>import('./pages/admin/AdvertisementsManager').then(m=>({default:m.AdvertisementsManager})));
const SeoManager=lazy(()=>import('./pages/admin/SeoManager').then(m=>({default:m.SeoManager})));
const CommentsManager=lazy(()=>import('./pages/admin/CommentsManager').then(m=>({default:m.CommentsManager})));
const SubscribersManager=lazy(()=>import('./pages/admin/SubscribersManager').then(m=>({default:m.SubscribersManager})));
const AnalyticsDashboard=lazy(()=>import('./pages/admin/AnalyticsDashboard').then(m=>({default:m.AnalyticsDashboard})));
const ActivityLog=lazy(()=>import('./pages/admin/ActivityLog').then(m=>({default:m.ActivityLog})));

const SiteSettingsManager=lazy(()=>import('./pages/admin/SiteSettingsManager').then(m=>({default:m.SiteSettingsManager})));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
};

class PageErrorBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-screen grid place-items-center bg-[#FEFCF8] p-6 text-center text-slate-900">
        <div>
          <h1 className="text-xl font-bold">यह पेज लोड नहीं हो पाया।</h1>
          <p className="mt-2">कृपया दोबारा कोशिश करें।</p>
          <button type="button" onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-[#8B0000] px-4 py-2 font-bold text-white">
            दोबारा कोशिश करें
          </button>
        </div>
      </main>
    );
  }
}

const PublicLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-[#FEFCF8] dark:bg-slate-950 text-[#121212] dark:text-slate-100 font-sans selection:bg-red-200 pb-16 lg:pb-0">
    <GlobalHeader />
    <BreakingTicker />
    <main className="flex-1"><Suspense fallback={<NewsSkeleton/>}><Outlet /></Suspense></main>
    <GlobalFooter />
    <MobileBottomNav />
    <div className="fixed right-3 bottom-[88px] lg:bottom-5 z-50 flex flex-col gap-2">
      <a href="tel:+919415117553" aria-label="Call News Paniyara" title="Call" className="grid h-11 w-11 place-items-center rounded-full bg-[#b51220] text-white shadow-lg"><Phone className="h-5 w-5" /></a>
      <a href="https://wa.me/919415117553" aria-label="WhatsApp News Paniyara" title="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full bg-green-700 text-white shadow-lg"><MessageCircle className="h-5 w-5" /></a>
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <PageErrorBoundary>
      <AuthProvider>
        <NewsProvider>
          <ScrollToTop />
          <Suspense fallback={<NewsSkeleton/>}><Routes>
            {/* Admin Login - public */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Protected Admin Area */}
            <Route path="/admin" element={<ProtectedRoute><AdminLayout><Suspense fallback={<NewsSkeleton/>}><Outlet /></Suspense></AdminLayout></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="articles" element={<ArticlesList />} />
              <Route path="articles/new" element={<ArticleEditor />} />
              <Route path="articles/:id/edit" element={<ArticleEditor />} />
              <Route path="articles/:id/preview" element={<ArticlePreview />} />
              <Route path="categories" element={<CategoriesManager />} />
              <Route path="locations" element={<LocationsManager />} />
              <Route path="authors" element={<AuthorsManager />} />
              <Route path="media" element={<MediaLibrary />} />
              <Route path="breaking-news" element={<BreakingManager />} />
              <Route path="epaper" element={<EpaperManager />} />
              <Route path="homepage" element={<HomepageBuilder />} />
              <Route path="navigation" element={<NavigationManager />} />
              <Route path="advertisements" element={<AdvertisementsManager />} />
              <Route path="seo" element={<SeoManager />} />
              <Route path="comments" element={<CommentsManager />} />
              <Route path="subscribers" element={<SubscribersManager />} />
              <Route path="analytics" element={<AnalyticsDashboard />} />
              <Route path="activity" element={<ActivityLog />} />
              <Route path="settings" element={<SiteSettingsManager />} />
            </Route>

            {/* Dedicated Immersive E-Paper Reader View (Swadesh News / Layout-365 Style) */}
            <Route path="/epaper/read/:id" element={<EpaperReadPage />} />
            <Route path="/epaper/read" element={<EpaperReadPage />} />

            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/article/:articleId" element={<ArticlePage />} />
              <Route path="/desh-videsh" element={<CategoryPage defaultCategory="देश विदेश" />} />
              <Route path="/pradesh" element={<CategoryPage defaultCategory="प्रदेश" />} />
              <Route path="/khel" element={<CategoryPage defaultCategory="खेल" />} />
              <Route path="/dharm" element={<CategoryPage defaultCategory="धर्म" />} />
              <Route path="/manoranjan" element={<CategoryPage defaultCategory="मनोरंजन" />} />
              <Route path="/vichar" element={<CategoryPage defaultCategory="विचार" />} />
              <Route path="/lifestyle-health" element={<CategoryPage defaultCategory="लाइफस्टाइल & हेल्थ" />} />
              <Route path="/tech" element={<CategoryPage defaultCategory="टेक" />} />
              <Route path="/technology" element={<CategoryPage defaultCategory="टेक" />} />
              <Route path="/india" element={<CategoryPage defaultCategory="देश विदेश" />} />
              <Route path="/world" element={<CategoryPage defaultCategory="देश विदेश" />} />
              <Route path="/politics" element={<CategoryPage defaultCategory="Politics" />} />
              <Route path="/business" element={<CategoryPage defaultCategory="Business" />} />
              <Route path="/cricket" element={<CategoryPage defaultCategory="खेल" />} />
              <Route path="/sports" element={<CategoryPage defaultCategory="खेल" />} />
              <Route path="/entertainment" element={<CategoryPage defaultCategory="मनोरंजन" />} />
              <Route path="/bollywood" element={<CategoryPage defaultCategory="मनोरंजन" />} />
              <Route path="/lifestyle" element={<CategoryPage defaultCategory="लाइफस्टाइल & हेल्थ" />} />
              <Route path="/opinion" element={<CategoryPage defaultCategory="विचार" />} />
              <Route path="/health" element={<CategoryPage defaultCategory="लाइफस्टाइल & हेल्थ" />} />
              <Route path="/automobile" element={<CategoryPage defaultCategory="टेक" />} />
              <Route path="/travel" element={<CategoryPage defaultCategory="प्रदेश" />} />
              <Route path="/bhavishya" element={<BhavishyaPage />} />
              <Route path="/bhavishya/:tab" element={<BhavishyaPage />} />
              <Route path="/bhavishyavani" element={<BhavishyaPage />} />
              <Route path="/rashifal" element={<BhavishyaPage />} />
              <Route path="/panchang" element={<BhavishyaPage />} />
              <Route path="/vrat-tyohar" element={<BhavishyaPage />} />
              <Route path="/category/:categorySlug" element={<CategoryPage />} />
              <Route path="/c/:categorySlug" element={<CategoryPage />} />
              <Route path="/search" element={<CategoryPage defaultCategory="search" />} />
              <Route path="/latest" element={<CategoryPage defaultCategory="latest" />} />
              <Route path="/breaking" element={<CategoryPage defaultCategory="breaking" />} />
              <Route path="/featured" element={<CategoryPage defaultCategory="featured" />} />
              <Route path="/local" element={<CategoryPage defaultCategory="local" />} />
              <Route path="/state/:stateId" element={<StatePage />} />
              <Route path="/city/:stateId/:cityName" element={<CityPage />} />
              <Route path="/live" element={<LivePage />} />
              <Route path="/videos" element={<VideosPage />} />
              <Route path="/photos" element={<PhotosPage />} />
              <Route path="/web-stories" element={<WebStoriesPage />} />
              <Route path="/epaper" element={<EpaperPage />} />
              <Route path="/subscribe" element={<SubscribePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/authors" element={<AuthorsPage />} />
              <Route path="/author/:authorId" element={<AuthorDetailPage />} />
              <Route path="/podcasts" element={<PodcastsPage />} />
              <Route path="/page/:pageSlug" element={<StaticPage />} />
              <Route path="/about" element={<StaticPage />} />
              <Route path="/editorial-policy" element={<StaticPage />} />
              <Route path="/contact" element={<StaticPage />} />
              <Route path="/privacy" element={<StaticPage />} />
              <Route path="/terms" element={<StaticPage />} />
              <Route path="/advertise" element={<StaticPage />} />
              <Route path="/:categorySlug" element={<CategoryPage />} />
              <Route path="*" element={<HomePage />} />
            </Route>
          </Routes></Suspense>
        </NewsProvider>
      </AuthProvider>
      </PageErrorBoundary>
    </BrowserRouter>
  );
}
