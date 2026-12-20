import { supabase } from '../lib/supabase';
import { hasNewsMigration } from './newsDatabase';
import { mockArticles } from '../data/mockNewsData';

export type ArticleStatus = 'draft'|'review'|'scheduled'|'published'|'unpublished'|'archived';
export interface DbArticle {
  id: string; title: string; title_hi?: string; slug: string; subheadline?: string; content: string; excerpt?: string;
  category_id?: string; subcategory?: string; state_id?: string; district_id?: string; city_id?: string; locality?: string;
  author_id?: string; hero_image_url?: string; hero_image_caption?: string; thumbnail_url?: string;
  source_name?: string; source_url?: string;
  deleted_at?: string | null; previous_slugs?:string[]; is_flash?: boolean; tags?: string[]; additional_images?: string[]; video_url?: string;
  status: ArticleStatus; published_at?: string; scheduled_at?: string;
  seo_title?: string; seo_description?: string; seo_keywords?: string; canonical_url?: string;
  og_title?: string; og_description?: string; og_image?: string; twitter_image?: string;
  is_breaking: boolean; is_featured: boolean; is_trending: boolean; is_lead: boolean; is_exclusive: boolean;
  is_editors_pick?: boolean; is_video?: boolean; is_photo?: boolean;
  views_count: number; language: 'hi'|'en'; created_at: string; updated_at: string;
  categories?: { id:string; name:string; name_hi:string; slug:string };
  authors?: { id:string; name:string; slug:string; avatar_url:string };
}

const LS = 'cj_articles_db';
function readLocal(): DbArticle[] {
  const raw = localStorage.getItem(LS);
  let existing: DbArticle[] = [];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (localStorage.getItem('cj_news_seed_v2')) return parsed;
        existing = parsed;
      }
    } catch {}
  }
  const seeded: DbArticle[] = mockArticles.map(m => ({
    id: m.id, title: m.title, title_hi: m.hindiTitle, slug: m.slug, subheadline: m.subheadline,
    content: m.content.join('\n\n'), excerpt: m.subheadline, subcategory: m.subcategory, category_id: 'cat-'+m.category,
    author_id: m.author.id, state_id: m.state === 'उत्तर प्रदेश' ? 'loc-up' : undefined,
    city_id: m.city === 'वाराणसी' ? 'loc-varanasi' : m.city === 'प्रयागराज' ? 'loc-prayagraj' : m.city === 'कानपुर' ? 'loc-kanpur' : undefined,
    hero_image_url: m.heroImage, hero_image_caption: m.imageCaption, source_name: m.sourceName, source_url: m.sourceUrl,
    status: 'published', published_at: m.publishedAt, created_at: m.publishedAt, updated_at: m.publishedAt,
    is_breaking: !!m.isBreaking, is_featured: !!m.isLeadHero, is_lead: !!m.isLeadHero,
    is_trending: !!m.isTrending, is_exclusive: !!m.isExclusive, views_count: m.viewsCount, language: 'hi',
    categories: { id: 'cat-'+m.category, name: m.category, name_hi: m.category, slug: m.category.toLowerCase() },
    authors: { id: m.author.id, name: m.author.name, slug: m.author.id, avatar_url: m.author.avatar }
  }));
  const merged = [...existing, ...seeded.filter(s => !existing.some(r => r.id === s.id))];
  localStorage.setItem(LS, JSON.stringify(merged));
  localStorage.setItem('cj_news_seed_v2', '1');
  return merged;
}
function writeLocal(rows: DbArticle[]) {
  localStorage.setItem(LS, JSON.stringify(rows));
  window.dispatchEvent(new Event('news-updated'));
}
function offline(error: any) {
  return /failed to fetch|fetch failed|could not find the table|placeholder|networkerror|does not exist/i.test(error?.message || '');
}
function localId(id: string) { return readLocal().some(a => a.id === id) || /^(news-|local-)/.test(id); }
function localRelations(row: DbArticle): DbArticle {
  try {
    const cats = JSON.parse(localStorage.getItem('cj_categories_db') || '[]');
    const authors = JSON.parse(localStorage.getItem('cj_authors_db') || '[]');
    return { ...row, categories: cats.find((c:any)=>c.id === row.category_id) || (row.category_id && row.categories?.id !== row.category_id ? { id:row.category_id, name:row.category_id.replace(/^cat-/, ''), name_hi:row.category_id.replace(/^cat-/, ''), slug:row.category_id.replace(/^cat-/, '').toLowerCase() } : row.categories),
      authors: authors.find((a:any)=>a.id === row.author_id) || row.authors || (()=>{const a=mockArticles.find(a=>a.author.id===row.author_id)?.author; return a ? {id:a.id,name:a.name,slug:a.id,avatar_url:a.avatar} : undefined;})() };
  } catch { return row; }
}
async function remoteList(): Promise<DbArticle[]> {
  const rows: DbArticle[] = [];
  for (let offset=0; ; offset+=500) {
    const { data, error } = await supabase.from('articles')
      .select('*, categories(id,name,name_hi,slug), authors(id,name,slug,avatar_url)')
      .order('updated_at', { ascending:false }).range(offset, offset+499);
    if (error) throw error;
    rows.push(...(data as DbArticle[]));
    if (data.length < 500) return rows;
  }
}
export interface NewsFilters {
  status?: string; flag?: string; category?: string; state?: string; district?: string;
  author?: string; search?: string; from?: string; to?: string; trash?: boolean;
}
async function cmsAvailable() {
  try { const {error}=await supabase.from('articles').select('deleted_at,is_flash,tags,additional_images,video_url').limit(0); return !error; }
  catch { return false; }
}
function matches(row:DbArticle, f:NewsFilters, locations:any[], cats:any[], authors:any[]) {
  if (!!row.deleted_at !== !!f.trash) return false;
  if (f.status && row.status!==f.status) return false;
  if (f.flag && !(row as any)[f.flag]) return false;
  if (f.category && row.category_id!==f.category) return false;
  if (f.state && row.state_id!==f.state) return false;
  if (f.district && row.district_id!==f.district) return false;
  if (f.author && row.author_id!==f.author) return false;
  const date=(row.published_at || row.created_at).slice(0,10);
  if (f.from && date<f.from || f.to && date>f.to) return false;
  if (f.search) {
    const text=[row.id,row.title,row.title_hi,row.subheadline,row.content,row.categories?.name,row.categories?.name_hi,
      row.authors?.name,...locations.filter(l=>[row.state_id,row.district_id,row.city_id].includes(l.id)).flatMap(l=>[l.name,l.name_hi]),
      ...(row.tags || [])].join(' ').toLowerCase();
    if (!text.includes(f.search.toLowerCase())) return false;
  }
  return true;
}
async function managementPage(f:NewsFilters, page:number, size:number) {
  const migrated=await cmsAvailable();
  const newsMigrated=await hasNewsMigration();
  const allLocal=readLocal().filter(r=>!newsMigrated || !r.id.startsWith('news-')).map(localRelations);
  let local=[...allLocal];
  let locs:any[]=[], cats:any[]=[], authors:any[]=[];
  try { locs=JSON.parse(localStorage.getItem('cj_locations_db')||'[]'); cats=JSON.parse(localStorage.getItem('cj_categories_db')||'[]'); authors=JSON.parse(localStorage.getItem('cj_authors_db')||'[]'); } catch {}
  local=local.filter(r=>matches(r,f,locs,cats,authors)).sort((a,b)=>b.updated_at.localeCompare(a.updated_at));
  const offset=(page-1)*size;
  try {
    let query=supabase.from('articles').select('*, categories(id,name,name_hi,slug), authors(id,name,slug,avatar_url)',{count:'exact'});
    if (allLocal.length) {
      const slugs=allLocal.map(r=>JSON.stringify(r.slug)).join(',');
      query=query.not('slug','in','('+slugs+')');
    }
    if (migrated) query=f.trash ? query.not('deleted_at','is',null) : query.is('deleted_at',null);
    else if (f.trash || f.flag==='is_flash') return {data:local.slice(offset,offset+size),count:local.length,mode:'local' as const};
    if (f.status) query=query.eq('status',f.status);
    if (f.flag && ['is_breaking','is_flash','is_featured','is_trending'].includes(f.flag)) query=query.eq(f.flag,true);
    if (f.category) query=query.eq('category_id',f.category);
    if (f.state) query=query.eq('state_id',f.state);
    if (f.district) query=query.eq('district_id',f.district);
    if (f.author) query=query.eq('author_id',f.author);
    if (f.from) query=query.gte('published_at',f.from+'T00:00:00+05:30');
    if (f.to) query=query.lte('published_at',f.to+'T23:59:59.999+05:30');
    if (f.search) {
      const term=f.search.replace(/[,%()_*{}]/g,' ').trim();
      if (term) {
        const [c,a,l]=await Promise.all([
          supabase.from('categories').select('id').or('name.ilike.%'+term+'%,name_hi.ilike.%'+term+'%'),
          supabase.from('authors').select('id').or('name.ilike.%'+term+'%,name_hi.ilike.%'+term+'%'),
          supabase.from('locations').select('id').or('name.ilike.%'+term+'%,name_hi.ilike.%'+term+'%')
        ]);
        const clauses=['title.ilike.%'+term+'%','title_hi.ilike.%'+term+'%','content.ilike.%'+term+'%','subheadline.ilike.%'+term+'%','seo_keywords.ilike.%'+term+'%'];
        if(migrated) clauses.push('tags.cs.{'+term+'}');
        if (/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(term)) clauses.push('id.eq.'+term);
        const ids=(rows:any[]|null)=>rows?.map(r=>r.id).join(',');
        if (ids(c.data)) clauses.push('category_id.in.('+ids(c.data)+')');
        if (ids(a.data)) clauses.push('author_id.in.('+ids(a.data)+')');
        if (ids(l.data)) for (const col of ['state_id','district_id','city_id']) clauses.push(col+'.in.('+ids(l.data)+')');
        query=query.or(clauses.join(','));
      }
    }
    // Fetch only the window needed to merge any browser-local records into this page.
    const start=Math.max(0,offset-local.length);
    const end=offset+size-1;
    const {data,error,count}=await query.order('updated_at',{ascending:false}).order('id').range(start,end);
    if(error) throw error;
    const remote=(data || []) as DbArticle[];
    const merged=[...local,...remote].sort((a,b)=>b.updated_at.localeCompare(a.updated_at));
    return {data:merged.slice(offset-start,offset-start+size),count:(count||0)+local.length,mode:'database' as const};
  } catch(e) {
    if (!offline(e)) throw e;
    return {data:local.slice(offset,offset+size),count:local.length,mode:'local' as const};
  }
}
export const articlesService = {
  managementPage,
  async trash(id:string) { return articlesService.update(id,{deleted_at:new Date().toISOString()}); },
  async restore(id:string) { return articlesService.update(id,{deleted_at:null}); },
  async list(params?: { status?: ArticleStatus; categoryId?: string; search?: string; isBreaking?: boolean; isFeatured?: boolean; limit?: number; offset?: number; order?: string }) {
    let remote: DbArticle[] = [];
    try { remote = await remoteList(); } catch(e) { if (!offline(e)) throw e; }
    const migrated = await hasNewsMigration();
    const local = readLocal().filter(r=>!migrated || !r.id.startsWith('news-')).map(localRelations);
    let rows = [...local, ...remote.filter(r => !local.some(l=>l.id===r.id || l.slug===r.slug))];
    rows=rows.filter(r=>!r.deleted_at);
    if (params?.status) rows=rows.filter(r=>r.status===params.status);
    if (params?.categoryId) rows=rows.filter(r=>r.category_id===params.categoryId);
    if (params?.search) { const q=params.search.toLowerCase(); rows=rows.filter(r=>(r.title+' '+(r.title_hi||'')).toLowerCase().includes(q)); }
    if (params?.isBreaking !== undefined) rows=rows.filter(r=>r.is_breaking===params.isBreaking);
    if (params?.isFeatured !== undefined) rows=rows.filter(r=>r.is_featured===params.isFeatured);
    const key = params?.order==='updated_at' ? 'updated_at' : 'published_at';
    rows.sort((a,b)=>new Date(b[key] || b.created_at).getTime()-new Date(a[key] || a.created_at).getTime());
    const count=rows.length;
    if (params?.limit) rows=rows.slice(params.offset||0,(params.offset||0)+params.limit);
    return { data:rows, count };
  },
  async getById(id: string) {
    const local=readLocal().find(a=>a.id===id);
    if (local) return localRelations(local);
    const { data,error }=await supabase.from('articles').select('*, categories(*), authors(*)').eq('id',id).single();
    if (error) throw error;
    return data as DbArticle;
  },
  async getBySlug(slug: string) {
    const { data }=await articlesService.list();
    const row=data.find(a=>a.slug===slug);
    if (!row) throw new Error('Not found');
    return row;
  },
  async create(payload: Partial<DbArticle>) {
    if ([payload.category_id, payload.author_id, payload.state_id, payload.district_id, payload.city_id].some(id => id && /^(cat-|loc-|auth-|news-paniyara-desk)/.test(id))) {
      const now=new Date().toISOString();
      const row={ id:'local-'+crypto.randomUUID(), title:'', slug:'', content:'', status:'draft', is_breaking:false,
        is_featured:false,is_trending:false,is_lead:false,is_exclusive:false,views_count:0,language:'hi',
        created_at:now,updated_at:now,...payload } as DbArticle;
      writeLocal([row,...readLocal()]); return localRelations(row);
    }
    try {
      const {data,error}=await supabase.from('articles').insert(payload).select().single();
      if (error) throw error;
      window.dispatchEvent(new Event('news-updated'));
      return data as DbArticle;
    } catch(e) {
      if (!offline(e)) throw e;
      const now=new Date().toISOString();
      const row={ id:'local-'+crypto.randomUUID(), title:'', slug:'', content:'', status:'draft', is_breaking:false,
        is_featured:false,is_trending:false,is_lead:false,is_exclusive:false,views_count:0,language:'hi',
        created_at:now,updated_at:now,...payload } as DbArticle;
      writeLocal([row,...readLocal()]);
      return row;
    }
  },
  async update(id:string,payload:Partial<DbArticle>) {
    if (localId(id)) {
      const rows=readLocal(); const idx=rows.findIndex(r=>r.id===id);
      if (idx<0) throw new Error('Not found');
      const old=rows[idx];
      rows[idx]={...old,...payload,updated_at:new Date().toISOString()};
      if(payload.slug && payload.slug!==old.slug) rows[idx].previous_slugs=Array.from(new Set([...(old.previous_slugs||[]),old.slug]));
      if (payload.category_id !== undefined && payload.category_id !== rows[idx].categories?.id) delete rows[idx].categories;
      if (payload.author_id !== undefined && payload.author_id !== rows[idx].authors?.id) delete rows[idx].authors;
      writeLocal(rows); return localRelations(rows[idx]);
    }
    const {data,error}=await supabase.from('articles').update({...payload,updated_at:new Date().toISOString()}).eq('id',id).select().single();
    if(error) throw error;
    window.dispatchEvent(new Event('news-updated')); return data as DbArticle;
  },
  async remove(id:string) {
    if (localId(id)) { writeLocal(readLocal().filter(r=>r.id!==id)); return; }
    const {error}=await supabase.from('articles').delete().eq('id',id);
    if(error) throw error;
    window.dispatchEvent(new Event('news-updated'));
  },
  async bulkUpdate(ids:string[], payload:Partial<DbArticle>) {
    for (const id of ids) {
      if(payload.status==='published' && !payload.published_at) {
        const row=await articlesService.getById(id);
        await articlesService.update(id,{...payload,published_at:row.published_at || new Date().toISOString()});
      } else await articlesService.update(id,payload);
    }
  },
  async incrementView(id:string) {
    if (localId(id)) return;
    try { await supabase.rpc('increment_article_view',{article_id:id} as any); } catch {}
  }
};
