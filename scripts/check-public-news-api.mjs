import { build } from 'esbuild';
import assert from 'node:assert/strict';

const stub=`
export function createClient() {
  return {from(table) {
    const filters=[]; let start=0,end=Infinity,fields='';
    const q={
      select(v){fields=v;globalThis.lastFields=v;return q;},
      eq(k,v){filters.push(r=>r[k]===v);return q;},
      is(k,v){filters.push(r=>(r[k]??null)===v);return q;},
      not(k,op,v){filters.push(r=>r[k]!==v);return q;},
      in(k,values){filters.push(r=>values.includes(k.split('.').reduce((o,p)=>o?.[p],r)));return q;},
      or(){return q;}, ilike(){return q;}, order(){return q;}, retry(){return q;},
      abortSignal(){return q;}, range(a,b){start=a;end=b;return q;},
      limit(n){end=n-1;return q;},
      then(resolve,reject){
        return new Promise(done=>setTimeout(()=>{
          if(globalThis.failNews) return done({data:null,error:{message:'fetch failed'}});
          const data=(globalThis.newsRows || []).filter(r=>filters.every(f=>f(r))).slice(start,end+1);
          done({data,error:null});
        },globalThis.delayNews || 0)).then(resolve,reject);
      }
    }; return q;
  }};
}
`;
const bundle=await build({entryPoints:['server/newsApi.ts'],bundle:true,platform:'node',format:'esm',write:false,
  plugins:[{name:'fixture',setup(b){
    b.onResolve({filter:/^@supabase\/supabase-js$/},()=>({path:'db',namespace:'fixture'}));
    b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:stub,loader:'js'}));
  }}]});
const {createNewsHandler}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const handler=createNewsHandler({VITE_SUPABASE_URL:'https://example.test',VITE_SUPABASE_ANON_KEY:'test'});
globalThis.newsRows=[
  {id:'1',title:'Published fixture',slug:'one',status:'published',categories:{slug:'sports',name:'Sports'}},
  {id:'2',title:'Draft fixture',slug:'two',status:'draft',categories:{slug:'sports'}},
  {id:'3',title:'Removed fixture',slug:'three',status:'published',deleted_at:'2026-01-01',categories:{slug:'sports'}},
  {id:'4',title:'Other fixture',slug:'four',status:'published',categories:{slug:'world'}}
];
async function call(url) {
  let body='';const res={statusCode:200,setHeader(){},end(value){body=value;}};
  await handler({method:'GET',url},res);
  return {status:res.statusCode,body:JSON.parse(body)};
}
globalThis.delayNews=30;
const home=await call('/api/news?section=home&limit=1');
assert.equal(home.status,200);assert.equal(home.body.articles.length,1);assert.equal(home.body.hasMore,true);
assert.ok(!globalThis.lastFields.split(',').includes('content'));
const sports=await call('/api/news?section=sports&limit=16');
assert.deepEqual(sports.body.articles.map(a=>a.id),['1']);
globalThis.failNews=true;
const log=console.error;console.error=()=>{};
try {assert.equal((await call('/api/news?section=home')).status,503);}
finally {console.error=log;delete globalThis.failNews;delete globalThis.delayNews;}
console.log('Public API fixture passed: pagination, card projection, published filtering, category, delayed and failed requests.');
