-- Add editorial fields without changing existing article IDs, slugs or content.
-- Back up the database before running. Run migration_news_admin.sql first if
-- the bundled articles have not yet been imported.
begin;
alter table public.articles add column if not exists deleted_at timestamptz;
alter table public.articles add column if not exists is_flash boolean default false;
alter table public.articles add column if not exists tags text[] default '{}';
alter table public.articles add column if not exists additional_images text[] default '{}';
alter table public.articles add column if not exists video_url text;
alter table public.articles add column if not exists previous_slugs text[] default '{}';
create or replace function public.remember_article_slug() returns trigger language plpgsql as $$
begin
  if old.slug is distinct from new.slug then
    new.previous_slugs := array(select distinct x from unnest(coalesce(old.previous_slugs,'{}'::text[]) || array[old.slug]) x);
  end if;
  return new;
end;
$$;
do $$ begin
  if not exists (select 1 from pg_trigger where tgname='remember_article_slug' and tgrelid='public.articles'::regclass) then
    create trigger remember_article_slug before update of slug on public.articles
      for each row execute function public.remember_article_slug();
  end if;
end $$;
create index if not exists idx_articles_deleted_at on public.articles(deleted_at);
-- Preserve links to bundled articles after import.
update public.articles set previous_slugs=array_append(coalesce(previous_slugs,'{}'::text[]),'news-20261220-bangladesh-clashes') where slug='bangladesh-clashes-five-dead-december-20-2026' and not ('news-20261220-bangladesh-clashes'=any(coalesce(previous_slugs,'{}'::text[])));
update public.articles set previous_slugs=array_append(coalesce(previous_slugs,'{}'::text[]),'news-20261220-up-newborn-care') where slug='varanasi-cholapur-kangaroo-mother-care-december-20-2026' and not ('news-20261220-up-newborn-care'=any(coalesce(previous_slugs,'{}'::text[])));
update public.articles set previous_slugs=array_append(coalesce(previous_slugs,'{}'::text[]),'news-20261220-magh-mela') where slug='prayagraj-magh-mela-preparations-december-20-2026' and not ('news-20261220-magh-mela'=any(coalesce(previous_slugs,'{}'::text[])));
update public.articles set previous_slugs=array_append(coalesce(previous_slugs,'{}'::text[]),'news-20261220-kanpur-centre-death') where slug='kanpur-deaddiction-centre-death-investigation-december-20-2026' and not ('news-20261220-kanpur-centre-death'=any(coalesce(previous_slugs,'{}'::text[])));

-- Preserve the legacy ticker table. Link existing articles when possible.
update public.articles a set is_breaking=true
from public.breaking_news b
where b.is_active and (b.start_at is null or b.start_at<=now())
  and (b.expires_at is null or b.expires_at>now())
  and (a.id=b.article_id or a.slug=regexp_replace(split_part(coalesce(b.link_url,''),'?',1),'^.*/','')
       or a.id::text=regexp_replace(split_part(coalesce(b.link_url,''),'?',1),'^.*/','')
       or lower(trim(a.title))=lower(trim(b.headline)));

-- Standalone ticker entries become articles. Existing titles and links are
-- matched first. The original ticker rows remain available for comparison.
insert into public.articles
  (title,title_hi,slug,content,subheadline,status,published_at,created_at,updated_at,is_breaking,language,source_url)
select b.headline, b.headline_hi, 'legacy-breaking-'||b.id::text,
  coalesce(nullif(b.headline_hi,''),b.headline), coalesce(nullif(b.headline_hi,''),b.headline),
  case when b.is_active and (b.start_at is null or b.start_at<=now())
    and (b.expires_at is null or b.expires_at>now()) then 'published' else 'draft' end,
  b.created_at,coalesce(b.created_at,now()),coalesce(b.updated_at,now()),
  b.is_active and (b.start_at is null or b.start_at<=now()) and (b.expires_at is null or b.expires_at>now()),'hi',b.link_url
from (
  select distinct on (lower(trim(coalesce(nullif(headline_hi,''),headline)))) *
  from public.breaking_news
  order by lower(trim(coalesce(nullif(headline_hi,''),headline))), created_at desc nulls last, id
) b
where b.article_id is null
  and not exists (
    select 1 from public.articles a
    where lower(trim(a.title))=lower(trim(b.headline))
       or (b.headline_hi is not null and lower(trim(coalesce(a.title_hi,'')))=lower(trim(b.headline_hi)))
       or a.slug=regexp_replace(split_part(coalesce(b.link_url,''),'?',1),'^.*/','')
       or a.id::text=regexp_replace(split_part(coalesce(b.link_url,''),'?',1),'^.*/','')
  )
on conflict (slug) do nothing;
commit;
