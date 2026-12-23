import { createClient } from '@supabase/supabase-js';
import type { IncomingMessage, ServerResponse } from 'node:http';

type Environment = Record<string, string | undefined>;
const categoryGroups: Record<string,string[]> = {
  sports:['sports','cricket'], entertainment:['entertainment','bollywood'],
  religion:['religion','religious','culture','festival','dharma','spiritual'],
  'देश विदेश':['india','world','national'], 'विचार':['opinion','explainer','explainers','editorial'],
  'टेक':['technology','tech','startups','automobile'], 'लाइफस्टाइल & हेल्थ':['lifestyle','health','wellness']
};
const aliases:Record<string,string> = {'खेल':'sports','धर्म':'religion','मनोरंजन':'entertainment',
  'manoranjan':'entertainment','khel':'sports','dharm':'religion','tech':'टेक',
  'प्रदेश':'pradesh','state news':'pradesh','स्थानीय':'local'};
const cardFields='id,title,title_hi,slug,subheadline,excerpt,category_id,state_id,city_id,author_id,hero_image_url,hero_image_caption,thumbnail_url,published_at,created_at,is_breaking,is_featured,is_lead,is_trending,is_exclusive,views_count,subcategory,categories(id,name,name_hi,slug),authors(id,name,slug,avatar_url),state:locations!articles_state_id_fkey(name,name_hi),city:locations!articles_city_id_fkey(name,name_hi)';
const missingColumn=(e:any,col:string)=>['42703','PGRST204'].includes(e?.code) && String(e.message).includes(col);
const safeLog=(e:any)=>({code:e?.cause?.code || String(e?.details || '').match(/\b(ENOTFOUND|ETIMEDOUT|ECONNRESET|ECONNREFUSED)\b/)?.[1] || e?.code || e?.name || 'NEWS_REQUEST_FAILED',
  message: String(e?.message || 'News request failed').slice(0,240).replace(/https?:\/\/\S+/g,'[url]')});
export function createNewsHandler(env:Environment) {
  const url=env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const key=env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY;
  const db=url && key ? createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}) : null;
  let supportsFlash=true, supportsDemo=true;
  return async (req:IncomingMessage,res:ServerResponse) => {
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('Cache-Control','no-store');
    const send=(status:number,body:unknown)=>{res.statusCode=status;res.end(JSON.stringify(body));};
    if(req.method!=='GET') return send(405,{error:'Method not allowed'});
    if(!db) { console.error('[news-api]', 'Database configuration is missing'); return send(503,{error:'NEWS_UNAVAILABLE'}); }
    const params=new URL(req.url || '/', 'http://localhost').searchParams;
    const raw=(params.get('section') || 'latest').trim().toLowerCase();
    const signal=AbortSignal.timeout(4000);
    if(raw==='authors') {
      try {
        const result=await db.from('authors').select('id,name,name_hi,slug,designation,avatar_url').eq('is_active',true).order('name').abortSignal(signal).retry(false);
        if(result.error) throw result.error;
        return send(200,{authors:result.data || []});
      } catch(e) {console.error('[news-api]',safeLog(e));return send(503,{error:'NEWS_UNAVAILABLE'});}
    }
    const detail=params.get('id');
    const section=aliases[raw] || aliases[raw.replace(/-/g,' ')] || raw;
    const offset=Math.max(0,Math.min(100000,Math.floor(Number(params.get('offset')) || 0)));
    const limit=Math.max(1,Math.min(20,Math.floor(Number(params.get('limit')) || 16)));
    const term=(params.get('q') || '').trim().slice(0,100).replace(/[,%()*]/g,' ').trim();
    try {
      const run=async (withDeleted:boolean,withFlash:boolean,withDemo:boolean) => {
        let fields=detail ? '*,categories(id,name,name_hi,slug),authors(id,name,slug,avatar_url),state:locations!articles_state_id_fkey(name,name_hi),city:locations!articles_city_id_fkey(name,name_hi)' : cardFields;
        if(!detail && !['latest','home','search','breaking','featured','pradesh','local','videos','photos','webstories'].includes(section)) fields=fields.replace('categories(', 'categories!inner(');
        if(withFlash && !detail) fields+=',is_flash';
        if(withDemo && !detail) fields+=',is_demo';
        if(!detail && section==='videos') fields+=',video_url';
        if(!detail && section==='photos') fields+=',additional_images';
        let query=db.from('articles').select(fields).eq('status','published').abortSignal(signal).retry(false);
        if(withDeleted) query=query.is('deleted_at',null);
        if(detail) {
          const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(detail);
          const escaped=detail.replace(/[,%()*{}]/g,'');
          query=uuid ? query.eq('id',detail) : query.or('slug.eq.'+escaped+',previous_slugs.cs.{'+escaped+'}');
        } else {
          if(section==='breaking') query=withFlash ? query.or('is_breaking.eq.true,is_flash.eq.true') : query.eq('is_breaking',true);
          else if(section==='featured') query=query.eq('is_featured',true);
          else if(section==='webstories') query=query.or('is_featured.eq.true,is_lead.eq.true');
          else if(section==='pradesh') query=query.not('state_id','is',null);
          else if(section==='local') query=query.not('city_id','is',null);
          else if(section==='videos') query=query.not('video_url','is',null);
          else if(section==='photos') query=query.not('additional_images','eq','{}');
          else if(!['latest','search','home'].includes(section)) {
            const slugs=categoryGroups[section] || [section.replace(/\s+/g,'-')];
            // An inner category relation filters the article rows as well.
            query=query.in('categories.slug',slugs);
          }
          if(params.get('author')) query=query.eq('author_id',params.get('author'));
          if(params.get('ids')) {
            const ids=(params.get('ids') || '').split(',').filter(id=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)).slice(0,100);
            query=query.in('id',ids.length ? ids : ['00000000-0000-0000-0000-000000000000']);
          }
          for(const [param,column] of [['state','state_id'],['city','city_id']] as const) {
            const value=params.get(param);
            if(!value) continue;
            let id=value;
            if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(value)) {
              const label=value.replace(/[,%()*]/g,'');
              const location=await db.from('locations').select('id').or('slug.eq.'+label+',name.ilike.'+label+',name_hi.eq.'+label).limit(1).abortSignal(signal).retry(false);
              if(location.error) throw location.error;
              id=location.data?.[0]?.id || '00000000-0000-0000-0000-000000000000';
            }
            query=query.eq(column,id);
          }
          if(term) {
            const pattern='%'+term+'%';
            const [cats,authors,locations]=await Promise.all([
              db.from('categories').select('id').or('name.ilike.'+pattern+',name_hi.ilike.'+pattern).abortSignal(signal).retry(false),
              db.from('authors').select('id').ilike('name',pattern).abortSignal(signal).retry(false),
              db.from('locations').select('id').or('name.ilike.'+pattern+',name_hi.ilike.'+pattern).abortSignal(signal).retry(false)
            ]);
            const clauses=['title.ilike.'+pattern,'title_hi.ilike.'+pattern,'subheadline.ilike.'+pattern,'content.ilike.'+pattern];
            const ids=(r:any)=>r.data?.map((x:any)=>x.id).join(',');
            if(ids(cats)) clauses.push('category_id.in.('+ids(cats)+')');
            if(ids(authors)) clauses.push('author_id.in.('+ids(authors)+')');
            if(ids(locations)) for(const col of ['state_id','city_id','district_id']) clauses.push(col+'.in.('+ids(locations)+')');
            query=query.or(clauses.join(','));
          }
          if(section==='home') query=query.order('is_lead',{ascending:false,nullsFirst:false});
          query=query.order(params.get('sort')==='popular'?'views_count':'published_at',{ascending:false,nullsFirst:false})
            .order('id').range(offset,offset+limit);
        }
        if(detail) query=query.limit(1);
        return await query;
      };
      // The optional CMS migration may not have been applied yet.
      let withDeleted=true;
      let result=await run(withDeleted,supportsFlash,supportsDemo);
      for(let attempt=0;attempt<3 && result.error;attempt++) {
        if(withDeleted && missingColumn(result.error,'deleted_at')) withDeleted=false;
        else if(supportsFlash && missingColumn(result.error,'is_flash')) supportsFlash=false;
        else if(supportsDemo && missingColumn(result.error,'is_demo')) supportsDemo=false;
        else break;
        result=await run(withDeleted,supportsFlash,supportsDemo);
      }
      if(detail && missingColumn(result.error,'previous_slugs')) {
        const escaped=detail.replace(/[,%()*{}]/g,'');
        result=await db.from('articles').select('*,categories(id,name,name_hi,slug),authors(id,name,slug,avatar_url),state:locations!articles_state_id_fkey(name,name_hi),city:locations!articles_city_id_fkey(name,name_hi)').eq('status','published').eq('slug',escaped).abortSignal(signal).retry(false).limit(1);
        if(!result.error && (result.data?.[0] as any)?.deleted_at) result.data=[];
      }
      if(result.error) throw result.error;
      const rows=(result.data || []) as any[];
      const hasMore=!detail && rows.length>limit;
      const articles=rows.slice(0,detail?1:limit)
        .filter(r=>!r.is_demo && !/^\s*\[(DEMO|डेमो)/i.test(r.title))
        .map(r=>({
          id:r.id,slug:r.slug,title:r.title,hindiTitle:r.title_hi || r.title,
          subheadline:r.subheadline || r.excerpt || '',content:detail ? (typeof r.content==='string'?[r.content]:r.content || []) : [],
          category:r.categories?.name || 'India',categorySlug:r.categories?.slug,categoryNameHi:r.categories?.name_hi,
          subcategory:r.subcategory,state:r.state?.name_hi || r.state?.name,city:r.city?.name_hi || r.city?.name,
          author:{id:r.authors?.id || '',name:r.authors?.name || 'न्यूज़ पनियरा डेस्क',role:'Reporter',avatar:r.authors?.avatar_url || '/assets/news-paniyara-logo.webp',bio:''},
          publishedAt:r.published_at || r.created_at,readTimeMinutes:3,
          heroImage:r.hero_image_url || '',thumbnailImage:r.thumbnail_url || '',imageCaption:r.hero_image_caption || '',
          sourceName:r.source_name,sourceUrl:r.source_url,previousSlugs:r.previous_slugs || [],
          seoTitle:r.seo_title,seoDescription:r.seo_description,seoKeywords:r.seo_keywords,
          isFlash:r.is_flash,isFeatured:r.is_featured,isBreaking:r.is_breaking,isLeadHero:r.is_lead,
          isTrending:r.is_trending,isExclusive:r.is_exclusive,tags:r.tags || [],
          additionalImages:r.additional_images || [],videoUrl:r.video_url,viewsCount:r.views_count || 0,commentsCount:0,sharesCount:0
        }));
      return send(200,{articles,hasMore,nextOffset:offset+limit});
    } catch(e) {
      console.error('[news-api]',safeLog(e));
      return send(503,{error:'NEWS_UNAVAILABLE'});
    }
  };
}
