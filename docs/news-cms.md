# News CMS rollout

## Data sources and scope

The public site previously combined bundled articles, browser storage and Supabase articles. The admin list queried Supabase separately and stopped at 50 records. The ticker also read a separate breaking_news table. The public pages and management list now read the article service. The article table remains the shared source after migration. Browser-local fallback records are visible only in that browser and do not synchronize between devices.

The checked-in bundle contains four news articles. The isolated local workflow check saw four initial records and four after removing its temporary test record. The live Supabase total and published counts could not be obtained because the connection failed. No production data was changed. The local count cannot establish the production count or prove that all historical records are visible.

## Before running SQL

1. Obtain a current Supabase database backup and confirm its timestamp and availability. If using a direct PostgreSQL connection, an alternative is to export a custom-format dump with `pg_dump --format=custom --file=news-before.dump "$DATABASE_URL"`. Keep the connection string and backup private.
2. Export the result of `supabase/news_cms_audit.sql` from the SQL editor. Export article rows with IDs, slugs, content, image URLs, timestamps and SEO fields for comparison if a full dump is unavailable.
3. Review the existing breaking_news rows and their linked articles. The migration preserves the old table and imports unmatched standalone entries. Review the resulting draft and published records before publishing the site.

## Apply

Run `supabase/migration_news_admin.sql` once, followed by `supabase/migration_news_cms.sql` once in the Supabase SQL Editor. The first imports the bundled articles using their existing slugs, with conflict handling. The second adds editorial fields and slug history and links or imports legacy breaking entries. Neither script drops or deletes existing articles. Existing browser-local edits are not uploaded automatically. Export and reconcile any such edits before switching to the shared database.

The migrations require the existing schema from `supabase/schema.sql`. Do not run the full schema against an unfamiliar production project without reviewing it. After applying, rerun the audit and compare the export with the backup. Check article titles, content, image URLs, dates, slugs and SEO fields, and sample old links. If counts differ unexpectedly, stop the rollout and use the backup with your database administrator.

## Verification

Run `npm run lint`, `npm run build` and `node scripts/check-news-local.mjs`. The local check uses an in-memory store and a simulated unavailable database. It exercises editing, publishing, pagination, trash, restoration and permanent deletion of a temporary record. It does not contact the live database.

Open /admin/articles and /admin. Verify a temporary draft, publish, edit, unpublish, trash and restore it in the intended environment. Check a narrow screen, article images, category and state filters, and the public ticker. Check live counts using the audit SQL. Authentication and authorization changes are outside this implementation and have not been verified. The shared database and browser workflow remain unverified until these checks are completed.
