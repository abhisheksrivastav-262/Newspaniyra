import { supabase } from '../lib/supabase';

export type ArticleStatus = 'draft'|'review'|'scheduled'|'published'|'unpublished'|'archived';

export interface DbArticle {
  id: string;
  title: string;
  title_hi?: string;
  slug: string;
  subheadline?: string;
  content: string;
  excerpt?: string;
  category_id?: string;
  subcategory?: string;
  state_id?: string;
  district_id?: string;
  city_id?: string;
  locality?: string;
  author_id?: string;
  hero_image_id?: string | null;
  hero_image_url?: string;
  hero_image_caption?: string;
  thumbnail_url?: string;
  source_name?: string;
  source_url?: string;
  deleted_at?: string | null;
  previous_slugs?: string[];
  is_flash?: boolean;
  tags?: string[];
  additional_images?: string[];
  video_url?: string;
  status: ArticleStatus;
  published_at?: string;
  scheduled_at?: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  twitter_image?: string;
  is_breaking: boolean;
  is_featured: boolean;
  is_trending: boolean;
  is_lead: boolean;
  is_exclusive: boolean;
  is_editors_pick?: boolean;
  is_video?: boolean;
  is_photo?: boolean;
  views_count: number;
  language: 'hi'|'en';
  created_at: string;
  updated_at: string;
  created_by?: string | null;
  categories?: { id:string; name:string; name_hi:string; slug:string };
  authors?: { id:string; name:string; slug:string; avatar_url:string };
}

function notifyNewsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('news-updated'));
  }
}

async function remoteList(status?: ArticleStatus): Promise<DbArticle[]> {
  const rows: DbArticle[] = [];
  for (let offset = 0; ; offset += 500) {
    let query = supabase.from('articles')
      .select('*, categories(id,name,name_hi,slug), authors(id,name,slug,avatar_url)');
    if (status) query = query.eq('status', status);
    const { data, error } = await query
      .order('updated_at', { ascending: false })
      .order('id')
      .range(offset, offset + 499);
    if (error) throw error;
    rows.push(...((data || []) as DbArticle[]));
    if (!data || data.length < 500) return rows;
  }
}

export interface NewsFilters {
  status?: string;
  flag?: string;
  category?: string;
  state?: string;
  district?: string;
  author?: string;
  search?: string;
  from?: string;
  to?: string;
  trash?: boolean;
}

async function managementPage(f: NewsFilters, page: number, size: number) {
  const offset = (page - 1) * size;
  let query = supabase.from('articles')
    .select('*, categories(id,name,name_hi,slug), authors(id,name,slug,avatar_url)', { count: 'exact' });

  query = f.trash
    ? query.not('deleted_at', 'is', null)
    : query.is('deleted_at', null);

  if (f.status) query = query.eq('status', f.status);
  if (f.flag) {
    if (!['is_breaking','is_flash','is_featured','is_trending'].includes(f.flag)) {
      throw new Error('अमान्य समाचार फ़िल्टर।');
    }
    query = query.eq(f.flag, true);
  }
  if (f.category) query = query.eq('category_id', f.category);
  if (f.state) query = query.eq('state_id', f.state);
  if (f.district) query = query.eq('district_id', f.district);
  if (f.author) query = query.eq('author_id', f.author);
  if (f.from) query = query.gte('published_at', f.from + 'T00:00:00+05:30');
  if (f.to) query = query.lte('published_at', f.to + 'T23:59:59.999+05:30');

  if (f.search?.trim()) {
    const term = f.search.trim().replace(/[,%()_*{}]/g, ' ');
    const [c, a, l] = await Promise.all([
      supabase.from('categories').select('id').or(`name.ilike.%${term}%,name_hi.ilike.%${term}%`),
      supabase.from('authors').select('id').or(`name.ilike.%${term}%,name_hi.ilike.%${term}%`),
      supabase.from('locations').select('id').or(`name.ilike.%${term}%,name_hi.ilike.%${term}%`)
    ]);
    if (c.error) throw c.error;
    if (a.error) throw a.error;
    if (l.error) throw l.error;

    const clauses = [
      `title.ilike.%${term}%`,
      `title_hi.ilike.%${term}%`,
      `content.ilike.%${term}%`,
      `subheadline.ilike.%${term}%`,
      `seo_keywords.ilike.%${term}%`
    ];
    const ids = (rows: any[] | null) => rows?.map(r => r.id).join(',');
    if (ids(c.data)) clauses.push(`category_id.in.(${ids(c.data)})`);
    if (ids(a.data)) clauses.push(`author_id.in.(${ids(a.data)})`);
    if (ids(l.data)) {
      for (const col of ['state_id','district_id','city_id']) {
        clauses.push(`${col}.in.(${ids(l.data)})`);
      }
    }
    if (/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(term)) clauses.push(`id.eq.${term}`);
    query = query.or(clauses.join(','));
  }

  const { data, error, count } = await query
    .order('updated_at', { ascending: false })
    .order('id')
    .range(offset, offset + size - 1);

  if (error) throw error;
  return { data: (data || []) as DbArticle[], count: count || 0, mode: 'database' as const };
}

export const articlesService = {
  managementPage,

  async trash(id: string) {
    return articlesService.update(id, { deleted_at: new Date().toISOString() });
  },

  async restore(id: string) {
    return articlesService.update(id, { deleted_at: null });
  },

  async list(params?: {
    status?: ArticleStatus;
    categoryId?: string;
    search?: string;
    isBreaking?: boolean;
    isFeatured?: boolean;
    limit?: number;
    offset?: number;
    order?: string;
  }) {
    let rows = await remoteList(params?.status);
    rows = rows.filter(r => !r.deleted_at);
    if (params?.categoryId) rows = rows.filter(r => r.category_id === params.categoryId);
    if (params?.search) {
      const q = params.search.toLowerCase();
      rows = rows.filter(r => (r.title + ' ' + (r.title_hi || '')).toLowerCase().includes(q));
    }
    if (params?.isBreaking !== undefined) rows = rows.filter(r => r.is_breaking === params.isBreaking);
    if (params?.isFeatured !== undefined) rows = rows.filter(r => r.is_featured === params.isFeatured);

    const key = params?.order === 'updated_at' ? 'updated_at' : 'published_at';
    rows.sort((a, b) =>
      new Date(b[key] || b.created_at).getTime() -
      new Date(a[key] || a.created_at).getTime()
    );
    const count = rows.length;
    if (params?.limit) rows = rows.slice(params.offset || 0, (params.offset || 0) + params.limit);
    return { data: rows, count };
  },

  async getById(id: string) {
    const { data, error } = await supabase.from('articles')
      .select('*, categories(*), authors(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as DbArticle;
  },

  async getBySlug(slug: string) {
    const { data, error } = await supabase.from('articles')
      .select('*, categories(id,name,name_hi,slug), authors(id,name,slug,avatar_url)')
      .eq('slug', slug)
      .is('deleted_at', null)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('समाचार नहीं मिला।');
    return data as DbArticle;
  },

  async create(payload: Partial<DbArticle>) {
    const { data, error } = await supabase.from('articles')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    notifyNewsUpdated();
    return data as DbArticle;
  },

  async update(id: string, payload: Partial<DbArticle>) {
    const { data, error } = await supabase.from('articles')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    notifyNewsUpdated();
    return data as DbArticle;
  },

  async remove(id: string) {
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) throw error;
    notifyNewsUpdated();
  },

  async bulkUpdate(ids: string[], payload: Partial<DbArticle>) {
    for (const id of ids) {
      if (payload.status === 'published' && !payload.published_at) {
        const row = await articlesService.getById(id);
        await articlesService.update(id, {
          ...payload,
          published_at: row.published_at || new Date().toISOString()
        });
      } else {
        await articlesService.update(id, payload);
      }
    }
  },

  async incrementView(id: string) {
    const { error } = await supabase.rpc('increment_article_view', { article_id: id } as any);
    if (error) throw error;
  }
};
