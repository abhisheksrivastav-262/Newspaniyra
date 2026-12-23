# News portal synchronization

## Implementation

The public feed and Manage News use the same articles table when the database is available. The public feed selects published records and excludes trash and marked demo stories. Admin pagination includes all statuses and offers a separate trash view. Browser-local fallback remains available while the database is offline and is explicitly identified in the admin list. Local edits do not sync across devices.

The homepage has a lead story, latest feed with Load More, breaking and featured sections, a featured slider, and regional, local, sports, entertainment and religion sections. Empty sections are omitted. Regional feeds prioritize Uttar Pradesh and Chhattisgarh. Category and location feeds also support Load More. Search includes Hindi titles and locations. The latest feed can overlap with editorial sections.

## Database rollout

The live database request failed in this environment. No live records or credentials were changed. Existing local-only edits must be reconciled before switching to the shared database.

After taking a backup and reviewing existing records, follow the migration order in [news-cms.md](news-cms.md). The optional `supabase/import_verified_news_20261220.sql` adds five short Hindi summaries with links to their sources. It skips matching slugs and source URLs and leaves existing records unchanged. Review syndicated copies with different URLs before running it. Two stories are marked featured. The source images are remote references; confirm image reuse rights before publication. The PTI/The Wire entry has no image. The import has not been applied or validated against the live database.

Sources include [Chhattisgarh missions](https://indianexpress.com/article/news-today/chhattisgarh-cm-vishnu-deo-sai-five-new-missions-ai-tourism-startups-sports-three-years-government-11005341/), [UP cabinet proposal](https://indianexpress.com/article/explained/uttar-pradesh-hazardous-chinese-manjha-ban-bill-2026-explained-11012017/), [cricket](https://indianexpress.com/article/sports/cricket/shubman-gill-virat-kohli-tons-india-defeat-sri-lanka-9-wickets-11013061/), [film bookings](https://indianexpress.com/article/entertainment/bollywood/king-advance-booking-shah-rukh-khan-film-beats-jawan-sells-2-09-lakh-tickets-earns-rs-8-34-cr-11012648/) and [Ayodhya event announcement](https://m.thewire.in/article/ptiprnews/ayodhya-to-host-two-day-awadh-geeta-shankhnaad-to-mark-40-years-of-geeta-pariwar).

## Counts and verification

- Live total, published, manageable, publicly accessible and missing counts remain unknown.
- The isolated offline fixture contained 4 total, 4 published/public and 4 manageable records. This is not a production count.
- `supabase/news_portal_counts.sql` provides read-only database counts and lists published records excluded as demo. Public eligibility is a database estimate. Verify actual URLs and admin rows in the running site after rollout.
- `npm run lint`, `npm run build`, `node scripts/check-news-local.mjs` and `node scripts/check-news-sections.mjs` passed.
- The isolated workflow created, edited, published, unpublished, trashed, restored and removed only a temporary in-memory record. The live admin UI could not be tested because local browser access was unavailable.
- The production build emitted a bundle-size warning.

## Modified files

- `src/App.tsx`
- `src/components/common/SearchModal.tsx`
- `src/components/news/ArticleGrid.tsx`
- `src/components/news/StoryCard.tsx`
- `src/context/NewsContext.tsx`
- `src/lib/newsSections.ts`
- `src/pages/CategoryPage.tsx`
- `src/pages/CityPage.tsx`
- `src/pages/HomePage.tsx`
- `src/pages/StatePage.tsx`
- `src/services/articles.ts`
- `src/types.ts`
- `scripts/check-news-local.mjs`
- `scripts/check-news-sections.mjs`
- `supabase/import_verified_news_20261220.sql`
- `supabase/news_portal_counts.sql`
- `docs/news-portal-sync.md`
