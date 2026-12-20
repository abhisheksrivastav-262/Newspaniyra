-- Read-only. Run before and after the migrations and export the results.
select count(*) as total_articles,
       count(*) filter (where status='published') as published_articles,
       count(*) filter (where status='draft') as draft_articles,
       count(*) filter (where is_breaking) as breaking_articles,
       count(*) filter (where is_featured) as featured_articles,
       count(*) filter (where is_trending) as trending_articles
from public.articles;

select slug, count(*) from public.articles group by slug having count(*)>1;

select id,slug,title,title_hi,status,published_at,created_at,updated_at,
       hero_image_url,hero_image_caption,content,seo_title,seo_description,seo_keywords
from public.articles order by id;

select count(*) as legacy_ticker_rows from public.breaking_news;
