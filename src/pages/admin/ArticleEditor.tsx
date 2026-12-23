import { editorOptions } from '../../services/editorOptions';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { articlesService } from '../../services/articles';
import { locationsService, DbLocation } from '../../services/locations';
import { RichEditor } from '../../components/admin/RichEditor';
import { Save, Eye, ArrowLeft, Upload, Image as ImageIcon, LoaderCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NewsImage } from '../../components/news/NewsImage';
import { mediaService, publicImageUrl } from '../../services/media';

function slugify(t:string){ return t.toLowerCase().trim().replace(/[^a-z0-9\u0900-\u097F]+/g,'-').replace(/^-|-$/g,''); }

export const ArticleEditor: React.FC = () => {
  const { user } = useAuth();
  const { id } = useParams();
  const isNew = !id || id==='new';
  const nav = useNavigate();
  const [cats, setCats] = useState<any[]>([]);
  const [locations, setLocations] = useState<DbLocation[]>([]);
  const [authors, setAuthors] = useState<any[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');
  const [hasCmsFields,setHasCmsFields]=useState(false);
  const [form, setForm] = useState<any>({
    title:'', title_hi:'', slug:'', subheadline:'', content:'', excerpt:'', category_id:'', state_id:'', district_id:'', city_id:'', locality:'', author_id:'', hero_image_url:'', hero_image_id:null, thumbnail_url:'', hero_image_caption:'', language:'hi',
    status:'draft', is_breaking:false, is_featured:false, is_trending:false, is_lead:false, is_exclusive:false,
    source_name:'', source_url:'', tags:'', additional_images:'', video_url:'', subcategory:'', is_flash:false, seo_title:'', seo_description:'', seo_keywords:'', published_at:'', scheduled_at:''
  });
  const [previewImg, setPreviewImg] = useState('');

  useEffect(()=>{
    editorOptions().then(r=>{setCats(r.categories);setAuthors(r.authors);}).catch(()=>{});
    locationsService.list().then(setLocations).catch(e=>alert(e.message));
    if (!isNew && id) {
      articlesService.getById(id).then(a=>{
        setHasCmsFields(Object.prototype.hasOwnProperty.call(a,'is_flash') || id.startsWith('news-') || id.startsWith('local-'));
        setForm({
          title: a.title, title_hi: a.title_hi||'', slug: a.slug, subheadline: a.subheadline||'', content: a.content, excerpt: a.excerpt||'',
          category_id: a.category_id||a.categories?.id||'', state_id:a.state_id||'', district_id:a.district_id||'', city_id:a.city_id||'', locality:a.locality||'', author_id: a.author_id||a.authors?.id||'', hero_image_url: a.hero_image_url||a.thumbnail_url||'', hero_image_id:a.hero_image_id||null, thumbnail_url:a.thumbnail_url||a.hero_image_url||'', hero_image_caption: a.hero_image_caption||'', language: a.language||'hi',
          status: a.status, is_breaking: a.is_breaking, is_featured: a.is_featured, is_trending: a.is_trending, is_lead: a.is_lead, is_exclusive: a.is_exclusive,
          tags:(a.tags||[]).join(', '), additional_images:(a.additional_images||[]).join('\n'), video_url:a.video_url||'', subcategory:a.subcategory||'', is_flash:!!a.is_flash, source_name:a.source_name||'', source_url:a.source_url||'', seo_title: a.seo_title||'', seo_description: a.seo_description||'', seo_keywords: a.seo_keywords||'', published_at: a.published_at||'', scheduled_at: a.scheduled_at||''
        });
        setPreviewImg(publicImageUrl(a.hero_image_url || a.thumbnail_url));
        setLoading(false);
      }).catch(e=>{ alert(e.message || 'समाचार नहीं मिला'); setLoading(false); });
    }
  },[id]);

  const onTitle = (v:string)=> setForm((f:any)=>({ ...f, title:v, slug: f.slug || slugify(v) }));

  const handleImage = async (e:React.ChangeEvent<HTMLInputElement>)=>{
    const file=e.target.files?.[0]; if(!file) return;
    setImageUploadError('');
    setUploadingImage(true);
    try {
      const image=await mediaService.uploadImage(file, 'article-images');
      setForm((f:any)=>({ ...f, hero_image_url:image.public_url, thumbnail_url:image.public_url, hero_image_id:null }));
      setPreviewImg(image.public_url);
    } catch (error:any) {
      setImageUploadError(error?.message || 'Image upload नहीं हो सका। Supabase Storage configuration जाँचें।');
    } finally {
      setUploadingImage(false);
      e.target.value='';
    }
  };

  const save = async (action:'save'|'draft'|'publish'='save')=>{
    if (!form.title.trim() || !form.slug.trim() || !form.content.trim()) return alert('शीर्षक, स्लग और सामग्री भरें।');
    if (isNew && !user?.id) return alert('खबर बनाने के लिए वर्तमान एडमिन उपलब्ध नहीं है।');
    setSaving(true);
    const payload:any = {
      ...(isNew ? { created_by: user.id } : {}),
      title: form.title,
      title_hi: form.title_hi || form.title,
      slug: form.slug.trim() || slugify(form.title),
      subheadline: form.subheadline, subcategory:form.subcategory || null,
      ...((hasCmsFields || form.is_flash || form.tags || form.additional_images || form.video_url) ? {
        is_flash:!!form.is_flash, tags:form.tags.split(',').map((x:string)=>x.trim()).filter(Boolean),
        additional_images:form.additional_images.split('\n').map((x:string)=>x.trim()).filter(Boolean), video_url:form.video_url || null
      } : {}),
      content: form.content,
      excerpt: form.excerpt || form.content.slice(0,160),
      category_id: form.category_id || null,
      state_id: form.state_id || null, district_id: form.district_id || null, city_id: form.city_id || null, locality: form.locality || null,
      author_id: form.author_id || null,
      hero_image_url: form.hero_image_url,
      hero_image_id: form.hero_image_id || null,
      thumbnail_url: form.thumbnail_url || form.hero_image_url || null,
      hero_image_caption: form.hero_image_caption,
      language: form.language,
      ...(form.source_name || form.source_url ? {source_name:form.source_name || null, source_url:form.source_url || null} : {}),
      status: action==='publish' ? 'published' : action==='draft' ? 'draft' : form.status,
      published_at: form.published_at || (action==='publish' ? new Date().toISOString() : null),
      scheduled_at: form.scheduled_at || null,
      seo_title: form.seo_title || form.title,
      seo_description: form.seo_description || form.subheadline || form.excerpt,
      seo_keywords: form.seo_keywords,
      is_breaking: form.is_breaking, is_featured: form.is_featured, is_trending: form.is_trending, is_lead: form.is_lead, is_exclusive: form.is_exclusive,
    };
    try {
      if (isNew) {
        const created = await articlesService.create(payload);
        nav(`/admin/articles/${created.id}/edit`);
      } else {
        await articlesService.update(id!, payload);
        setForm((f:any)=>({...f,status:action==='publish'?'published':action==='draft'?'draft':f.status}));
        alert('Changes saved');
      }
    } catch(e:any){ alert(e.message); }
    setSaving(false);
  };

  const stateOptions = locations.filter(l=>l.type==='state' && l.is_active);
  const districtOptions = locations.filter(l=>l.type==='district' && l.is_active && l.parent_id===form.state_id);
  const cityOptions = locations.filter(l=>l.type==='city' && l.is_active && (l.parent_id===(form.district_id || form.state_id)));
  const categoryOptions = [...cats];
  if (form.category_id && !categoryOptions.some(c=>c.id===form.category_id)) {
    categoryOptions.push({id:form.category_id, name:form.category_id.replace(/^cat-/, ''), name_hi:form.category_id.replace(/^cat-/, '')});
  }
  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link to="/admin/articles" className="p-2 bg-white border rounded-xl"><ArrowLeft className="w-4 h-4" /></Link>
        <h1 className="font-black text-lg">{isNew ? 'New Article' : 'Edit Article'}</h1>
        <div className="ml-auto flex gap-2">
          <button onClick={()=>save('draft')} disabled={saving} className="px-4 py-2 bg-white border rounded-xl text-xs font-bold flex items-center gap-1"><Save className="w-4 h-4" /> Save Draft</button>
          <button onClick={()=>save('publish')} disabled={saving} className="px-4 py-2 bg-[#8B0000] text-white rounded-xl text-xs font-black">Publish</button>
          <button onClick={()=>save('save')} disabled={saving} className="px-3 py-2 border rounded-xl text-xs font-bold">Save Changes</button>
          <Link to="/admin/articles" className="px-3 py-2 border rounded-xl text-xs font-bold">Cancel</Link>
          {!isNew && <Link to={`/admin/articles/${id}/preview`} target="_blank" className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1"><Eye className="w-4 h-4" /> Preview</Link>}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-4">
            <div>
              <label className="block text-xs font-black mb-1">Headline *</label>
              <input value={form.title} onChange={e=>onTitle(e.target.value)} placeholder="मुख्य शीर्षक / Headline" className="w-full px-3 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 font-bold" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Hindi Title (optional)</label>
              <input value={form.title_hi} onChange={e=>setForm({...form, title_hi:e.target.value})} placeholder="हिंदी शीर्षक" className="w-full px-3 py-2 rounded-xl border bg-slate-50 font-devanagari" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-bold mb-1">Slug *</label><input value={form.slug} onChange={e=>setForm({...form, slug:e.target.value})} className="w-full px-3 py-2 rounded-xl border bg-slate-50 font-mono text-xs" /></div>
              <div><label className="block text-xs font-bold mb-1">Language</label><select value={form.language} onChange={e=>setForm({...form, language:e.target.value})} className="w-full px-3 py-2 rounded-xl border bg-white"><option value="hi">Hindi</option><option value="en">English</option></select></div>
            </div>
            <div><label className="block text-xs font-bold mb-1">Subheadline</label><textarea value={form.subheadline} onChange={e=>setForm({...form, subheadline:e.target.value})} rows={2} className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-sm" /></div>
            <div>
              <label className="block text-xs font-black mb-1">समाचार सामग्री</label>
              <RichEditor value={form.content} onChange={content=>setForm((f:any)=>({...f,content}))} />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3">
            <h3 className="font-black text-sm">समाचार का स्रोत</h3>
            <input value={form.source_name} onChange={e=>setForm({...form,source_name:e.target.value})} placeholder="स्रोत का नाम" className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-sm" />
            <input type="url" value={form.source_url} onChange={e=>setForm({...form,source_url:e.target.value})} placeholder="https://..." className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-sm" />
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3">
            <h3 className="font-black text-sm">SEO</h3>
            <input value={form.seo_title} onChange={e=>setForm({...form, seo_title:e.target.value})} placeholder="SEO Title" className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-sm" />
            <textarea value={form.seo_description} onChange={e=>setForm({...form, seo_description:e.target.value})} placeholder="SEO Description" rows={2} className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-sm" />
            <input value={form.seo_keywords} onChange={e=>setForm({...form, seo_keywords:e.target.value})} placeholder="Keywords comma separated" className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-sm" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3">
            <h3 className="font-black text-sm">Publish</h3>
            <select value={form.status} onChange={e=>setForm({...form, status:e.target.value})} className="w-full px-3 py-2 rounded-xl border bg-white text-sm font-bold">
              <option value="draft">Draft</option><option value="review">Review</option><option value="scheduled">Scheduled</option><option value="published">Published</option><option value="unpublished">Unpublished</option><option value="archived">Archived</option>
            </select>
            <label className="block text-xs font-bold">प्रकाशन तिथि और समय
              <input type="datetime-local" value={form.published_at ? new Date(new Date(form.published_at).getTime()+330*60000).toISOString().slice(0,16) : ''} onChange={e=>setForm({...form,published_at:e.target.value ? new Date(e.target.value+':00+05:30').toISOString() : ''})} className="block w-full mt-1 border rounded-xl p-2 text-xs" />
            </label>
            <input type="datetime-local" value={form.scheduled_at ? new Date(form.scheduled_at).toISOString().slice(0,16) : ''} onChange={e=>setForm({...form, scheduled_at: e.target.value ? new Date(e.target.value).toISOString() : ''})} className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-xs" />
            <p className="text-[11px] text-slate-500">Asia/Kolkata — scheduled will auto-publish via cron or manual check</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3">
            <h3 className="font-black text-sm">Taxonomy</h3>
            <select value={form.category_id} onChange={e=>setForm({...form, category_id:e.target.value})} className="w-full px-3 py-2 rounded-xl border bg-white text-sm">
              <option value="">Select Category</option>
              {categoryOptions.map(c=><option key={c.id} value={c.id}>{c.name_hi || c.name}</option>)}
            </select>
            <input value={form.subcategory} onChange={e=>setForm({...form,subcategory:e.target.value})} placeholder="उपश्रेणी" className="w-full px-3 py-2 rounded-xl border bg-white text-sm" />
            <input value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} placeholder="टैग, अल्पविराम से अलग" className="w-full px-3 py-2 rounded-xl border bg-white text-sm" />
            <select value={form.author_id} onChange={e=>setForm({...form, author_id:e.target.value})} className="w-full px-3 py-2 rounded-xl border bg-white text-sm">
              <option value="">Select Author</option>
              {authors.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <Link to="/admin/authors" className="text-xs text-red-800 underline">लेखक जोड़ें या संपादित करें</Link>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3">
            <h3 className="font-black text-sm">क्षेत्र और स्थान</h3>
            <label className="block text-xs font-bold">राज्य
              <select value={form.state_id} onChange={e=>setForm({...form, state_id:e.target.value, district_id:'', city_id:''})} className="mt-1 w-full px-3 py-2 rounded-xl border bg-white text-sm">
                <option value="">राष्ट्रीय / कोई राज्य नहीं</option>
                {stateOptions.map(l=><option key={l.id} value={l.id}>{l.name_hi || l.name}</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold">ज़िला
              <select value={form.district_id} disabled={!form.state_id} onChange={e=>setForm({...form, district_id:e.target.value, city_id:''})} className="mt-1 w-full px-3 py-2 rounded-xl border bg-white text-sm disabled:opacity-60">
                <option value="">ज़िला चुनें</option>
                {districtOptions.map(l=><option key={l.id} value={l.id}>{l.name_hi || l.name}</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold">शहर
              <select value={form.city_id} disabled={!form.state_id} onChange={e=>setForm({...form, city_id:e.target.value})} className="mt-1 w-full px-3 py-2 rounded-xl border bg-white text-sm disabled:opacity-60">
                <option value="">शहर चुनें</option>
                {cityOptions.map(l=><option key={l.id} value={l.id}>{l.name_hi || l.name}</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold">स्थानीय क्षेत्र
              <input value={form.locality} onChange={e=>setForm({...form, locality:e.target.value})} className="mt-1 w-full px-3 py-2 rounded-xl border bg-slate-50 text-sm" placeholder="गाँव / मोहल्ला" />
            </label>
            <Link to="/admin/locations" className="text-xs font-bold text-[#8B0000] underline">नया राज्य, ज़िला या शहर जोड़ें</Link>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-3">
            <h3 className="font-black text-sm flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Hero Image</h3>
            <NewsImage src={previewImg} alt={form.hero_image_caption || form.title || 'समाचार की तस्वीर'} className="w-full h-36 rounded-xl border" />
            <input value={form.hero_image_url} onChange={e=>{const value=e.target.value;setForm({...form, hero_image_url:value, thumbnail_url:value, hero_image_id:null}); setPreviewImg(publicImageUrl(value));}} placeholder="Image URL or upload" className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-xs font-mono" />
            <label className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold justify-center ${uploadingImage?'bg-slate-500 cursor-wait':'bg-slate-900 text-white cursor-pointer'}`}>
              {uploadingImage ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {uploadingImage ? 'तस्वीर अपलोड हो रही है…' : 'Supabase पर तस्वीर अपलोड करें'}
              <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" disabled={uploadingImage} className="hidden" onChange={handleImage} />
            </label>
            {imageUploadError && <p role="alert" className="rounded-lg bg-red-50 border border-red-200 p-2 text-xs text-red-800">Upload विफल: {imageUploadError}</p>}
            <label className="block text-xs font-bold">अतिरिक्त तस्वीरें
              <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple className="block mt-1 text-xs" onChange={async e=>{
                const files=Array.from(e.target.files || []);
                try {
                  const uploads=await Promise.all(files.map(file=>mediaService.uploadImage(file,'article-images')));
                  setForm((f:any)=>({...f,additional_images:[f.additional_images,...uploads.map(m=>m.public_url)].filter(Boolean).join('\n')}));
                } catch(err:any) { alert(err.message); }
                finally { e.target.value=''; }
              }} />
            </label>
            <textarea value={form.additional_images} onChange={e=>setForm({...form,additional_images:e.target.value})} placeholder="हर तस्वीर का URL अलग पंक्ति में" rows={3} className="w-full border rounded-xl p-2 text-xs" />
            <input type="url" value={form.video_url} onChange={e=>setForm({...form,video_url:e.target.value})} placeholder="Video URL" className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-xs" />
            <input value={form.hero_image_caption} onChange={e=>setForm({...form, hero_image_caption:e.target.value})} placeholder="Caption / Credit" className="w-full px-3 py-2 rounded-xl border bg-slate-50 text-xs" />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border p-5 space-y-2">
            <h3 className="font-black text-sm">Flags</h3>
            {[
              ['is_breaking','Breaking News 🔴'],
              ['is_flash','Flash News'],
              ['is_featured','Featured ⭐'],
              ['is_trending','Trending 🔥'],
              ['is_lead','Main Hero (homepage hero)'],
              ['is_exclusive','Exclusive'],
            ].map(([k,label])=>(
              <label key={k} className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" checked={!!form[k]} onChange={e=>setForm({...form, [k]: e.target.checked})} /> {label}</label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
