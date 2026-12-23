import { supabase } from '../lib/supabase';
export interface DbMedia { id:string; filename:string; storage_path:string; public_url?:string; mime_type?:string; file_size?:number; alt_text?:string; caption?:string; folder:string; created_at:string }
const imageTypes: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp'
};

function safeFilename(file: File) {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const mimeExt = Object.entries(imageTypes).find(([, mime]) => mime === file.type)?.[0];
  const suffix = imageTypes[ext] ? ext : mimeExt;
  if (!suffix || (file.type && file.type !== imageTypes[suffix])) {
    throw new Error('केवल JPG, JPEG, PNG और WEBP image अपलोड करें।');
  }
  return `${Date.now()}-${crypto.randomUUID()}.${suffix}`;
}

export function publicImageUrl(value?: string | null, bucket='article-images') {
  if (!value) return '';
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  const path = value.replace(new RegExp(`^${bucket}/`), '').replace(/^\/+/, '');
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export const mediaService = {
  async list(folder?:string) {
    let q = supabase.from('media').select('*').order('created_at', { ascending:false });
    if (folder) q = q.eq('folder', folder);
    const { data, error } = await q;
    if (error) throw error;
    return data as DbMedia[];
  },
  async upload(file: File, folder='article-images', meta?: { alt_text?:string; caption?:string }) {
    const path = `${folder}/${Date.now()}-${file.name.replace(/\s+/g,'-')}`;
    // map folder to bucket id
    const bucket = ['article-images','author-images','site-assets','epapers','advertisements','gallery'].includes(folder) ? folder : 'article-images';
    const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type });
    if (upErr) throw upErr;
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
    const { data, error } = await supabase.from('media').insert({
      filename: file.name,
      original_name: file.name,
      storage_path: path,
      public_url: urlData.publicUrl,
      mime_type: file.type,
      file_size: file.size,
      folder: bucket,
      ...meta
    } as any).select().single();
    if (error) throw error;
    return data as DbMedia;
  },
  // Article images are stored directly; article records reference their public URL.
  // The optional media-library row is deliberately not required for article upload.
  async uploadImage(file: File, bucket='article-images') {
    if (!['article-images','author-images','site-assets','epapers','advertisements','gallery'].includes(bucket)) {
      throw new Error('अमान्य image storage bucket।');
    }
    if (file.size === 0) throw new Error('चुनी गई image खाली है।');
    const filename = safeFilename(file);
    const path = filename;
    const contentType = imageTypes[filename.split('.').pop()!] ;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType, upsert: false });
    if (error) throw error;
    return { storage_path: path, public_url: publicImageUrl(path, bucket) };
  },
  async remove(id:string) {
    const { data: m } = await supabase.from('media').select('storage_path,folder').eq('id', id).single();
    if (m) {
      const bucket = (m as any).folder || 'article-images';
      await supabase.storage.from(bucket).remove([(m as any).storage_path]);
    }
    const { error } = await supabase.from('media').delete().eq('id', id);
    if (error) throw error;
  }
};
