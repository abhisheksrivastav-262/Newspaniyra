import { build } from 'esbuild';
import assert from 'node:assert/strict';

const store=new Map();
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
globalThis.window=new EventTarget();
const result=await build({entryPoints:['src/services/articles.ts'],bundle:true,platform:'node',format:'esm',write:false,plugins:[{
  name:'local-data-only',
  setup(b) {
    b.onResolve({filter:/lib\/supabase$/},()=>({path:'supabase',namespace:'stub'}));
    b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'const q=new Proxy({}, {get:(_,k)=>k==="then" ? (resolve)=>resolve({error:{message:"Failed to fetch"},data:null}) : ()=>q}); export const supabase={from:()=>q};',loader:'js'}));
  }
}]});
const {articlesService:s}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
const initial=await s.managementPage({},1,2);
assert.ok(initial.count>0);
assert.ok(initial.data.length<=2);
const row=await s.create({title:'Temporary local article',slug:'temporary-local',content:'Local only',category_id:'cat-test',status:'draft'});
assert.equal((await s.managementPage({status:'draft'},1,10)).data.some(a=>a.id===row.id),true);
await s.update(row.id,{title:'Edited temporary article',slug:'temporary-edited',hero_image_url:'https://example.com/image.png',status:'published',published_at:new Date().toISOString(),is_breaking:true});
assert.equal((await s.list({status:'published'})).data.some(a=>a.id===row.id && a.title==='Edited temporary article' && a.previous_slugs?.includes('temporary-local')),true);
await s.trash(row.id);
assert.equal((await s.list({status:'published'})).data.some(a=>a.id===row.id),false);
assert.equal((await s.managementPage({trash:true},1,10)).data.some(a=>a.id===row.id),true);
await s.restore(row.id);
assert.equal((await s.managementPage({flag:'is_breaking'},1,10)).data.some(a=>a.id===row.id),true);
await s.update(row.id,{status:'unpublished'});
assert.equal((await s.list({status:'published'})).data.some(a=>a.id===row.id),false);
await s.bulkUpdate([row.id],{status:'draft'});
assert.equal((await s.list({status:'published'})).data.some(a=>a.id===row.id),false);
await s.remove(row.id);
assert.equal((await s.managementPage({},1,2)).count,initial.count);
const publicRows=(await s.list({status:'published'})).data;
const adminRows=(await s.managementPage({},1,500)).data;
assert.ok(publicRows.every(a=>adminRows.some(b=>a.id===b.id)));
console.log('Local workflow passed. Initial/final:',initial.count,'Published/public:',publicRows.length,'Manageable:',adminRows.length);
