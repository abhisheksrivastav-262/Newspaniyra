# News loading investigation

## Findings

The original public provider waited for both a full-body, all-pages article query and a location request. The location service also made a migration-check request. The PostgREST client retries failed GET requests by default and the provider had no overall timeout. The configured database hostname failed to resolve (Node reported ENOTFOUND). The exact cause of the reported browser hang cannot be established without browser access.

## Changes

- Added a Vite and Vercel news endpoint with a four-second database deadline, no automatic request retries, server-side error logging, published-only filtering and soft-delete filtering where the column exists.
- Homepage requests 16 card projections. Full article content loads on the detail page. Categories, search, location and media feeds use separate paginated requests. Lower homepage sections load as they approach the viewport.
- Added five-second client deadlines, skeletons, Hindi error/retry states, short in-memory deduplication and invalidation on editorial changes. Polling refreshes open feeds.
- Split non-homepage routes into lazy chunks. The header logo is preloaded in WebP, and existing thumbnail URLs are preferred for cards. The lead image has priority.
- Optional indexes are in `supabase/news_feed_indexes.sql`. They have not been applied. Review query plans in the target database first.

## Measurements

- Original direct article query: approximately 7,034 ms, failed after retries in this environment.
- New local `/api/news?section=home&limit=16`: 22 ms, HTTP 503. This is a failed response, not a successful news load.
- Local homepage HTML: 40 ms, HTTP 200 after changes. Browser rendering time before and after could not be measured.
- The earlier homepage HTTP attempt inside the sandbox failed to connect. No comparable before-render measurement is available.
- Published count is unknown because the database request failed.

## Verification

TypeScript and production build passed. The build retains a chunk-size warning. The isolated API fixture passed pagination, card projection, published filtering, category filtering, delayed and failed requests. The isolated local editorial workflow passed with four fixture records. The running local HTTP endpoint returned 503 for home, breaking, sports and detail requests.

Browser access was unavailable, so desktop/mobile rendering, real article images, and an actual admin publish were not verified. News visibility and the 1–2 second target remain unverified. Restore DNS/connectivity to the configured Supabase project, or supply the correct project URL and matching publishable key in the environment. Do not reset the database.

## Files changed for performance

- `index.html`, `vite.config.ts`, `vercel.json`, `api/news.ts`, `server/newsApi.ts`
- `src/App.tsx`, `src/context/NewsContext.tsx`, `src/types.ts`
- `src/hooks/usePublicNews.ts`, `src/services/publicNews.ts`, `src/services/articles.ts`, `src/services/locations.ts`, `src/services/newsDatabase.ts`
- `src/components/common/BreakingTicker.tsx`, `GlobalHeader.tsx`, `GlobalFooter.tsx`, `SearchModal.tsx` in the same directory
- `src/components/news/ArticleGrid.tsx`, `NewsLoading.tsx`, `StoryCard.tsx` in the same directory
- `src/pages/HomePage.tsx`, `CategoryPage.tsx`, `ArticlePage.tsx`, `StatePage.tsx`, `CityPage.tsx`, `LivePage.tsx`, `AuthorsPage.tsx`, `AuthorDetailPage.tsx`, `PhotosPage.tsx`, `VideosPage.tsx`, `WebStoriesPage.tsx`, `ProfilePage.tsx` in the same directory
- `public/assets/news-paniyara-logo.webp`
- `scripts/check-public-news-api.mjs`, `supabase/news_feed_indexes.sql`, `docs/news-performance.md`
