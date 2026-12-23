import { supabase } from '../lib/supabase';
import { hasNewsMigration } from './newsDatabase';
export interface DbLocation { id:string; name:string; name_hi?:string; slug:string; type:'state'|'district'|'city'|'locality'; parent_id?:string|null; is_active:boolean; created_at:string; }
const LS='cj_locations_db';
const now=()=>new Date().toISOString();
const seed:DbLocation[]=[
  {id:'loc-up',name:'Uttar Pradesh',name_hi:'उत्तर प्रदेश',slug:'uttar-pradesh',type:'state',is_active:true,created_at:now()},
  {id:'loc-maharajganj',name:'Maharajganj',name_hi:'महराजगंज',slug:'maharajganj',type:'district',parent_id:'loc-up',is_active:true,created_at:now()},
  {id:'loc-paniyara',name:'Paniyara',name_hi:'पनियरा',slug:'paniyara',type:'city',parent_id:'loc-maharajganj',is_active:true,created_at:now()},
  {id:'loc-cg',name:'Chhattisgarh',name_hi:'छत्तीसगढ़',slug:'chhattisgarh',type:'state',is_active:true,created_at:now()},
  {id:'loc-durg',name:'Durg',name_hi:'दुर्ग',slug:'durg',type:'district',parent_id:'loc-cg',is_active:true,created_at:now()},
  {id:'loc-bhilai',name:'Bhilai',name_hi:'भिलाई',slug:'bhilai',type:'city',parent_id:'loc-durg',is_active:true,created_at:now()},
  {id:'loc-varanasi',name:'Varanasi',name_hi:'वाराणसी',slug:'varanasi',type:'city',parent_id:'loc-up',is_active:true,created_at:now()},
  {id:'loc-prayagraj',name:'Prayagraj',name_hi:'प्रयागराज',slug:'prayagraj',type:'city',parent_id:'loc-up',is_active:true,created_at:now()},
  {id:'loc-kanpur',name:'Kanpur',name_hi:'कानपुर',slug:'kanpur',type:'city',parent_id:'loc-up',is_active:true,created_at:now()},
];
function read():DbLocation[] {
  const raw=localStorage.getItem(LS);
  if(raw) {
    try {
      const rows:DbLocation[]=JSON.parse(raw);
      if(Array.isArray(rows)) {
        if(localStorage.getItem('cj_locations_seed_v2')) return rows;
        const merged=[...rows,...seed.filter(s=>!rows.some(r=>r.id===s.id || r.slug===s.slug))];
        localStorage.setItem(LS,JSON.stringify(merged));
        localStorage.setItem('cj_locations_seed_v2','1');
        return merged;
      }
    } catch {}
  }
  localStorage.setItem(LS,JSON.stringify(seed));
  localStorage.setItem('cj_locations_seed_v2','1');
  return seed;
}
function write(rows:DbLocation[]) { localStorage.setItem(LS,JSON.stringify(rows)); window.dispatchEvent(new Event('locations-updated')); }
function offline(e:any) { return /failed to fetch|fetch failed|could not find the table|placeholder|networkerror|aborterror|timed out|timeout|does not exist/i.test(e?.message||''); }
function isLocal(id:string) { return read().some(x=>x.id===id); }
export const locationsService={
  async list() {
    let remote:DbLocation[]=[];
    const migration=hasNewsMigration();
    try { const {data,error}=await supabase.from('locations').select('*').order('type').order('name').abortSignal(AbortSignal.timeout(4000)).retry(false); if(error) throw error; remote=data as DbLocation[]; }
    catch(e) { if(!offline(e) && (e as any)?.name!=='AbortError') throw e; }
    const migrated=await migration;
    const local=read().filter(l=>!migrated || !seed.some(s=>s.id===l.id));
    return [...local,...remote.filter(x=>!local.some(l=>l.id===x.id || l.slug===x.slug))];
  },
  async listByType(type:DbLocation['type']) { return (await locationsService.list()).filter(x=>x.type===type); },
  async create(payload:Partial<DbLocation>) {
    // Local locations can be parents of other local locations.
    if(payload.parent_id && isLocal(payload.parent_id)) {
      const row={id:'loc-'+crypto.randomUUID(),name:'',slug:'',type:'city',is_active:true,created_at:now(),...payload} as DbLocation;
      write([...read(),row]); return row;
    }
    try { const {data,error}=await supabase.from('locations').insert(payload).select().single(); if(error) throw error; window.dispatchEvent(new Event('locations-updated')); return data as DbLocation; }
    catch(e) { if(!offline(e)) throw e; const row={id:'loc-'+crypto.randomUUID(),name:'',slug:'',type:'city',is_active:true,created_at:now(),...payload} as DbLocation; write([...read(),row]); return row; }
  },
  async update(id:string,payload:Partial<DbLocation>) {
    if(isLocal(id)) { const rows=read(); const i=rows.findIndex(x=>x.id===id); rows[i]={...rows[i],...payload}; write(rows); return rows[i]; }
    const {data,error}=await supabase.from('locations').update(payload).eq('id',id).select().single(); if(error) throw error;
    window.dispatchEvent(new Event('locations-updated')); return data as DbLocation;
  },
  async remove(id:string) {
    if(isLocal(id)) {
      const rows=read(); const removed=new Set([id]); let changed=true;
      while(changed) { changed=false; for(const r of rows) if(r.parent_id && removed.has(r.parent_id) && !removed.has(r.id)) { removed.add(r.id); changed=true; } }
      write(rows.filter(x=>!removed.has(x.id))); return;
    }
    const {error}=await supabase.from('locations').delete().eq('id',id); if(error) throw error;
    window.dispatchEvent(new Event('locations-updated'));
  }
};
